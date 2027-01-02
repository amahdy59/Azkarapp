import { normalizeOccasions, mergeOccasions, emptyOccasions } from "./occasions";
import { cardImagePreference } from "./cardImagePreference";
import type {
  AppLanguage,
  AppStateSnapshot,
  CategoryId,
  ColorBlindSupport,
  DailyHabitCompletion,
  DailyHabitId,
  LocationSettings,
  MushafTajweedPreferences,
  MushafTextScale,
  MushafTheme,
  PrayerTrackingRecord,
  QuranReadingEvent,
  QuranReadingPosition,
  QuranVerseBookmark,
  QuranWirdPlan,
  ReminderSettings,
  StoredSession,
  TajweedExplanationLanguage,
  TajweedHighlightStyle,
  TajweedRuleGroupId,
  ThemeMode,
} from "./types";
import {
  CATEGORY_IDS,
  DAILY_ROUTINE_CATEGORY_IDS,
  DEFAULT_PROGRESS_DAY_START_HOUR,
  deriveDailyCompletionsFromLegacySessions,
  getProgressDayKey,
  mergeDailyCompletions,
  normalizeDailyCompletions,
  isProgressDayKey,
} from "./progress";
import { ALL_STATIC_ZIKR_IDS, CATEGORY_ZIKR_IDS } from "./content/azkarIds";
import { normalizeZikrHistory, mergeZikrHistory } from "./zikrHistory";
import { CALCULATION_METHODS, DEFAULT_LOCATION } from "./content/prayerCalculation";
import { reconcileLocalSnapshot } from "./localSnapshotMerge";
import { normalizeMushafShortcuts } from "./mushafDestinations";

export type { AppLanguage, AppStateSnapshot, CategoryId, StoredSession } from "./types";

export const APP_STATE_STORAGE_KEY = "azkarapp.state.v1";
const STORAGE_KEY = APP_STATE_STORAGE_KEY;
const LEGACY_SAVED_ZIKR_STORAGE_KEY = "azkarapp.saved-zikr.v1";
export const MAX_STORED_SESSIONS = 500;

const PRAYER_TRACKING_NAMES = new Set(["fajr", "dhuhr", "asr", "maghrib", "isha"]);

/**
 * Keeps only well-formed tracking records.
 *
 * A record with an unknown prayer id or no day is dropped rather than coerced:
 * showing a prayer ticked that the user never ticked is worse than showing none.
 * Records where both flags are false carry no information and are dropped too,
 * which keeps the stored array proportional to what was actually marked.
 */
function normalizePrayerTracking(value: unknown): PrayerTrackingRecord[] {
  if (!Array.isArray(value)) return [];
  const byKey = new Map<string, PrayerTrackingRecord>();
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Partial<PrayerTrackingRecord>;
    if (typeof record.dayKey !== "string" || !record.dayKey) continue;
    if (typeof record.prayer !== "string" || !PRAYER_TRACKING_NAMES.has(record.prayer)) continue;
    const location = record.location === "mosque" || record.location === "home" ? record.location : undefined;
    /* A record that names the mosque is a mosque record however it was
       written, so the two fields can never disagree on the way in. */
    const mosque = record.mosque === true || location === "mosque";
    const adhkar = record.adhkar === true;
    const sunnahBefore = record.sunnahBefore === true;
    const sunnahAfter = record.sunnahAfter === true;
    const sunnah = record.sunnah === true || sunnahBefore || sunnahAfter;
    if (!mosque && !adhkar && !sunnah && !location) continue;
    byKey.set(`${record.dayKey}:${record.prayer}`, {
      dayKey: record.dayKey,
      prayer: record.prayer as PrayerTrackingRecord["prayer"],
      mosque,
      adhkar,
      ...(location ? { location } : {}),
      ...(sunnah ? { sunnah } : {}),
      ...(sunnahBefore ? { sunnahBefore } : {}),
      ...(sunnahAfter ? { sunnahAfter } : {}),
    });
  }
  return [...byKey.values()];
}

/** Later records win per (day, prayer); the union of both devices' days is kept. */
function mergePrayerTracking(base: PrayerTrackingRecord[], incoming: PrayerTrackingRecord[]): PrayerTrackingRecord[] {
  const byKey = new Map<string, PrayerTrackingRecord>();
  for (const record of [...base, ...incoming]) {
    byKey.set(`${record.dayKey}:${record.prayer}`, record);
  }
  return [...byKey.values()];
}

const VALID_HABIT_IDS = new Set<DailyHabitId>(["active", "quran_wird", "mosque_3", "mosque_5"]);

/** Keeps well-formed daily companion habit records (Quran wird, mosque prayers). */
export function normalizeDailyHabits(value: unknown): DailyHabitCompletion[] {
  if (!Array.isArray(value)) return [];
  const byKey = new Map<string, DailyHabitCompletion>();
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Partial<DailyHabitCompletion>;
    if (typeof record.dayKey !== "string" || !isProgressDayKey(record.dayKey)) continue;
    if (typeof record.habit !== "string" || !VALID_HABIT_IDS.has(record.habit as DailyHabitId)) continue;
    const timeZone = typeof record.timeZone === "string" ? record.timeZone : "UTC";
    const key = record.habit.startsWith("mosque_") ? `${record.dayKey}:mosque` : `${record.dayKey}:${record.habit}`;
    byKey.set(key, {
      dayKey: record.dayKey,
      habit: record.habit as DailyHabitId,
      timeZone,
    });
  }
  return [...byKey.values()];
}

/** Merges habit records with later incoming records taking precedence. */
export function mergeDailyHabits(
  base: DailyHabitCompletion[] = [],
  incoming: DailyHabitCompletion[] = [],
): DailyHabitCompletion[] {
  const byKey = new Map<string, DailyHabitCompletion>();
  for (const record of [...base, ...incoming]) {
    const key = record.habit.startsWith("mosque_") ? `${record.dayKey}:mosque` : `${record.dayKey}:${record.habit}`;
    byKey.set(key, record);
  }
  return [...byKey.values()];
}

export const DEFAULT_APP_STATE: AppStateSnapshot = {
  occasions: emptyOccasions(),
  settings: {
    language: "ar",
    darkMode: true,
    themeMode: "midnight",
    showTransliteration: false,
    showTranslation: false,
    textSize: "medium",
    zikrFont: "clear",
    highContrast: false,
    boldText: false,
    reduceMotion: false,
    readerToolLabels: false,
    readerMeaningOnly: false,
    reduceTransparency: false,
    paperTexture: true,
    masbahaAppearance: "beads",
    appMaterial: "solid",
    homeMaterial: "inherit",
    homeWirdImages: false,
    categoryImages: false,
    wirdProgressStyle: "ring",
    prayerStripVariant: "classic",
    showPrayerCards: true,
    prayerCardsAboveCountdown: false,
    hapticFeedback: true,
    forceRtl: false,
    colorBlindSupport: "none",
    reminders: {
      audio: "silent",
      prayer: { enabled: true, leadMinutes: 15, prayers: ["fajr", "dhuhr", "asr", "maghrib", "isha"] },
      morning: { enabled: true, time: "07:30" },
      evening: { enabled: true, time: "18:30" },
      before_sleep: { enabled: true, time: "22:00" },
      after_prayer: { enabled: true, time: "14:00" },
      friday: { enabled: true },
      fridayDua: { enabled: true },
      beforeFajrDua: { enabled: true },
      fridaySalawat: { enabled: true },
      fastingPreparation: { enabled: true },
      onlyWhenIncomplete: true,
    },
    weeklyGoalDays: 4,
    // Deliberately unset: a goal nobody chose is not a goal.
    mosquePrayerGoal: undefined,
    // Stamped on first launch; absent means every day is a legacy day.
    dailyPathStartDayKey: undefined,
    quietProgressEnabled: true,
    achievementRecognitionEnabled: true,
    progressDayStartHour: DEFAULT_PROGRESS_DAY_START_HOUR,
    calendarType: "hijri",
    hijriDateOffset: 0,
    routineModes: {
      morning: "complete",
      evening: "complete",
      before_sleep: "complete",
      after_prayer: "complete",
    },
    location: DEFAULT_LOCATION,
  },
  profile: {
    displayName: "Guest",
    email: "",
    avatarUrl: "",
    isGuest: true,
    accountUserId: "",
  },
  completed: Object.fromEntries(CATEGORY_IDS.map((id) => [id, []])) as unknown as Record<CategoryId, string[]>,
  sessions: [],
  zikrHistory: [],
  dailyCompletions: [],
  prayerTracking: [],
  dailyHabits: [],
  savedZikrIds: [],
  khatmahPage: 1,
  mushafTheme: "follow-app",
  mushafColorGestures: true,
  mushafLayout: "auto",
  mushafToolbarSide: "right",
  mushafTextScale: "medium",
  mushafTajweed: {
    enabled: false,
    interactive: true,
    highlightStyle: "word",
    focusedRules: [],
    showRuleExplanations: true,
    followRecitation: true,
    explanationLanguage: "app",
  },
  mushafBookmarks: [],
  mushafQuickShortcuts: normalizeMushafShortcuts(undefined),
  surahReadingPages: {},
  mushafVerseBookmarks: [],
  dailyWirdGoal: 4,
  wirdHistory: {},
  quranWirdDailyGoals: {},
  quranWirdCompletionAnnounced: undefined,
  quranLastReadingEvent: undefined,
  quranReadingPosition: { page: 1, surahNumber: 1, ayahNumber: 1, juzNumber: 1 },
  quranWirdPlan: { kind: "daily", dailyPages: 4 },
  partialZikrCounts: {},
};

function isLanguage(value: string): value is AppLanguage {
  return ["en", "ar"].includes(value);
}

function normalizeMushafTheme(value: unknown): MushafTheme {
  if (value === "follow-app" || value === "midnight" || value === "light" || value === "dark" || value === "oled") {
    return value;
  }
  // Legacy parchment already followed dark mode; pure white remains an
  // explicit light preference so an existing choice is not silently lost.
  if (value === "parchment") return "follow-app";
  if (value === "white") return "light";
  return "follow-app";
}

function normalizeMushafTextScale(value: unknown): MushafTextScale {
  return value === "small" || value === "large" ? value : "medium";
}

const VALID_TAJWEED_GROUPS: readonly TajweedRuleGroupId[] = [1, 3, 4, 5, 6, 7, 8, 9];
const VALID_TAJWEED_HIGHLIGHTS: readonly TajweedHighlightStyle[] = ["none", "letter", "word", "ayah", "word-ayah"];

export const DEFAULT_MUSHAF_TAJWEED_PREFERENCES: MushafTajweedPreferences = {
  enabled: false,
  interactive: true,
  highlightStyle: "word",
  focusedRules: [],
  showRuleExplanations: true,
  followRecitation: true,
  explanationLanguage: "app",
};

export function normalizeMushafTajweedPreferences(value: unknown): MushafTajweedPreferences {
  if (!value || typeof value !== "object") return { ...DEFAULT_MUSHAF_TAJWEED_PREFERENCES, focusedRules: [] };
  const raw = value as Partial<MushafTajweedPreferences>;
  const highlightStyle: TajweedHighlightStyle =
    typeof raw.highlightStyle === "string" &&
    VALID_TAJWEED_HIGHLIGHTS.includes(raw.highlightStyle as TajweedHighlightStyle)
      ? (raw.highlightStyle as TajweedHighlightStyle)
      : DEFAULT_MUSHAF_TAJWEED_PREFERENCES.highlightStyle;
  const explanationLanguage: TajweedExplanationLanguage =
    raw.explanationLanguage === "ar" || raw.explanationLanguage === "en" || raw.explanationLanguage === "app"
      ? raw.explanationLanguage
      : DEFAULT_MUSHAF_TAJWEED_PREFERENCES.explanationLanguage;
  const focusedRules = Array.isArray(raw.focusedRules)
    ? Array.from(
        new Set(
          raw.focusedRules.filter(
            (id): id is TajweedRuleGroupId =>
              typeof id === "number" && VALID_TAJWEED_GROUPS.includes(id as TajweedRuleGroupId),
          ),
        ),
      ).sort((a, b) => a - b)
    : [];
  return {
    enabled: raw.enabled === true,
    interactive: raw.interactive !== false,
    highlightStyle,
    focusedRules,
    showRuleExplanations: raw.showRuleExplanations !== false,
    followRecitation: raw.followRecitation !== false,
    explanationLanguage,
  };
}

function normalizeQuranReadingPosition(value: unknown, fallbackPage = 1): QuranReadingPosition {
  if (!value || typeof value !== "object") {
    return fallbackPage === 1 ? { page: 1, surahNumber: 1, ayahNumber: 1, juzNumber: 1 } : { page: fallbackPage };
  }
  const position = value as Partial<QuranReadingPosition>;
  const safe = (candidate: unknown, min: number, max: number) =>
    typeof candidate === "number" && Number.isInteger(candidate) && candidate >= min && candidate <= max
      ? candidate
      : undefined;
  return {
    page: safe(position.page, 1, 604) ?? fallbackPage,
    surahNumber: safe(position.surahNumber, 1, 114),
    ayahNumber: safe(position.ayahNumber, 1, 286),
    juzNumber: safe(position.juzNumber, 1, 30),
  };
}

/**
 * `quranReadingBookmark` was removed in DEC-112 and is dropped on load.
 *
 * It was a manual "reading place" that overrode the automatic position for
 * Continue reading — permanently, and with no sign it was doing so. A reader
 * who pinned page 3 and then read to page 200 was still sent back to page 3.
 * Where the reader is is now one fact, kept automatically; a page worth
 * returning to is a page bookmark.
 */

function normalizeQuranVerseBookmarks(value: unknown): QuranVerseBookmark[] {
  if (!Array.isArray(value)) return [];
  const byVerse = new Map<string, QuranVerseBookmark>();
  for (const candidate of value) {
    let verseKey: unknown;
    let page: unknown;
    if (typeof candidate === "string") {
      const parts = candidate.split(":");
      verseKey = parts.length >= 2 ? `${parts[0]}:${parts[1]}` : undefined;
      page = Number(parts[2]);
    } else if (candidate && typeof candidate === "object") {
      ({ verseKey, page } = candidate as Partial<QuranVerseBookmark>);
    }
    if (typeof verseKey !== "string" || typeof page !== "number" || !Number.isInteger(page)) continue;
    const match = /^(\d{1,3}):(\d{1,3})$/.exec(verseKey);
    if (!match) continue;
    const surah = Number(match[1]);
    const ayah = Number(match[2]);
    if (surah < 1 || surah > 114 || ayah < 1 || ayah > 286 || page < 1 || page > 604) continue;
    byVerse.set(verseKey, { verseKey, page });
  }
  return [...byVerse.values()];
}

function normalizeQuranWirdDailyGoals(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      ([dayKey, goal]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(dayKey) && Number.isInteger(goal) && Number(goal) >= 1 && Number(goal) <= 604,
    ),
  ) as Record<string, number>;
}

/** Zikr id to Mushaf page, dropping anything that is not a real page number. */
function normalizeSurahReadingPages(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      ([zikrId, page]) => zikrId.length > 0 && Number.isInteger(page) && Number(page) >= 1 && Number(page) <= 604,
    ),
  ) as Record<string, number>;
}

/** Collection reader positions follow daily tallies; the main Mushaf is independent. */
export function resetDailySurahPages(pages: Record<string, number>): Record<string, number> {
  return Object.fromEntries(Object.entries(pages).filter(([id]) => id === "friday-kahf"));
}

/** Owner-approved compatibility for the former combined Three Quls item. */
const RUQYAH_SURAH_IDS = ["ir-ref-5a", "ir-ref-5b", "ir-ref-5c"] as const;
const expandLegacyZikrId = (id: string): readonly string[] => (id === "ir-ref-5" ? RUQYAH_SURAH_IDS : [id]);

/** Zikr id to in-progress partial tally, dropping anything that is not a positive integer. */
function normalizePartialZikrCounts(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const counts = Object.fromEntries(
    Object.entries(value).filter(
      ([zikrId, count]) => zikrId.length > 0 && Number.isInteger(count) && Number(count) >= 1 && Number(count) <= 10000,
    ),
  ) as Record<string, number>;
  const legacy = counts["ir-ref-5"];
  if (legacy !== undefined) {
    delete counts["ir-ref-5"];
    for (const id of RUQYAH_SURAH_IDS) counts[id] ??= legacy;
  }
  return counts;
}

/** Match daily collection-tally rollover, preserving the weekly Al-Kahf cycle. */
export function resetDailyPartialCounts(counts: Record<string, number>): Record<string, number> {
  const dailyIds = new Set(DAILY_ROUTINE_CATEGORY_IDS.flatMap((category) => CATEGORY_ZIKR_IDS[category] ?? []));
  return Object.fromEntries(
    Object.entries(counts).filter(
      ([id]) => !dailyIds.has(id.split(":").at(-1)!) && !/^(comprehensive|friday)-dua-/.test(id),
    ),
  );
}

function normalizeMasbahaAppearance(value: unknown): NonNullable<AppStateSnapshot["settings"]["masbahaAppearance"]> {
  if (value === "minimal" || value === "emerald") return "minimal";
  if (value === "beads" || value === "ivory") return "beads";
  if (value === "landscape" || value === "midnight") return "landscape";
  return "beads";
}

export function normalizeMasbahaState(value: unknown): AppStateSnapshot["masbahaState"] {
  if (!value || typeof value !== "object") return undefined;
  const v = value as Record<string, unknown>;
  const count = typeof v.count === "number" && Number.isFinite(v.count) && v.count >= 0 ? Math.floor(v.count) : 0;
  const target = typeof v.target === "number" && Number.isFinite(v.target) && v.target >= 0 ? Math.floor(v.target) : 0;
  const laps = typeof v.laps === "number" && Number.isFinite(v.laps) && v.laps >= 0 ? Math.floor(v.laps) : 0;
  const selectedZikrId =
    typeof v.selectedZikrId === "string" && v.selectedZikrId.length > 0 ? v.selectedZikrId : undefined;
  const dayKey = typeof v.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.dayKey) ? v.dayKey : undefined;

  let items:
    Record<string, { count: number; target: number; laps: number; dayKey?: string; roundId?: string }> | undefined =
    undefined;
  if (v.items && typeof v.items === "object" && !Array.isArray(v.items)) {
    const parsedItems = new Map<
      string,
      { count: number; target: number; laps: number; dayKey?: string; roundId?: string }
    >();
    for (const [id, item] of Object.entries(v.items)) {
      if (
        id.length > 0 &&
        id !== "__proto__" &&
        id !== "constructor" &&
        id !== "prototype" &&
        item &&
        typeof item === "object"
      ) {
        const itemObj = item as Record<string, unknown>;
        const itemCount =
          typeof itemObj.count === "number" && Number.isFinite(itemObj.count) && itemObj.count >= 0
            ? Math.floor(itemObj.count)
            : 0;
        const itemTarget =
          typeof itemObj.target === "number" && Number.isFinite(itemObj.target) && itemObj.target >= 0
            ? Math.floor(itemObj.target)
            : 0;
        const itemLaps =
          typeof itemObj.laps === "number" && Number.isFinite(itemObj.laps) && itemObj.laps >= 0
            ? Math.floor(itemObj.laps)
            : 0;
        const itemDayKey =
          typeof itemObj.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(itemObj.dayKey) ? itemObj.dayKey : undefined;
        parsedItems.set(id, {
          count: itemCount,
          target: itemTarget,
          laps: itemLaps,
          ...(itemDayKey ? { dayKey: itemDayKey } : {}),
          ...(typeof itemObj.roundId === "string" && /^[a-zA-Z0-9-]{1,80}$/.test(itemObj.roundId)
            ? { roundId: itemObj.roundId }
            : {}),
        });
      }
    }
    if (parsedItems.size > 0) {
      items = Object.setPrototypeOf(Object.fromEntries(parsedItems), null);
    }
  }

  const completions = Object.fromEntries(
    Object.entries(v.completions && typeof v.completions === "object" ? v.completions : {})
      .filter(
        ([id, item]) =>
          id.length > 0 &&
          id.length <= 80 &&
          item &&
          typeof item === "object" &&
          isProgressDayKey(item.dayKey) &&
          typeof item.zikrId === "string" &&
          item.zikrId.length <= 120 &&
          Number.isSafeInteger(item.repetitions) &&
          item.repetitions > 0,
      )
      .map(([id, item]) => [
        id,
        {
          dayKey: item.dayKey,
          zikrId: item.zikrId,
          repetitions: item.repetitions,
          ...(item.undone === true ? { undone: true } : {}),
        },
      ]),
  );
  return {
    ...(Object.keys(completions).length ? { completions } : {}),
    count,
    target,
    laps,
    ...(typeof v.nativeSessionId === "string" && /^[a-zA-Z0-9-]{1,80}$/.test(v.nativeSessionId)
      ? { nativeSessionId: v.nativeSessionId }
      : {}),
    ...(selectedZikrId ? { selectedZikrId } : {}),
    ...(typeof v.roundId === "string" && /^[a-zA-Z0-9-]{1,80}$/.test(v.roundId) ? { roundId: v.roundId } : {}),
    ...(dayKey ? { dayKey } : {}),
    ...(items ? { items } : {}),
  };
}

export function resetDailyMasbahaState(
  state: NonNullable<AppStateSnapshot["masbahaState"]>,
  currentDayKey: string,
): AppStateSnapshot["masbahaState"] {
  const isDifferentDay = Boolean(state.dayKey && state.dayKey !== currentDayKey);
  const nextItems: Record<string, { count: number; target: number; laps: number; dayKey?: string; roundId?: string }> =
    {};
  for (const [id, item] of Object.entries(state.items ?? {})) {
    if (item.dayKey === currentDayKey) {
      nextItems[id] = item;
    }
  }
  return {
    ...state,
    roundId: isDifferentDay ? undefined : state.roundId,
    count: isDifferentDay ? 0 : state.count,
    laps: isDifferentDay ? 0 : state.laps,
    dayKey: currentDayKey,
    ...(Object.keys(nextItems).length > 0 ? { items: nextItems } : { items: undefined }),
  };
}

function normalizeWirdHistory(value: unknown): Record<string, number[]> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).flatMap(([dayKey, pages]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey) || !Array.isArray(pages)) return [];
      const validPages = Array.from(
        new Set(
          pages.filter(
            (page): page is number => typeof page === "number" && Number.isInteger(page) && page >= 1 && page <= 604,
          ),
        ),
      ).sort((a, b) => a - b);
      return validPages.length > 0 ? [[dayKey, validPages] as const] : [];
    }),
  );
}

function mergeWirdHistories(base: unknown, incoming: unknown): Record<string, number[]> {
  const left = normalizeWirdHistory(base);
  const right = normalizeWirdHistory(incoming);
  const merged = { ...left };
  for (const [dayKey, pages] of Object.entries(right)) {
    merged[dayKey] = Array.from(new Set([...(merged[dayKey] ?? []), ...pages])).sort((a, b) => a - b);
  }
  return merged;
}

function normalizeQuranReadingEvent(value: unknown): QuranReadingEvent | undefined {
  if (!value || typeof value !== "object") return undefined;
  const event = value as Partial<QuranReadingEvent>;
  if (typeof event.dayKey !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(event.dayKey)) return undefined;
  if (!Array.isArray(event.pages)) return undefined;
  const pages = Array.from(
    new Set(event.pages.filter((page): page is number => Number.isInteger(page) && page >= 1 && page <= 604)),
  ).sort((a, b) => a - b);
  return pages.length > 0 ? { dayKey: event.dayKey, pages } : undefined;
}

function normalizeQuranWirdPlan(value: unknown, fallbackGoal: number): QuranWirdPlan {
  if (!value || typeof value !== "object") return { kind: "daily", dailyPages: fallbackGoal };
  const plan = value as Partial<QuranWirdPlan>;
  const kind =
    plan.kind === "khatmah30" ||
    plan.kind === "custom" ||
    plan.kind === "hijriMonth" ||
    plan.kind === "gregorianMonth" ||
    plan.kind === "free" ||
    plan.kind === "repeating"
      ? plan.kind
      : "daily";
  const dailyPages =
    typeof plan.dailyPages === "number" &&
    Number.isInteger(plan.dailyPages) &&
    plan.dailyPages >= 1 &&
    plan.dailyPages <= 604
      ? plan.dailyPages
      : fallbackGoal;
  const dailyUnit =
    plan.dailyUnit === "pages" || plan.dailyUnit === "quarter" || plan.dailyUnit === "hizb" || plan.dailyUnit === "juz"
      ? plan.dailyUnit
      : undefined;
  const dailyUnits =
    typeof plan.dailyUnits === "number" &&
    Number.isInteger(plan.dailyUnits) &&
    plan.dailyUnits >= 1 &&
    plan.dailyUnits <= 604
      ? plan.dailyUnits
      : undefined;
  const durationDays =
    typeof plan.durationDays === "number" &&
    Number.isInteger(plan.durationDays) &&
    plan.durationDays >= 1 &&
    plan.durationDays <= 604
      ? plan.durationDays
      : undefined;
  const startedDayKey =
    typeof plan.startedDayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(plan.startedDayKey)
      ? plan.startedDayKey
      : undefined;
  const startPage =
    typeof plan.startPage === "number" &&
    Number.isInteger(plan.startPage) &&
    plan.startPage >= 1 &&
    plan.startPage <= 604
      ? plan.startPage
      : undefined;
  const targetPage =
    typeof plan.targetPage === "number" &&
    Number.isInteger(plan.targetPage) &&
    plan.targetPage >= 1 &&
    plan.targetPage <= 604 &&
    plan.targetPage >= (startPage ?? 1)
      ? plan.targetPage
      : undefined;
  const sectionPlan =
    kind === "daily" && dailyUnit && dailyUnit !== "pages" && dailyUnits && startPage && startedDayKey;
  const timed = kind === "custom" || kind === "khatmah30" || kind === "hijriMonth" || kind === "gregorianMonth";

  if (kind === "repeating") {
    const rawStart =
      typeof plan.repeatStartPage === "number" &&
      Number.isInteger(plan.repeatStartPage) &&
      plan.repeatStartPage >= 1 &&
      plan.repeatStartPage <= 604
        ? plan.repeatStartPage
        : 1;
    const rawEnd =
      typeof plan.repeatEndPage === "number" &&
      Number.isInteger(plan.repeatEndPage) &&
      plan.repeatEndPage >= 1 &&
      plan.repeatEndPage <= 604
        ? plan.repeatEndPage
        : 604;
    const repeatStartPage = Math.min(rawStart, rawEnd);
    const repeatEndPage = Math.max(rawStart, rawEnd);
    const repeatScope =
      plan.repeatScope === "juz" || plan.repeatScope === "surah" || plan.repeatScope === "custom"
        ? plan.repeatScope
        : undefined;
    const repeatNumber =
      typeof plan.repeatNumber === "number" && Number.isInteger(plan.repeatNumber) && plan.repeatNumber >= 1
        ? plan.repeatNumber
        : undefined;
    const rangePages = repeatEndPage - repeatStartPage + 1;
    return {
      kind: "repeating",
      dailyPages: rangePages,
      repeatStartPage,
      repeatEndPage,
      ...(repeatScope ? { repeatScope } : {}),
      ...(repeatNumber !== undefined ? { repeatNumber } : {}),
      ...(startedDayKey ? { startedDayKey } : {}),
    };
  }

  return {
    kind,
    dailyPages: kind === "free" ? 0 : kind === "khatmah30" ? 21 : dailyPages,
    ...(sectionPlan
      ? {
          dailyUnit,
          dailyUnits: Math.min(dailyUnits, { quarter: 240, hizb: 60, juz: 30 }[dailyUnit]),
          startPage,
          targetPage: 604,
        }
      : {}),
    ...(timed && (durationDays || kind === "hijriMonth" || kind === "gregorianMonth")
      ? { durationDays: durationDays ?? 30 }
      : {}),
    ...(startedDayKey ? { startedDayKey } : {}),
    ...(timed && startPage !== undefined ? { startPage } : {}),
    ...(timed && targetPage !== undefined ? { targetPage } : {}),
  };
}

function isTextSize(value: string): value is AppStateSnapshot["settings"]["textSize"] {
  return ["small", "medium", "large"].includes(value);
}

function isZikrFont(value: string): value is NonNullable<AppStateSnapshot["settings"]["zikrFont"]> {
  return ["humanist", "clear", "naskh"].includes(value);
}

function isWeeklyGoalDays(value: unknown): value is number {
  return typeof value === "number" && [3, 4, 5, 7].includes(value);
}

/** The earlier of two day keys, or whichever one exists. */
function earliestDayKey(a: string | undefined, b: string | undefined): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return a <= b ? a : b;
}

/** 1-5, or nothing. Anything else is a value this app did not write. */
function isMosquePrayerGoal(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}

function isProgressDayStartHour(value: unknown): value is number {
  return value === DEFAULT_PROGRESS_DAY_START_HOUR;
}

function isColorBlindSupport(value: string): value is ColorBlindSupport {
  return ["none", "deuteranopia", "protanopia", "tritanopia"].includes(value);
}

function isThemeMode(value: string): value is ThemeMode {
  return ["midnight", "light", "dark"].includes(value);
}

function normalizeRoutineModes(value: unknown): AppStateSnapshot["settings"]["routineModes"] {
  const candidate =
    value && typeof value === "object" ? (value as Partial<AppStateSnapshot["settings"]["routineModes"]>) : {};
  return {
    morning: candidate.morning === "core" ? "core" : "complete",
    evening: candidate.evening === "core" ? "core" : "complete",
    before_sleep: candidate.before_sleep === "core" ? "core" : "complete",
    after_prayer: candidate.after_prayer === "core" ? "core" : "complete",
  };
}

/** Pre-arrangement order used only to migrate legacy numeric completion indexes safely. */
const LEGACY_ROUTINE_ORDER: Partial<Record<CategoryId, string[]>> = {
  illness_ruqyah: ["ir-ref-1", "ir-ref-2", "ir-ref-3", "ir-ref-4", "ir-ref-5", "ir-ref-6", "ir-ref-7", "ir-baqarah"],
  morning: [
    "m-hm-75a",
    "m-hm-75",
    "m-hm-76a",
    "m-hm-76b",
    "m-hm-76c",
    "m-hm-77m",
    "m-hm-89m",
    "m-hm-90m",
    "m-hm-78m",
    "m-hm-79",
    "m-hm-80m",
    "m-hm-81m",
    "m-hm-82",
    "m-hm-83",
    "m-hm-84",
    "m-hm-85",
    "m-hm-86",
    "m-hm-87",
    "m-hm-88",
    "m-hm-91",
    "m-hm-93",
    "m-hm-94",
    "m-hm-95",
    "m-hm-96",
    "m-hm-98",
  ],
  evening: [
    "e-hm-75a",
    "e-hm-75",
    "e-hm-76a",
    "e-hm-76b",
    "e-hm-76c",
    "e-hm-77e",
    "e-hm-89e",
    "e-hm-90e",
    "e-hm-78e",
    "e-hm-79",
    "e-hm-80e",
    "e-hm-81e",
    "e-hm-82",
    "e-hm-83",
    "e-hm-84",
    "e-hm-85",
    "e-hm-86",
    "e-hm-87",
    "e-hm-88",
    "e-hm-91",
    "e-hm-92",
    "e-hm-96",
    "e-hm-97",
    "e-hm-98",
  ],
  before_sleep: [
    "s-hm-99-ikhlas",
    "s-hm-99-falaq",
    "s-hm-99-nas",
    "s-hm-100",
    "s-hm-101",
    "s-hm-109a",
    "s-hm-110a",
    "s-hm-110b",
    "s-hm-106-subhanallah",
    "s-hm-106-alhamdulillah",
    "s-hm-106-allahu-akbar",
    "s-hm-102",
    "s-hm-105",
    "s-hm-104",
    "s-hm-108",
    "s-hm-107",
    "s-hm-109",
    "s-hm-111",
  ],
};

function isTime(value: unknown): value is string {
  if (typeof value !== "string" || !/^[0-9]{2}:[0-9]{2}$/.test(value)) {
    return false;
  }

  const [hour = -1, minute = -1] = value.split(":").map(Number);
  return Number.isInteger(hour) && Number.isInteger(minute) && hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}

function normalizeReminders(
  value: unknown,
  fallback: Partial<ReminderSettings> = DEFAULT_APP_STATE.settings.reminders,
): ReminderSettings {
  const candidate = value as Partial<ReminderSettings> | undefined;
  const defaultReminders = DEFAULT_APP_STATE.settings.reminders;
  const prayerFallback = {
    enabled: typeof fallback?.prayer?.enabled === "boolean" ? fallback.prayer.enabled : defaultReminders.prayer.enabled,
    leadMinutes: [0, 5, 10, 15, 20, 30].includes(fallback?.prayer?.leadMinutes as number)
      ? fallback.prayer!.leadMinutes
      : defaultReminders.prayer.leadMinutes,
    prayers: Array.isArray(fallback?.prayer?.prayers)
      ? (fallback.prayer.prayers.filter((prayer) =>
          PRAYER_TRACKING_NAMES.has(prayer),
        ) as ReminderSettings["prayer"]["prayers"])
      : defaultReminders.prayer.prayers,
  };
  const morningFallback = {
    enabled:
      typeof fallback?.morning?.enabled === "boolean" ? fallback.morning.enabled : defaultReminders.morning.enabled,
    time: isTime(fallback?.morning?.time) ? fallback.morning.time : defaultReminders.morning.time,
  };
  const eveningFallback = {
    enabled:
      typeof fallback?.evening?.enabled === "boolean" ? fallback.evening.enabled : defaultReminders.evening.enabled,
    time: isTime(fallback?.evening?.time) ? fallback.evening.time : defaultReminders.evening.time,
  };
  const beforeSleepFallback = {
    enabled:
      typeof fallback?.before_sleep?.enabled === "boolean"
        ? fallback.before_sleep.enabled
        : defaultReminders.before_sleep.enabled,
    time: isTime(fallback?.before_sleep?.time) ? fallback.before_sleep.time : defaultReminders.before_sleep.time,
  };
  const afterPrayerFallback = {
    enabled:
      typeof fallback?.after_prayer?.enabled === "boolean"
        ? fallback.after_prayer.enabled
        : defaultReminders.after_prayer.enabled,
    time: isTime(fallback?.after_prayer?.time) ? fallback.after_prayer.time : defaultReminders.after_prayer.time,
  };
  return {
    ...Object.fromEntries(
      (["friday", "fridayDua", "beforeFajrDua", "fridaySalawat", "fastingPreparation"] as const).flatMap((key) =>
        candidate?.[key] || fallback?.[key] || defaultReminders[key]
          ? [
              [
                key,
                {
                  enabled:
                    typeof candidate?.[key]?.enabled === "boolean"
                      ? candidate[key]!.enabled
                      : typeof fallback?.[key]?.enabled === "boolean"
                        ? fallback[key]!.enabled
                        : defaultReminders[key]?.enabled === true,
                },
              ],
            ]
          : [],
      ),
    ),
    audio:
      candidate?.audio === "spoken" || candidate?.audio === "chime" || candidate?.audio === "silent"
        ? candidate.audio
        : fallback?.audio === "spoken" || fallback?.audio === "chime" || fallback?.audio === "silent"
          ? fallback.audio
          : "silent",
    prayer: {
      enabled: typeof candidate?.prayer?.enabled === "boolean" ? candidate.prayer.enabled : prayerFallback.enabled,
      leadMinutes: [0, 5, 10, 15, 20, 30].includes(candidate?.prayer?.leadMinutes as number)
        ? candidate!.prayer!.leadMinutes
        : prayerFallback.leadMinutes,
      prayers: Array.isArray(candidate?.prayer?.prayers)
        ? (candidate!.prayer!.prayers.filter((prayer) =>
            PRAYER_TRACKING_NAMES.has(prayer),
          ) as ReminderSettings["prayer"]["prayers"])
        : prayerFallback.prayers,
    },
    morning: {
      enabled: typeof candidate?.morning?.enabled === "boolean" ? candidate.morning.enabled : morningFallback.enabled,
      time: isTime(candidate?.morning?.time) ? candidate.morning.time : morningFallback.time,
    },
    evening: {
      enabled: typeof candidate?.evening?.enabled === "boolean" ? candidate.evening.enabled : eveningFallback.enabled,
      time: isTime(candidate?.evening?.time) ? candidate.evening.time : eveningFallback.time,
    },
    before_sleep: {
      enabled:
        typeof candidate?.before_sleep?.enabled === "boolean"
          ? candidate.before_sleep.enabled
          : beforeSleepFallback.enabled,
      time: isTime(candidate?.before_sleep?.time) ? candidate.before_sleep.time : beforeSleepFallback.time,
    },
    after_prayer: {
      enabled:
        typeof candidate?.after_prayer?.enabled === "boolean"
          ? candidate.after_prayer.enabled
          : afterPrayerFallback.enabled,
      time: isTime(candidate?.after_prayer?.time) ? candidate.after_prayer.time : afterPrayerFallback.time,
    },
    onlyWhenIncomplete:
      typeof candidate?.onlyWhenIncomplete === "boolean"
        ? candidate.onlyWhenIncomplete
        : typeof fallback?.onlyWhenIncomplete === "boolean"
          ? fallback.onlyWhenIncomplete
          : defaultReminders.onlyWhenIncomplete,
  };
}

const isLazyZikrId = (value: string) => /^(friday|comprehensive)-dua-/.test(value);

function normalizeCompletedIds(values: unknown, category: CategoryId) {
  if (!Array.isArray(values)) {
    return [];
  }

  // Al-Kahf is lazy-loaded, but its stable reader id must survive a cold boot.
  const zikrIds = category === "friday_kahf" ? ["friday-kahf"] : [...(CATEGORY_ZIKR_IDS[category] ?? [])];
  const acceptsLazyIds = zikrIds.length === 0;
  const legacyZikrIds = LEGACY_ROUTINE_ORDER[category] ?? zikrIds;
  const validIds = new Set(zikrIds);
  return [
    ...new Set(
      values
        .map((value) =>
          typeof value === "string"
            ? value
            : Number.isInteger(value) && Number(value) >= 0
              ? legacyZikrIds[Number(value)]
              : undefined,
        )
        .flatMap((value) => (typeof value === "string" ? expandLegacyZikrId(value) : []))
        .filter((value): value is string => {
          if (typeof value !== "string") return false;
          if (acceptsLazyIds) return isLazyZikrId(value);
          if (validIds.has(value)) return true;
          const separator = value.indexOf(":");
          return (
            category === "after_prayer" &&
            PRAYER_TRACKING_NAMES.has(value.slice(0, separator)) &&
            validIds.has(value.slice(separator + 1))
          );
        }),
    ),
  ].sort();
}

function dedupeSavedZikrIds(values: unknown): string[] {
  if (!Array.isArray(values)) {
    return [];
  }

  return [
    ...new Set(
      values
        .flatMap((value) => (typeof value === "string" ? expandLegacyZikrId(value) : []))
        .filter(
          (value): value is string =>
            typeof value === "string" && (ALL_STATIC_ZIKR_IDS.has(value) || isLazyZikrId(value)),
        ),
    ),
  ].sort();
}

function loadLegacySavedZikrIds(raw: string | null) {
  try {
    return dedupeSavedZikrIds(JSON.parse(raw ?? "[]"));
  } catch {
    return [];
  }
}

function isStoredSession(value: unknown): value is StoredSession {
  if (!value || typeof value !== "object") {
    return false;
  }

  const session = value as Partial<StoredSession>;
  return (
    typeof session.id === "string" &&
    typeof session.category === "string" &&
    (CATEGORY_IDS as readonly string[]).includes(session.category) &&
    typeof session.completedAt === "string" &&
    !Number.isNaN(Date.parse(session.completedAt)) &&
    typeof session.completedCount === "number" &&
    Number.isFinite(session.completedCount) &&
    typeof session.totalCount === "number" &&
    Number.isFinite(session.totalCount) &&
    typeof session.durationSeconds === "number" &&
    Number.isFinite(session.durationSeconds) &&
    typeof session.isComplete === "boolean"
  );
}

function newestSessions(sessions: StoredSession[]) {
  return sessions
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, MAX_STORED_SESSIONS);
}

function normalizeLocation(value: unknown, fallback: LocationSettings = DEFAULT_LOCATION): LocationSettings {
  const location = value && typeof value === "object" ? (value as Partial<LocationSettings>) : {};
  const validLatitude =
    typeof location.latitude === "number" &&
    Number.isFinite(location.latitude) &&
    location.latitude >= -90 &&
    location.latitude <= 90;
  const validLongitude =
    typeof location.longitude === "number" &&
    Number.isFinite(location.longitude) &&
    location.longitude >= -180 &&
    location.longitude <= 180;
  const calculationMethod =
    typeof location.calculationMethod === "number" && CALCULATION_METHODS[location.calculationMethod]
      ? location.calculationMethod
      : fallback.calculationMethod;
  const adjustmentSource = location.adjustments && typeof location.adjustments === "object" ? location.adjustments : {};
  const adjustmentNames = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
  const adjustments = Object.fromEntries(
    adjustmentNames.map((name) => {
      const value = adjustmentSource[name];
      return [
        name,
        typeof value === "number" && Number.isFinite(value) ? Math.max(-120, Math.min(120, Math.round(value))) : 0,
      ];
    }),
  ) as NonNullable<LocationSettings["adjustments"]>;

  return {
    latitude: validLatitude ? location.latitude : fallback.latitude,
    longitude: validLongitude ? location.longitude : fallback.longitude,
    cityName:
      typeof location.cityName === "string" && location.cityName.trim()
        ? location.cityName.trim().slice(0, 100)
        : fallback.cityName,
    calculationMethod,
    autoDetect: typeof location.autoDetect === "boolean" ? location.autoDetect : fallback.autoDetect,
    timeZone:
      typeof location.timeZone === "string" && location.timeZone.trim() ? location.timeZone.trim() : fallback.timeZone,
    adjustments,
  };
}

/** Converts untrusted persisted or remote data into a complete, render-safe snapshot. */
export function normalizeAppState(value: unknown, fallbackSavedZikrIds: string[] = []): AppStateSnapshot {
  const parsed = value && typeof value === "object" ? (value as Partial<AppStateSnapshot>) : {};
  const settings = parsed.settings as Partial<AppStateSnapshot["settings"]> | undefined;
  const progressDayStartHour = isProgressDayStartHour(settings?.progressDayStartHour)
    ? settings.progressDayStartHour
    : DEFAULT_APP_STATE.settings.progressDayStartHour;
  const sessions = newestSessions(Array.isArray(parsed.sessions) ? parsed.sessions.filter(isStoredSession) : []);
  const dailyCompletions = Array.isArray(parsed.dailyCompletions)
    ? normalizeDailyCompletions(parsed.dailyCompletions)
    : deriveDailyCompletionsFromLegacySessions(sessions, progressDayStartHour);
  const prayerTracking = normalizePrayerTracking(parsed.prayerTracking);

  const currentDayKey = getProgressDayKey(new Date(), progressDayStartHour);
  const lastActiveDayKey = typeof parsed.lastActiveDayKey === "string" ? parsed.lastActiveDayKey : "";
  const isNewDay = lastActiveDayKey !== "" && lastActiveDayKey !== currentDayKey;

  const completed = Object.fromEntries(
    CATEGORY_IDS.map((id) => {
      const isDailyRoutine = DAILY_ROUTINE_CATEGORY_IDS.includes(id);
      if (isNewDay && isDailyRoutine) {
        return [id, []];
      }
      return [id, normalizeCompletedIds(parsed.completed?.[id], id)];
    }),
  ) as Record<CategoryId, string[]>;

  return {
    settings: {
      language:
        settings?.language && isLanguage(settings.language) ? settings.language : DEFAULT_APP_STATE.settings.language,
      darkMode: typeof settings?.darkMode === "boolean" ? settings.darkMode : DEFAULT_APP_STATE.settings.darkMode,
      themeMode:
        settings?.themeMode && isThemeMode(settings.themeMode)
          ? settings.themeMode
          : settings?.darkMode === false
            ? "light"
            : DEFAULT_APP_STATE.settings.themeMode,
      showTransliteration:
        typeof settings?.showTransliteration === "boolean"
          ? settings.showTransliteration
          : DEFAULT_APP_STATE.settings.showTransliteration,
      showTranslation:
        typeof settings?.showTranslation === "boolean"
          ? settings.showTranslation
          : DEFAULT_APP_STATE.settings.showTranslation,
      textSize:
        settings?.textSize && isTextSize(settings.textSize) ? settings.textSize : DEFAULT_APP_STATE.settings.textSize,
      zikrFont:
        settings?.zikrFont && isZikrFont(settings.zikrFont) ? settings.zikrFont : DEFAULT_APP_STATE.settings.zikrFont,
      highContrast:
        typeof settings?.highContrast === "boolean" ? settings.highContrast : DEFAULT_APP_STATE.settings.highContrast,
      boldText: typeof settings?.boldText === "boolean" ? settings.boldText : DEFAULT_APP_STATE.settings.boldText,
      reduceMotion:
        typeof settings?.reduceMotion === "boolean" ? settings.reduceMotion : DEFAULT_APP_STATE.settings.reduceMotion,
      readerToolLabels:
        typeof settings?.readerToolLabels === "boolean"
          ? settings.readerToolLabels
          : DEFAULT_APP_STATE.settings.readerToolLabels,
      readerMeaningOnly: typeof settings?.readerMeaningOnly === "boolean" ? settings.readerMeaningOnly : false,
      paperTexture: typeof settings?.paperTexture === "boolean" ? settings.paperTexture : true,
      masbahaAppearance: normalizeMasbahaAppearance(settings?.masbahaAppearance),
      wirdProgressStyle: settings?.wirdProgressStyle === "line" ? "line" : "ring",
      prayerStripVariant: settings?.prayerStripVariant === "refined" ? "refined" : "classic",
      showPrayerCards:
        typeof settings?.showPrayerCards === "boolean"
          ? settings.showPrayerCards
          : DEFAULT_APP_STATE.settings.showPrayerCards,
      prayerCardsAboveCountdown: settings?.prayerCardsAboveCountdown === true,
      categoryImages: cardImagePreference(settings),
      homeWirdImages: cardImagePreference(settings),
      appMaterial:
        settings?.appMaterial === "glass" || settings?.appMaterial === "system" ? settings.appMaterial : "solid",
      homeMaterial:
        settings?.homeMaterial === "inherit" || settings?.homeMaterial === "glass" || settings?.homeMaterial === "solid"
          ? settings.homeMaterial
          : value && typeof value === "object"
            ? "system"
            : DEFAULT_APP_STATE.settings.homeMaterial,
      reduceTransparency:
        typeof settings?.reduceTransparency === "boolean"
          ? settings.reduceTransparency
          : DEFAULT_APP_STATE.settings.reduceTransparency,
      hapticFeedback:
        typeof settings?.hapticFeedback === "boolean"
          ? settings.hapticFeedback
          : DEFAULT_APP_STATE.settings.hapticFeedback,
      forceRtl: settings?.forceRtl === true,
      colorBlindSupport:
        settings?.colorBlindSupport && isColorBlindSupport(settings.colorBlindSupport)
          ? settings.colorBlindSupport
          : DEFAULT_APP_STATE.settings.colorBlindSupport,
      reminders: normalizeReminders(settings?.reminders),
      weeklyGoalDays: isWeeklyGoalDays(settings?.weeklyGoalDays)
        ? settings.weeklyGoalDays
        : DEFAULT_APP_STATE.settings.weeklyGoalDays,
      mosquePrayerGoal: isMosquePrayerGoal(settings?.mosquePrayerGoal) ? settings.mosquePrayerGoal : undefined,
      dailyPathStartDayKey: isProgressDayKey(settings?.dailyPathStartDayKey)
        ? settings?.dailyPathStartDayKey
        : undefined,
      quietProgressEnabled:
        typeof settings?.quietProgressEnabled === "boolean"
          ? settings.quietProgressEnabled
          : DEFAULT_APP_STATE.settings.quietProgressEnabled,
      achievementRecognitionEnabled:
        typeof settings?.achievementRecognitionEnabled === "boolean"
          ? settings.achievementRecognitionEnabled
          : DEFAULT_APP_STATE.settings.achievementRecognitionEnabled,
      progressDayStartHour,
      calendarType:
        settings?.calendarType === "hijri" || settings?.calendarType === "gregorian"
          ? settings.calendarType
          : (DEFAULT_APP_STATE.settings.calendarType ?? "hijri"),
      hijriDateOffset:
        typeof settings?.hijriDateOffset === "number" &&
        Number.isInteger(settings.hijriDateOffset) &&
        settings.hijriDateOffset >= -2 &&
        settings.hijriDateOffset <= 2
          ? settings.hijriDateOffset
          : (DEFAULT_APP_STATE.settings.hijriDateOffset ?? 0),
      routineModes: normalizeRoutineModes(settings?.routineModes),
      location: normalizeLocation(settings?.location),
    },
    profile: {
      displayName:
        typeof parsed.profile?.displayName === "string" && parsed.profile.displayName.trim()
          ? parsed.profile.displayName.trim()
          : DEFAULT_APP_STATE.profile.displayName,
      email: typeof parsed.profile?.email === "string" ? parsed.profile.email.trim() : DEFAULT_APP_STATE.profile.email,
      avatarUrl:
        typeof parsed.profile?.avatarUrl === "string"
          ? parsed.profile.avatarUrl.trim()
          : DEFAULT_APP_STATE.profile.avatarUrl,
      isGuest:
        typeof parsed.profile?.isGuest === "boolean" ? parsed.profile.isGuest : DEFAULT_APP_STATE.profile.isGuest,
      accountUserId:
        typeof parsed.profile?.accountUserId === "string"
          ? parsed.profile.accountUserId
          : DEFAULT_APP_STATE.profile.accountUserId,
    },
    completed,
    sessions,
    zikrHistory: normalizeZikrHistory(parsed.zikrHistory),
    occasions: normalizeOccasions(parsed.occasions),
    dailyCompletions,
    prayerTracking,
    dailyHabits: normalizeDailyHabits(parsed.dailyHabits),
    savedZikrIds: Array.isArray(parsed.savedZikrIds)
      ? dedupeSavedZikrIds(parsed.savedZikrIds)
      : dedupeSavedZikrIds(fallbackSavedZikrIds),
    khatmahPage:
      typeof parsed.khatmahPage === "number" && parsed.khatmahPage >= 1 && parsed.khatmahPage <= 604
        ? Math.floor(parsed.khatmahPage)
        : 1,
    mushafTheme: normalizeMushafTheme(parsed.mushafTheme),
    mushafQuickShortcuts: normalizeMushafShortcuts(parsed.mushafQuickShortcuts),
    mushafColorGestures: parsed.mushafColorGestures !== false,
    mushafLayout: parsed.mushafLayout === "single" || parsed.mushafLayout === "spread" ? parsed.mushafLayout : "auto",
    mushafToolbarSide: parsed.mushafToolbarSide === "left" ? "left" : "right",
    mushafTextScale: normalizeMushafTextScale(parsed.mushafTextScale),
    mushafTajweed: normalizeMushafTajweedPreferences(parsed.mushafTajweed),
    mushafBookmarks: Array.isArray(parsed.mushafBookmarks)
      ? Array.from(
          new Set(
            parsed.mushafBookmarks
              .filter((p: unknown) => typeof p === "number" && p >= 1 && p <= 604)
              .map((p: number) => Math.floor(p)),
          ),
        )
      : [],
    surahReadingPages: isNewDay
      ? resetDailySurahPages(normalizeSurahReadingPages(parsed.surahReadingPages))
      : normalizeSurahReadingPages(parsed.surahReadingPages),
    mushafVerseBookmarks: normalizeQuranVerseBookmarks(parsed.mushafVerseBookmarks),
    dailyWirdGoal:
      typeof parsed.dailyWirdGoal === "number" && parsed.dailyWirdGoal >= 1 && parsed.dailyWirdGoal <= 604
        ? Math.floor(parsed.dailyWirdGoal)
        : 4,
    wirdHistory: normalizeWirdHistory(parsed.wirdHistory),
    quranWirdDailyGoals: normalizeQuranWirdDailyGoals(parsed.quranWirdDailyGoals),
    quranWirdCompletionAnnounced:
      typeof parsed.quranWirdCompletionAnnounced === "string" ? parsed.quranWirdCompletionAnnounced : undefined,
    quranLastReadingEvent: normalizeQuranReadingEvent(parsed.quranLastReadingEvent),
    quranReadingPosition: normalizeQuranReadingPosition(
      parsed.quranReadingPosition,
      typeof parsed.khatmahPage === "number" && parsed.khatmahPage >= 1 && parsed.khatmahPage <= 604
        ? Math.floor(parsed.khatmahPage)
        : 1,
    ),
    quranWirdPlan: normalizeQuranWirdPlan(
      parsed.quranWirdPlan,
      typeof parsed.dailyWirdGoal === "number" && parsed.dailyWirdGoal >= 1 && parsed.dailyWirdGoal <= 604
        ? Math.floor(parsed.dailyWirdGoal)
        : 4,
    ),
    partialZikrCounts: isNewDay
      ? resetDailyPartialCounts(normalizePartialZikrCounts(parsed.partialZikrCounts))
      : normalizePartialZikrCounts(parsed.partialZikrCounts),
    masbahaState: (() => {
      const normalized = normalizeMasbahaState(parsed.masbahaState);
      if (!normalized) return undefined;
      return isNewDay ? resetDailyMasbahaState(normalized, currentDayKey) : normalized;
    })(),
    ...(typeof parsed.lastActiveDayKey === "string" ? { lastActiveDayKey: currentDayKey } : {}),
  };
}

/**
 * Loads the application state from local storage.
 * If no state is found or an error occurs during parsing, the default application state is returned.
 * It also performs validation and fallback for every configuration property.
 *
 * @returns {AppStateSnapshot} The merged application state.
 */
interface AppStateReadCache {
  raw?: string | null;
  legacy?: string | null;
  dayKey?: string;
  snapshot?: AppStateSnapshot;
}

/** Boot-owned reuse, invalidated by exact storage bytes and devotional rollover.
 * This also catches another tab writing while the lazy application code loads. */
export function createAppStateReader() {
  const cache: AppStateReadCache = {};
  return () => readAppState(cache);
}

export function loadAppState(): AppStateSnapshot {
  return readAppState();
}

function readAppState(cache?: AppStateReadCache): AppStateSnapshot {
  if (typeof window === "undefined") {
    return DEFAULT_APP_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    let legacy: string | null = null;
    try {
      legacy = window.localStorage.getItem(LEGACY_SAVED_ZIKR_STORAGE_KEY);
    } catch {
      // An unavailable legacy namespace must not hide the primary snapshot.
    }
    if (
      cache?.snapshot &&
      cache.raw === raw &&
      cache.legacy === legacy &&
      cache.dayKey === getProgressDayKey(new Date(), cache.snapshot.settings.progressDayStartHour)
    )
      return cache.snapshot;
    const snapshot = !raw
      ? {
          ...DEFAULT_APP_STATE,
          savedZikrIds: loadLegacySavedZikrIds(legacy),
        }
      : normalizeAppState(JSON.parse(raw), loadLegacySavedZikrIds(legacy));
    if (cache) {
      cache.raw = raw;
      cache.legacy = legacy;
      cache.snapshot = snapshot;
      cache.dayKey = getProgressDayKey(new Date(), snapshot.settings.progressDayStartHour);
    }
    return snapshot;
  } catch {
    return DEFAULT_APP_STATE;
  }
}

/**
 * Persists the application state to local storage.
 *
 * @param {AppStateSnapshot} state - The application state to be saved.
 */
export function saveAppState(state: AppStateSnapshot): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const dayKey = getProgressDayKey(new Date(), state.settings.progressDayStartHour);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeAppState({ ...state, lastActiveDayKey: dayKey })));
    return true;
  } catch {
    // Storage can be denied or full. Persistence failure must never blank the app.
    return false;
  }
}

/** Mount-owned fast path for immutable application snapshots. External/imported
 * values still use saveAppState's full normalization. One serialized base is
 * retained; count changes never defer the actual durable single-key write. */
export function createAppStateWriter(
  initialSnapshot?: AppStateSnapshot,
  onReconciled?: (snapshot: AppStateSnapshot) => void,
) {
  let previous: AppStateSnapshot | undefined;
  let previousDay = "";
  let baseJson = "";
  let lastInput = initialSnapshot;
  let lastPersisted = initialSnapshot;
  let storedRaw: string | null | undefined;
  try {
    storedRaw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    // The actual write reports storage denial through the existing result.
  }
  const isBaseKey = (key: string) =>
    key !== "partialZikrCounts" && key !== "masbahaState" && key !== "lastActiveDayKey";
  return (snapshot: AppStateSnapshot): boolean => {
    if (typeof window === "undefined") return false;
    try {
      const input = snapshot;
      const raw = window.localStorage.getItem(STORAGE_KEY);
      // Standalone writers receive their initial state on their first call.
      // Mounted app writers supply it up front so intervening tab edits merge.
      if (!lastInput) {
        lastInput = input;
        lastPersisted = input;
        storedRaw = raw;
      }
      const external = raw !== storedRaw;
      if (external || lastInput !== lastPersisted) {
        const stored = external ? normalizeAppState(JSON.parse(raw ?? "{}")) : (lastPersisted ?? lastInput);
        const sameOwner = (left: AppStateSnapshot, right: AppStateSnapshot) =>
          left.profile.accountUserId === right.profile.accountUserId && left.profile.isGuest === right.profile.isGuest;
        // An explicit local authentication transition owns its new snapshot.
        // A stale tab must instead accept another tab's sign-out, erasure or owner.
        snapshot = !sameOwner(lastInput, input)
          ? input
          : !sameOwner(lastInput, stored) || (external && raw === null)
            ? stored
            : normalizeAppState(reconcileLocalSnapshot(lastInput, input, stored));
        snapshot = normalizeAppState({
          ...snapshot,
          lastActiveDayKey: getProgressDayKey(new Date(), snapshot.settings.progressDayStartHour),
        });
        const normalizedInput = normalizeAppState({
          ...input,
          lastActiveDayKey: getProgressDayKey(new Date(), input.settings.progressDayStartHour),
        });
        if (JSON.stringify(snapshot) === JSON.stringify(normalizedInput)) snapshot = input;
        previous = undefined;
      }
      const dayKey = getProgressDayKey(new Date(), snapshot.settings.progressDayStartHour);
      const keys = Object.keys(snapshot).filter(isBaseKey) as (keyof AppStateSnapshot)[];
      if (
        !previous ||
        previousDay !== dayKey ||
        Object.keys(previous).filter(isBaseKey).length !== keys.length ||
        keys.some((key) => previous![key] !== snapshot[key])
      ) {
        const normalized = normalizeAppState({ ...snapshot, lastActiveDayKey: dayKey });
        baseJson = JSON.stringify({ ...normalized, partialZikrCounts: undefined, masbahaState: undefined }).slice(
          0,
          -1,
        );
        previous = { ...snapshot };
        previousDay = dayKey;
      }
      const counters = JSON.stringify({
        partialZikrCounts: normalizePartialZikrCounts(snapshot.partialZikrCounts),
        masbahaState: normalizeMasbahaState(snapshot.masbahaState),
      });
      const serialized = `${baseJson},${counters.slice(1)}`;
      window.localStorage.setItem(STORAGE_KEY, serialized);
      storedRaw = serialized;
      lastInput = input;
      lastPersisted = snapshot;
      if (snapshot !== input) onReconciled?.(snapshot);
      return true;
    } catch {
      return false;
    }
  };
}

/** Never discard the only saved snapshot when recovery cannot be committed. */
export function resetStoredSettings(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const existing = normalizeAppState(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}"));
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...existing,
        settings: DEFAULT_APP_STATE.settings,
      }),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Every localStorage namespace this app writes under. Sweeping by prefix is
 * what keeps "clear local data" complete as keys are added — the previous
 * hand-maintained list had fallen behind, leaving search history
 * (`azkarapp_recent_searches_*`), cached prayer times and the cached timezone
 * (`azkarapp.prayer_time*`) and the last sync stamp on the device.
 *
 * `azkar.audio-downloads.v1` is deliberately absent, and must stay absent. It
 * is the only index of which URLs live in the `azkar-audio-v*` Cache API
 * bucket, so removing it here — without the cache entries — would strand those
 * bytes with nothing able to find or delete them.
 *
 * Downloaded audio is still cleared alongside this data: `clearAllLocalData()`
 * in `hooks/useSettingsHandlers.ts` awaits `removeDownloadedAudio()` first,
 * which removes the cached bytes and empties this registry together. Sweeping
 * the key from here as well would break that ordering guarantee if the Cache
 * API step ever failed.
 */
const OWNED_STORAGE_PREFIXES = [
  "azkarapp.",
  "azkarapp_",
  "azkar.audio-preferences",
  "azkar.audio-content-review",
  "azkar.learning.",
  // supabase-js owns this namespace, but it still contains the reader's live
  // session and therefore belongs to an explicit local-data erasure.
  "sb-",
];

const PRIVATE_STORAGE_PREFIXES = [
  "azkar.learning.",
  "azkarapp.quran-word-quiz.v1:",
  "azkarapp.quran-word-reviews.v1",
  "azkarapp.listening-bookmark.v1",
  "azkarapp.friday-dua-reading.v1",
  "azkarapp_recent_searches_",
  // These are legacy coordinate-bearing caches. Startup also removes them,
  // but sign-out must not depend on a later reload to protect a shared device.
  "azkarapp.prayer_times_cache.",
  "azkarapp.prayer_time_zone.",
];

function clearStoragePrefixes(prefixes: readonly string[]) {
  for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
    const key = window.localStorage.key(index);
    if (key && prefixes.some((prefix) => key.startsWith(prefix))) {
      window.localStorage.removeItem(key);
    }
  }
}

/** Removes account-private caches while preserving device preferences and downloads. */
export function clearPrivateStoredAppData() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("azkar-private-data-cleared"));
  try {
    clearStoragePrefixes(PRIVATE_STORAGE_PREFIXES);
  } catch {
    // In-memory private state is still cleared even when storage is blocked.
  }
}

/** Removes only Azkar-owned local data, leaving unrelated origin storage untouched. */
export function clearStoredAppData() {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new Event("azkar-private-data-cleared"));
  try {
    clearStoragePrefixes(OWNED_STORAGE_PREFIXES);
  } catch {
    // Storage enumeration can fail where the whole API is restricted. Fall back
    // to the two keys that hold the user's own reading and saved data.
    for (const key of [STORAGE_KEY, LEGACY_SAVED_ZIKR_STORAGE_KEY]) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // The reload still restarts the app from in-memory defaults.
      }
    }
  }
}

/**
 * Converts arrays of completed zikr IDs into sets for optimized lookup.
 *
 * @param {AppStateSnapshot["completed"]} completed - The plain object containing arrays of completed indices.
 * @returns {Record<CategoryId, Set<string>>} A dictionary mapping category IDs to sets of completed zikr IDs.
 */
export function toCompletedSets(completed: AppStateSnapshot["completed"]): Record<CategoryId, Set<string>> {
  const result = {} as Record<CategoryId, Set<string>>;
  for (const id of CATEGORY_IDS) {
    result[id] = new Set(completed[id] ?? []);
  }
  return result;
}

/**
 * Converts sets of completed zikr IDs back into sorted arrays for persistence.
 *
 * @param {Record<CategoryId, Set<string>>} completed - The dictionary mapping category IDs to completed zikr IDs.
 * @returns {AppStateSnapshot["completed"]} A plain object containing sorted zikr ID arrays.
 */
export function fromCompletedSets(completed: Record<CategoryId, Set<string>>): AppStateSnapshot["completed"] {
  const result = {} as AppStateSnapshot["completed"];
  for (const id of CATEGORY_IDS) {
    result[id] = [...(completed[id] ?? [])].sort();
  }
  return result;
}

/**
 * Merges an incoming partial state update into a base application state.
 * Deduplicates and sorts arrays (e.g., completed indices) and merges session history.
 *
 * @param {AppStateSnapshot} base - The existing application state.
 * @param {Partial<AppStateSnapshot>} incoming - The new state changes to merge.
 * @returns {AppStateSnapshot} A new, immutably updated application state object.
 */
export function mergeAppStates(base: AppStateSnapshot, incoming: Partial<AppStateSnapshot>): AppStateSnapshot {
  const safeBase = normalizeAppState(base);
  const completed = {} as Record<CategoryId, string[]>;
  for (const id of CATEGORY_IDS) {
    completed[id] = normalizeCompletedIds([...(safeBase.completed[id] ?? []), ...(incoming.completed?.[id] ?? [])], id);
  }

  const sessions = new Map<string, StoredSession>();
  for (const session of safeBase.sessions) {
    sessions.set(session.id, session);
  }
  for (const session of incoming.sessions ?? []) {
    if (isStoredSession(session)) {
      sessions.set(session.id, session);
    }
  }

  return {
    settings: {
      language:
        incoming.settings?.language && isLanguage(incoming.settings.language)
          ? incoming.settings.language
          : isLanguage(safeBase.settings.language)
            ? safeBase.settings.language
            : DEFAULT_APP_STATE.settings.language,
      darkMode:
        typeof incoming.settings?.darkMode === "boolean" ? incoming.settings.darkMode : safeBase.settings.darkMode,
      themeMode:
        incoming.settings?.themeMode && isThemeMode(incoming.settings.themeMode)
          ? incoming.settings.themeMode
          : safeBase.settings.themeMode,
      showTransliteration:
        typeof incoming.settings?.showTransliteration === "boolean"
          ? incoming.settings.showTransliteration
          : safeBase.settings.showTransliteration,
      showTranslation:
        typeof incoming.settings?.showTranslation === "boolean"
          ? incoming.settings.showTranslation
          : safeBase.settings.showTranslation,
      textSize:
        incoming.settings?.textSize && isTextSize(incoming.settings.textSize)
          ? incoming.settings.textSize
          : safeBase.settings.textSize,
      zikrFont:
        incoming.settings?.zikrFont && isZikrFont(incoming.settings.zikrFont)
          ? incoming.settings.zikrFont
          : safeBase.settings.zikrFont,
      highContrast:
        typeof incoming.settings?.highContrast === "boolean"
          ? incoming.settings.highContrast
          : safeBase.settings.highContrast,
      boldText:
        typeof incoming.settings?.boldText === "boolean" ? incoming.settings.boldText : safeBase.settings.boldText,
      reduceMotion:
        typeof incoming.settings?.reduceMotion === "boolean"
          ? incoming.settings.reduceMotion
          : safeBase.settings.reduceMotion,
      // A foreign snapshot must not change this device's reading-language choice.
      readerMeaningOnly: safeBase.settings.readerMeaningOnly,
      paperTexture: safeBase.settings.paperTexture,
      masbahaAppearance: safeBase.settings.masbahaAppearance,
      wirdProgressStyle: safeBase.settings.wirdProgressStyle,
      // The prayer strip is a device-local rollout choice during review.
      prayerStripVariant: safeBase.settings.prayerStripVariant ?? "classic",
      showPrayerCards: safeBase.settings.showPrayerCards !== false,
      prayerCardsAboveCountdown: safeBase.settings.prayerCardsAboveCountdown === true,
      readerToolLabels:
        typeof incoming.settings?.readerToolLabels === "boolean"
          ? incoming.settings.readerToolLabels
          : safeBase.settings.readerToolLabels,
      categoryImages: cardImagePreference(incoming.settings, safeBase.settings.categoryImages),
      homeWirdImages: cardImagePreference(incoming.settings, safeBase.settings.categoryImages),
      appMaterial:
        incoming.settings?.appMaterial === "glass" ||
        incoming.settings?.appMaterial === "solid" ||
        incoming.settings?.appMaterial === "system"
          ? incoming.settings.appMaterial
          : safeBase.settings.appMaterial,
      homeMaterial:
        incoming.settings?.homeMaterial === "inherit" ||
        incoming.settings?.homeMaterial === "glass" ||
        incoming.settings?.homeMaterial === "solid" ||
        incoming.settings?.homeMaterial === "system"
          ? incoming.settings.homeMaterial
          : safeBase.settings.homeMaterial,
      reduceTransparency:
        typeof incoming.settings?.reduceTransparency === "boolean"
          ? incoming.settings.reduceTransparency
          : safeBase.settings.reduceTransparency,
      hapticFeedback:
        typeof incoming.settings?.hapticFeedback === "boolean"
          ? incoming.settings.hapticFeedback
          : safeBase.settings.hapticFeedback,
      forceRtl:
        typeof incoming.settings?.forceRtl === "boolean" ? incoming.settings.forceRtl : safeBase.settings.forceRtl,
      colorBlindSupport:
        incoming.settings?.colorBlindSupport && isColorBlindSupport(incoming.settings.colorBlindSupport)
          ? incoming.settings.colorBlindSupport
          : safeBase.settings.colorBlindSupport,
      reminders: normalizeReminders(incoming.settings?.reminders, safeBase.settings.reminders),
      weeklyGoalDays: isWeeklyGoalDays(incoming.settings?.weeklyGoalDays)
        ? incoming.settings.weeklyGoalDays
        : safeBase.settings.weeklyGoalDays,
      mosquePrayerGoal: isMosquePrayerGoal(incoming.settings?.mosquePrayerGoal)
        ? incoming.settings.mosquePrayerGoal
        : safeBase.settings.mosquePrayerGoal,
      /* The earlier of the two, so a day cannot be judged by one set of rules
         on this device and another set on the one that activated later. */
      dailyPathStartDayKey: earliestDayKey(
        safeBase.settings.dailyPathStartDayKey,
        isProgressDayKey(incoming.settings?.dailyPathStartDayKey) ? incoming.settings?.dailyPathStartDayKey : undefined,
      ),
      quietProgressEnabled:
        typeof incoming.settings?.quietProgressEnabled === "boolean"
          ? incoming.settings.quietProgressEnabled
          : safeBase.settings.quietProgressEnabled,
      achievementRecognitionEnabled:
        typeof incoming.settings?.achievementRecognitionEnabled === "boolean"
          ? incoming.settings.achievementRecognitionEnabled
          : safeBase.settings.achievementRecognitionEnabled,
      progressDayStartHour: isProgressDayStartHour(incoming.settings?.progressDayStartHour)
        ? incoming.settings.progressDayStartHour
        : safeBase.settings.progressDayStartHour,
      calendarType:
        incoming.settings?.calendarType === "hijri" || incoming.settings?.calendarType === "gregorian"
          ? incoming.settings.calendarType
          : (safeBase.settings.calendarType ?? "hijri"),
      hijriDateOffset:
        typeof incoming.settings?.hijriDateOffset === "number" &&
        Number.isInteger(incoming.settings.hijriDateOffset) &&
        incoming.settings.hijriDateOffset >= -2 &&
        incoming.settings.hijriDateOffset <= 2
          ? incoming.settings.hijriDateOffset
          : (safeBase.settings.hijriDateOffset ?? 0),
      routineModes: normalizeRoutineModes(incoming.settings?.routineModes ?? safeBase.settings.routineModes),
      location: normalizeLocation(incoming.settings?.location, safeBase.settings.location ?? DEFAULT_LOCATION),
    },
    profile: {
      displayName: incoming.profile?.displayName?.trim() || safeBase.profile.displayName,
      email: incoming.profile?.email?.trim() ?? safeBase.profile.email,
      avatarUrl: incoming.profile?.avatarUrl?.trim() ?? safeBase.profile.avatarUrl,
      isGuest: incoming.profile?.isGuest ?? safeBase.profile.isGuest,
      accountUserId: incoming.profile?.accountUserId ?? safeBase.profile.accountUserId,
    },
    completed,
    sessions: newestSessions([...sessions.values()]),
    zikrHistory: mergeZikrHistory(safeBase.zikrHistory, incoming.zikrHistory),
    occasions: mergeOccasions(safeBase.occasions, incoming.occasions),
    dailyCompletions: mergeDailyCompletions(
      safeBase.dailyCompletions,
      Array.isArray(incoming.dailyCompletions)
        ? normalizeDailyCompletions(incoming.dailyCompletions)
        : deriveDailyCompletionsFromLegacySessions(
            incoming.sessions ?? [],
            isProgressDayStartHour(incoming.settings?.progressDayStartHour)
              ? incoming.settings.progressDayStartHour
              : safeBase.settings.progressDayStartHour,
          ),
    ),
    prayerTracking: mergePrayerTracking(
      normalizePrayerTracking(safeBase.prayerTracking),
      normalizePrayerTracking(incoming.prayerTracking),
    ),
    dailyHabits: mergeDailyHabits(
      normalizeDailyHabits(safeBase.dailyHabits),
      normalizeDailyHabits(incoming.dailyHabits),
    ),
    savedZikrIds: dedupeSavedZikrIds([...(safeBase.savedZikrIds ?? []), ...(incoming.savedZikrIds ?? [])]),
    khatmahPage: incoming.khatmahPage ?? safeBase.khatmahPage ?? 1,
    mushafTheme: normalizeMushafTheme(incoming.mushafTheme ?? safeBase.mushafTheme),
    // This is an ordered preference, not a bookmark union: removals remain removals.
    mushafQuickShortcuts: normalizeMushafShortcuts(
      Array.isArray(incoming.mushafQuickShortcuts) ? incoming.mushafQuickShortcuts : safeBase.mushafQuickShortcuts,
    ),
    mushafColorGestures: safeBase.mushafColorGestures ?? true,
    mushafLayout:
      incoming.mushafLayout === "single" || incoming.mushafLayout === "spread"
        ? incoming.mushafLayout
        : (safeBase.mushafLayout ?? "auto"),
    mushafToolbarSide: (incoming.mushafToolbarSide ?? safeBase.mushafToolbarSide) === "left" ? "left" : "right",
    mushafTextScale: normalizeMushafTextScale(incoming.mushafTextScale ?? safeBase.mushafTextScale),
    mushafTajweed: normalizeMushafTajweedPreferences(incoming.mushafTajweed ?? safeBase.mushafTajweed),
    mushafBookmarks: Array.from(new Set([...(safeBase.mushafBookmarks ?? []), ...(incoming.mushafBookmarks ?? [])])),
    // A place in a surah is a single value per surah, not a set to union:
    // the newer snapshot is the one that knows where the reader stopped.
    surahReadingPages: {
      ...normalizeSurahReadingPages(safeBase.surahReadingPages),
      ...normalizeSurahReadingPages(incoming.surahReadingPages),
    },
    mushafVerseBookmarks: normalizeQuranVerseBookmarks([
      ...(safeBase.mushafVerseBookmarks ?? []),
      ...(incoming.mushafVerseBookmarks ?? []),
    ]),
    dailyWirdGoal: incoming.dailyWirdGoal ?? safeBase.dailyWirdGoal ?? 4,
    wirdHistory: mergeWirdHistories(safeBase.wirdHistory, incoming.wirdHistory),
    quranWirdCompletionAnnounced: incoming.quranWirdCompletionAnnounced ?? safeBase.quranWirdCompletionAnnounced,
    quranWirdDailyGoals: {
      ...(safeBase.quranWirdDailyGoals ?? {}),
      ...normalizeQuranWirdDailyGoals(incoming.quranWirdDailyGoals),
    },
    quranLastReadingEvent: normalizeQuranReadingEvent(incoming.quranLastReadingEvent ?? safeBase.quranLastReadingEvent),
    quranReadingPosition: normalizeQuranReadingPosition(incoming.quranReadingPosition ?? safeBase.quranReadingPosition),
    quranWirdPlan: normalizeQuranWirdPlan(
      incoming.quranWirdPlan ?? safeBase.quranWirdPlan,
      incoming.dailyWirdGoal ?? safeBase.dailyWirdGoal ?? 4,
    ),
    partialZikrCounts: {
      ...normalizePartialZikrCounts(safeBase.partialZikrCounts),
      ...normalizePartialZikrCounts(incoming.partialZikrCounts),
    },
    masbahaState: (() => {
      const baseM = safeBase.masbahaState;
      const incM = incoming.masbahaState;
      if (!baseM && !incM) return undefined;
      const active = incM ?? baseM!;
      const baseItems = baseM?.items ?? {};
      const incItems = incM?.items ?? {};
      return normalizeMasbahaState({
        ...active,
        nativeSessionId: baseM?.nativeSessionId,
        completions: Object.fromEntries(
          [...new Set([...Object.keys(baseM?.completions ?? {}), ...Object.keys(incM?.completions ?? {})])].map(
            (id) => {
              const base = baseM?.completions?.[id],
                incoming = incM?.completions?.[id];
              return [id, { ...(base ?? incoming!), ...(base?.undone || incoming?.undone ? { undone: true } : {}) }];
            },
          ),
        ),
        items: { ...baseItems, ...incItems },
      });
    })(),
  };
}

/** Preserves device preferences while removing all private data owned by a guest or signed-in account. */
export function clearPrivateAppData(state: AppStateSnapshot): AppStateSnapshot {
  const safeState = normalizeAppState(state);
  return {
    ...safeState,
    profile: { ...DEFAULT_APP_STATE.profile },
    completed: Object.fromEntries(CATEGORY_IDS.map((id) => [id, []])) as unknown as Record<CategoryId, string[]>,
    sessions: [],
    zikrHistory: [],
    occasions: emptyOccasions(),
    dailyCompletions: [],
    prayerTracking: [],
    dailyHabits: [],
    savedZikrIds: [],
    khatmahPage: 1,
    mushafBookmarks: [],
    mushafQuickShortcuts: normalizeMushafShortcuts(undefined),
    surahReadingPages: {},
    mushafVerseBookmarks: [],
    wirdHistory: {},
    quranWirdDailyGoals: {},
    quranWirdCompletionAnnounced: undefined,
    quranLastReadingEvent: undefined,
    quranReadingPosition: DEFAULT_APP_STATE.quranReadingPosition,
    partialZikrCounts: {},
    masbahaState: undefined,
  };
}
