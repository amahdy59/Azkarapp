import type { AppLanguage } from "../types";

/**
 * The reciters a listener can choose between for the dua/adhkar recordings.
 *
 * `id` is the stable key written to preferences and used as the voice folder
 * in storage; it never changes, so a renamed display label cannot orphan the
 * files or reset someone's choice.
 */
export interface AudioVoice {
  id: string;
  nameArabic: string;
  nameEnglish: string;
  disabled?: boolean;
}

const VOICES: readonly AudioVoice[] = Object.freeze([
  { id: "abdullah-muhammad", nameArabic: "عبد الله محمد", nameEnglish: "Abdullah Muhammad" },
  { id: "opendua-muhammad-jumah", nameArabic: "محمد جمعة", nameEnglish: "Muhammad Jumah" },
  { id: "hamad-al-durailem", nameArabic: "حمد الدريهم", nameEnglish: "Hamad Al-Durailem" },
  { id: "muhammad-alshara", nameArabic: "محمد شرعي", nameEnglish: "Muhammad Shari", disabled: true },
  { id: "muhammad-moataz", nameArabic: "محمد معتز", nameEnglish: "Muhammad Moataz", disabled: true },
  { id: "english-george", nameArabic: "الترجمة الإنجليزية", nameEnglish: "English Translation" },
]);

/** Names only: Quran options are derived from the active recording's exact coverage. */
const QURAN_VOICES: readonly AudioVoice[] = Object.freeze([
  { id: "mp3quran-al-minshawi", nameArabic: "محمد صديق المنشاوي", nameEnglish: "Muhammad Siddiq Al-Minshawi" },
  { id: "mp3quran-al-hussary", nameArabic: "محمود خليل الحصري", nameEnglish: "Mahmoud Khalil Al-Hussary" },
  { id: "mp3quran-yasser-al-dosari", nameArabic: "ياسر الدوسري", nameEnglish: "Yasser Al-Dosari" },
  { id: "mp3quran-abdullah-al-juhani", nameArabic: "عبدالله الجهني", nameEnglish: "Abdullah Al-Juhani" },
  { id: "mp3quran-bandar-baleela", nameArabic: "بندر بليلة", nameEnglish: "Bandar Baleela" },
  { id: "mp3quran-ali-jaber", nameArabic: "علي جابر", nameEnglish: "Ali Jaber" },
]);

/**
 * Ordered by the reader's own alphabet.
 *
 * Sorted at call time with `Intl.Collator` rather than kept in a hand-ordered
 * array: Arabic does not sort by code point, so the literal order above would
 * only be right by luck, and adding a fourth reciter would quietly put it in
 * the wrong place.
 */
export function getAudioVoices(language: AppLanguage): AudioVoice[] {
  const collator = new Intl.Collator(language === "ar" ? "ar" : "en", { sensitivity: "base" });
  return [...VOICES].sort((a, b) =>
    language === "ar" ? collator.compare(a.nameArabic, b.nameArabic) : collator.compare(a.nameEnglish, b.nameEnglish),
  );
}

export function getAudioVoiceName(voiceId: string, language: AppLanguage): string | undefined {
  const voice =
    VOICES.find((candidate) => candidate.id === voiceId) ?? QURAN_VOICES.find((candidate) => candidate.id === voiceId);
  if (!voice) return undefined;
  return language === "ar" ? voice.nameArabic : voice.nameEnglish;
}

export function isKnownAudioVoice(voiceId: string): boolean {
  return VOICES.some((voice) => voice.id === voiceId);
}
