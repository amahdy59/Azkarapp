import { quranWordQuizDay } from "../content/quranWordQuizDay";

import stories from "./weeklyStories.review.json";

/** Source-checked editorial retellings, distinct from hadith quotations. */
export const WEEKLY_STORIES = stories;
export type WeeklyStory = (typeof WEEKLY_STORIES)[number];

export function weeklyStoryTarget(now: Date): WeeklyStory {
  const day = quranWordQuizDay(now);
  const week = Math.floor((Date.parse(`${day}T00:00:00Z`) - Date.UTC(2026, 11, 27)) / (7 * 86_400_000));
  return WEEKLY_STORIES[((week % WEEKLY_STORIES.length) + WEEKLY_STORIES.length) % WEEKLY_STORIES.length]!;
}
