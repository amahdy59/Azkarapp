import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFile } from "node:fs/promises";
import { webcrypto } from "node:crypto";
import { Blob } from "node:buffer";
import { adjacentAyahKey, createTafsirReader, parseAyahKey, validateChapter, validateManifest } from "./tafsir";
import { TAFSIR_RELEASE } from "./tafsirAnchor";

const root = `docs/external-sources/tafsir-muyassar/${TAFSIR_RELEASE}`;
beforeEach(() => {
  vi.stubGlobal("crypto", webcrypto);
  vi.stubGlobal("Blob", Blob);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const fixtureFetch = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
  init?.signal?.throwIfAborted();
  const name = String(url).split("/").at(-1)!;
  const bytes = await readFile(`${root}/${name}`);
  return new Response(new Uint8Array(bytes).buffer);
});

describe("verified attributed tafsir reading", () => {
  it("bounds a stalled request and exposes a recoverable timeout", async () => {
    vi.useFakeTimers();
    const reader = createTafsirReader(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init!.signal!.addEventListener("abort", () => reject(init!.signal!.reason));
        }),
    );
    const pending = reader.read("1:1");
    const rejected = expect(pending).rejects.toThrow("timed out");
    await vi.advanceTimersByTimeAsync(20000);
    await rejected;
  });

  it("requests only the selected chapter and reuses bounded memory without changing source strings", async () => {
    fixtureFetch.mockClear();
    const reader = createTafsirReader(fixtureFetch);
    const first = await reader.read("1:1");
    const last = await reader.read("1:7");
    expect(first.entry[0]).toBe("1:1");
    expect(last.entry[0]).toBe("1:7");
    expect(first.source.key).toBe("arabic_moyassar");
    expect(first.source.version).toBe("1.0.1");
    expect(fixtureFetch).toHaveBeenCalledTimes(2);
    expect(fixtureFetch.mock.calls.map(([url]) => String(url).split("/").at(-1))).toEqual([
      "manifest.json",
      "1.json.gz",
    ]);
  });
  it("rejects an unapproved manifest or corrupt chapter before displaying it", async () => {
    const badManifest = createTafsirReader(async () => new Response("{}"));
    await expect(badManifest.read("1:1")).rejects.toThrow("Unapproved tafsir manifest");
    const corrupt = createTafsirReader(async (url, init) =>
      String(url).endsWith("manifest.json") ? fixtureFetch(url, init) : new Response(new Uint8Array(5).buffer),
    );
    await expect(corrupt.read("1:1")).rejects.toThrow("Tafsir checksum mismatch");
  });
  it("rejects unsuccessful, oversized and interrupted acquisition", async () => {
    await expect(createTafsirReader(async () => new Response("", { status: 404 })).read("1:1")).rejects.toThrow();
    await expect(createTafsirReader(async () => new Response("x".repeat(65537))).read("1:1")).rejects.toThrow(
      "Oversized",
    );
    const controller = new AbortController();
    controller.abort();
    await expect(createTafsirReader(fixtureFetch).read("1:1", controller.signal)).rejects.toThrow();
  });
  it("validates counts, requested keys, complete strings and untrusted markup independently of HTTP success", async () => {
    const manifest = validateManifest(JSON.parse(await readFile(`${root}/manifest.json`, "utf8")));
    expect(() => validateManifest({ ...manifest, releaseId: "unreviewed" })).toThrow();
    expect(() => validateManifest({ ...manifest, chapters: manifest.chapters.slice(1) })).toThrow();
    const reader = createTafsirReader(fixtureFetch);
    const { chapter } = await reader.acquire(manifest, 1);
    expect(() => validateChapter({ ...chapter, surah: 2 }, manifest, 1)).toThrow();
    for (const changed of [
      ["9:0", "1", "fixture", null],
      ["1:1", "1", "", null],
      ["1:1", "1", "<b>fixture</b>", null],
    ]) {
      expect(() =>
        validateChapter({ ...chapter, entries: [changed, ...chapter.entries.slice(1)] }, manifest, 1),
      ).toThrow();
    }
  });
  it("handles canonical beginning/end, surah transitions and invalid requests", () => {
    expect(adjacentAyahKey("1:1", -1)).toBeNull();
    expect(adjacentAyahKey("1:7", 1)).toBe("2:1");
    expect(adjacentAyahKey("9:1", -1)).toBe("8:75");
    expect(adjacentAyahKey("114:6", 1)).toBeNull();
    for (const key of ["9:0", "1:8", "01:1", "115:1", "2:NaN"]) expect(() => parseAyahKey(key)).toThrow();
  });
});
