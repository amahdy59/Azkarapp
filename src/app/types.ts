import type { FridayCycleProgress } from "./fridayProgress";

export type AppLanguage = "en" | "ar";
export type MasbahaAppearance = "landscape" | "minimal" | "beads";
export type WirdProgressStyle = "ring" | "line";

/** The five daily prayers. Canonical here so persisted records and the prayer
 *  time helpers cannot drift apart. */
export type PrayerName = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";
export const CATEGORY_IDS = [
  "morning",
  "evening",
  "before_sleep",
  "waking_up",
  "after_prayer",
  "in_prayer",
  "fasting_ramadan",
  "comprehensive_duas",
  "friday_kahf",
  "home",
  "mosque",
  "food_drink",
  "restroom",
  "clothing",
  "travel",
  "distress_anxiety",
  "illness_ruqyah",
  "social_community",
  "natural_events",
  "miscellaneous",
] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

/**
 * A moment in the day the contextual reminder can speak to.
 *
 * Deliberately not `CategoryId`: the categories are collections of azkar, and
 * there is no category for "Asr" or "the last third of the night". These name
 * the moment rather than a collection, which is what the reminder selects on.
 */
export type PrayerMomentContext =
  "before_fajr" | "fajr" | "dhuha" | "dhuhr" | "asr" | "maghrib" | "isha" | "last_third";

/** A day, or a window within one, that carries its own reviewed evidence. */
export type DayMomentContext = "friday" | "friday_after_asr" | "monday" | "thursday";

/**
 * What the reminder can be about, narrowest first when they are ordered.
 *
 * `general` is the floor rather than a competitor — it is what remains when no
 * more specific pool has anything in it.
 */
export type ReminderTopicContext =
  "character" | "helping_others" | "general_dua" | "fasting_virtue" | "fasting_tomorrow";
export type ReminderContext = CategoryId | PrayerMomentContext | DayMomentContext | ReminderTopicContext | "general";
export type TextSizeOption = "small" | "medium" | "large";

/**
 * The face the zikr text is set in.
 *
 * All three families already ship with the app — `humanist` is what every
 * reader has been reading in, `clear` is the UI face, and `naskh` is the
 * Mushaf's. Nothing new is downloaded and nothing new enters the precache,
 * which is why the choice can be offered at all: an Arabic face is a large
 * asset, and a fourth would cost every reader bytes to serve a preference most
 * of them will not change.
 */
export type ZikrFontOption = "humanist" | "clear" | "naskh";
export type ColorBlindSupport = "none" | "deuteranopia" | "protanopia" | "tritanopia";
export type ThemeMode = "midnight" | "light" | "dark";
export type RoutineCategoryId = "morning" | "evening" | "before_sleep" | "after_prayer";
export type RoutineMode = "core" | "complete";
export type ZikrGroupId =
  "begin" | "quran_protection" | "dua_protection" | "renew" | "ask" | "repeat" | "prepare" | "settle" | "final";
export type RitualGroupId = "three_quls" | "tasbih_fatimah" | "prayer_opening" | "prayer_tahlil" | "prayer_tasbih";
export type ZikrAudioMode = "play-once" | "repeat-prescribed-count" | "repeat-custom";
export interface ZikrAudioBehavior {
  defaultMode: ZikrAudioMode;
  supportedModes: ZikrAudioMode[];
  repetitionUnit?: "zikr" | "ritual-round";
  recommendedMaxAutoRepeat?: number;
}
export type ZikrAttributionType =
  | "said_by_prophet"
  | "taught_by_prophet"
  | "approved_by_prophet"
  | "reported_by_prophet_from_another_prophet"
  | "quranic_supplication"
  | "companion_supplication";

export type View =
  | "khatmah_overview"
  | "khatmah"
  | "home"
  | "more"
  | "qibla"
  | "library"
  | "learn"
  | "daily_hadith"
  | "learning_reader"
  | "learning_guide"
  | "nawawi"
  | "progress"
  | "benefits"
  | "wird_benefits"
  | "friday"
  | "friday_salawat"
  | "category"
  | "reader"
  | "prayer"
  | "completion"
  // Phase 2 — English onboarding
  | "splash"
  | "onboard1"
  | "language"
  | "login"
  | "email"
  | "otp"
  | "auth-callback"
  | "profile-completion"
  // Phase 2 — Arabic onboarding (shown when device locale is Arabic)
  | "ar_onboard1"
  // Phase 3
  | "settings"
  // Phase 4
  | "search"
  | "custom_counter";

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export interface ReminderSchedule {
  enabled: boolean;
  time: string;
}

export type PrayerReminderLeadMinutes = 0 | 5 | 10 | 15 | 20 | 30;

export interface PrayerReminderSchedule {
  enabled: boolean;
  leadMinutes: PrayerReminderLeadMinutes;
  /** Individual prayers enabled for alerts; absent legacy data means all five. */
  prayers?: PrayerName[];
}

export interface ReminderSettings {
  /** Absent in older snapshots; normalized to silent. */
  audio?: "silent" | "chime" | "spoken";
  /** Optional for backwards compatibility; legacy choices stay off until selected. */
  friday?: { enabled: boolean };
  fridayDua?: { enabled: boolean };
  beforeFajrDua?: { enabled: boolean };
  fridaySalawat?: { enabled: boolean };
  fastingPreparation?: { enabled: boolean };
  prayer: PrayerReminderSchedule;
  morning: ReminderSchedule;
  evening: ReminderSchedule;
  before_sleep: ReminderSchedule;
  after_prayer: ReminderSchedule;
  onlyWhenIncomplete: boolean;
}

/** One idempotent collection completion in the user's resolved progress day. */
export interface DailyCollectionCompletion {
  dayKey: string;
  category: CategoryId;
  timeZone: string;
  /** Core earns the category leaf; Complete upgrades that same leaf. */
  completionLevel?: RoutineMode;
  subCategory?: string;
}

export type DailyHabitId = "active" | "quran_wird" | "mosque_3" | "mosque_5";

export interface DailyHabitCompletion {
  dayKey: string;
  habit: DailyHabitId;
  timeZone: string;
}

/** A reviewed Madani Mushaf page boundary for one complete surah. */
export interface MushafPageRange {
  page: number;
  startAyah: number;
  endAyah: number;
}

export interface Zikr {
  id: string;
  /** Stable content identity shared by category-specific instances with identical wording. */
  canonicalKey: string;
  /** Exact approved manifest reference. Never inferred from text, citations, or ordering. */
  audioAssetId?: string;
  audioBehavior: ZikrAudioBehavior;
  arabicText: string;
  transliteration: string;
  translation: string;
  benefit: string;
  /** Reviewed Arabic copy for the benefit UI; falls back to the legacy localization table. */
  benefitArabic?: string;
  repetitionCount: number;
  countLabel?: string;
  sourceReference: string;
  /** Reviewed Arabic source copy; falls back to localized source-name replacement. */
  sourceReferenceArabic?: string;
  preferredTiming?: string;
  hadithText?: string;
  /**
   * The narration in English, for the English app.
   *
   * Optional because it is being filled in reviewed batches, not because
   * it is discretionary: an English reader met an Arabic narration under an
   * English heading everywhere this appeared. Until an entry has one, the
   * Arabic still shows — a narration a reader cannot read is better than a
   * narration that is not there, and `pnpm report:english-coverage` says how
   * many are left.
   */
  hadithTextEnglish?: string;
  authenticityNote?: string;
  /** Set only when a hadith's chain is graded weak/disputed despite being kept for its content — never inferred from `authenticityNote` text, which is freeform scholarly commentary. */
  authenticityLevel?: "weak";
  attributionType?: ZikrAttributionType;
  notes?: string;
  sourceUrl?: string;
  category: CategoryId;
  orderIndex: number;
  groupId?: ZikrGroupId;
  groupOrder?: number;
  itemOrder?: number;
  includedInCore?: boolean;
  ritualGroupId?: RitualGroupId;
  isCollectionIntroduction?: boolean;
  isSurah?: boolean;
  /** Explicit Quran presentation role; never inferred from citations. */
  quranText?: boolean;
  surahNameArabic?: string;
  surahNameEnglish?: string;
  surahType?: "Meccan" | "Medinan" | "مكية" | "مدنية";
  verseCount?: number;
  /** Optional structural metadata; Quran text remains in `arabicText` unchanged. */
  mushafPages?: readonly MushafPageRange[];
  hasBasmalah?: boolean;
  hasSeekRefuge?: boolean;
}

/** Authoring shape; content is finalized and validated before it reaches the application. */
export type ZikrDraft = Omit<Zikr, "canonicalKey" | "audioBehavior"> &
  Partial<Pick<Zikr, "canonicalKey" | "audioBehavior">>;

/** Explicit daily item history; no reconstruction from collection totals. */
export interface ZikrDayRecord {
  dayKey: string;
  category: "morning" | "evening" | "before_sleep";
  offeredIds: string[];
  completedIds: string[];
}

export interface StoredSession {
  id: string;
  category: CategoryId;
  completedAt: string;
  completedCount: number;
  totalCount: number;
  durationSeconds: number;
  isComplete: boolean;
  completionLevel?: RoutineMode;
}

export interface LocationSettings {
  latitude?: number;
  longitude?: number;
  cityName?: string;
  calculationMethod: number;
  autoDetect: boolean;
  timeZone?: string;
  adjustments?: {
    fajr?: number;
    dhuhr?: number;
    asr?: number;
    maghrib?: number;
    isha?: number;
  };
}

export interface UserSettingsState {
  language: AppLanguage;
  darkMode: boolean;
  themeMode: ThemeMode;
  showTransliteration: boolean;
  showTranslation: boolean;
  textSize: TextSizeOption;
  /** Which family the zikr text itself is set in. Defaults to `humanist`. */
  zikrFont?: ZikrFontOption;
  highContrast: boolean;
  boldText: boolean;
  reduceMotion: boolean;
  /** Visible labels on devotional footer actions; absent legacy values default to true. */
  readerToolLabels?: boolean;
  /** Device-only main-text preference for the English Reader; never synchronized. */
  readerMeaningOnly?: boolean;
  /** Blurred materials go solid. See the .reduce-transparency rules. */
  reduceTransparency: boolean;
  /** Device-only decorative paper texture; absent legacy values default to enabled. */
  paperTexture?: boolean;
  /** Device-only Masbaha style; independent of app theme and counting progress. */
  masbahaAppearance?: MasbahaAppearance;
  appMaterial?: "system" | "glass" | "solid";
  homeMaterial?: "inherit" | "system" | "glass" | "solid";
  /** Optional Home daily-wird photography; independent of transparency. */
  homeWirdImages: boolean;
  categoryImages?: boolean;
  /** Device-only progress presentation on Home's daily zikr/wird cards. */
  wirdProgressStyle?: WirdProgressStyle;
  /** Reversible Home prayer presentation. Classic remains the rollout default. */
  prayerStripVariant?: PrayerStripVariant;
  /** Device-local visibility of the five timetable cards; the next-prayer summary stays visible. */
  showPrayerCards?: boolean;
  /** Device-local ordering of the Home timetable and countdown. */
  prayerCardsAboveCountdown?: boolean;
  hapticFeedback: boolean;
  forceRtl: boolean;
  colorBlindSupport: ColorBlindSupport;
  reminders: ReminderSettings;
  weeklyGoalDays: number;
  /**
   * How many of the five to pray in congregation, 1-5.
   *
   * Absent means the reader has not chosen one, which is not the same as
   * zero: the pillar then asks nothing of the day rather than failing it
   * every day. Five is not assumed — that would be a target nobody set.
   */
  mosquePrayerGoal?: number;
  /**
   * The first day judged by the daily path, set once on first launch.
   *
   * Everything before it keeps the verdict it was lived under. It syncs,
   * and two devices merge to the earlier of their two values: if one
   * activated on Monday and the other on Friday, a Wednesday has to be
   * judged the same way on both, or the same day earns a palm on one
   * device and not the other forever.
   */
  dailyPathStartDayKey?: string;
  quietProgressEnabled: boolean;
  /** Device-local visibility of achievement recognition. */
  achievementRecognitionEnabled?: boolean;
  progressDayStartHour: number;
  calendarType?: "hijri" | "gregorian";
  /** Regional Hijri calendar offset in days (-2 to +2). Default is 0. */
  hijriDateOffset?: number;
  routineModes: Record<RoutineCategoryId, RoutineMode>;
  location?: LocationSettings;
}

export interface UserProfileState {
  displayName: string;
  email: string;
  avatarUrl: string;
  isGuest: boolean;
  /** Supabase user ID that owns the locally cached private progress. Empty for guest data. */
  accountUserId: string;
}

/**
 * Two independent booleans per prayer, per day.
 *
 * Keyed by a stable prayer id rather than a card index, so reordering the cards
 * or changing how many are shown can never re-point yesterday's record at a
 * different prayer. Timing state (which prayer is current) is derived from the
 * clock and is deliberately not stored here.
 */
export interface PrayerTrackingRecord {
  dayKey: string;
  prayer: PrayerName;
  /** Prayed in congregation at the mosque. */
  mosque: boolean;
  /** Completed the adhkar that follow the prayer. */
  adhkar: boolean;
  /**
   * Where it was prayed.
   *
   * `mosque` above is the same fact as `location: "mosque"` and both are written
   * together, so a record made here still reads correctly on a client that
   * only knows the boolean. What the boolean could never say is the difference
   * between praying at home and not having recorded anything: `false` meant
   * both, which is why nothing could tell a missed prayer from an unrecorded
   * one. Absent here means unrecorded.
   */
  location?: "mosque" | "home";
  /** Prayed the confirmed rawātib attached to this prayer. */
  sunnah?: boolean;
  /** Prayed the sunnah before the prayer (Qabliyyah). */
  sunnahBefore?: boolean;
  /** Prayed the sunnah after the prayer (Ba'diyyah). */
  sunnahAfter?: boolean;
  /**
   * When this record was last written, ISO.
   *
   * Only a merge reads it. Two devices that both recorded the same prayer have
   * to agree on one answer without knowing which of them is merging, and
   * without this the only deterministic rule is an ordering on the values —
   * under which correcting "at the mosque" to "at home" is impossible, because
   * the stale, higher-ranked answer wins on every sync forever.
   *
   * Optional: records written before it existed merge by that ordering, which
   * keeps the more specific answer and never a blank.
   */
  updatedAt?: string;
}

/** The Mushaf follows the app by default, while OLED remains an explicit
 * high-contrast reading override rather than a fourth product theme. */
export type MushafTheme = "follow-app" | ThemeMode | "oled";
export type MushafPageTheme = ThemeMode | "oled";
export type MushafLayout = "auto" | "single" | "spread";

/** Home prayer presentation under the reversible Phase 0 rollout. */
export type PrayerStripVariant = "classic" | "refined";

/**
 * Which edge of a wide reading surface carries the vertical tool rail.
 *
 * A rail is held with one hand; whether that hand is on the right or the left
 * is the reader's, not the interface language's, so this is a stored choice
 * rather than something derived from direction.
 */
export type MushafToolbarSide = "right" | "left";

/**
 * How much of each line slot the Quranic type is allowed to claim.
 *
 * This scales the ink inside the fifteen slots; it never changes the slot
 * count, the line breaks, or the pagination, all of which are page data.
 */
export type MushafTextScale = "small" | "medium" | "large";

export type TajweedHighlightStyle = "none" | "letter" | "word" | "ayah" | "word-ayah";
export type TajweedExplanationLanguage = "app" | AppLanguage;

/** Verified Quran Foundation V4 rule-colour group identifiers rendered in COLRv0 palettes. */
export type TajweedRuleGroupId = 1 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface MushafTajweedPreferences {
  enabled: boolean;
  interactive: boolean;
  highlightStyle: TajweedHighlightStyle;
  focusedRules: TajweedRuleGroupId[];
  showRuleExplanations: boolean;
  followRecitation: boolean;
  explanationLanguage: TajweedExplanationLanguage;
}

export type QuranWirdPlanKind =
  "khatmah30" | "daily" | "custom" | "hijriMonth" | "gregorianMonth" | "free" | "repeating";

/** User-facing unit for a daily wird. Progress remains normalized to pages. */
export type QuranWirdUnit = "pages" | "quarter" | "hizb" | "juz";

/** The last verified page the reader opened, with enough context for a useful resume label. */
export interface QuranReadingPosition {
  page: number;
  surahNumber?: number;
  ayahNumber?: number;
  juzNumber?: number;
}

/** A saved verse is separate from the one intentional continue-reading place. */
export interface QuranVerseBookmark {
  verseKey: string;
  page: number;
}

/** The last forward page-turn event, retained so Undo removes a whole spread. */
export interface QuranReadingEvent {
  dayKey: string;
  pages: number[];
}

/** One active plan keeps the daily reading decision clear rather than competing plans. */
export interface QuranWirdPlan {
  kind: QuranWirdPlanKind;
  dailyPages: number;
  /** Optional daily unit added after the original page-based plan contract. */
  dailyUnit?: QuranWirdUnit;
  /** Number of selected units per day. `dailyPages` remains the canonical goal. */
  dailyUnits?: number;
  durationDays?: number;
  startedDayKey?: string;
  startPage?: number;
  targetPage?: number;
  /** Fixed starting page for daily repeating wird. */
  repeatStartPage?: number;
  /** Fixed ending page for daily repeating wird. */
  repeatEndPage?: number;
  /** Scope chosen for the repeating wird: juz, surah, or custom page range. */
  repeatScope?: "juz" | "surah" | "custom";
  /** Juz number (1-30) or Surah number (1-114) when scoped. */
  repeatNumber?: number;
}

export interface AppStateSnapshot {
  settings: UserSettingsState;
  profile: UserProfileState;
  /** Stable zikr IDs; legacy numeric indexes are migrated when state is loaded. */
  completed: Record<CategoryId, string[]>;
  sessions: StoredSession[];
  dailyCompletions: DailyCollectionCompletion[];
  zikrHistory?: ZikrDayRecord[];
  occasions?: import("./occasions").OccasionState;
  /** Per-prayer mosque/adhkar tracking, by day and stable prayer id. */
  prayerTracking: PrayerTrackingRecord[];
  /** Companion daily spiritual habits (Quran wird, mosque prayers) recorded per day. */
  dailyHabits?: DailyHabitCompletion[];
  /** Stable content IDs saved by the user for quick return and account sync. */
  savedZikrIds: string[];
  /** Day key for the last active progress day to auto-reset routine sessions on a new day. */
  lastActiveDayKey?: string;
  /**
   * The Friday companion's progress for the current cycle.
   *
   * Only the current Friday is carried: older cycles are pruned locally and
   * have no meaning once the day has passed, so syncing them would be payload
   * for nothing. Before this existed, Friday was the one progress surface that
   * lived purely in `localStorage`, which meant reading Al-Kahf on a phone left
   * no trace on a tablet an hour later while every other routine followed the
   * account across.
   */
  fridayProgress?: FridayCycleProgress;
  /** User's current reading position in the Quran Khatmah (page number 1-604). */
  khatmahPage?: number;
  /** Mushaf color preference; follows the app theme unless explicitly overridden. */
  mushafTheme?: MushafTheme;
  /** Device-only vertical page-colour shortcut; explicit colour choices stay available. */
  mushafColorGestures?: boolean;
  mushafLayout?: MushafLayout;
  /** Which edge of a wide reading surface carries the vertical tool rail. */
  mushafToolbarSide?: MushafToolbarSide;
  /** Reading type size inside the fixed fifteen-line geometry. */
  mushafTextScale?: MushafTextScale;
  /** Optional Tajweed colours, interactive learning, and highlighting preferences. */
  mushafTajweed?: MushafTajweedPreferences;
  /** Bookmarked Mushaf pages (1-604). */
  mushafBookmarks?: number[];
  /** Ordered user-selected Surah/Juz destination identities; an empty list is intentional. */
  mushafQuickShortcuts?: string[];
  /**
   * The Mushaf page each multi-page surah was last left on, keyed by zikr id.
   *
   * Every other Mushaf setting already survived a restart while the one thing
   * a reader would notice losing did not: Al-Kahf is twelve pages and half an
   * hour of recitation, so closing the app on page seven and being handed
   * page one again on Friday means reading it twice.
   */
  surahReadingPages?: Record<string, number>;
  /** User-curated verse bookmarks, distinct from the continue-reading place. */
  mushafVerseBookmarks?: QuranVerseBookmark[];
  /** Daily Quran reading goal in pages (default: 4). */
  dailyWirdGoal?: number;
  /** Map of date key (YYYY-MM-DD) to list of pages read on that day. */
  wirdHistory?: Record<string, number[]>;
  /** Snapshot of the goal shown on each reading day for truthful weekly history. */
  quranWirdDailyGoals?: Record<string, number>;
  /**
   * The day whose wird completion has already been announced.
   *
   * The notice congratulated the reader once per visit rather than once per
   * day, because it lived in component state and every return to the Mushaf
   * was a fresh mount. Congratulating someone repeatedly for the same thing
   * stops reading as congratulation.
   */
  quranWirdCompletionAnnounced?: string;
  /** Most recent forward page-turn event, used by spread-aware Undo. */
  quranLastReadingEvent?: QuranReadingEvent;
  /** Context shown before opening the Mushaf. */
  quranReadingPosition?: QuranReadingPosition;
  /** The single active daily Quran plan. */
  quranWirdPlan?: QuranWirdPlan;
  /**
   * Partial tallies for zikrs in progress, keyed by stable zikr id.
   * Persisted so leaving the reader, navigating between sections, or reloading
   * the app preserves counts mid-routine until completed or explicitly reset.
   */
  partialZikrCounts?: Record<string, number>;
  /**
   * Persisted state for custom digital masbaha counter.
   */
  masbahaState?: {
    completions?: Record<string, { dayKey: string; zikrId: string; repetitions: number; undone?: boolean }>;
    /** Device-only receipt for an already persisted native counter handoff. */
    nativeSessionId?: string;
    count: number;
    target: number;
    laps: number;
    selectedZikrId?: string;
    roundId?: string;
    dayKey?: string;
    items?: Record<string, { count: number; target: number; laps: number; dayKey?: string; roundId?: string }>;
  };
}
