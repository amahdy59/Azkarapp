import type { ResolvedAudioSegment } from "./audioTypes";
import { validTimingApproval, type TimingApproval } from "./timingApproval";

export interface QuranWordTiming {
  position: number;
  startMs: number;
  endMs: number;
}
export interface QuranVerseTiming {
  verseKey: string;
  startMs: number;
  endMs: number;
  words?: QuranWordTiming[];
}
export interface QuranWordOccurrence extends QuranWordTiming {
  verseKey: string;
  occurrence: number;
}
export interface QuranTimingAnnotation extends TimingApproval {
  variantId: string;
  sha256: string;
  durationMs: number;
  unit: "milliseconds";
  source: string;
  authoredBy: string;
  reviewedBy: string;
  reviewedAt: string;
  verses: QuranVerseTiming[];
  /** Explicit acoustic occurrences permit repeated words and idgham overlaps.
   * Existing sequential verse/word annotations retain their strict contract. */
  wordOccurrences?: QuranWordOccurrence[];
}

/** Resolve a clicked word to its reviewed interval without falling back to the verse interval. */
export function findQuranWordTiming(
  annotation: QuranTimingAnnotation | null | undefined,
  verseKey: string,
  position: number,
): QuranWordTiming | null {
  const occurrence = annotation?.wordOccurrences?.find(
    (word) => word.verseKey === verseKey && word.position === position,
  );
  if (occurrence) return occurrence;
  const verse = annotation?.verses.find((item) => item.verseKey === verseKey);
  return verse?.words?.find((word) => word.position === position) ?? null;
}

/** Authoring and runtime boundary. Approval is independent of structural validation. */
export function validateQuranTiming(annotation: QuranTimingAnnotation, segment: ResolvedAudioSegment): string[] {
  const issues: string[] = [];
  const range = segment.quranReference;
  if (!range || !segment.sha256 || annotation.variantId !== segment.variantId || annotation.sha256 !== segment.sha256)
    issues.push("Recording identity or Quran range does not match.");
  if (
    !/^[a-f0-9]{64}$/.test(annotation.sha256) ||
    annotation.unit !== "milliseconds" ||
    annotation.durationMs !== segment.durationMs
  )
    issues.push("Checksum, units or duration is invalid.");
  if (!validTimingApproval(annotation)) issues.push("An independent dated review and source are required.");
  const preview = annotation.reviewStatus === "owner-preview";
  if (!Array.isArray(annotation.verses) || !annotation.verses.length) return [...issues, "Verse timings are missing."];
  let previousEnd = 0;
  let previousAyah = (range?.ayahStart ?? 1) - 1;
  for (const verse of annotation.verses) {
    const [surah = 0, ayah = 0] = verse.verseKey.split(":").map(Number);
    if (
      !/^\d+:\d+$/.test(verse.verseKey) ||
      surah !== range?.surah ||
      (preview ? ayah <= previousAyah : ayah !== previousAyah + 1) ||
      ayah > (range?.ayahEnd ?? 0)
    )
      issues.push("Verses must cover the recording range in order.");
    if (!validInterval(verse, previousEnd, annotation.durationMs))
      issues.push("Verse intervals overlap or exceed the recording.");
    let wordEnd = verse.startMs;
    let wordPosition = 0;
    for (const word of verse.words ?? []) {
      if (
        !Number.isInteger(word.position) ||
        word.position <= wordPosition ||
        !validInterval(word, wordEnd, verse.endMs)
      )
        issues.push("Word positions or intervals are invalid.");
      wordEnd = word.endMs;
      wordPosition = word.position;
    }
    previousEnd = verse.endMs;
    previousAyah = ayah ?? 0;
  }
  if (!preview && previousAyah !== range?.ayahEnd) issues.push("Verse coverage is incomplete.");
  if (annotation.wordOccurrences) {
    if (
      !Array.isArray(annotation.wordOccurrences) ||
      !annotation.wordOccurrences.length ||
      annotation.wordOccurrences.length > 100_000
    )
      return [...issues, "Word occurrences are missing or oversized."];
    let previousStart = -1;
    const occurrences = new Map<string, number>();
    for (const word of annotation.wordOccurrences) {
      const [surah, ayah] = word.verseKey.split(":").map(Number);
      const key = `${word.verseKey}:${word.position}`;
      if (
        !/^\d+:\d+$/.test(word.verseKey) ||
        surah !== range?.surah ||
        !ayah ||
        ayah < (range?.ayahStart ?? 1) ||
        ayah > (range?.ayahEnd ?? 0) ||
        !Number.isSafeInteger(word.position) ||
        word.position < 1 ||
        word.occurrence !== (occurrences.get(key) ?? 0) + 1 ||
        !validInterval(word, 0, annotation.durationMs) ||
        word.startMs < previousStart
      )
        issues.push("Word occurrence identity, order or interval is invalid.");
      previousStart = word.startMs;
      occurrences.set(key, word.occurrence);
    }
  }
  return issues;
}

function validInterval(value: { startMs: number; endMs: number }, lower: number, upper: number) {
  return (
    Number.isInteger(value.startMs) &&
    Number.isInteger(value.endMs) &&
    value.startMs >= lower &&
    value.endMs > value.startMs &&
    value.endMs <= upper
  );
}

/** Latest interval to begin. Its end still bounds the actual highlight. */
function findStartedInterval<T extends { startMs: number }>(items: readonly T[], ms: number): T | undefined {
  let low = 0;
  let high = items.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (ms < items[mid]!.startMs) high = mid;
    else low = mid + 1;
  }
  return items[low - 1];
}

const occurrenceIndexes = new WeakMap<QuranWordOccurrence[], { ends: number[]; verses: Set<string> }>();
function occurrenceCue(words: QuranWordOccurrence[], ms: number) {
  let index = occurrenceIndexes.get(words);
  if (!index) {
    let end = 0;
    index = {
      ends: words.map((word) => (end = Math.max(end, word.endMs))),
      verses: new Set(words.map((word) => word.verseKey)),
    };
    occurrenceIndexes.set(words, index);
  }
  let low = 0,
    high = words.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (words[mid]!.startMs <= ms) low = mid + 1;
    else high = mid;
  }
  const started = words[low - 1];
  let active: QuranWordOccurrence | undefined;
  // Prefix maxima stop at the first completed overlap group, including silence.
  for (let i = low - 1; i >= 0 && index.ends[i]! > ms; i--) {
    if (words[i]!.endMs > ms) {
      active = words[i];
      break;
    }
  }
  return { started, active, verses: index.verses };
}

export function getQuranPlaybackCue(annotation: QuranTimingAnnotation | null, currentTime: number) {
  const ms = currentTime * 1000; // Media time already accounts for playback speed.
  const started = annotation && Number.isFinite(ms) ? findStartedInterval(annotation.verses, ms) : undefined;
  const verse = started && ms < started.endMs ? started : undefined;
  const followingWord = started?.words && findStartedInterval(started.words, ms);
  const word = verse && followingWord;
  const occurrence =
    annotation?.wordOccurrences && Number.isFinite(ms) ? occurrenceCue(annotation.wordOccurrences, ms) : null;
  const verseKey = occurrence?.active?.verseKey ?? verse?.verseKey ?? null;
  return {
    wordEndMs: annotation?.wordOccurrences
      ? occurrence?.active?.endMs
      : word && ms < word.endMs
        ? word.endMs
        : undefined,
    followVerseKey: occurrence?.started?.verseKey ?? started?.verseKey ?? null,
    followWord: occurrence?.started
      ? { verseKey: occurrence.started.verseKey, position: occurrence.started.position }
      : followingWord && started
        ? { verseKey: started.verseKey, position: followingWord.position }
        : null,
    verseKey,
    verseHasWords: Boolean(verse?.words?.length || (verseKey && occurrence?.verses.has(verseKey))),
    word: annotation?.wordOccurrences
      ? occurrence?.active
        ? { verseKey: occurrence.active.verseKey, position: occurrence.active.position }
        : null
      : word && verse && ms < word.endMs
        ? { verseKey: verse.verseKey, position: word.position }
        : null,
  };
}

/** No recording has reviewed timings yet. Register only independently reviewed exact-file annotations here. */
export const QURAN_TIMING_CATALOG: readonly QuranTimingAnnotation[] = [];

export function resolveQuranTiming(segment: ResolvedAudioSegment | null, catalog = QURAN_TIMING_CATALOG) {
  if (!segment) return null;
  const candidates = catalog.filter(
    (annotation) => annotation.variantId === segment.variantId && annotation.sha256 === segment.sha256,
  );
  return candidates.length === 1 && !validateQuranTiming(candidates[0]!, segment).length ? candidates[0]! : null;
}
