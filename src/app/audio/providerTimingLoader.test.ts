import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import { Blob } from "node:buffer";
import { DecompressionStream } from "node:stream/web";
import { gunzipSync } from "node:zlib";
import { afterEach, expect, it, vi } from "vitest";
import { PROVIDER_TIMING_INDEX_SHA } from "./providerTimingIndex";
import { getQuranPlaybackCue } from "./quranTimings";
import type { ResolvedAudioSegment } from "./audioTypes";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});
function setup() {
  vi.stubGlobal("crypto", webcrypto);
  vi.stubGlobal("Blob", Blob);
  vi.stubGlobal("DecompressionStream", DecompressionStream);
  const fetcher = vi.fn(
    async (url: string) => new Response(readFileSync(`docs/audio/timing-assets/${url.split("/").pop()}`)),
  );
  vi.stubGlobal("fetch", fetcher);
  const index = JSON.parse(gunzipSync(readFileSync(`docs/audio/timing-assets/${PROVIDER_TIMING_INDEX_SHA}.bin`)));
  const [sha, annotationSha] = index.recordings[0];
  const data = JSON.parse(gunzipSync(readFileSync(`docs/audio/timing-assets/${annotationSha}.bin`)));
  const annotation = data.annotation;
  const first = annotation.wordOccurrences[0];
  const segment = {
    sha256: sha,
    variantId: data.variantIds[0],
    durationMs: annotation.durationMs,
    quranReference: {
      surah: Number(first.verseKey.split(":")[0]),
      ayahStart: 1,
      ayahEnd: Number(annotation.wordOccurrences.at(-1).verseKey.split(":")[1]),
    },
  } as ResolvedAudioSegment;
  return { fetcher, segment, first };
}
it("loads one bounded index and only the exact recording; cached words retain original media times", async () => {
  const { fetcher, segment, first } = setup();
  const { loadProviderQuranTiming } = await import("./providerTimingLoader");
  const signal = new AbortController().signal;
  const timing = await loadProviderQuranTiming(segment, signal);
  expect(timing?.reviewStatus).toBe("owner-preview");
  expect(timing?.reviewedBy).toBe("");
  expect(getQuranPlaybackCue(timing, (first.startMs + 1) / 1000).word).toMatchObject({
    verseKey: first.verseKey,
    position: first.position,
  });
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(await loadProviderQuranTiming(segment, signal)).toEqual(timing);
  expect(await loadProviderQuranTiming({ ...segment, variantId: "other-recording" }, signal)).toBeNull();
  expect(await loadProviderQuranTiming({ ...segment, durationMs: 1 }, signal)).toBeNull();
  expect(fetcher).toHaveBeenCalledTimes(2);
});
it("recovers from a corrupt/offline index and respects cancellation", async () => {
  const { fetcher, segment } = setup();
  fetcher.mockResolvedValueOnce(new Response("corrupt"));
  const { loadProviderQuranTiming } = await import("./providerTimingLoader");
  const signal = new AbortController().signal;
  expect(await loadProviderQuranTiming(segment, signal)).toBeNull();
  expect(await loadProviderQuranTiming(segment, signal)).not.toBeNull();
  const cancelled = new AbortController();
  cancelled.abort();
  expect(await loadProviderQuranTiming(segment, cancelled.signal)).toBeNull();
});
