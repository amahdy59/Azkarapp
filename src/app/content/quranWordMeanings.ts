import wordMeaningData from "./quranWordMeanings.data.json";
import reviewedOccurrenceData from "./quranWordMeaningOccurrences.data.json";
import type { Zikr } from "../types";

type WordMeaningData = Record<string, Record<string, Record<string, string>>>;

export const QURAN_WORD_MEANING_SOURCE = {
  nameArabic: "الميسر في غريب القرآن — مجمع الملك فهد لطباعة المصحف الشريف",
  nameEnglish: "Muyassar of Ghareeb Al-Qur'an — King Fahd Glorious Qur'an Printing Complex",
  url: "https://qurancomplex.gov.sa/en/techquran/dev/",
} as const;

export interface QuranWordMeaning {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  word: string;
  explanationArabic: string;
}

export interface QuranTextSegment {
  text: string;
  meanings?: QuranWordMeaning[];
}

interface NormalizedText {
  value: string;
  starts: number[];
  ends: number[];
}

const MEANINGS = wordMeaningData as WordMeaningData;
// These two verses contain distinct explanations for repeated, identically
// normalized words. Their source-reviewed positions prevent a first-match
// lookup from assigning one occurrence's meaning to another occurrence.
const REVIEWED_OCCURRENCES = reviewedOccurrenceData as Record<
  string,
  Array<{ first: number; last: number; word: string; explanationArabic: string; canonicalWords: string[] }>
>;
const VERSE_MARKER = /﴿([٠-٩۰-۹0-9]+)﴾/gu;
const COMBINING_MARK = /\p{Mark}/u;
const LETTER_OR_NUMBER = /[\p{Letter}\p{Number}]/u;

function parseLocalizedNumber(value: string) {
  const arabicIndic = "٠١٢٣٤٥٦٧٨٩";
  const easternArabic = "۰۱۲۳۴۵۶۷۸۹";
  const latin = Array.from(value, (digit) => {
    const arabicIndex = arabicIndic.indexOf(digit);
    if (arabicIndex >= 0) return String(arabicIndex);
    const easternIndex = easternArabic.indexOf(digit);
    return easternIndex >= 0 ? String(easternIndex) : digit;
  }).join("");
  return Number(latin);
}

function normalizeLetter(value: string) {
  if (value === "ٱ") return "ا";
  if (value === "ى") return "ي";
  return value;
}

function normalizeArabic(value: string, sourceOffset = 0): NormalizedText {
  let normalized = "";
  const starts: number[] = [];
  const ends: number[] = [];

  for (let sourceIndex = 0; sourceIndex < value.length;) {
    const codePoint = value.codePointAt(sourceIndex);
    if (codePoint === undefined) break;
    const sourceCharacter = String.fromCodePoint(codePoint);
    const sourceEnd = sourceIndex + sourceCharacter.length;

    for (const decomposedCharacter of sourceCharacter.normalize("NFKD")) {
      if (COMBINING_MARK.test(decomposedCharacter) || decomposedCharacter === "ـ" || decomposedCharacter === "ء") {
        continue;
      }
      if (!LETTER_OR_NUMBER.test(decomposedCharacter)) {
        continue;
      }

      const character = normalizeLetter(decomposedCharacter);
      normalized += character;
      starts.push(sourceOffset + sourceIndex);
      ends.push(sourceOffset + sourceEnd);
    }

    sourceIndex = sourceEnd;
  }

  return { value: normalized.trimEnd(), starts, ends };
}

function getAyahRanges(text: string) {
  const ranges = new Map<number, { start: number; end: number }>();
  let ayahStart = 0;
  VERSE_MARKER.lastIndex = 0;

  for (const match of text.matchAll(VERSE_MARKER)) {
    const markerIndex = match.index;
    const ayahNumber = parseLocalizedNumber(match[1] ?? "");
    if (Number.isInteger(ayahNumber) && markerIndex !== undefined) {
      ranges.set(ayahNumber, { start: ayahStart, end: markerIndex });
      ayahStart = markerIndex + match[0].length;
    }
  }

  return ranges;
}

export function getQuranSurahNumber(zikr: Pick<Zikr, "canonicalKey" | "isSurah">) {
  const match = /^quran-(\d{3})(?:-|$)/.exec(zikr.canonicalKey);
  return match ? Number(match[1]) : null;
}

export function getQuranWordMeanings(zikr: Pick<Zikr, "canonicalKey" | "isSurah">) {
  const surahNumber = getQuranSurahNumber(zikr);
  if (!surahNumber) return [];
  const chapter = MEANINGS[String(surahNumber)];
  if (!chapter) return [];

  return Object.entries(chapter)
    .sort(([left], [right]) => Number(left) - Number(right))
    .flatMap(([ayah, meanings]) =>
      Object.entries(meanings).map(([word, explanationArabic], index) => ({
        id: `${surahNumber}:${ayah}:${index}`,
        surahNumber,
        ayahNumber: Number(ayah),
        word,
        explanationArabic,
      })),
    );
}

/** Keep an inline glossary limited to the ayahs actually named by a passage. */
export function getQuranPassageWordMeanings(zikr: Pick<Zikr, "canonicalKey" | "isSurah">) {
  const meanings = getQuranWordMeanings(zikr);
  const passage = /^quran-\d{3}-(\d+)(?:-(\d+))?$/.exec(zikr.canonicalKey);
  if (!passage) return meanings;
  const firstAyah = Number(passage[1]);
  const lastAyah = Number(passage[2] ?? passage[1]);
  return meanings.filter(({ ayahNumber }) => ayahNumber >= firstAyah && ayahNumber <= lastAyah);
}

export function buildQuranTextSegments(text: string, meanings: readonly QuranWordMeaning[]): QuranTextSegment[] {
  if (meanings.length === 0) return [{ text }];

  const ayahRanges = getAyahRanges(text);
  const meaningsByAyah = new Map<number, QuranWordMeaning[]>();
  for (const meaning of meanings) {
    const existing = meaningsByAyah.get(meaning.ayahNumber) ?? [];
    existing.push(meaning);
    meaningsByAyah.set(meaning.ayahNumber, existing);
  }
  const matches: Array<{ start: number; end: number; meaning: QuranWordMeaning }> = [];

  for (const [ayahNumber, ayahMeanings] of meaningsByAyah) {
    const range = ayahRanges.get(ayahNumber);
    if (!range) continue;
    const normalizedAyah = normalizeArabic(text.slice(range.start, range.end), range.start);
    let cursor = 0;

    for (const meaning of ayahMeanings) {
      const phrase = normalizeArabic(meaning.word).value;
      if (!phrase) continue;
      let normalizedStart = normalizedAyah.value.indexOf(phrase, cursor);
      if (normalizedStart < 0) {
        normalizedStart = normalizedAyah.value.indexOf(phrase);
      }
      if (normalizedStart < 0) continue;

      const normalizedEnd = normalizedStart + phrase.length - 1;
      let start = normalizedAyah.starts[normalizedStart];
      let end = normalizedAyah.ends[normalizedEnd];
      if (start === undefined || end === undefined) continue;
      while (start > range.start) {
        const previousCharacter = text[start - 1]!;
        if (!COMBINING_MARK.test(previousCharacter) && previousCharacter !== "ء") break;
        start -= 1;
      }
      while (end < range.end) {
        const nextCharacter = String.fromCodePoint(text.codePointAt(end) ?? 0);
        if (!COMBINING_MARK.test(nextCharacter) && nextCharacter !== "ـ") break;
        end += nextCharacter.length;
      }
      // Lookup normalization locates the gloss; the selected passage owns its
      // displayed spelling and marks. Never substitute the glossary key's
      // orthography for the exact words the reader selected.
      matches.push({ start, end, meaning: { ...meaning, word: text.slice(start, end) } });
      cursor = normalizedStart + phrase.length;
    }
  }

  if (matches.length === 0) return [{ text }];
  matches.sort((left, right) => left.start - right.start || right.end - left.end);

  const groupedMatches: Array<{ start: number; end: number; meanings: QuranWordMeaning[] }> = [];
  for (const match of matches) {
    const previous = groupedMatches.at(-1);
    if (previous && match.start < previous.end) {
      previous.end = Math.max(previous.end, match.end);
      previous.meanings.push(match.meaning);
    } else {
      groupedMatches.push({ start: match.start, end: match.end, meanings: [match.meaning] });
    }
  }

  const segments: QuranTextSegment[] = [];
  let cursor = 0;
  for (const match of groupedMatches) {
    if (match.start > cursor) segments.push({ text: text.slice(cursor, match.start) });
    segments.push({ text: text.slice(match.start, match.end), meanings: match.meanings });
    cursor = match.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
}

/**
 * An open word-meaning lookup, plus the passage it came from.
 *
 * Carrying every annotated group — not just the tapped one — is what lets the
 * sheet step from word to word. Looking one word up almost always means
 * looking the next one up too, and the sheet previously had no way to know
 * what "next" was, so each word cost a dismiss and another precise tap on a
 * small target inside running Arabic text.
 */
export interface WordMeaningSelection {
  /** Every annotated word in the passage, in reading order. */
  groups: QuranWordMeaning[][];
  /** Which group is showing. */
  index: number;
  /** The word element the gloss is anchored under, when opened by tapping. */
  anchor?: HTMLElement | null;
}

/**
 * Glosses for surahs the app did not bundle.
 *
 * The azkar reader shows a fixed handful of surahs, so those ship with the app.
 * The Mushaf can land on any of the 604 pages, and bundling all 11,365 glosses
 * (1.03 MB) to serve one page at a time would be paid for by every visitor, so
 * the rest are fetched a surah at a time and kept here.
 */
const lazyChapters = new Map<string, Record<string, Record<string, string>>>();
const pendingChapters = new Map<string, Promise<void>>();

export function __resetWordMeaningsCacheForTesting() {
  lazyChapters.clear();
  pendingChapters.clear();
}

function wordMeaningsUrl(surah: string) {
  const base = import.meta.env.BASE_URL || "/";
  return `${base.endsWith("/") ? base : `${base}/`}data/word-meanings/${surah}.json`;
}

/**
 * Warms one surah's glosses. Never rejects: a page with no glosses available is
 * a page with nothing underlined, which is exactly how it reads today.
 */
export function loadSurahWordMeanings(surahNumber: number | string): Promise<void> {
  const surah = String(surahNumber);
  // The bundled map intentionally contains only a few reviewed passages for
  // some Surahs (Al-Baqarah has 2:255 and 2:285-286). It must not be mistaken
  // for the complete chapter file used by the Mushaf.
  if (lazyChapters.has(surah)) return Promise.resolve();

  const pending = pendingChapters.get(surah);
  if (pending) return pending;

  const request = fetch(wordMeaningsUrl(surah))
    .then((response) => (response.ok ? response.json() : null))
    .then((value: unknown) => {
      if (value && typeof value === "object" && !Array.isArray(value)) {
        lazyChapters.set(surah, value as Record<string, Record<string, string>>);
      }
    })
    .catch(() => undefined)
    .finally(() => {
      pendingChapters.delete(surah);
    });

  pendingChapters.set(surah, request);
  return request;
}

export function getQuranWordMeaning(verseKey: string, wordText: string): string | undefined {
  return getQuranWordMeaningEntry(verseKey, wordText)?.explanationArabic;
}

function mergeAyahMeanings(
  sourced: Record<string, string> | undefined,
  reviewed: Record<string, string> | undefined,
): Record<string, string> | undefined {
  if (!reviewed && !sourced) return undefined;
  if (!sourced) return reviewed;
  if (!reviewed) return sourced;
  const reviewedNormalized = new Set(Object.keys(reviewed).map((key) => normalizeArabic(key).value));
  const merged: Record<string, string> = {};
  for (const [key, value] of Object.entries(sourced)) {
    if (!reviewedNormalized.has(normalizeArabic(key).value)) merged[key] = value;
  }
  return Object.assign(merged, reviewed);
}

export function getQuranWordMeaningEntry(
  verseKey: string,
  wordText: string,
  wordPosition?: number,
): QuranWordMeaning | undefined {
  const parts = verseKey.split(":");
  if (parts.length < 2) return undefined;
  const surah = parts[0];
  const ayah = parts[1];
  if (!surah || !ayah) return undefined;
  if (wordPosition === undefined && REVIEWED_OCCURRENCES[verseKey]) {
    const candidates = REVIEWED_OCCURRENCES[verseKey].filter(
      (entry) => normalizeArabic(entry.word).value === normalizeArabic(wordText).value,
    );
    if (new Set(candidates.map((entry) => entry.explanationArabic)).size > 1) return undefined;
  }
  const occurrence = REVIEWED_OCCURRENCES[verseKey]?.find(
    (entry) => wordPosition !== undefined && wordPosition >= entry.first && wordPosition <= entry.last,
  );
  if (occurrence) {
    if (occurrence.canonicalWords[wordPosition! - occurrence.first] !== wordText) return undefined;
    return {
      id: `${verseKey}:occurrence:${occurrence.first}`,
      surahNumber: Number(surah),
      ayahNumber: Number(ayah),
      word: wordText,
      explanationArabic: occurrence.explanationArabic,
    };
  }
  // Reviewed glosses win word-for-word, while the complete lazy chapter fills
  // every other verse. Choosing one chapter map with `??` made Al-Baqarah's
  // three bundled passages hide the other 283 ayahs after they had loaded.
  const ayahMeanings = mergeAyahMeanings(lazyChapters.get(surah)?.[ayah], MEANINGS[surah]?.[ayah]);
  if (!ayahMeanings) return undefined;
  const normalizedWord = normalizeArabic(wordText).value;
  const normalizedMatches = Object.entries(ayahMeanings).filter(
    ([key]) => normalizeArabic(key).value === normalizedWord,
  );
  if (new Set(normalizedMatches.map(([, meaning]) => meaning)).size > 1) return undefined;

  // Direct match
  if (ayahMeanings[wordText]) {
    return {
      id: `${surah}:${ayah}:${wordText}`,
      surahNumber: Number(surah),
      ayahNumber: Number(ayah),
      word: wordText,
      explanationArabic: ayahMeanings[wordText] as string,
    };
  }

  // Normalized match
  for (const [key, meaning] of Object.entries(ayahMeanings)) {
    if (normalizeArabic(key).value === normalizedWord) {
      return {
        id: `${surah}:${ayah}:${key}`,
        surahNumber: Number(surah),
        ayahNumber: Number(ayah),
        word: wordText,
        explanationArabic: meaning as string,
      };
    }
  }

  return undefined;
}

export function getAyahWordMeanings(verseKey: string): QuranWordMeaning[] {
  const parts = verseKey.split(":");
  if (parts.length < 2) return [];
  const surah = parts[0];
  const ayah = parts[1];
  if (!surah || !ayah) return [];
  const occurrences = REVIEWED_OCCURRENCES[verseKey];
  if (occurrences) {
    return occurrences.map((entry) => ({
      id: `${verseKey}:occurrence:${entry.first}`,
      surahNumber: Number(surah),
      ayahNumber: Number(ayah),
      word: entry.canonicalWords.join(" "),
      explanationArabic: entry.explanationArabic,
    }));
  }
  const ayahMeanings = mergeAyahMeanings(lazyChapters.get(surah)?.[ayah], MEANINGS[surah]?.[ayah]);
  if (!ayahMeanings) return [];

  return Object.entries(ayahMeanings).map(([word, explanation]) => ({
    id: `${surah}:${ayah}:${word}`,
    surahNumber: Number(surah),
    ayahNumber: Number(ayah),
    word,
    explanationArabic: explanation,
  }));
}
