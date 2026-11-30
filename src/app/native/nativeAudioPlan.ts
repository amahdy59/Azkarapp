import type { AudioPreferences, PlaybackEntry, PlaybackPlan } from "../audio/audioTypes";
import { withPlaybackVoice } from "../audio/buildPlaybackPlan";
import { getAudioVoiceName } from "../audio/audioVoices";
import { getFullSurahNumber } from "../audio/useSurahTrackNavigation";
import { createInitialAudioState } from "../audio/audioReducer";
import { SURAHS } from "../content/surahInfo";
import { sessionBookmark, type NativeAudioEntry } from "./audioSession";

export function resolveNativePlan(plan: PlaybackPlan, preferences: AudioPreferences, requestedVoice?: string) {
  const preferred =
    requestedVoice ?? (plan.entries[0]?.contentKind === "quran" ? preferences.quranReciterId : preferences.duaVoiceId);
  return {
    ...plan,
    entries: plan.entries.map((entry) => {
      const voice = entry.availableVoiceIds.includes(preferred) ? preferred : entry.defaultVoiceId;
      return { ...withPlaybackVoice(entry, voice), nativeVoiceId: voice };
    }),
  };
}

function nativeVoice(entry: PlaybackEntry) {
  return (entry as PlaybackEntry & { nativeVoiceId?: string }).nativeVoiceId ?? entry.defaultVoiceId;
}

function nativeEntry(plan: PlaybackPlan, index: number): NativeAudioEntry {
  const entry = plan.entries[index]!;
  const voice = nativeVoice(entry);
  const english = voice === "english-george";
  return {
    id: entry.zikrId,
    title: english ? entry.titleEnglish : entry.titleArabic,
    artist: getAudioVoiceName(voice, english ? "en" : "ar") ?? voice,
    voice,
    repetitions: entry.repetitions,
    ritual: entry.ritualGroupId ?? "",
    round: entry.repetitionUnit === "ritual-round",
    surah: 0,
    sources: (entry.segmentsByVoice[voice] ?? []).map((source) => {
      if (!source.sha256 || !/^[a-f0-9]{64}$/.test(source.sha256)) throw new Error("Recording checksum unavailable");
      return { url: source.url, sha256: source.sha256, variantId: source.variantId };
    }),
  };
}

/** Already approved, exact-recording metadata permits background transport.
 * Only the currently displayed surah loads its canonical text/pages through
 * restoreListeningPlan/buildMushafSurahPlan; no synthetic Quran text is made. */
export async function buildNativeQueue(plan: PlaybackPlan, selectedEntry: number, signal: AbortSignal) {
  const surah = getFullSurahNumber({ ...createInitialAudioState(), plan, entryIndex: selectedEntry });
  if (surah === null)
    return { entries: plan.entries.map((_, index) => nativeEntry(plan, index)), entry: selectedEntry };
  const voice = nativeVoice(plan.entries[0]!);
  const [{ getMushafRecordingDownloads }] = await Promise.all([import("../audio/mushafAudioDownloads")]);
  const recordings = await getMushafRecordingDownloads(voice);
  signal.throwIfAborted();
  const bySurah = new Map(recordings.map((recording) => [recording.quranReference!.surah, recording]));
  // Do not silently jump over an unavailable surah or substitute its reciter.
  let first = surah,
    last = surah;
  while (first > 1 && bySurah.has(first - 1)) first--;
  while (last < 114 && bySurah.has(last + 1)) last++;
  const entries = SURAHS.slice(first - 1, last).map((metadata): NativeAudioEntry => {
    const recording = bySurah.get(metadata.number);
    if (!recording) throw new Error("Selected recording unavailable");
    return {
      id: recording.assetId,
      title: `سورة ${metadata.nameArabic}`,
      artist: getAudioVoiceName(voice, "ar") ?? voice,
      voice,
      repetitions: 1,
      ritual: "",
      round: false,
      surah: metadata.number,
      sources: [{ url: recording.url, sha256: recording.variant.sha256, variantId: recording.variant.id }],
    };
  });
  const current = entries[surah - first]!;
  const selected = plan.entries[0]!.segmentsByVoice[voice]?.[0];
  if (
    !selected ||
    current.sources[0]?.sha256 !== selected.sha256 ||
    current.sources[0]?.variantId !== selected.variantId
  )
    throw new Error("Selected recording identity changed");
  return { entries, entry: surah - first };
}

export { sessionBookmark };
