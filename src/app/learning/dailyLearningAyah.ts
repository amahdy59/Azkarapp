import { getDailyQuranWordQuestion, QURAN_WORD_QUIZ_DECK } from "../content/quranWordQuiz";
import { quranWordQuizDay } from "../content/quranWordQuizDay";
import { getQuranWordReviewId } from "./quranWordReviewSchedule";
import { isProgressDayKey } from "../progress";

export const DAILY_AYAH_PACK_ID = "daily-ayah-c-2026-12-27-v1";
export interface DailyAyahTarget {
  packId: string;
  day: string;
  verseKey: string;
  page: number;
  /** Existing meaning revision includes the exact occurrence and bilingual gloss. */
  revision: string;
}
export type OpenDailyAyah = (page: number, verseKey: string) => void;

export function dailyAyahTarget(now: Date): DailyAyahTarget | null {
  if (!Number.isFinite(now.getTime())) return null;
  const day = quranWordQuizDay(now);
  const { question } = getDailyQuranWordQuestion(day);
  return {
    packId: DAILY_AYAH_PACK_ID,
    day,
    verseKey: question.verseKey,
    page: question.page,
    revision: getQuranWordReviewId(question),
  };
}

/** No reanchoring or replacement when an old/malformed source identity is requested. */
export function resolveDailyAyah(target: DailyAyahTarget) {
  if (target.packId !== DAILY_AYAH_PACK_ID || !isProgressDayKey(target.day)) return;
  const question = QURAN_WORD_QUIZ_DECK.find((item) => item.verseKey === target.verseKey);
  if (!question || question.page !== target.page || getQuranWordReviewId(question) !== target.revision) return;
  const words = question.ayahText.split(" ");
  const matches = words.flatMap((word, index) => (word === question.word ? [index] : []));
  if (matches.length !== 1) return;
  return { ...question, wordPosition: matches[0]! + 1 };
}

export function dailyAyahIdentity(target: DailyAyahTarget) {
  return JSON.stringify([target.packId, target.day, target.verseKey, target.page, target.revision]);
}
