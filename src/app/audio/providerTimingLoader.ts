import type { ResolvedAudioSegment } from "./audioTypes";
import { resolveQuranTiming, type QuranTimingAnnotation } from "./quranTimings";
import { PROVIDER_TIMING_INDEX_SHA } from "./providerTimingIndex";

import { readOptionalAudioResource } from "./optionalAudioResource";
let indexPromise: Promise<{ version: number; recordings: [string, string][] } | null> | undefined;
interface ProviderTimingData {
  version: number;
  annotation: QuranTimingAnnotation;
  variantIds: string[];
}
const cached = new Map<string, ProviderTimingData>();
const pending = new Map<string, Promise<ProviderTimingData | null>>();

/** Optional immutable data shares the existing offline timing cache. Neither
 * the index nor recording annotations enter app startup or bulk precache. */
const readResource = readOptionalAudioResource;

export async function loadProviderQuranTiming(segment: ResolvedAudioSegment, signal: AbortSignal, cacheOnly = false) {
  if (!segment.sha256 || signal.aborted) return null;
  try {
    // The shared tiny index is independent of any one subscriber's abort.
    if (!cacheOnly)
      indexPromise ??= readResource(PROVIDER_TIMING_INDEX_SHA)
        .then((value) => value as { version: number; recordings: [string, string][] } | null)
        .catch(() => null);
    const index = cacheOnly
      ? ((await readResource(PROVIDER_TIMING_INDEX_SHA, signal, true)) as {
          version: number;
          recordings: [string, string][];
        } | null)
      : await indexPromise;
    if (!index) {
      if (!cacheOnly) indexPromise = undefined;
      return null;
    }
    if (index.version !== 1 || !Array.isArray(index.recordings) || index.recordings.length > 1000) return null;
    const matches = index.recordings.filter(([sha]) => sha === segment.sha256);
    if (matches.length !== 1 || signal.aborted) return null;
    const sha = matches[0]![1];
    if (cacheOnly) {
      const data = (await readResource(sha, signal, true)) as ProviderTimingData | null;
      if (
        data?.version !== 1 ||
        !Array.isArray(data.variantIds) ||
        !data.variantIds.includes(segment.variantId) ||
        !data.annotation ||
        signal.aborted
      )
        return null;
      return resolveQuranTiming(segment, [{ ...data.annotation, variantId: segment.variantId }]);
    }
    let data: ProviderTimingData | null | undefined = cacheOnly ? undefined : cached.get(sha);
    if (!data) {
      let promise = pending.get(sha);
      if (!promise) {
        if (pending.size >= 4) return null;
        promise = readResource(sha, undefined, cacheOnly)
          .then((result) => {
            const value = result as ProviderTimingData | null;
            if (value?.version !== 1 || !Array.isArray(value.variantIds) || !value.annotation) return null;
            if (cached.size >= 4) cached.delete(cached.keys().next().value!);
            cached.set(sha, value);
            return value;
          })
          .catch(() => null)
          .finally(() => pending.delete(sha));
        pending.set(sha, promise);
      }
      data = await promise;
    }
    if (!data) return null;
    if (!data.variantIds.includes(segment.variantId) || signal.aborted) return null;
    return resolveQuranTiming(segment, [{ ...data.annotation, variantId: segment.variantId }]);
  } catch {
    return null;
  }
}
