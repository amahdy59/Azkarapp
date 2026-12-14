import { createHash, webcrypto } from "node:crypto";
import { gzipSync } from "node:zlib";
import { Blob } from "node:buffer";
import { DecompressionStream } from "node:stream/web";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { waitFor } from "@testing-library/react";
import { learningCatalogue, learningEditions } from "./catalogue";
import {
  fetchLearningAsset,
  learningAssetUrl,
  learningOfflineStatus,
  removeLearningDownload,
  validateLearningPack,
  loadLearningPack,
} from "./learningAssets";
import { cancelLearningDownload, getLearningDownload, startLearningDownload } from "./learningDownloads";
import type { LearningAsset, LearningResource } from "./types";

const bytes = new TextEncoder().encode("Original Arabic content · نَصٌّ");
const digest = createHash("sha256").update(bytes).digest("hex");
const asset: LearningAsset = { path: `${digest}.bin`, sha256: digest, bytes: bytes.length, mime: "application/gzip" };
const resource: LearningResource = { ...learningCatalogue("en")[0]!, pack: asset, images: [] };
let stored: Map<string, Response>;
let network: ReturnType<typeof vi.fn>;
let cache: {
  match: ReturnType<typeof vi.fn>;
  put: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  keys: ReturnType<typeof vi.fn>;
};

beforeEach(() => {
  vi.stubEnv("DEV", true);
  window.dispatchEvent(new Event("pageshow"));
  stored = new Map();
  cache = {
    match: vi.fn(async (url: string | Request) => stored.get(typeof url === "string" ? url : url.url)?.clone()),
    put: vi.fn(async (url: string, response: Response) => {
      stored.set(url, response.clone());
    }),
    delete: vi.fn(async (url: string | Request) => stored.delete(typeof url === "string" ? url : url.url)),
    keys: vi.fn(async () => [...stored.keys()].map((url) => new Request(url))),
  };
  vi.stubGlobal("crypto", webcrypto);
  vi.stubGlobal("caches", { open: async () => cache });
  network = vi.fn(async () => new Response(bytes));
  vi.stubGlobal("fetch", network);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("verified learning downloads", () => {
  it("keeps a verified earlier saved edition readable when an update is unavailable, and removes it only on request", async () => {
    vi.stubGlobal("Blob", Blob);
    vi.stubGlobal("DecompressionStream", DecompressionStream);
    const pack = {
      schema: 1,
      resourceId: resource.id,
      language: "ar",
      units: [
        {
          id: "p-14",
          title: "Saved section",
          sourcePage: 14,
          text: "نَصٌّ مَحْفُوظٌ",
          nodes: [{ tag: "p", children: ["نَصٌّ مَحْفُوظٌ"] }],
        },
      ],
      contents: [{ unitId: "p-14", title: "Saved section" }],
    };
    const previousBytes = gzipSync(JSON.stringify(pack));
    const sha256 = createHash("sha256").update(previousBytes).digest("hex");
    const previous = { path: `${sha256}.bin`, sha256, bytes: previousBytes.length, mime: "application/gzip" };
    const migrated = { ...resource, previousPacks: [previous] };
    const url = learningAssetUrl(previous);
    stored.set(url, new Response(previousBytes));
    network.mockRejectedValue(new Error("offline"));
    const loaded = await loadLearningPack(migrated);
    expect(loaded.previousEdition).toBe(true);
    expect(loaded.units).toEqual(pack.units);
    expect(network).toHaveBeenCalledTimes(1);
    expect(network.mock.calls[0]![0]).toBe(learningAssetUrl(resource.pack));
    expect(await learningOfflineStatus(migrated)).toMatchObject({
      complete: false,
      savedFiles: 0,
      previousEdition: true,
    });
    const aborted = new AbortController();
    aborted.abort();
    await expect(loadLearningPack(migrated, aborted.signal)).rejects.toThrow();
    expect(stored.has(url)).toBe(true);
    await removeLearningDownload(migrated);
    expect(stored.has(url)).toBe(false);
    stored.set(url, new Response(new Uint8Array(previousBytes.length)));
    await expect(loadLearningPack(migrated)).rejects.toThrow("offline");
    expect(stored.has(url)).toBe(false);
  });
  it("rejects an unlisted or withheld edition before loading or saving any asset", async () => {
    vi.stubEnv("DEV", false);
    vi.stubGlobal("__LEARNING_REVIEW__", false);
    const unavailable = {
      ...resource,
      language: "fr" as unknown as "en",
    };
    await expect(loadLearningPack(unavailable)).rejects.toThrow("unavailable");
    await startLearningDownload(unavailable);
    expect(getLearningDownload()?.phase).toBe("failed");
    expect(network).not.toHaveBeenCalled();
    expect(stored.size).toBe(0);
  });
  it("defers cache eviction while the document closes, then rejects and removes corrupt bytes on the next active check", async () => {
    stored.set(learningAssetUrl(asset), new Response(new Uint8Array(bytes.length)));
    window.dispatchEvent(new Event("pagehide"));
    expect((await learningOfflineStatus(resource)).complete).toBe(false);
    expect(stored.size).toBe(1);
    window.dispatchEvent(new Event("pageshow"));
    expect((await learningOfflineStatus(resource)).complete).toBe(false);
    expect(stored.size).toBe(0);
  });
  it("does not erase saved bytes after an interrupted cache-body read", async () => {
    stored.set(learningAssetUrl(asset), new Response(bytes));
    cache.match.mockImplementationOnce(
      async () =>
        new Response(
          new ReadableStream({
            start(controller) {
              controller.error(new DOMException("Page unloaded", "AbortError"));
            },
          }),
        ),
    );
    expect((await learningOfflineStatus(resource)).complete).toBe(false);
    expect(cache.delete).not.toHaveBeenCalled();
    expect((await learningOfflineStatus(resource)).complete).toBe(true);
  });
  it("preserves shared illustrations and the other saved language when removing one edition", async () => {
    const english = learningEditions("en").find((item) => item.language === "en")!;
    const arabic = learningCatalogue("en").find((item) => item.id === english.id)!;
    const sharedImage = english.images.find((image) => arabic.images.some((other) => other.path === image.path))!;
    expect(sharedImage).toBeDefined();
    stored.set(learningAssetUrl(arabic.pack), new Response("arabic"));
    stored.set(
      learningAssetUrl(english.pack),
      new Response("english", { headers: { "X-Learning-Resource": "dalil-al-mutamir:en" } }),
    );
    stored.set(
      learningAssetUrl(sharedImage),
      new Response("image", { headers: { "X-Learning-Resource": "dalil-al-mutamir:en" } }),
    );
    await removeLearningDownload(english);
    expect(stored.has(learningAssetUrl(arabic.pack))).toBe(true);
    expect(stored.has(learningAssetUrl(sharedImage))).toBe(true);
    expect(stored.has(learningAssetUrl(english.pack))).toBe(false);
  });

  it("retains photos needed by a previously saved hidden edition when removing the public edition", async () => {
    const all = learningEditions("en");
    const english = all.find((item) => item.language === "en")!;
    const arabic = all.find((item) => item.id === english.id && item.language === "ar")!;
    const image = english.images[0]!;
    stored.set(learningAssetUrl(english.pack), new Response("saved review pack"));
    stored.set(learningAssetUrl(arabic.pack), new Response("saved public pack"));
    stored.set(
      learningAssetUrl(image),
      new Response("shared image", { headers: { "X-Learning-Resource": arabic.id } }),
    );
    vi.stubEnv("DEV", false);
    vi.stubGlobal("__LEARNING_REVIEW__", false);
    await removeLearningDownload(arabic);
    expect(stored.has(learningAssetUrl(english.pack))).toBe(true);
    expect(stored.has(learningAssetUrl(image))).toBe(true);
    expect(stored.has(learningAssetUrl(arabic.pack))).toBe(false);
  });
  it("rejects modified network bytes and reuses only verified cached bytes", async () => {
    network.mockResolvedValueOnce(new Response("Wrong bytes"));
    await expect(fetchLearningAsset(asset)).rejects.toThrow("size mismatch");
    expect(stored.size).toBe(0);
    await fetchLearningAsset(asset);
    network.mockRejectedValue(new Error("Offline"));
    expect(Array.from(new Uint8Array(await fetchLearningAsset(asset)))).toEqual(Array.from(bytes));
    expect(network).toHaveBeenCalledTimes(2);
    expect((await learningOfflineStatus(resource)).complete).toBe(true);
  });

  it("detects corruption and eviction instead of retaining a stale ready flag", async () => {
    await fetchLearningAsset(asset);
    stored.set(learningAssetUrl(asset), new Response(new Uint8Array(bytes.length)));
    expect((await learningOfflineStatus(resource)).complete).toBe(false);
    expect(stored.size).toBe(0);
    await fetchLearningAsset(asset);
    stored.clear();
    expect((await learningOfflineStatus(resource)).savedFiles).toBe(0);
  });

  it("keeps online reading usable when cache access or writes fail", async () => {
    cache.put.mockRejectedValue(new Error("Quota"));
    expect((await fetchLearningAsset(asset)).byteLength).toBe(bytes.length);
    vi.stubGlobal("caches", {
      open: async () => {
        throw new Error("Denied");
      },
    });
    expect((await fetchLearningAsset(asset)).byteLength).toBe(bytes.length);
    expect((await learningOfflineStatus(resource)).available).toBe(false);
  });

  it("does not resurrect removed downloads from an in-flight request", async () => {
    let finish!: (response: Response) => void;
    network.mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
    const request = fetchLearningAsset(asset);
    await waitFor(() => expect(network).toHaveBeenCalled());
    await removeLearningDownload(resource);
    finish(new Response(bytes));
    await request;
    expect(stored.size).toBe(0);
  });

  it("removes previous versions of one book while retaining other books", async () => {
    const oldUrl = "http://localhost/old-book-version.bin";
    const otherUrl = "http://localhost/other-book.bin";
    stored.set(oldUrl, new Response(bytes, { headers: { "X-Learning-Resource": resource.id } }));
    stored.set(otherUrl, new Response(bytes, { headers: { "X-Learning-Resource": "dalil-al-mutamir" } }));
    await fetchLearningAsset(asset, undefined, true, resource.id);
    await removeLearningDownload(resource);
    expect([...stored.keys()]).toEqual([otherUrl]);
  });

  it("cancels, retains verified files, and retries the remaining files", async () => {
    const image = { ...asset, path: `${digest}.jpeg`, mime: "image/jpeg" };
    const illustrated = { ...resource, images: [image] };
    network.mockResolvedValueOnce(new Response(bytes)).mockImplementationOnce(
      (_url: string, options: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          options.signal.addEventListener("abort", () => reject(new DOMException("Cancelled", "AbortError")));
        }),
    );
    const request = startLearningDownload(illustrated);
    await waitFor(() => expect(network).toHaveBeenCalledTimes(2));
    cancelLearningDownload();
    await request;
    expect(getLearningDownload()?.phase).toBe("cancelled");
    expect((await learningOfflineStatus(illustrated)).savedFiles).toBe(1);
    network.mockResolvedValue(new Response(bytes));
    await startLearningDownload(illustrated);
    expect(getLearningDownload()?.phase).toBe("ready");
    expect(network).toHaveBeenCalledTimes(3);
  });

  it("accepts native semantic data and rejects executable or mismatched publications", () => {
    const pack = {
      schema: 1,
      resourceId: resource.id,
      language: "ar",
      units: [{ id: "p-1", title: "Title", sourcePage: 1, text: "نص", nodes: [{ tag: "p", children: ["نص"] }] }],
      contents: [{ unitId: "p-1", title: "Title" }],
    };
    expect(validateLearningPack(pack, resource)).toBe(pack);
    expect(() => validateLearningPack({ ...pack, language: "en" }, resource)).toThrow();
    expect(() =>
      validateLearningPack(
        { ...pack, units: [{ ...pack.units[0], nodes: [{ tag: "a", href: "javascript:bad", children: ["bad"] }] }] },
        resource,
      ),
    ).toThrow();
    expect(() => validateLearningPack({ ...pack, resourceId: "other" }, resource)).toThrow();
    expect(() =>
      validateLearningPack(
        { ...pack, units: [{ ...pack.units[0], nodes: [{ tag: "script", children: ["bad"] }] }] },
        resource,
      ),
    ).toThrow();
    expect(() =>
      validateLearningPack({ ...pack, contents: [{ unitId: "p-99", title: "Broken" }] }, resource),
    ).toThrow();
  });

  it("keeps previously published progress snapshots immutable", async () => {
    const request = startLearningDownload(resource);
    const initial = getLearningDownload();
    expect(initial?.completed).toBe(0);
    await request;
    expect(initial?.completed).toBe(0);
    expect(getLearningDownload()).toMatchObject({ phase: "ready", completed: 1, total: 1 });
  });

  it("checks space only for missing files and begins resumed progress at the verified count", async () => {
    const image = { ...asset, path: `${digest}.jpeg`, mime: "image/jpeg" };
    const illustrated = { ...resource, images: [image] };
    await fetchLearningAsset(asset);
    network.mockClear();
    // Enough space for the remaining image, but not another complete copy.
    vi.stubGlobal("navigator", { storage: { estimate: async () => ({ quota: bytes.length * 1.2, usage: 0 }) } });
    let finish!: (response: Response) => void;
    network.mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
    const request = startLearningDownload(illustrated);
    await waitFor(() => expect(network).toHaveBeenCalledOnce());
    expect(getLearningDownload()).toMatchObject({ phase: "saving", checking: false, completed: 1, total: 2 });
    expect(network.mock.calls[0][0]).toBe(learningAssetUrl(image));
    finish(new Response(bytes));
    await request;
    expect(getLearningDownload()).toMatchObject({ phase: "ready", completed: 2 });
  });

  it("can verify a fully saved book with no free space and no network", async () => {
    await fetchLearningAsset(asset);
    vi.stubGlobal("navigator", { storage: { estimate: async () => ({ quota: 0, usage: 0 }) } });
    network.mockClear();
    network.mockRejectedValue(new Error("Offline"));
    await startLearningDownload(resource);
    expect(getLearningDownload()).toMatchObject({ phase: "ready", completed: 1 });
    expect(network).not.toHaveBeenCalled();
  });

  it("keeps retained files when remaining space is insufficient, then resumes after recovery", async () => {
    const illustrated = { ...resource, images: [{ ...asset, path: `${digest}.jpeg`, mime: "image/jpeg" }] };
    await fetchLearningAsset(asset);
    const estimate = vi.fn().mockResolvedValue({ quota: 0, usage: 0 });
    vi.stubGlobal("navigator", { storage: { estimate } });
    network.mockClear();
    await startLearningDownload(illustrated);
    expect(getLearningDownload()).toMatchObject({ phase: "failed", failure: "space", completed: 1 });
    expect(network).not.toHaveBeenCalled();
    expect((await learningOfflineStatus(illustrated)).savedFiles).toBe(1);
    estimate.mockResolvedValue({ quota: bytes.length * 2, usage: 0 });
    await startLearningDownload(illustrated);
    expect(getLearningDownload()).toMatchObject({ phase: "ready", completed: 2 });
    expect(network).toHaveBeenCalledOnce();
  });

  it("reports storage failure without claiming uncached transfers were saved", async () => {
    cache.put.mockRejectedValue(new DOMException("Quota", "QuotaExceededError"));
    await startLearningDownload(resource);
    expect(getLearningDownload()).toMatchObject({ phase: "failed", failure: "storage", completed: 0 });
    cache.put.mockImplementation(async (url: string, response: Response) => {
      stored.set(url, response.clone());
    });
    await startLearningDownload(resource);
    expect(getLearningDownload()).toMatchObject({ phase: "ready", completed: 1 });
  });

  it("cancels during the initial cache check without starting a transfer", async () => {
    const request = startLearningDownload(resource);
    expect(getLearningDownload()).toMatchObject({ phase: "saving", checking: true });
    cancelLearningDownload();
    await request;
    expect(getLearningDownload()).toMatchObject({ phase: "cancelled", checking: false });
    expect(network).not.toHaveBeenCalled();
  });

  it("keeps verified text after a network failure and fetches only the missing image on retry", async () => {
    const illustrated = { ...resource, images: [{ ...asset, path: `${digest}.jpeg`, mime: "image/jpeg" }] };
    network.mockResolvedValueOnce(new Response(bytes)).mockRejectedValueOnce(new Error("Offline"));
    await startLearningDownload(illustrated);
    expect(getLearningDownload()).toMatchObject({ phase: "failed", completed: 1 });
    expect((await learningOfflineStatus(illustrated)).textSaved).toBe(true);
    network.mockResolvedValue(new Response(bytes));
    await startLearningDownload(illustrated);
    expect(getLearningDownload()).toMatchObject({ phase: "ready", completed: 2 });
    expect(network).toHaveBeenCalledTimes(3);
  });
});
