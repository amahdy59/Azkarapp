import type { QURAN_WORD_QUIZ_DECK } from "../content/quranWordQuiz";
import { isProgressDayKey, shiftProgressDayKey } from "../progress";

type QuizQuestion = (typeof QURAN_WORD_QUIZ_DECK)[number];

export interface QuranWordReviewExposure {
  wordId: string;
  day: string;
  answeredAt: number;
}

export interface QuranWordReviewAttempt {
  wordId: string;
  occurrence: number;
  day: string;
  answeredAt: number;
  correct: boolean;
}

export interface QuranWordReview {
  wordId: string;
  occurrence: number;
  dueOn: string | null;
  lastAnsweredAt: number;
  recalled: boolean;
}

const FOLLOW_UP_DAYS = [3, 7] as const;
const RECALL_DELAY_MS = 24 * 60 * 60 * 1000;
export const QURAN_WORD_REVIEW_SESSION_LIMIT = 3;

/** Print location and exact bilingual gloss identify a revision independently of distractors. */
export function getQuranWordReviewId(question: QuizQuestion) {
  return JSON.stringify([
    question.verseKey,
    question.ayahText.split(" ").indexOf(question.word),
    question.sourceWord,
    question.options[0]?.ar,
    question.options[0]?.en,
  ]);
}

/** Replay attempts in acceptance order. Only exposures for the current meaning revisions are supplied. */
export function projectQuranWordReviews(
  exposures: readonly QuranWordReviewExposure[],
  attempts: readonly QuranWordReviewAttempt[],
  onAccepted?: (attempt: QuranWordReviewAttempt) => void,
): QuranWordReview[] {
  const items = new Map<string, { firstAnsweredAt: number; stage: number; review: QuranWordReview }>();
  for (const exposure of exposures) {
    const { wordId, day, answeredAt } = exposure;
    if (!isProgressDayKey(day) || !Number.isFinite(answeredAt) || answeredAt < 0) continue;
    const existing = items.get(wordId);
    if (existing && existing.firstAnsweredAt <= answeredAt) continue;
    items.set(wordId, {
      firstAnsweredAt: answeredAt,
      stage: 0,
      review: {
        wordId,
        occurrence: 1,
        dueOn: shiftProgressDayKey(day, 1),
        lastAnsweredAt: answeredAt,
        recalled: false,
      },
    });
  }

  for (const attempt of attempts) {
    const item = items.get(attempt.wordId);
    if (!item) continue;
    const review = item.review;
    if (
      review.dueOn === null ||
      attempt.occurrence !== review.occurrence ||
      !isProgressDayKey(attempt.day) ||
      attempt.day < review.dueOn ||
      !Number.isFinite(attempt.answeredAt) ||
      attempt.answeredAt <= review.lastAnsweredAt ||
      typeof attempt.correct !== "boolean"
    ) {
      continue;
    }
    const delay = attempt.correct ? FOLLOW_UP_DAYS[item.stage] : 1;
    item.stage = attempt.correct ? item.stage + 1 : 0;
    review.dueOn = delay === undefined ? null : shiftProgressDayKey(attempt.day, delay);
    review.occurrence += 1;
    review.lastAnsweredAt = attempt.answeredAt;
    review.recalled ||= attempt.correct && attempt.answeredAt - item.firstAnsweredAt >= RECALL_DELAY_MS;
    onAccepted?.(attempt);
  }

  return Array.from(items.values(), ({ review }) => review);
}

export function selectDueQuranWordReviews(
  reviews: readonly QuranWordReview[],
  day: string,
  now: number,
  homeWordId: string,
) {
  return reviews
    .flatMap((review) => {
      const { wordId, dueOn, lastAnsweredAt } = review;
      return dueOn !== null && dueOn <= day && lastAnsweredAt < now && wordId !== homeWordId
        ? [{ ...review, dueOn }]
        : [];
    })
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn) || (a.wordId < b.wordId ? -1 : Number(a.wordId > b.wordId)))
    .slice(0, QURAN_WORD_REVIEW_SESSION_LIMIT);
}
