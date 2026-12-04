import data from "./worshipCurriculum.runtime.json";
import presentation from "./worshipPresentation.json";
import { worshipClip } from "./worship";
import type { AppLanguage } from "../types";
import type { WorshipGuideId } from "./worshipIdentity";
import { lessonStageId, type WorshipLessonId } from "./worshipCurriculumIdentity";

export const curriculum = data;
export type WorshipLesson = (typeof data.lessons)[number];
export type WorshipRecitation = (typeof data.cards)[number];
export const curriculumLessons = (guide: WorshipGuideId) => data.lessons.filter((l) => l.guide === guide);
export const findCurriculumLesson = (guide: WorshipGuideId, stage: string) =>
  curriculumLessons(guide).find((l) => lessonStageId(l.id as WorshipLessonId) === stage);
export const curriculumCard = (id: string) => data.cards.find((c) => c.id === id);
export function instructionText(lesson: WorshipLesson, index: number, language: AppLanguage) {
  const original = lesson.steps[index]!.text[language];
  const clarification = presentation.clarifications.find((e) => e.lessonId === lesson.id && e.instruction === index);
  if (clarification?.before[language] === original) return clarification.after[language];
  const edit = presentation.edits.find((e) => e.lessonId === lesson.id && e.instruction === index);
  return edit?.before[language] === original ? edit.after[language] : original;
}
export const hasCurriculumAudio = (card: WorshipRecitation) => {
  const clip = card.audioClipId ? worshipClip(card.audioClipId) : undefined;
  return Boolean(clip && clip.spokenText === card.arabic && (clip.existingContent || clip.id.startsWith("quran-")));
};

/** Exact approved cards belong to their specific action, never to a guessed word match. */
const stepCards: Record<string, string[][]> = {
  "W-00": [["say-pur-ref-1"], [], [], [], ["say-pur-ref-5"]],
  "P-00": [
    ["say-takbir"],
    ["say-opening-bukhari-744", "say-refuge-before-reading", "quran-1", "say-amin", "quran-112"],
    ["say-in-prayer-ruku-tasbih", "say-in-prayer-rising-praise"],
    ["say-in-prayer-sujud-tasbih"],
    ["say-in-prayer-between-prostrations-brief", "say-in-prayer-sujud-tasbih"],
    ["quran-1", "quran-112"],
    ["say-in-prayer-tashahhud", "say-in-prayer-ibrahimiyyah", "say-in-prayer-before-salam-refuge"],
    ["say-salam"],
  ],
  "S-C": [[], ["quran-1", "say-in-prayer-ibrahimiyyah"], ["funeral-muslim-963a"], [], []],
  "P-L": [
    ["quran-1", "quran-112"],
    [
      "say-in-prayer-ruku-tasbih",
      "say-in-prayer-rising-praise",
      "say-in-prayer-sujud-tasbih",
      "say-in-prayer-between-prostrations-brief",
    ],
    ["say-in-prayer-tashahhud", "say-in-prayer-ibrahimiyyah", "say-in-prayer-before-salam-refuge"],
    ["interim-abudawud-832"],
  ],
  "A-07": [["quran-1"], ["interim-abudawud-832"], ["quran-1"]],
};
export function recitationsForInstruction(lesson: WorshipLesson, index: number) {
  const ids = stepCards[lesson.id]?.[index] ?? [];
  return ids.map(curriculumCard).filter((card) => card !== undefined);
}

/** Presentation-only sentence/sequence boundaries; joining restores every original character. */
export function instructionSegments(text: string): string[] {
  return text.split(/(?<=[.!?؛])(?=\s)|(?<=[،,])(?=\s+(?:ثم|then)\s)/u);
}

/** Keep familiar source identities readable without translating sacred/report text. */
export function curriculumSourceLabel(source: (typeof data.sources)[number], language: AppLanguage) {
  const report = source.url.match(/sunnah\.com\/(bukhari|muslim|abudawud|tirmidhi|nasai|ibnmajah):([^/?#]+)/);
  if (report) {
    const collections: Record<string, { ar: string; en: string }> = {
      bukhari: { ar: "صحيح البخاري", en: "Sahih al-Bukhari" },
      muslim: { ar: "صحيح مسلم", en: "Sahih Muslim" },
      abudawud: { ar: "سنن أبي داود", en: "Sunan Abi Dawud" },
      tirmidhi: { ar: "سنن الترمذي", en: "Jami al-Tirmidhi" },
      nasai: { ar: "سنن النسائي", en: "Sunan an-Nasai" },
      ibnmajah: { ar: "سنن ابن ماجه", en: "Sunan Ibn Majah" },
    };
    return `${collections[report[1]!]![language]} · ${report[2]}`;
  }
  const fatwa = source.url.match(/binbaz\.org\.sa\/(?:fatwas|audios)\/(\d+)/);
  if (fatwa && language === "en") return `Ibn Baz · ${fatwa[1]}`;
  return source.title;
}
