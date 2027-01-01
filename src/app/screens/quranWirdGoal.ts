import { JUZS, RUB_START_PAGES } from "../content/surahInfo";
import type { QuranWirdPlan, QuranWirdUnit } from "../types";

export const TOTAL_MUSHAF_PAGES = 604;

const unitStarts = {
  quarter: RUB_START_PAGES,
  hizb: RUB_START_PAGES.filter((_, index) => index % 4 === 0),
  juz: JUZS.map(({ startPage }) => startPage),
};

export type QuranSectionUnit = Exclude<QuranWirdUnit, "pages">;

export function getQuranSectionSpan(unit: QuranSectionUnit, start: number, quantity: number) {
  const starts = unitStarts[unit];
  const next = starts.findIndex((page) => page > start);
  const remainingUnits = next < 0 ? 1 : starts.length - next + 1;
  const end = next < 0 ? TOTAL_MUSHAF_PAGES : (starts[next + quantity - 1] ?? TOTAL_MUSHAF_PAGES + 1) - 1;
  return { start, end, remainingUnits };
}

/** A day keeps its assigned range as the reader records pages. Earlier days move the next assignment forward. */
export function getQuranWirdSection(plan: QuranWirdPlan, history: Record<string, number[]>, dayKey: string) {
  const { dailyUnit, dailyUnits, startedDayKey, startPage } = plan;
  if (plan.kind !== "daily" || !dailyUnit || dailyUnit === "pages" || !dailyUnits || !startedDayKey || !startPage)
    return null;
  const earlier = new Set<number>();
  if (dayKey >= startedDayKey) {
    for (const key in history) {
      if (key >= startedDayKey && key < dayKey) for (const page of history[key] ?? []) earlier.add(page);
    }
  }
  let cursor = startPage;
  while (earlier.has(cursor)) cursor += 1;
  if (cursor > TOTAL_MUSHAF_PAGES || dayKey < startedDayKey) {
    return { start: startPage, end: startPage, goal: 0, read: 0, nextPage: undefined, remainingUnits: 0 };
  }
  const { start, end, remainingUnits } = getQuranSectionSpan(dailyUnit, cursor, dailyUnits);
  const today = new Set(history[dayKey]);
  let goal = 0;
  let read = 0;
  let nextPage: number | undefined;
  for (let page = start; page <= end; page += 1) {
    if (earlier.has(page)) continue;
    goal += 1;
    if (today.has(page)) read += 1;
    else nextPage ??= page;
  }
  return { start, end, goal, read, nextPage, remainingUnits };
}

export interface QuranWirdGoalResult {
  dailyGoal: number;
  expired: boolean;
  remainingPages: number;
}

export interface QuranWirdDayProgress {
  goal: number;
  read: number;
  remaining: number;
  complete: boolean;
}

/** Days left, including today, before the chosen calendar month ends. */
export function getReadingMonthDuration(now: Date, calendar: "hijri" | "gregorian") {
  if (calendar === "gregorian") {
    return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
  }

  const formatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  });
  const parts = (date: Date) =>
    Object.fromEntries(
      formatter
        .formatToParts(date)
        .filter(({ type }) => type === "day" || type === "month" || type === "year")
        .map(({ type, value }) => [type, Number(value)]),
    ) as Record<"day" | "month" | "year", number>;
  const start = parts(now);

  for (let offset = 1; offset <= 32; offset += 1) {
    const candidate = new Date(now);
    candidate.setDate(candidate.getDate() + offset);
    const next = parts(candidate);
    if (next.month !== start.month || next.year !== start.year) {
      return offset;
    }
  }

  return 30;
}

function dayNumber(dayKey: string) {
  const [year, month, day] = dayKey.split("-").map(Number);
  if (!year || !month || !day) return null;
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

/**
 * Resolves the target for one devotional day from the range the reader chose.
 * The day key is passed in rather than read from the system clock so the Wird
 * overview, reader, Home card, and after-midnight boundary all use one day.
 */
export function getQuranWirdGoal(
  plan: QuranWirdPlan,
  history: Record<string, number[]>,
  activeDayKey: string,
): QuranWirdGoalResult {
  if (plan.kind === "free") {
    return { dailyGoal: 0, expired: false, remainingPages: TOTAL_MUSHAF_PAGES };
  }
  if (plan.kind === "repeating") {
    const startPage = plan.repeatStartPage ?? 1;
    const targetPage = plan.repeatEndPage ?? TOTAL_MUSHAF_PAGES;
    const dailyGoal = Math.max(1, targetPage - startPage + 1);
    const todayPages = new Set(history[activeDayKey] ?? []);
    let readToday = 0;
    for (let p = startPage; p <= targetPage; p++) {
      if (todayPages.has(p)) readToday++;
    }
    const remainingPages = Math.max(0, dailyGoal - readToday);
    return {
      dailyGoal,
      expired: false,
      remainingPages,
    };
  }
  const section = getQuranWirdSection(plan, history, activeDayKey);
  if (section) return { dailyGoal: section.goal, expired: false, remainingPages: section.goal - section.read };
  if (plan.kind === "daily" || !plan.durationDays || !plan.startedDayKey) {
    return { dailyGoal: plan.dailyPages, expired: false, remainingPages: TOTAL_MUSHAF_PAGES };
  }

  const startPage = plan.startPage ?? 1;
  const targetPage = plan.targetPage ?? TOTAL_MUSHAF_PAGES;
  const completed = new Set(
    Object.entries(history)
      .filter(([dayKey]) => dayKey >= plan.startedDayKey!)
      .flatMap(([, pages]) => pages)
      .filter((page) => page >= startPage && page <= targetPage),
  ).size;
  const remainingPages = Math.max(0, targetPage - startPage + 1 - completed);

  const started = dayNumber(plan.startedDayKey);
  const active = dayNumber(activeDayKey);
  const elapsed = started === null || active === null ? 0 : Math.max(0, active - started);
  const expired = remainingPages > 0 && elapsed >= plan.durationDays;
  const remainingDays = Math.max(1, plan.durationDays - elapsed);

  return {
    dailyGoal: expired ? 0 : Math.ceil(remainingPages / remainingDays),
    expired,
    remainingPages,
  };
}

export function effectiveDailyGoal(
  plan: QuranWirdPlan,
  history: Record<string, number[]>,
  activeDayKey: string,
): number {
  return getQuranWirdGoal(plan, history, activeDayKey).dailyGoal;
}

/**
 * Returns unified today progress and completion across all plan kinds.
 * For repeating plans, pages read are strictly measured within the defined repeat range.
 */
export function getQuranWirdDayProgress(
  plan: QuranWirdPlan | undefined,
  history: Record<string, number[]>,
  activeDayKey: string,
): QuranWirdDayProgress {
  if (!plan) {
    const read = new Set(history[activeDayKey] ?? []).size;
    return { goal: 0, read, remaining: 0, complete: false };
  }
  if (plan.kind === "free") {
    const read = new Set(history[activeDayKey] ?? []).size;
    return { goal: 0, read, remaining: 0, complete: read > 0 };
  }
  if (plan.kind === "repeating") {
    const startPage = plan.repeatStartPage ?? 1;
    const targetPage = plan.repeatEndPage ?? TOTAL_MUSHAF_PAGES;
    const goal = Math.max(1, targetPage - startPage + 1);
    const todayPages = new Set(history[activeDayKey] ?? []);
    let read = 0;
    for (let p = startPage; p <= targetPage; p++) {
      if (todayPages.has(p)) read++;
    }
    const remaining = Math.max(0, goal - read);
    return {
      goal,
      read,
      remaining,
      complete: goal > 0 && read >= goal,
    };
  }

  const section = getQuranWirdSection(plan, history, activeDayKey);
  if (section)
    return {
      goal: section.goal,
      read: section.read,
      remaining: section.goal - section.read,
      complete: section.goal > 0 && section.read === section.goal,
    };
  const goal = getQuranWirdGoal(plan, history, activeDayKey).dailyGoal;
  const read = new Set(history[activeDayKey] ?? []).size;
  const remaining = Math.max(0, goal - read);
  return {
    goal,
    read,
    remaining,
    complete: goal > 0 && read >= goal,
  };
}
