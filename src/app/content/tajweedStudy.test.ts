import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { Blob } from "node:buffer";
import { readFile } from "node:fs/promises";
import { createStudyReader, resolveStudyRows, TAJWEED_CACHE, validateStudyChapter } from "./tajweedStudy";
import { TAJWEED_BASE, TAJWEED_RELEASE } from "./tajweedAnchor";
import { LEGACY_MEDIA_ORIGIN } from "./mediaOrigin";

beforeEach(() => {
  vi.stubGlobal("crypto", webcrypto);
  vi.stubGlobal("Blob", Blob);
});
afterEach(() => vi.unstubAllGlobals());
const root = `docs/external-sources/tajweed-study/${TAJWEED_RELEASE}`;
const fetcher = vi.fn(
  async (url: RequestInfo | URL) => new Response(await readFile(`${root}/${String(url).split("/").at(-1)}`)),
);
function cacheFixture() {
  const rows = new Map<string, Response>();
  const store = {
    match: async (url: string) => rows.get(url)?.clone(),
    put: async (url: string, response: Response) => {
      rows.set(url, response.clone());
    },
    delete: async (url: string) => rows.delete(url),
  };
  const open = vi.fn(async () => store);
  const remove = vi.fn(async () => {
    rows.clear();
    return true;
  });
  vi.stubGlobal("caches", { open, delete: remove });
  return { rows, open, remove, store };
}
describe("Tajweed study integrity and explicit offline scope", () => {
  it("accepts every published chapter through the actual bounded runtime decoder", async () => {
    const reader = createStudyReader(fetcher);
    let words = 0;
    let occurrences = 0;
    for (let surah = 1; surah <= 114; surah++) {
      const { chapter } = await reader.read(surah);
      expect(chapter.surah).toBe(surah);
      for (const rows of Object.values(chapter.ayahs)) {
        words += rows.length;
        occurrences += rows.reduce((sum, row) => sum + row.rules.length, 0);
      }
    }
    const accepted = JSON.parse(await readFile("docs/external-sources/tajweed-study/activation.json", "utf8"));
    expect(words).toBe(accepted.words);
    expect(occurrences).toBe(accepted.occurrences);
  });
  it("loads only the requested surah and resolves exact word/context anchors without normalized matching", async () => {
    const reader = createStudyReader(fetcher);
    const { chapter, saved } = await reader.read(1);
    expect(saved).toBe(false);
    const page = JSON.parse(await readFile("public/data/mushaf/1.json", "utf8"));
    const verse = page.find((verse: { k: string }) => Object.hasOwn(chapter.ayahs, verse.k));
    const words = verse.w
      .filter((tuple: unknown[]) => tuple[2] === 0)
      .map((tuple: [number, number, number, string]) => ({ position: tuple[0], text: tuple[3] }));
    const matched = await resolveStudyRows(chapter, verse.k, words);
    expect(matched.length).toBeGreaterThan(0);
    const wrong = words.map((word: { position: number; text: string }) => ({ ...word, text: "different" }));
    expect(await resolveStudyRows(chapter, verse.k, wrong)).toEqual([]);
  });
  it("saves only on request, reads after a new offline instance, and removes only its named cache", async () => {
    const cache = cacheFixture();
    const reader = createStudyReader(fetcher);
    await reader.read(1);
    expect(cache.rows.size).toBe(0);
    await reader.save(1);
    expect(cache.rows.size).toBe(2);
    const offline = createStudyReader(vi.fn().mockRejectedValue(new Error("offline")));
    expect((await offline.read(1)).saved).toBe(true);
    await offline.remove();
    expect(cache.remove).toHaveBeenCalledWith(TAJWEED_CACHE);
    expect(cache.rows.size).toBe(0);
  });
  it("withholds corrupt cached/network bytes and preserves visit reading under storage denial", async () => {
    const cache = cacheFixture();
    const reader = createStudyReader(fetcher);
    await reader.save(1);
    for (const key of cache.rows.keys()) if (key.endsWith("1.json.gz")) cache.rows.set(key, new Response("bad"));
    await expect(createStudyReader(vi.fn().mockRejectedValue(new Error("offline"))).read(1)).rejects.toThrow();
    await expect(createStudyReader(vi.fn().mockResolvedValue(new Response("bad"))).read(1)).rejects.toThrow(
      "Untrusted",
    );
    vi.stubGlobal("caches", {
      open: async () => {
        throw new Error("denied");
      },
    });
    const visit = createStudyReader(fetcher);
    expect((await visit.read(1)).saved).toBe(false);
    await expect(visit.save(1)).rejects.toThrow("storage unavailable");
  });
  it("rejects substituted keys, unknown definitions, unsafe text and the accepted excluded occurrence", async () => {
    const { chapter } = await createStudyReader(fetcher).read(1);
    const key = Object.keys(chapter.ayahs)[0]!;
    const row = chapter.ayahs[key]![0]!;
    const rule = row.rules[0]!;
    const forged = structuredClone(chapter);
    forged.ayahs["9:0"] = forged.ayahs[key]!;
    expect(() => validateStudyChapter(forged, 1)).toThrow("Invalid study ayah");
    const unsafe = structuredClone(chapter);
    unsafe.definitions[rule.id]!.explanationAr = "<script>";
    expect(() => validateStudyChapter(unsafe, 1)).toThrow("Invalid study definition");
    const missing = structuredClone(chapter);
    delete missing.definitions[rule.id];
    expect(() => validateStudyChapter(missing, 1)).toThrow("Invalid study occurrence");
  });
  it("does not publish a chapter when its explicit save is cancelled during storage", async () => {
    const cache = cacheFixture();
    const reader = createStudyReader(fetcher);
    await reader.read(1);
    let release!: () => void;
    let entered!: () => void;
    const ready = new Promise<void>((resolve) => {
      entered = resolve;
    });
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const original = cache.store.put;
    cache.store.put = async (url, response) => {
      if (url.endsWith("manifest.json")) {
        entered();
        await gate;
      }
      await original(url, response);
    };
    const controller = new AbortController();
    const rejected = expect(reader.save(1, controller.signal)).rejects.toThrow("invalidated");
    await ready;
    controller.abort();
    release();
    await rejected;
    expect([...cache.rows.keys()].some((key) => key.endsWith("1.json.gz"))).toBe(false);
  });
  it("honours cancellation and rejects a streamed oversized manifest", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(createStudyReader(fetcher).read(1, controller.signal)).rejects.toThrow();
    await expect(
      createStudyReader(vi.fn().mockResolvedValue(new Response(new Uint8Array(64001)))).read(1),
    ).rejects.toThrow("size exceeded");
    await expect(resolveStudyRows({ ayahs: {} } as never, "1:1", [{ position: 2, text: "fixture" }])).rejects.toThrow(
      "Incomplete canonical word identity",
    );
  });

  it("promotes cached manifest and chapter bytes from the legacy r2.dev origin without fetching", async () => {
    const cache = cacheFixture();
    const manifestBytes = await readFile(`${root}/manifest.json`);
    const chapterBytes = await readFile(`${root}/1.json.gz`);
    await cache.store.put(
      `${LEGACY_MEDIA_ORIGIN}/tajweed/${TAJWEED_RELEASE}/manifest.json`,
      new Response(manifestBytes, { status: 200 }),
    );
    await cache.store.put(
      `${LEGACY_MEDIA_ORIGIN}/tajweed/${TAJWEED_RELEASE}/1.json.gz`,
      new Response(chapterBytes, { status: 200 }),
    );
    const network = vi.fn(() => {
      throw new Error("Should promote cached legacy tajweed files offline");
    });

    const reader = createStudyReader(network as unknown as typeof fetch, TAJWEED_BASE);
    const { chapter, saved } = await reader.read(1);

    expect(saved).toBe(true);
    expect(chapter.surah).toBe(1);
    expect(network).not.toHaveBeenCalled();
    expect(cache.rows.has(`${TAJWEED_BASE}${TAJWEED_RELEASE}/manifest.json`)).toBe(true);
    expect(cache.rows.has(`${TAJWEED_BASE}${TAJWEED_RELEASE}/1.json.gz`)).toBe(true);
  });
});
