import { loadMushafAudioRecords, mushafAudioId } from "./mushafAudio";
import type { MushafAudioRecord } from "./mushafAudioIntegrity";
import { getAudioBaseUrl } from "./resolveAudioAsset";
import { isAudioSourceAllowed } from "./platformAudioPolicy";
import {
  downloadVerifiedAudio,
  getVerifiedAudioStatuses,
  removeVerifiedAudioDownloads,
  type VerifiedAudioDownload,
  type AudioDownloadProgress,
} from "./audioOfflineCache";
import { loadProviderQuranTiming } from "./providerTimingLoader";

/** Explicit selection never substitutes a different reciter. Metadata only;
 * no full-Quran text or page/font preparation is needed for a download. */
export function selectMushafAudioDownloads(
  records: readonly MushafAudioRecord[],
  voiceId: string,
  surah = 0,
): VerifiedAudioDownload[] {
  return records
    .filter((record) => !surah || record.surah === surah)
    .flatMap((record) => {
      const variant = record.variants.find(
        (item) => item.voiceId === voiceId && item.reviewStatus === "approved" && isAudioSourceAllowed(item.sourceId),
      );
      if (!variant) return [];
      return [
        {
          assetId: mushafAudioId(record.surah),
          assetVersion: 1,
          variant,
          assetVariants: record.variants,
          quranReference: { surah: record.surah, ayahStart: 1, ayahEnd: record.verseCount },
          url: `${getAudioBaseUrl()}/${variant.relativePath}?sha256=${variant.sha256}`,
        },
      ];
    });
}
const segmentFor = (item: VerifiedAudioDownload) => ({
  id: `${item.assetId}-complete`,
  variantId: item.variant.id,
  sha256: item.variant.sha256,
  quranReference: item.quranReference,
  url: item.url,
  voiceId: item.variant.voiceId,
  voiceName: item.variant.voiceName,
  sourceName: "MP3Quran",
  attribution: "MP3Quran",
  durationMs: item.variant.durationMs,
  mimeType: item.variant.mimeType,
});
export async function getMushafRecordingDownloads(voiceId: string, surah = 0) {
  return selectMushafAudioDownloads(await loadMushafAudioRecords(), voiceId, surah);
}
export async function getMushafRecordingDownloadStatus(items: readonly VerifiedAudioDownload[], signal: AbortSignal) {
  const groups = await getVerifiedAudioStatuses(
    items.map((item) => [item]),
    { signal },
  );
  let completed = 0,
    remainingBytes = 0;
  for (let index = 0; index < items.length; index++) {
    signal.throwIfAborted();
    const ready =
      groups[index]!.completed === 1 && (await loadProviderQuranTiming(segmentFor(items[index]!), signal, true));
    if (ready) completed++;
    else remainingBytes += groups[index]!.remainingBytes;
  }
  return {
    completed,
    total: items.length,
    remainingBytes,
    savedAudio: groups.reduce((sum, group) => sum + group.completed, 0),
  };
}
export async function downloadMushafRecordings(
  items: readonly VerifiedAudioDownload[],
  options: { signal: AbortSignal; onDetail?: (progress: AudioDownloadProgress) => void },
) {
  if (!items.length) throw new Error("No matching Quran recordings");
  return downloadVerifiedAudio(items, {
    ...options,
    onSaved: async (item) => {
      options.signal.throwIfAborted();
      if (
        !(await loadProviderQuranTiming(segmentFor(item), options.signal)) ||
        !(await loadProviderQuranTiming(segmentFor(item), options.signal, true))
      )
        throw new Error("Quran highlighting download unavailable");
    },
  });
}
export const removeMushafRecordings = removeVerifiedAudioDownloads;
