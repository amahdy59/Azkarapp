import { afterEach, expect, it, vi } from "vitest";
import records from "./mushafAudio.data.json";
import { AUDIO_CACHE_NAME, cleanupStaleAudioDownloads } from "./audioOfflineCache";
import { AUDIO_CATALOG } from "./audioManifest";

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

it.each([false, true])(
  "retains all six Mushaf voices through an offline upgrade (copy failure: %s)",
  async (failCopy) => {
    const variants = records.find((record) => record.surah === 2)!.variants;
    expect(variants).toHaveLength(6);
    const urls = variants.map(
      (variant) => `https://media.wa-zaker.com/${variant.relativePath}?sha256=${variant.sha256}`,
    );
    const record = {
      assetId: "mushaf-surah-2",
      assetVersion: 1,
      manifestVersion: 1,
      variantIds: variants.map((variant) => variant.id),
      urls,
      byteSize: variants.reduce((sum, variant) => sum + variant.byteSize, 0),
      downloadedAt: "2026-12-01T00:00:00.000Z",
    };
    localStorage.setItem("azkar.audio-downloads.v1", JSON.stringify({ [record.assetId]: record }));
    // Small distinct sentinel bodies exercise copying, not codec/integrity validation.
    const source = new Map(urls.map((url, index) => [url, new Response(`voice-${index}`)]));
    const target = new Map<string, Response>();
    const fetcher = vi.fn(() => Promise.reject(new Error("offline")));
    vi.stubGlobal("fetch", fetcher);
    const remove = vi.fn(async () => true);
    let quotaFailure = failCopy;
    vi.stubGlobal("caches", {
      keys: async () => ["azkar-audio-v1", AUDIO_CACHE_NAME],
      open: async (name: string) => ({
        match: async (url: string) => (name === AUDIO_CACHE_NAME ? target : source).get(url)?.clone(),
        put: async (url: string, response: Response) => {
          if (quotaFailure && target.size === 2) throw new DOMException("Storage full", "QuotaExceededError");
          target.set(url, response.clone());
        },
      }),
      delete: remove,
    });
    await cleanupStaleAudioDownloads();
    if (failCopy) {
      expect(target.size).toBe(2);
      expect(remove).not.toHaveBeenCalled();
      expect(source.size).toBe(6);
      quotaFailure = false;
      await cleanupStaleAudioDownloads();
    }
    expect(remove).toHaveBeenCalledWith("azkar-audio-v1");
    expect([...target.keys()]).toEqual(urls);
    for (const [index, url] of urls.entries()) expect(await target.get(url)!.clone().text()).toBe(`voice-${index}`);
    expect(JSON.parse(localStorage.getItem("azkar.audio-downloads.v1")!)[record.assetId]).toEqual({
      ...record,
      manifestVersion: AUDIO_CATALOG.version,
    });
    expect(fetcher).not.toHaveBeenCalled();
  },
);
