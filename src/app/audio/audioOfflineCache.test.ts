import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import {
  cleanupStaleAudioDownloads,
  downloadAudioForZikrs,
  getAudioDownloadStatus,
  getDownloadedAudioSummary,
  getNativeCachedAudioUrl,
  prepareSavedAudioFile,
  removeDownloadedAudio,
  AUDIO_CACHE_NAME,
} from "./audioOfflineCache";
import { Capacitor } from "@capacitor/core";
import { DEFAULT_AUDIO_PREFERENCES } from "./audioPreferences";
import { ALL_AZKAR } from "../content/azkar";
import { AUDIO_CATALOG } from "./audioManifest";
import * as audioResolver from "./resolveAudioAsset";

const REGISTRY_KEY = "azkar.audio-downloads.v1";

/** Minimal Cache API stand-in; jsdom ships no `caches`. */
function installCaches() {
  const deleted: string[] = [];
  const cache = {
    put: vi.fn(async () => undefined),
    delete: vi.fn(async (url: string) => {
      deleted.push(url);
      return true;
    }),
  };
  Object.defineProperty(window, "caches", {
    configurable: true,
    writable: true,
    value: {
      open: vi.fn(async () => cache),
      keys: vi.fn(async () => []),
      delete: vi.fn(async () => true),
    },
  });
  return { cache, deleted };
}

/** Makes only writes fail, the way a quota-exhausted origin behaves. */
function makeStorageFull() {
  return vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
  });
}

describe("audio offline cache registry writes", () => {
  it("omits quarantined Arabic recordings without silently downloading English narration", async () => {
    installCaches();
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const catalog = structuredClone(AUDIO_CATALOG);
    const asset = catalog.assets["m-hm-96"]!;
    asset.defaultVoiceId = "english-george";
    asset.segments[0]!.variants.find((variant) => variant.voiceId === "abdullah-muhammad")!.reviewStatus = "rejected";
    const resolve = audioResolver.resolveAudioAsset;
    vi.spyOn(audioResolver, "resolveAudioAsset").mockImplementation((zikr) => resolve(zikr, { catalog }));
    try {
      const zikrs = ALL_AZKAR.filter((zikr) => ["m-hm-96", "e-hm-96"].includes(zikr.id));
      expect(zikrs).toHaveLength(2);
      await expect(downloadAudioForZikrs(zikrs, DEFAULT_AUDIO_PREFERENCES)).resolves.toEqual({
        assetCount: 0,
        byteSize: 0,
      });
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(window, "caches");
  });

  it("does not fail a completed download when the registry write is rejected", async () => {
    installCaches();
    const setItem = makeStorageFull();

    // The Cache API work has already succeeded by the time the registry is
    // written, so a full origin must not turn a good download into an error.
    await expect(downloadAudioForZikrs([], DEFAULT_AUDIO_PREFERENCES)).resolves.toEqual({ assetCount: 0, byteSize: 0 });
    expect(setItem).toHaveBeenCalled();
  });

  it("does not fail a removal when the registry write is rejected", async () => {
    window.localStorage.setItem(
      REGISTRY_KEY,
      JSON.stringify({
        "asset-1": {
          assetId: "asset-1",
          assetVersion: 1,
          manifestVersion: 1,
          variantIds: ["v1"],
          urls: ["https://example.test/a.opus"],
          byteSize: 10,
          downloadedAt: "2026-01-01T00:00:00.000Z",
        },
      }),
    );
    const { deleted } = installCaches();
    makeStorageFull();

    await expect(removeDownloadedAudio(["asset-1"])).resolves.toBeUndefined();
    // The cached bytes are genuinely gone; only the bookkeeping was lost.
    expect(deleted).toEqual(["https://example.test/a.opus"]);
  });

  it("reports an empty summary when the stored registry is unreadable", () => {
    window.localStorage.setItem(REGISTRY_KEY, "{ not json");

    expect(getDownloadedAudioSummary()).toEqual({ assetCount: 0, byteSize: 0 });
  });

  it("retains the source cache when migration fails so maintenance can retry", async () => {
    const asset = Object.values(AUDIO_CATALOG.assets)[0]!;
    window.localStorage.setItem(
      REGISTRY_KEY,
      JSON.stringify({
        [asset.id]: {
          assetId: asset.id,
          assetVersion: asset.version,
          manifestVersion: 1,
          variantIds: ["v1"],
          urls: ["https://example.test/valid.opus"],
          byteSize: 100,
          downloadedAt: "2026-01-01T00:00:00.000Z",
        },
      }),
    );
    const active = {
      match: vi.fn(async () => undefined),
      put: vi.fn(async () => {
        throw new DOMException("Storage full", "QuotaExceededError");
      }),
    };
    const old = { match: vi.fn(async () => new Response("valid")) };
    const remove = vi.fn(async () => true);
    vi.stubGlobal("caches", {
      open: vi.fn(async (name: string) => (name === AUDIO_CACHE_NAME ? active : old)),
      keys: vi.fn(async () => ["azkar-audio-v1", AUDIO_CACHE_NAME]),
      delete: remove,
    });
    try {
      await cleanupStaleAudioDownloads();
      expect(active.put).toHaveBeenCalled();
      expect(remove).not.toHaveBeenCalled();
      expect(getDownloadedAudioSummary().assetCount).toBe(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("migrates valid recordings across manifest versions and only deletes truly stale assets", async () => {
    const validAssetId = Object.keys(AUDIO_CATALOG.assets)[0]!;
    const validAsset = AUDIO_CATALOG.assets[validAssetId]!;
    const staleAssetId = "nonexistent-asset";

    window.localStorage.setItem(
      REGISTRY_KEY,
      JSON.stringify({
        [validAssetId]: {
          assetId: validAssetId,
          assetVersion: validAsset.version,
          manifestVersion: 1, // older manifest version
          variantIds: ["v1"],
          urls: ["https://example.test/valid.opus"],
          byteSize: 100,
          downloadedAt: "2026-01-01T00:00:00.000Z",
        },
        [staleAssetId]: {
          assetId: staleAssetId,
          assetVersion: 1,
          manifestVersion: 1,
          variantIds: ["v2"],
          urls: ["https://example.test/stale.opus"],
          byteSize: 50,
          downloadedAt: "2026-01-01T00:00:00.000Z",
        },
      }),
    );

    const oldCacheStored = new Map<string, Response>([
      ["https://example.test/valid.opus", new Response("valid")],
      ["https://example.test/stale.opus", new Response("stale")],
    ]);
    const activeCacheStored = new Map<string, Response>();
    const deletedCaches: string[] = [];

    const oldCache = {
      match: vi.fn(async (url: string) => oldCacheStored.get(url)),
      delete: vi.fn(async (url: string) => {
        oldCacheStored.delete(url);
        return true;
      }),
    };
    const activeCache = {
      match: vi.fn(async (url: string) => activeCacheStored.get(url)),
      put: vi.fn(async (url: string, res: Response) => {
        activeCacheStored.set(url, res);
      }),
      delete: vi.fn(async (url: string) => {
        activeCacheStored.delete(url);
        return true;
      }),
    };

    Object.defineProperty(window, "caches", {
      configurable: true,
      writable: true,
      value: {
        open: vi.fn(async (name: string) => (name === AUDIO_CACHE_NAME ? activeCache : oldCache)),
        keys: vi.fn(async () => ["azkar-audio-v1", AUDIO_CACHE_NAME]),
        delete: vi.fn(async (name: string) => {
          deletedCaches.push(name);
          return true;
        }),
      },
    });

    await cleanupStaleAudioDownloads();

    // 1. Valid file was migrated from older cache to active cache
    expect(activeCache.put).toHaveBeenCalledWith("https://example.test/valid.opus", expect.anything());

    // 2. Old cache was deleted
    expect(deletedCaches).toEqual(["azkar-audio-v1"]);

    // 3. Registry kept the valid asset and bumped its manifestVersion to current
    const updatedRegistry = JSON.parse(window.localStorage.getItem(REGISTRY_KEY) ?? "{}");
    expect(updatedRegistry[validAssetId]).toBeDefined();
    expect(updatedRegistry[validAssetId].manifestVersion).toBe(AUDIO_CATALOG.version);

    // 4. Stale asset was removed from registry
    expect(updatedRegistry[staleAssetId]).toBeUndefined();
  });

  it("keeps every saved voice of an unchanged asset when a catalogue gains another variant", async () => {
    const asset = AUDIO_CATALOG.assets["wu-hm-3"]!;
    const urls = ["https://audio.test/original.mp3?sha256=original", "https://audio.test/other.mp3?sha256=other"];
    const record = {
      assetId: asset.id,
      assetVersion: asset.version,
      manifestVersion: 1,
      variantIds: ["original", "other"],
      urls,
      byteSize: 6,
      downloadedAt: "2026-11-25T00:00:00.000Z",
    };
    localStorage.setItem(REGISTRY_KEY, JSON.stringify({ [asset.id]: record }));
    const originalFiles = new Map(urls.map((url) => [url, new Response(new Uint8Array([1, 2, 3]))]));
    const currentFiles = new Map<string, Response>();
    const deleteCache = vi.fn(async () => true);
    const deleteFile = vi.fn(async () => true);
    Object.defineProperty(window, "caches", {
      configurable: true,
      value: {
        keys: async () => ["azkar-audio-v1", AUDIO_CACHE_NAME],
        open: async (name: string) => ({
          match: async (url: string) => (name === AUDIO_CACHE_NAME ? currentFiles : originalFiles).get(url)?.clone(),
          put: async (url: string, response: Response) => {
            currentFiles.set(url, response);
          },
          delete: deleteFile,
        }),
        delete: deleteCache,
      },
    });
    const variants = asset.segments[0]!.variants;
    variants.push({ ...variants[0]!, id: "pending-added-voice", voiceId: "added-voice", reviewStatus: "pending" });
    try {
      await cleanupStaleAudioDownloads();
      expect([...currentFiles.keys()]).toEqual(urls);
      expect(deleteFile).not.toHaveBeenCalled();
      expect(JSON.parse(localStorage.getItem(REGISTRY_KEY)!)[asset.id]).toEqual({
        ...record,
        manifestVersion: AUDIO_CATALOG.version,
      });
      expect(deleteCache).toHaveBeenCalledWith("azkar-audio-v1");
    } finally {
      variants.pop();
    }
  });

  it("keeps browser playback on the hosted URL rather than creating a Blob URL", async () => {
    installCaches();
    const createObjectUrl = vi.spyOn(URL, "createObjectURL");

    await expect(getNativeCachedAudioUrl("https://audio.example.test/recording.mp3")).resolves.toBeNull();
    expect(createObjectUrl).not.toHaveBeenCalled();
  });

  it("creates an Android playback URL from the downloaded cache response", async () => {
    const match = vi.fn(async () => new Response(new Uint8Array([1, 2, 3]), { status: 200 }));
    Object.defineProperty(window, "caches", {
      configurable: true,
      value: { open: vi.fn(async () => ({ match })) },
    });
    vi.spyOn(Capacitor, "isNativePlatform").mockReturnValue(true);
    vi.spyOn(Capacitor, "getPlatform").mockReturnValue("android");
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:cached-recording");

    await expect(getNativeCachedAudioUrl("https://audio.example.test/recording.mp3")).resolves.toBe(
      "blob:cached-recording",
    );
    expect(match).toHaveBeenCalledWith("https://audio.example.test/recording.mp3");
  });

  it("verifies and promotes cached legacy r2.dev recordings by SHA-256 without re-downloading", async () => {
    const payload = new TextEncoder().encode("cached-mp3-bytes");
    const digest = await webcrypto.subtle.digest("SHA-256", payload);
    const sha256 = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");

    const zikr = ALL_AZKAR.find((item) => item.id === "wu-hm-3")!;
    const catalog = structuredClone(AUDIO_CATALOG);
    const asset = catalog.assets["wu-hm-3"]!;
    const variant = asset.segments[0]!.variants[0]!;
    variant.mimeType = "audio/mpeg";
    variant.byteSize = payload.byteLength;
    variant.sha256 = sha256;
    variant.relativePath = `audio/devotional/wu-hm-3/${variant.voiceId}/${sha256}.mp3`;

    const resolve = audioResolver.resolveAudioAsset;
    vi.spyOn(audioResolver, "resolveAudioAsset").mockImplementation((target, options) =>
      resolve(target, { ...options, catalog, baseUrl: "https://media.wa-zaker.com" }),
    );
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    const legacyUrl = `https://pub-6e537fd865454e599c23a2bcfc22136e.r2.dev/dua/wu-hm-3/abdullah-muhammad/v1/wu-hm-3.mp3?sha256=${sha256}`;
    const canonicalUrl = `https://media.wa-zaker.com/${variant.relativePath}?sha256=${sha256}`;
    const stored = new Map<string, Response>([
      [
        legacyUrl,
        new Response(payload, {
          status: 200,
          headers: { "content-type": "audio/mpeg", "content-length": String(payload.byteLength) },
        }),
      ],
    ]);
    const activeCache = {
      keys: vi.fn(async () => [...stored.keys()].map((url) => ({ url }) as Request)),
      match: vi.fn(async (url: string) => stored.get(url)?.clone()),
      put: vi.fn(async (url: string, res: Response) => {
        stored.set(url, res);
      }),
      delete: vi.fn(async (url: string) => stored.delete(url)),
    };
    Object.defineProperty(window, "caches", {
      configurable: true,
      writable: true,
      value: {
        open: vi.fn(async () => activeCache),
        keys: vi.fn(async () => [AUDIO_CACHE_NAME]),
        delete: vi.fn(async () => true),
      },
    });
    localStorage.setItem(
      REGISTRY_KEY,
      JSON.stringify({
        [asset.id]: {
          assetId: asset.id,
          assetVersion: asset.version,
          manifestVersion: catalog.version,
          variantIds: [variant.id],
          urls: [legacyUrl],
          byteSize: payload.byteLength,
          downloadedAt: "2026-12-01T00:00:00.000Z",
        },
      }),
    );

    const beforePromotionExport = await prepareSavedAudioFile([zikr], DEFAULT_AUDIO_PREFERENCES, variant.id);
    expect(beforePromotionExport.size).toBe(payload.byteLength);

    const status = await getAudioDownloadStatus([zikr], DEFAULT_AUDIO_PREFERENCES);
    expect(status.completed).toBe(1);
    expect(status.total).toBe(1);
    expect(status.remainingBytes).toBe(0);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(stored.has(canonicalUrl)).toBe(true);
    expect(stored.has(legacyUrl)).toBe(false);
    expect(JSON.parse(localStorage.getItem(REGISTRY_KEY)!)[asset.id].urls).toEqual([canonicalUrl]);
  });

  it("promotes legacy URLs inside the active audio cache during cleanup maintenance", async () => {
    const zikr = ALL_AZKAR.find((item) => item.id === "wu-hm-3")!;
    const resolved = audioResolver.resolveAudioAsset(zikr);
    if (!resolved.available) throw new Error(resolved.reason);
    const segment = Object.values(resolved.segmentsByVoice).flat()[0]!;
    const legacyUrl = `https://pub-6e537fd865454e599c23a2bcfc22136e.r2.dev/dua/wu-hm-3/abdullah-muhammad/v1/wu-hm-3.mp3?sha256=${segment.sha256}`;
    const stored = new Map<string, Response>([[legacyUrl, new Response(new Uint8Array([1, 2, 3]), { status: 200 })]]);

    localStorage.setItem(
      REGISTRY_KEY,
      JSON.stringify({
        [resolved.asset.id]: {
          assetId: resolved.asset.id,
          assetVersion: resolved.asset.version,
          manifestVersion: AUDIO_CATALOG.version,
          variantIds: [segment.variantId],
          urls: [legacyUrl],
          byteSize: 3,
          downloadedAt: "2026-12-01T00:00:00.000Z",
        },
      }),
    );
    const activeCache = {
      match: vi.fn(async (url: string) => stored.get(url)?.clone()),
      put: vi.fn(async (url: string, res: Response) => {
        stored.set(url, res);
      }),
      delete: vi.fn(async (url: string) => stored.delete(url)),
    };
    Object.defineProperty(window, "caches", {
      configurable: true,
      writable: true,
      value: {
        open: vi.fn(async () => activeCache),
        keys: vi.fn(async () => [AUDIO_CACHE_NAME]),
        delete: vi.fn(async () => true),
      },
    });

    await cleanupStaleAudioDownloads();

    expect(stored.has(segment.url)).toBe(true);
    expect(stored.has(legacyUrl)).toBe(false);
    expect(JSON.parse(localStorage.getItem(REGISTRY_KEY)!)[resolved.asset.id].urls).toEqual([segment.url]);
  });
});
