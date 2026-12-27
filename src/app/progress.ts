import { CATEGORY_ZIKR_IDS } from "./content/azkarIds";
import { CATEGORY_IDS, type CategoryId, type DailyCollectionCompletion, type StoredSession } from "./types";

export { CATEGORY_IDS } from "./types";
export const MAIN_CATEGORY_IDS: CategoryId[] = ["morning", "evening", "before_sleep"];
/** Event-based collections also offer an explicit same-day New session action. */
export const SITUATIONAL_SESSION_CATEGORY_IDS: readonly CategoryId[] = [
  "home",
  "travel",
  "distress_anxiety",
  "mosque",
  "food_drink",
  "illness_ruqyah",
];
/**
 * Collections whose reset is governed by their own cycle, not the day boundary.
 *
 * Al-Kahf belongs to the Friday cycle (Thursday maghrib to Friday maghrib), and
 * that cycle already resets it through `ensureCurrentFridayWeek`. Letting the
 * daily reset touch it too gave one act two clocks: reading it on Friday left
 * the collection full, then Saturday's boundary cleared `completed.friday_kahf`
 * while `FRIDAY_KAHF_WEEK_KEY` still held Friday's cycle — so the app said the
 * Kahf was unread while the Friday progress said it had been opened.
 */
export const CYCLE_GOVERNED_CATEGORY_IDS: readonly CategoryId[] = ["friday_kahf"];

/** Owner: every collection starts fresh daily; Al-Kahf retains its Friday cycle. */
export const DAILY_ROUTINE_CATEGORY_IDS: readonly CategoryId[] = CATEGORY_IDS.filter(
  (category) => !CYCLE_GOVERNED_CATEGORY_IDS.includes(category),
);
/**
 * The progress day always rolls at local midnight so the displayed calendar
 * date, prayer schedule, prayer tracking, and routine progress change together.
 */
export const DEFAULT_PROGRESS_DAY_START_HOUR = 0;

export type GrowthEventKind = "leaf" | "palm" | "repeat" | "extra_leaf";
export type GardenMessageKind = "first" | "partial" | "complete" | "continue" | "welcome_back" | "yesterday_partial";
export type GardenMilestoneId = "first_leaf" | "first_palm" | "seven_palms" | "thirty_palms";

export interface GrowthEvent {
  kind: GrowthEventKind;
  category: CategoryId;
  dayKey: string;
  leafCount: number;
}

export interface GardenDay {
  dayKey: string;
  date: Date;
  completedCategories: CategoryId[];
  completedAfterPrayers: string[];
  goldenLeafCount: number;
  greenLeafCount: number;
  leafCount: number;
  /** Number of extra (non-core) categories completed this day. */
  extraLeafCount: number;
  isPalm: boolean;
  isToday: boolean;
}

export interface GardenMilestone {
  id: GardenMilestoneId;
  current: number;
  target: number;
  complete: boolean;
}

export interface GardenSummary {
  today: GardenDay;
  days: GardenDay[];
  activeDaysLast7: number;
  palmDaysLast7: number;
  lifetimeGoldenLeaves: number;
  lifetimeGreenLeaves: number;
  lifetimeLeaves: number;
  lifetimePalms: number;
  currentPalmRhythm: number;
  longestPalmRhythm: number;
  currentUsageStreak: number;
  longestUsageStreak: number;
  messageKind: GardenMessageKind;
  yesterdayLeafCount: number;
  milestones: GardenMilestone[];
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function isProgressDayKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year ?? 0, (month ?? 1) - 1, day ?? 1, 12);
  return parsed.getFullYear() === year && parsed.getMonth() === (month ?? 1) - 1 && parsed.getDate() === day;
}

function formatLocalDay(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function safeBoundaryHour(boundaryHour: number) {
  return Number.isInteger(boundaryHour) && boundaryHour >= 0 && boundaryHour <= 12
    ? boundaryHour
    : DEFAULT_PROGRESS_DAY_START_HOUR;
}

/** Resolves a devotional progress day; before-sleep activity before 04:00 stays with the previous date. */
export function getProgressDayKey(
  date = new Date(),
  boundaryHour = DEFAULT_PROGRESS_DAY_START_HOUR,
  routineId?: string,
) {
  const shifted = new Date(date);
  const hour = shifted.getHours();
  // Apply a 4-hour grace period specifically for "before_sleep" routine
  if (routineId === "before_sleep" && hour < 4) {
    shifted.setHours(hour - 4);
  } else {
    shifted.setHours(hour - safeBoundaryHour(boundaryHour));
  }
  return formatLocalDay(shifted);
}

export function dateFromProgressDayKey(dayKey: string) {
  if (!isProgressDayKey(dayKey)) {
    return new Date(Number.NaN);
  }
  const [year = 0, month = 1, day = 1] = dayKey.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

export function shiftProgressDayKey(dayKey: string, days: number) {
  const date = dateFromProgressDayKey(dayKey);
  date.setDate(date.getDate() + days);
  return formatLocalDay(date);
}

function dayOrdinal(dayKey: string) {
  const [year = 0, month = 1, day = 1] = dayKey.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

function currentTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "local";
  } catch {
    return "local";
  }
}

export function normalizeDailyCompletions(value: unknown): DailyCollectionCompletion[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const unique = new Map<string, DailyCollectionCompletion>();
  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object") {
      continue;
    }
    const record = candidate as Partial<DailyCollectionCompletion>;
    if (
      !isProgressDayKey(record.dayKey) ||
      !record.category ||
      !CATEGORY_IDS.includes(record.category) ||
      typeof record.timeZone !== "string" ||
      !record.timeZone.trim()
    ) {
      continue;
    }
    const subCatKey = record.subCategory ? `:${record.subCategory}` : "";
    unique.set(`${record.dayKey}:${record.category}${subCatKey}`, {
      dayKey: record.dayKey,
      category: record.category,
      timeZone: record.timeZone.trim(),
      completionLevel: record.completionLevel === "core" ? "core" : "complete",
      subCategory: record.subCategory,
    });
  }

  return [...unique.values()].sort(
    (a, b) => a.dayKey.localeCompare(b.dayKey) || CATEGORY_IDS.indexOf(a.category) - CATEGORY_IDS.indexOf(b.category),
  );
}

export function mergeDailyCompletions(base: DailyCollectionCompletion[], incoming: DailyCollectionCompletion[]) {
  return normalizeDailyCompletions([...base, ...incoming]);
}

export function deriveDailyCompletionsFromLegacySessions(
  sessions: StoredSession[],
  boundaryHour = DEFAULT_PROGRESS_DAY_START_HOUR,
) {
  const timeZone = currentTimeZone();
  return normalizeDailyCompletions(
    sessions
      .filter((session) => session.isComplete)
      .map((session) => ({
        dayKey: getProgressDayKey(new Date(session.completedAt), boundaryHour, session.category),
        category: session.category,
        timeZone,
        completionLevel: session.completionLevel === "core" ? "core" : "complete",
      })),
  );
}

export function recordDailyCollectionCompletion(
  records: DailyCollectionCompletion[],
  category: CategoryId,
  now = new Date(),
  boundaryHour = DEFAULT_PROGRESS_DAY_START_HOUR,
  completionLevel: "core" | "complete" = "complete",
  subCategory?: string,
) {
  const dayKey = getProgressDayKey(now, boundaryHour);
  const normalized = normalizeDailyCompletions(records);
  const dayRecords = normalized.filter((record) => record.dayKey === dayKey);
  const existing = dayRecords.find((record) => record.category === category && record.subCategory === subCategory);
  const isMainCategory = MAIN_CATEGORY_IDS.includes(category);

  if (existing) {
    const uniqueMainCategories = new Set(
      dayRecords.map((r) => r.category).filter((c) => MAIN_CATEGORY_IDS.includes(c)),
    );
    const leafCount = uniqueMainCategories.size;
    const upgraded =
      existing.completionLevel === "core" && completionLevel === "complete"
        ? normalized.map((record) =>
            record.dayKey === dayKey && record.category === category && record.subCategory === subCategory
              ? { ...record, completionLevel: "complete" as const }
              : record,
          )
        : normalized;
    return {
      records: upgraded,
      event: { kind: "repeat", category, dayKey, leafCount } satisfies GrowthEvent,
    };
  }

  const next = mergeDailyCompletions(normalized, [
    { dayKey, category, timeZone: currentTimeZone(), completionLevel, subCategory },
  ]);
  const nextDayRecords = next.filter((record) => record.dayKey === dayKey);
  const nextUniqueMainCategories = new Set(
    nextDayRecords.map((r) => r.category).filter((c) => MAIN_CATEGORY_IDS.includes(c)),
  );
  const leafCount = nextUniqueMainCategories.size;

  if (!isMainCategory) {
    return {
      records: next,
      event: { kind: "extra_leaf", category, dayKey, leafCount } satisfies GrowthEvent,
    };
  }

  return {
    records: next,
    event: {
      // It's only a new leaf/palm if we just added the first subcategory for this main category today
      kind:
        leafCount === MAIN_CATEGORY_IDS.length && nextDayRecords.filter((r) => r.category === category).length === 1
          ? "palm"
          : nextDayRecords.filter((r) => r.category === category).length === 1
            ? "leaf"
            : "repeat",
      category,
      dayKey,
      leafCount,
    } satisfies GrowthEvent,
  };
}

function categoryMap(records: DailyCollectionCompletion[]) {
  const byDay = new Map<string, { categories: Set<CategoryId>; afterPrayers: Set<string> }>();
  for (const record of normalizeDailyCompletions(records)) {
    const entry = byDay.get(record.dayKey) ?? { categories: new Set<CategoryId>(), afterPrayers: new Set<string>() };
    entry.categories.add(record.category);
    if (record.category === "after_prayer" && record.subCategory) {
      entry.afterPrayers.add(record.subCategory);
    }
    byDay.set(record.dayKey, entry);
  }
  return byDay;
}

function gardenDay(
  dayKey: string,
  todayKey: string,
  entry: { categories: Set<CategoryId>; afterPrayers: Set<string> } | undefined,
): GardenDay {
  const categories = entry?.categories ?? new Set<CategoryId>();
  const completedCategories = CATEGORY_IDS.filter((category) => categories.has(category));
  const completedAfterPrayers = entry ? Array.from(entry.afterPrayers) : [];
  const goldenCategories = MAIN_CATEGORY_IDS.filter((category) => categories.has(category));
  const greenCategories = CATEGORY_IDS.filter((id) => !MAIN_CATEGORY_IDS.includes(id) && categories.has(id));

  const goldenLeafCount = goldenCategories.length;
  const greenLeafCount = greenCategories.length;

  return {
    dayKey,
    date: dateFromProgressDayKey(dayKey),
    completedCategories,
    completedAfterPrayers,
    goldenLeafCount,
    greenLeafCount,
    leafCount: goldenLeafCount,
    extraLeafCount: greenLeafCount,
    isPalm: goldenLeafCount === MAIN_CATEGORY_IDS.length,
    isToday: dayKey === todayKey,
  };
}

export function getUsageStreakSummary(
  records: DailyCollectionCompletion[],
  now = new Date(),
  boundaryHour = DEFAULT_PROGRESS_DAY_START_HOUR,
) {
  const todayKey = getProgressDayKey(now, boundaryHour);
  const activeKeys = [...categoryMap(records).entries()]
    .filter(([dayKey, entry]) => dayKey <= todayKey && MAIN_CATEGORY_IDS.some((cat) => entry.categories.has(cat)))
    .map(([dayKey]) => dayKey)
    .sort();

  const { current: currentUsageStreak, longest: longestUsageStreak } = streaksOverDays(activeKeys, todayKey);
  return { currentUsageStreak, longestUsageStreak };
}

/** Counts consecutive progress days on which one specific collection was completed. */
export function getCategoryStreak(
  records: DailyCollectionCompletion[],
  category: CategoryId,
  now = new Date(),
  boundaryHour = DEFAULT_PROGRESS_DAY_START_HOUR,
) {
  const todayKey = getProgressDayKey(now, boundaryHour);
  const completedKeys = normalizeDailyCompletions(records)
    .filter((record) => record.category === category && record.dayKey <= todayKey)
    .map((record) => record.dayKey)
    .sort();

  const latest = completedKeys.at(-1);
  if (!latest || dayOrdinal(todayKey) - dayOrdinal(latest) > 1) {
    return 0;
  }

  let streak = 1;
  for (let index = completedKeys.length - 1; index > 0; index -= 1) {
    const current = completedKeys[index];
    const previous = completedKeys[index - 1];
    if (!current || !previous || dayOrdinal(current) - dayOrdinal(previous) !== 1) {
      break;
    }
    streak += 1;
  }
  return streak;
}

/**
 * Current and longest runs of consecutive days in a sorted list of day keys.
 *
 * The palm rhythm and the usage streak counted the same thing over different
 * lists, in two copies of the same loop. One of them is now the other's caller.
 *
 * A current run tolerates today being absent — the day is not over — but not a
 * gap before it.
 */
export function streaksOverDays(sortedKeys: readonly string[], todayKey: string) {
  let longest = 0;
  let run = 0;
  for (let index = 0; index < sortedKeys.length; index += 1) {
    const current = sortedKeys[index];
    const previous = sortedKeys[index - 1];
    run = previous && current && dayOrdinal(current) - dayOrdinal(previous) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  let current = 0;
  const latest = sortedKeys.at(-1);
  if (latest && dayOrdinal(todayKey) - dayOrdinal(latest) <= 1) {
    current = 1;
    for (let index = sortedKeys.length - 1; index > 0; index -= 1) {
      const day = sortedKeys[index];
      const previous = sortedKeys[index - 1];
      if (!day || !previous || dayOrdinal(day) - dayOrdinal(previous) !== 1) break;
      current += 1;
    }
  }

  return { current, longest };
}

export function getPalmStreakSummary(
  records: DailyCollectionCompletion[],
  now = new Date(),
  boundaryHour = DEFAULT_PROGRESS_DAY_START_HOUR,
) {
  const todayKey = getProgressDayKey(now, boundaryHour);
  const palmKeys = [...categoryMap(records).entries()]
    .filter(([dayKey, entry]) => dayKey <= todayKey && MAIN_CATEGORY_IDS.every((cat) => entry.categories.has(cat)))
    .map(([dayKey]) => dayKey)
    .sort();

  const { current: currentPalmRhythm, longest: longestPalmRhythm } = streaksOverDays(palmKeys, todayKey);
  return { currentPalmRhythm, longestPalmRhythm };
}

/**
 * How a single day is judged.
 *
 * Passed in rather than imported, because the daily path already imports
 * `MAIN_CATEGORY_IDS` from here and a module cycle between the two would be
 * worse than a parameter. It also keeps this file what it has always been: the
 * garden's arithmetic, with no opinion about prayers or pages.
 *
 * Omitted, everything is judged the way it always was.
 */
export type DayVerdict = (dayKey: string) => { palm: boolean; qualifies: boolean };

export function getGardenSummary(
  records: DailyCollectionCompletion[],
  now = new Date(),
  boundaryHour = DEFAULT_PROGRESS_DAY_START_HOUR,
  judgeDay?: DayVerdict,
): GardenSummary {
  const todayKey = getProgressDayKey(now, boundaryHour);
  const normalized = normalizeDailyCompletions(records).filter((record) => record.dayKey <= todayKey);
  const byDay = categoryMap(normalized);
  // A day participates in several summaries, but its domain verdict is identical
  // throughout this calculation. Do not retain verdicts across record revisions.
  const verdicts = new Map<string, ReturnType<DayVerdict>>();
  const verdict = (key: string) => {
    if (!verdicts.has(key)) verdicts.set(key, judgeDay!(key));
    return verdicts.get(key)!;
  };
  const days = Array.from({ length: 7 }, (_, index) => {
    const key = shiftProgressDayKey(todayKey, index - 6);
    const day = gardenDay(key, todayKey, byDay.get(key));
    return judgeDay ? { ...day, isPalm: verdict(key).palm } : day;
  });
  const today = days.at(-1) ?? gardenDay(todayKey, todayKey, byDay.get(todayKey));
  const yesterday = days.at(-2);
  const activeKeys = [...byDay.keys()].filter((dayKey) => dayKey <= todayKey).sort();

  const lifetimeGoldenLeaves = normalized.filter((record) => MAIN_CATEGORY_IDS.includes(record.category)).length;
  const lifetimeGreenLeaves = normalized.filter((record) => !MAIN_CATEGORY_IDS.includes(record.category)).length;
  const lifetimeLeaves = normalized.length;
  /* Every day the reader has any record for, judged once. A day nobody
     recorded anything on cannot earn a palm under either policy, so the keys of
     `byDay` are the whole search space — and the verdict function decides which
     policy each day is held to, since old days keep the rules they were lived
     under. */
  const judgedKeys = judgeDay ? [...byDay.keys()].filter((dayKey) => dayKey <= todayKey).sort() : [];
  const palmKeys = judgeDay ? judgedKeys.filter((dayKey) => verdict(dayKey).palm) : [];
  const qualifyingKeys = judgeDay ? judgedKeys.filter((dayKey) => verdict(dayKey).qualifies) : [];

  const lifetimePalms = judgeDay
    ? palmKeys.length
    : [...byDay.values()].filter((entry) => MAIN_CATEGORY_IDS.every((cat) => entry.categories.has(cat))).length;
  const { currentPalmRhythm, longestPalmRhythm } = judgeDay
    ? (({ current, longest }) => ({ currentPalmRhythm: current, longestPalmRhythm: longest }))(
        streaksOverDays(palmKeys, todayKey),
      )
    : getPalmStreakSummary(normalized, now, boundaryHour);
  const { currentUsageStreak, longestUsageStreak } = judgeDay
    ? (({ current, longest }) => ({ currentUsageStreak: current, longestUsageStreak: longest }))(
        streaksOverDays(qualifyingKeys, todayKey),
      )
    : getUsageStreakSummary(normalized, now, boundaryHour);

  let messageKind: GardenMessageKind;
  if (today.isPalm) {
    messageKind = "complete";
  } else if (today.leafCount > 0) {
    messageKind = "partial";
  } else if (activeKeys.length === 0) {
    messageKind = "first";
  } else if (yesterday && yesterday.leafCount > 0 && !yesterday.isPalm) {
    messageKind = "yesterday_partial";
  } else {
    const lastActiveKey = activeKeys.at(-1);
    messageKind = lastActiveKey && dayOrdinal(todayKey) - dayOrdinal(lastActiveKey) >= 2 ? "welcome_back" : "continue";
  }

  const milestones: GardenMilestone[] = [
    { id: "first_leaf", current: lifetimeGoldenLeaves, target: 1, complete: lifetimeGoldenLeaves >= 1 },
    { id: "first_palm", current: lifetimePalms, target: 1, complete: lifetimePalms >= 1 },
    { id: "seven_palms", current: lifetimePalms, target: 7, complete: lifetimePalms >= 7 },
    { id: "thirty_palms", current: lifetimePalms, target: 30, complete: lifetimePalms >= 30 },
  ];

  return {
    today,
    days,
    activeDaysLast7: days.filter((day) => day.leafCount > 0).length,
    palmDaysLast7: days.filter((day) => day.isPalm).length,
    lifetimeGoldenLeaves,
    lifetimeGreenLeaves,
    lifetimeLeaves,
    lifetimePalms,
    currentPalmRhythm,
    longestPalmRhythm,
    currentUsageStreak,
    longestUsageStreak,
    messageKind,
    yesterdayLeafCount: yesterday?.leafCount ?? 0,
    milestones,
  };
}

/** Clears stale full collections, except explicit-session and Friday-cycle progress; partial reading remains resumable. */
export function resetStaleCompletedCollections(
  completed: Record<CategoryId, Set<string>>,
  records: DailyCollectionCompletion[],
  now = new Date(),
  boundaryHour = DEFAULT_PROGRESS_DAY_START_HOUR,
) {
  const normalized = normalizeDailyCompletions(records);

  return Object.fromEntries(
    CATEGORY_IDS.map((category) => {
      // Its own cycle or an explicit new-session action owns this progress.
      if (CYCLE_GOVERNED_CATEGORY_IDS.includes(category) || SITUATIONAL_SESSION_CATEGORY_IDS.includes(category)) {
        return [category, new Set(completed[category] ?? [])];
      }
      const catDayKey = getProgressDayKey(now, boundaryHour, category);
      const isCompletedToday = normalized.some((r) => r.dayKey === catDayKey && r.category === category);
      const categoryProgress = completed[category] ?? new Set<string>();
      const knownIds = CATEGORY_ZIKR_IDS[category] ?? [];
      // A lazy collection with no startup identity list is not a completed
      // empty collection. Its daily rollover already owns tomorrow's tally.
      const isFull = knownIds.length > 0 && knownIds.every((zikrId) => categoryProgress.has(zikrId));
      return [category, isFull && !isCompletedToday ? new Set<string>() : new Set(categoryProgress)];
    }),
  ) as Record<CategoryId, Set<string>>;
}

/** Starts a new local day without erasing history or resumable situational collections. */
export function resetDailyRoutineProgress(completed: Record<CategoryId, Set<string>>) {
  return Object.fromEntries(
    CATEGORY_IDS.map((category) => [
      category,
      DAILY_ROUTINE_CATEGORY_IDS.includes(category) ? new Set<string>() : new Set(completed[category] ?? []),
    ]),
  ) as Record<CategoryId, Set<string>>;
}

export function millisecondsUntilNextProgressDay(now = new Date(), boundaryHour = DEFAULT_PROGRESS_DAY_START_HOUR) {
  const next = new Date(now);
  next.setHours(safeBoundaryHour(boundaryHour), 0, 0, 0);
  if (next.getTime() <= now.getTime()) {
    next.setDate(next.getDate() + 1);
  }
  return Math.max(1_000, next.getTime() - now.getTime());
}

/** Returns the next unfinished item, wrapping to earlier items; null means the collection is truly complete. */
export function getNextIncompleteIndex(total: number, completed: Iterable<number>, currentIndex: number) {
  if (!Number.isInteger(total) || total <= 0) {
    return null;
  }

  const completedIndexes = new Set(completed);
  for (let offset = 1; offset <= total; offset += 1) {
    const candidate = (currentIndex + offset + total) % total;
    if (!completedIndexes.has(candidate)) {
      return candidate;
    }
  }
  return null;
}

/** Returns the first unfinished item in collection order; null means the collection is complete. */
export function getFirstIncompleteIndex(total: number, completed: Iterable<number>) {
  if (!Number.isInteger(total) || total <= 0) {
    return null;
  }

  const completedIndexes = new Set(completed);
  for (let index = 0; index < total; index += 1) {
    if (!completedIndexes.has(index)) {
      return index;
    }
  }
  return null;
}

/** Returns the first unfinished item index while completion is stored by stable zikr ID. */
export function getFirstIncompleteZikrIndex(zikrs: ReadonlyArray<{ id: string }>, completedIds: Iterable<string>) {
  const completed = new Set(completedIds);
  const index = zikrs.findIndex((zikr) => !completed.has(zikr.id));
  return index < 0 ? null : index;
}

/** Returns the next unfinished item index, wrapping once, using stable zikr IDs. */
export function getNextIncompleteZikrIndex(
  zikrs: ReadonlyArray<{ id: string }>,
  completedIds: Iterable<string>,
  currentIndex: number,
) {
  if (zikrs.length === 0) {
    return null;
  }
  const completed = new Set(completedIds);
  for (let offset = 1; offset <= zikrs.length; offset += 1) {
    const candidate = (currentIndex + offset + zikrs.length) % zikrs.length;
    const zikr = zikrs[candidate];
    if (zikr && !completed.has(zikr.id)) {
      return candidate;
    }
  }
  return null;
}

export function getEffectiveCompletedForSubcategory(
  completed: Record<CategoryId, Set<string>>,
  catId: CategoryId,
  subCat?: string,
): Set<string> {
  const rawSet = completed[catId] ?? new Set<string>();
  if (catId !== "after_prayer" || !subCat) return rawSet;
  const effective = new Set<string>();
  for (const id of rawSet) {
    if (id.startsWith(`${subCat}:`)) {
      effective.add(id.slice(subCat.length + 1));
    }
  }
  return effective;
}

export function prefixZikrId(catId: CategoryId, zikrId: string, subCat?: string): string {
  return catId === "after_prayer" && subCat ? `${subCat}:${zikrId}` : zikrId;
}
