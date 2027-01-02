import { isProgressDayKey, streaksOverDays } from "../progress";
import { QURAN_WORD_DAILY_QUESTION_COUNT } from "../content/quranWordQuiz";
import { quranWordQuizDay } from "../content/quranWordQuizDay";
import {
  projectQuranWordReviews,
  type QuranWordReviewAttempt,
  type QuranWordReviewExposure,
} from "./quranWordReviewSchedule";

export const PRACTICE_TIERS = [3, 5, 7, 14, 21, 30, 60, 90, 180, 365] as const;
export const RECALL_TIERS = [3, 5, 10, 15, 20, 25, 30] as const;

export interface QuranWordMilestone {
  id: "practice" | "recall";
  current: number;
  best: number;
  target: number | null;
  earned: number[];
}

type BoundAttempt = QuranWordReviewAttempt & { firstAnsweredAt: number };

/** Derive recognition only from durable evidence. Nothing is written or announced on replay. */
export function deriveQuranWordMilestones(
  practice: readonly QuranWordReviewExposure[],
  exposures: readonly QuranWordReviewExposure[],
  attempts: readonly BoundAttempt[],
  now: Date,
): QuranWordMilestone[] {
  const today = quranWordQuizDay(now);
  const valid = (record: QuranWordReviewExposure | QuranWordReviewAttempt) =>
    isProgressDayKey(record.day) &&
    record.day <= today &&
    Number.isFinite(record.answeredAt) &&
    record.answeredAt >= 0 &&
    record.answeredAt <= now.getTime();
  const days = [...new Set(practice.filter(valid).map(({ day }) => day))].sort();
  const streak = streaksOverDays(days, today);
  const first = new Map<string, QuranWordReviewExposure>();
  for (const exposure of exposures.filter(valid)) {
    const existing = first.get(exposure.wordId);
    if (!existing || exposure.answeredAt < existing.answeredAt) first.set(exposure.wordId, exposure);
  }
  // Keep ledger order: the first accepted answer wins, including an incorrect answer.
  const reviews = projectQuranWordReviews(
    [...first.values()],
    attempts.filter((attempt) => valid(attempt) && first.get(attempt.wordId)?.answeredAt === attempt.firstAnsweredAt),
  );
  const recalled = reviews.filter((review) => review.recalled).length;
  const track = (
    id: QuranWordMilestone["id"],
    current: number,
    best: number,
    tiers: readonly number[],
  ): QuranWordMilestone => ({
    id,
    current,
    best,
    target: tiers.find((tier) => tier > current) ?? null,
    earned: tiers.filter((tier) => tier <= best),
  });
  return [
    track("practice", streak.current, streak.longest, PRACTICE_TIERS),
    track("recall", recalled, recalled, RECALL_TIERS),
  ];
}

/** Counts finished rounds from saved vocabulary practice only. Each local day can earn one. */
export function countCompletedQuranWordRounds(practice: readonly QuranWordReviewExposure[], now: Date) {
  const today = quranWordQuizDay(now);
  const days = new Map<string, Set<string>>();
  for (const { day, wordId, answeredAt } of practice) {
    if (
      !isProgressDayKey(day) ||
      day > today ||
      !Number.isFinite(answeredAt) ||
      answeredAt < 0 ||
      answeredAt > now.getTime()
    )
      continue;
    const words = days.get(day) ?? new Set<string>();
    words.add(wordId);
    days.set(day, words);
  }
  return [...days.values()].filter((words) => words.size >= QURAN_WORD_DAILY_QUESTION_COUNT).length;
}
