import {
  getProgressDayKey,
  isProgressDayKey,
  normalizeDailyCompletions,
  shiftProgressDayKey,
  streaksOverDays,
} from "../progress";
import { computeJuzCoverage } from "../screens/quranProgressStats";
import { PRACTICE_TIERS } from "../learning/quranWordMilestones";
import type { DailyCollectionCompletion, QuranWirdPlan } from "../types";

export const JUZ_TIERS = [1, 3, 5, 10, 15, 20, 25, 30] as const;

<<<<<<< HEAD
export interface ActivityStreakAchievement {
  id: string;
  version: 1;
  current: number;
  best: number;
  todayComplete: boolean;
  target: number | null;
  earned: number[];
  days: string[];
  earnedDates: Record<number, string>;
}

export interface JuzAchievementUnit {
  number: number;
  startPage: number;
  endPage: number;
  missingPages: number[];
  recordedPages: number;
}

export interface JuzAchievement {
  id: "quran.juz";
  version: 1;
  current: number;
  completedIds: number[];
  units: JuzAchievementUnit[];
  recommended: JuzAchievementUnit | null;
  earnedDates: Record<number, string>;
  target: number | null;
  earned: number[];
}

export interface ActivityAchievements {
  reading: ActivityStreakAchievement;
  morning: ActivityStreakAchievement;
  evening: ActivityStreakAchievement;
  juz: JuzAchievement;
}

=======
>>>>>>> codex/parallel-integration-20261227
/** Read-only projections: no position, playback, notification or temporary state earns credit. */
export function deriveActivityAchievements(
  history: Record<string, number[]>,
  completions: DailyCollectionCompletion[],
  now: Date,
  boundaryHour = 0,
  plan?: QuranWirdPlan,
<<<<<<< HEAD
): ActivityAchievements {
=======
) {
>>>>>>> codex/parallel-integration-20261227
  const today = getProgressDayKey(now, boundaryHour);
  const entries = Object.entries(history)
    .filter(([day, pages]) => isProgressDayKey(day) && day <= today && Array.isArray(pages))
    .map(([day, pages]) => [day, pages.filter((p) => Number.isInteger(p) && p >= 1 && p <= 604)] as const)
    .filter(([, pages]) => pages.length > 0);
<<<<<<< HEAD
  const track = (id: string, days: string[]): ActivityStreakAchievement => {
=======
  const track = (id: string, days: string[]) => {
>>>>>>> codex/parallel-integration-20261227
    const unique = [...new Set(days)].sort();
    const { current, longest: best } = streaksOverDays(unique, today);
    const earnedDates: Record<number, string> = {};
    let run = 0;
    for (let i = 0; i < unique.length; i++) {
      run = i > 0 && shiftProgressDayKey(unique[i - 1]!, 1) === unique[i] ? run + 1 : 1;
      for (const tier of PRACTICE_TIERS) if (run >= tier && !earnedDates[tier]) earnedDates[tier] = unique[i]!;
    }
    return {
      id,
      version: 1,
      current,
      best,
      todayComplete: unique.includes(today),
      target: PRACTICE_TIERS.find((n) => n > current) ?? null,
      earned: PRACTICE_TIERS.filter((n) => n <= best),
      days: unique,
      earnedDates,
    };
  };
  const valid = normalizeDailyCompletions(completions).filter((r) => r.dayKey <= today);
  const pages = new Set(entries.flatMap(([, values]) => values));
  const juz = computeJuzCoverage(pages);
  const planPage = plan?.repeatScope === "juz" ? plan.repeatNumber : undefined;
  const recommended =
    juz
      .filter((j) => j.missingPages.length > 0)
      .sort(
        (a, b) =>
          a.missingPages.length - b.missingPages.length ||
          Number(b.number === planPage) - Number(a.number === planPage) ||
          a.number - b.number,
      )[0] ?? null;
  const earnedDates: Record<number, string> = {};
  const accumulated = new Set<number>();
  for (const [day, values] of [...entries].sort(([a], [b]) => a.localeCompare(b))) {
    for (const page of values) accumulated.add(page);
    const count = computeJuzCoverage(accumulated).filter((j) => !j.missingPages.length).length;
    for (const tier of JUZ_TIERS) if (count >= tier && !earnedDates[tier]) earnedDates[tier] = day;
    if (count === 30) break;
  }
  const completedIds = juz.filter((j) => j.missingPages.length === 0).map((j) => j.number);
  return {
    reading: track(
      "quran.reading",
      entries.map(([day]) => day),
    ),
    morning: track(
      "adhkar.morning",
      valid.filter((r) => r.category === "morning").map((r) => r.dayKey),
    ),
    evening: track(
      "adhkar.evening",
      valid.filter((r) => r.category === "evening").map((r) => r.dayKey),
    ),
    juz: {
      id: "quran.juz",
      version: 1,
      current: completedIds.length,
      completedIds,
      units: juz,
      recommended,
      earnedDates,
      target: JUZ_TIERS.find((n) => n > completedIds.length) ?? null,
      earned: JUZ_TIERS.filter((n) => n <= completedIds.length),
    },
  };
}
