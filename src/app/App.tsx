import { getQuranWirdSection } from "./screens/quranWirdGoal";
import type { LibraryPosition } from "./screens/AzkarLibraryScreen";
import { normalizeOccasions } from "./occasions";
import { completionEntry, readFinishedReading } from "./finishedReading";
import { useControlFeedback } from "./hooks/useControlFeedback";
import { recommendedReminders } from "./contextReminders";
import { useNativeServices } from "@azkar/native-services";
import { useNativeCounter } from "@azkar/native-counter";
import { useQueuedAudioAction } from "./hooks/useQueuedAudioAction";
import "../styles/theme/materials.css";
import "../styles/theme/paper-grain.css";
import { lazy, Suspense, useState, useEffect, useRef, useCallback, useMemo } from "react";

const NotificationEvidenceContext = lazy(() =>
  import("./components/NotificationEvidenceContext").then((module) => ({
    default: module.NotificationEvidenceContext,
  })),
);
import {
  fromCompletedSets,
  loadAppState,
  saveAppState,
  toCompletedSets,
  resetDailyPartialCounts,
  resetDailyMasbahaState,
  resetDailySurahPages,
  type StoredSession,
} from "./state";
import { applyAppAppearance } from "./theme";
import { scheduleStartupMaintenance } from "./startupMaintenance";
import { APPROVED_AUDIO_ASSIGNMENTS } from "./audio/audioAssignments";
import { BAQARAH_METADATA } from "./content/baqarahMetadata";
import { getSurahMeta, getSurahNumberForPage } from "./content/surahInfo";
import { getAzkarForMode, getAzkarForPrayer, isRoutineCategory, registerLazyCollection } from "./content/azkarCore";
import { isPrayerName } from "./content/prayerTimes";
import type {
  AppLanguage,
  AppStateSnapshot,
  CategoryId,
  ColorBlindSupport,
  DailyHabitId,
  LocationSettings,
  ReminderSettings,
  RoutineMode,
  View,
  TextSizeOption,
  ZikrFontOption,
  ThemeMode,
  PrayerName,
  PrayerTrackingRecord,
  MushafLayout,
  MushafTajweedPreferences,
  MushafTextScale,
  MushafToolbarSide,
  MushafTheme,
  QuranReadingEvent,
  QuranReadingPosition,
  QuranVerseBookmark,
  QuranWirdPlan,
} from "./types";
import { DEFAULT_LOCATION } from "./content/prayerCalculation";
import { authProviderFlags, isSupabaseConfigured } from "../lib/supabase";
import {
  FRIDAY_KAHF_WEEK_KEY,
  markFridayKahfOpened,
  mergeFridayCycles,
  onFridayProgressChange,
  readFridayCycle,
  readDailyFridayDuaProgress,
  writeDailyFridayDuaProgress,
  writeFridayCycle,
  type FridayCycleProgress,
  getFridayCycleKey,
  readFridayDuaProgress,
  writeFridayDuaProgress,
} from "./fridayProgress";

import { loadHomeScreen, ONBOARDING_COMPLETE_KEY } from "./homeStartup";

import { useAppRouting, isLazyRouteCategory } from "./hooks/useAppRouting";
import type { NotificationEvidenceId } from "./notificationEvidenceRoute";

import { BottomNav, NavRail, NavSidebar, type NavTab } from "./components/LayoutShells";
import { useLayoutMode } from "./hooks/useLayoutMode";
import { useViewFocus } from "./hooks/useScreenFocus";

import { NetworkStatus } from "./components/NetworkStatus";
import { SyncStatus } from "./components/SyncStatus";
import { AppModalHost } from "./components/AppModalHost";
import { ScreenFallback } from "./components/ScreenFallback";
import { StatePanel } from "./components/StatePanel";
import { retryableScreen } from "./components/RetryableScreen";
import type { PrayerTrackingWrite } from "./components/PrayerTrackerCards";
import { PwaNotice } from "./components/PwaNotice";
import { ActiveVisitorPresence } from "./components/VisitorCount";
import type { AudioController } from "./audio/AudioProvider";
import type { AudioStatus } from "./audio/audioTypes";
import { loadAudioModule, EMPTY_AUDIO_COVERAGE, type AudioModule } from "./audio/lazyAudio";
import { t } from "./i18n";
import { reportError } from "../lib/observability";
import { isNativeAndroid } from "./native/platform";
import { useRemoteAccountSync } from "./hooks/useRemoteAccountSync";
import { useCloudflareDeviceSync } from "./hooks/useCloudflareDeviceSync";
import { getLocationBasedReminders, useForegroundReminders } from "./hooks/useForegroundReminders";
import { useAuthHandlers, type ConfirmDialogOptions, type GuestMigrationDecision } from "./hooks/useAuthHandlers";
import { useSettingsHandlers } from "./hooks/useSettingsHandlers";
import { useSessionHandlers } from "./hooks/useSessionHandlers";
import { mergeZikrHistory, isTrackedRoutine } from "./zikrHistory";
import { collectBackgroundCompletions } from "./audio/backgroundCompletions";
import { usePwaLifecycle } from "./hooks/usePwaLifecycle";
import { useAppStatePersistence } from "./hooks/useAppStatePersistence";
import { useTajweedMaintenance } from "./hooks/useTajweedMaintenance";
import {
  getPalmStreakSummary,
  SITUATIONAL_SESSION_CATEGORY_IDS,
  getFirstIncompleteZikrIndex,
  getNextIncompleteZikrIndex,
  millisecondsUntilNextProgressDay,
  resetDailyRoutineProgress,
  resetStaleCompletedCollections,
  getEffectiveCompletedForSubcategory,
  getProgressDayKey,
  type GrowthEvent,
} from "./progress";

const HomeScreen = retryableScreen(loadHomeScreen);
const AzkarLibraryScreen = retryableScreen(() =>
  import("./screens/AzkarLibraryScreen").then((module) => ({ default: module.AzkarLibraryScreen })),
);
const CategoryScreen = retryableScreen(() =>
  import("./screens/CategoryScreen").then((module) => ({ default: module.CategoryScreen })),
);
const ReaderScreen = retryableScreen(() =>
  import("./screens/ReaderScreen").then((module) => ({ default: module.ReaderScreen })),
);
const FloatingAudioPlayer = lazy(() =>
  import("./components/FloatingAudioPlayer").then((module) => ({ default: module.FloatingAudioPlayer })),
);
const AppSceneBackground = lazy(() =>
  import("./components/AppSceneBackground").then((module) => ({ default: module.AppSceneBackground })),
);
const PrayerMomentScreen = retryableScreen(() =>
  import("./screens/PrayerMomentScreen").then((module) => ({ default: module.PrayerMomentScreen })),
);
const CompletionScreen = retryableScreen(() =>
  import("./screens/CompletionScreen").then((module) => ({ default: module.CompletionScreen })),
);
const loadKhatmahReaderModule = () => import("./screens/KhatmahReaderScreen");
const KhatmahReaderScreen = retryableScreen(() =>
  loadKhatmahReaderModule().then((module) => ({ default: module.KhatmahReaderScreen })),
);
const QuranWirdScreen = retryableScreen(() =>
  import("./screens/QuranWirdScreen").then((module) => ({ default: module.QuranWirdScreen })),
);
const CustomCounterScreen = retryableScreen(() =>
  import("./screens/CustomCounterScreen").then((module) => ({ default: module.CustomCounterScreen })),
);
const MoreScreen = retryableScreen(() =>
  import("./screens/MoreScreen").then((module) => ({ default: module.MoreScreen })),
);
const LearnScreen = retryableScreen(() =>
  import("./screens/LearnScreen").then((module) => ({ default: module.LearnScreen })),
);
const DailyHadithScreen = retryableScreen(() =>
  import("./screens/DailyHadithScreen").then((module) => ({ default: module.DailyHadithScreen })),
);
const WorshipGuideScreen = retryableScreen(() =>
  Promise.all([
    import("./learning/worshipRuntimeData").then((module) => module.loadWorshipRuntimeData()),
    import("./screens/WorshipGuideScreen"),
  ]).then(([, module]) => ({ default: module.WorshipGuideScreen })),
);
const NawawiScreen = retryableScreen(() =>
  import("./screens/NawawiScreen").then(({ loadNawawiScreen }) => loadNawawiScreen()),
);
const LearningReaderScreen = retryableScreen(() =>
  import("./screens/LearningReaderScreen").then((module) => ({ default: module.LearningReaderScreen })),
);
const QiblaScreen = retryableScreen(() =>
  import("./screens/QiblaScreen").then((module) => ({ default: module.QiblaScreen })),
);
const SettingsScreen = retryableScreen(() =>
  import("./screens/settings/SettingsScreen").then((module) => ({ default: module.SettingsScreen })),
);
const SearchScreen = retryableScreen(() =>
  import("./screens/SearchScreen").then((module) => ({ default: module.SearchScreen })),
);
const ProgressScreen = retryableScreen(() =>
  import("./screens/ProgressScreen").then((module) => ({ default: module.ProgressScreen })),
);
const BenefitsScreen = retryableScreen(() =>
  import("./screens/BenefitsScreen").then((module) => ({ default: module.BenefitsScreen })),
);
const FridayModeScreen = retryableScreen(() =>
  import("./screens/FridayModeScreen").then((module) => ({ default: module.FridayModeScreen })),
);
const FridaySalawatScreen = retryableScreen(() =>
  import("./screens/FridaySalawatScreen").then((module) => ({ default: module.FridaySalawatScreen })),
);

function warmMushafReader(page: number) {
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (connection?.saveData || connection?.effectiveType?.includes("2g")) return;

  void Promise.all([
    loadKhatmahReaderModule(),
    import("./content/qcfMushaf").then((module) => module.prepareMushafPage(page)),
  ]).catch(() => undefined);
}
const SplashScreen = lazy(() =>
  import("./screens/onboarding/SplashScreen").then((module) => ({ default: module.SplashScreen })),
);
const FirstUseSetup = lazy(() =>
  import("./screens/onboarding/FirstUseSetup").then((module) => ({ default: module.FirstUseSetup })),
);
const EnglishOnboarding1Screen = lazy(() =>
  import("./screens/onboarding/EnglishOnboarding").then((module) => ({ default: module.EnglishOnboarding1Screen })),
);
const ArOnboarding1Screen = lazy(() =>
  import("./screens/onboarding/ArabicWelcomeScreen").then((module) => ({ default: module.ArabicWelcomeScreen })),
);
const LanguageScreen = lazy(() =>
  import("./screens/onboarding/LanguageScreen").then((module) => ({ default: module.LanguageScreen })),
);
const LoginScreen = lazy(() =>
  import("./screens/auth/RevampedAuthScreens").then((module) => ({ default: module.LoginScreen })),
);
const EmailInputScreen = lazy(() =>
  import("./screens/auth/RevampedAuthScreens").then((module) => ({ default: module.EmailInputScreen })),
);
const OTPScreen = lazy(() =>
  import("./screens/auth/RevampedAuthScreens").then((module) => ({ default: module.OTPScreen })),
);
const AuthCallbackScreen = lazy(() =>
  import("./screens/auth/RevampedAuthScreens").then((module) => ({ default: module.AuthCallbackScreen })),
);
const ProfileCompletionScreen = lazy(() =>
  import("./screens/auth/RevampedAuthScreens").then((module) => ({ default: module.ProfileCompletionScreen })),
);

// ─── Root App ─────────────────────────────────────────────────────────────────
function AppContent({
  loadStartupState,
  audioController,
  audioModuleLoading,
  audioModuleError,
  requestAudioModule,
  buildPlaybackPlan,
  getAudioCoverage,
  onAudioLanguageChange,
}: {
  loadStartupState?: () => AppStateSnapshot;
  /** `null` until the lazily-loaded audio chunk reports its controller. */
  audioController: AudioController | null;
  audioModuleLoading: boolean;
  audioModuleError: boolean;
  requestAudioModule: () => void;
  buildPlaybackPlan: AudioModule["buildPlaybackPlan"] | null;
  getAudioCoverage: AudioModule["getAudioCoverage"] | null;
  onAudioLanguageChange?: (language: AppLanguage) => void;
}) {
  useTajweedMaintenance();
  const [initialState] = useState(loadStartupState ?? loadAppState);
  const [isNewInstallation] = useState(() => {
    try {
      return window.localStorage.getItem("azkarapp.state.v1") === null;
    } catch {
      return true;
    }
  });
  const [firstUseSetupOpen, setFirstUseSetupOpen] = useState(false);
  useEffect(scheduleStartupMaintenance, []);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(() => {
    try {
      return window.localStorage.getItem(ONBOARDING_COMPLETE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAudioReview, setShowAudioReview] = useState(
    () => import.meta.env.DEV && new URLSearchParams(window.location.search).get("audio-review") === "1",
  );
  const [routineModes, setRoutineModes] = useState(initialState.settings.routineModes);
  const [reduceMotion, setReduceMotion] = useState(initialState.settings.reduceMotion);
  useControlFeedback();
  const [readerToolLabels, setReaderToolLabels] = useState(initialState.settings.readerToolLabels ?? true);
  const [readerMeaningOnly, setReaderMeaningOnly] = useState(initialState.settings.readerMeaningOnly ?? false);

  const {
    notificationEvidenceId,
    view,
    setView,
    activeTab,
    setActiveTab,
    activeCat,
    setActiveCat,
    activeSubCategory,
    setActiveSubCategory,
    activePrayer,
    setActivePrayer,
    activeIdx,
    setActiveIdx,
    quranPage,
    setQuranPage,
    searchQuery,
    setSearchQuery,
    librarySection,
    setLibrarySection,
    navigateLibrarySection,
    learningResourceId,
    learningUnitId,
    guideId,
    guideStageId,
    navigateWorshipGuide,
    navigateWorshipStage,
    navigateLearningResource,
    navigateLearningUnit,
    learningLanguage,
    navigateLearningLanguage,
    backLearningResource,
    progressPeriod,
    navigateProgressPeriod,
    progressAchievement,
    navigateProgressAchievement,
    settingsPanel,
    navigateSettingsPanel,
    backSettingsPanel,
    routeContentLoading,
    routeContentError,
    setRouteContentError,
    push,
    replace,
    pop,
    handleNavTab,
    hydrateRouteCategory,
    sharedRoutineMode,
    clearSharedRoutineMode,
    setReadingRoutineMode,
  } = useAppRouting({ routineModes, hasCompletedOnboarding, reduceMotion });

  const libraryPosition = useRef<LibraryPosition | null>(null);
  const audioWarmViewRef = useRef<View | null>(null);
  useEffect(() => {
    if (audioWarmViewRef.current === view) return;
    audioWarmViewRef.current = view;
    if (
      ["reader", "category", "library", "prayer", "settings", "friday", "friday_salawat", "khatmah", "nawawi"].includes(
        view,
      )
    ) {
      requestAudioModule();
    }
  }, [view, requestAudioModule]);

  const activeRoutineMode: RoutineMode =
    sharedRoutineMode ?? (isRoutineCategory(activeCat) ? routineModes[activeCat] : "complete");
  const activeAzkarList =
    activeCat === "after_prayer" && isPrayerName(activeSubCategory)
      ? getAzkarForPrayer(activeSubCategory, activeRoutineMode)
      : getAzkarForMode(activeCat, activeRoutineMode);
  const changeActiveRoutineMode = (mode: RoutineMode) => {
    if (!isRoutineCategory(activeCat)) return;
    if (sharedRoutineMode) {
      const currentId = activeAzkarList[activeIdx]?.id;
      const nextItems = getAzkarForMode(activeCat, mode);
      setActiveIdx(
        Math.max(
          0,
          nextItems.findIndex((item) => item.id === currentId),
        ),
      );
    }
    clearSharedRoutineMode();
    setRoutineModes((previous) => ({ ...previous, [activeCat]: mode }));
  };
  const layoutMode = useLayoutMode();
  const showQiblaShortcut = layoutMode === "compact" || layoutMode === "medium";
  useViewFocus(view);
  const previousAudioViewRef = useRef(view);

  useEffect(() => {
    if (
      previousAudioViewRef.current !== view &&
      audioController?.state.plan &&
      !audioController.preferences.continueOnNavigation
    ) {
      audioController.stop();
    }
    previousAudioViewRef.current = view;
  }, [audioController, view]);

  const [selectedLang, setSelectedLang] = useState<AppLanguage>(initialState.settings.language);
  useEffect(() => {
    onAudioLanguageChange?.(selectedLang);
  }, [onAudioLanguageChange, selectedLang]);
  const audioCoverage = useMemo(
    () =>
      getAudioCoverage
        ? getAudioCoverage(activeAzkarList, { language: selectedLang, preferences: audioController?.preferences })
        : EMPTY_AUDIO_COVERAGE,
    [getAudioCoverage, activeAzkarList, selectedLang, audioController?.preferences],
  );
  const [themeMode, setThemeMode] = useState<ThemeMode>(initialState.settings.themeMode);
  const darkMode = themeMode !== "light";
  const {
    applyUpdate,
    dismissInstall,
    dismissUpdate,
    installApp,
    installDismissed,
    installPrompt,
    isInstalling,
    isUpdating,
    updateReady,
    isPreparingUpdate,
    pwaError,
    pwaStatus,
    releaseNotes,
    updatedNotes,
    dismissUpdatedNotes,
    updateAvailable,
    hasWaitingUpdate,
    reviewUpdate,
  } = usePwaLifecycle(selectedLang);
  const updateActionRef = useRef<HTMLButtonElement>(null);
  const updateReviewTrigger = useRef<HTMLElement | null>(null);
  const handleReviewUpdate = useCallback(() => {
    updateReviewTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    reviewUpdate();
    updateActionRef.current?.focus();
  }, [reviewUpdate]);
  useEffect(() => {
    const trigger = updateReviewTrigger.current;
    if (!trigger) return;
    if (updateAvailable) {
      updateActionRef.current?.focus();
    } else {
      if (trigger.isConnected) trigger.focus();
      updateReviewTrigger.current = null;
    }
  }, [updateAvailable]);
  const [showTransliteration, setShowTransliteration] = useState(initialState.settings.showTransliteration);
  const [showTranslation, setShowTranslation] = useState(initialState.settings.showTranslation);
  const [textSize, setTextSize] = useState<TextSizeOption>(initialState.settings.textSize);
  const [zikrFont, setZikrFont] = useState<ZikrFontOption>(initialState.settings.zikrFont ?? "humanist");
  const [highContrast, setHighContrast] = useState(initialState.settings.highContrast);
  const [boldText, setBoldText] = useState(initialState.settings.boldText);
  const [appMaterial, setAppMaterial] = useState(initialState.settings.appMaterial ?? "solid");
  const [homeMaterial, setHomeMaterial] = useState(initialState.settings.homeMaterial ?? "inherit");
  const resolvedHomeMaterial = homeMaterial === "inherit" ? appMaterial : homeMaterial;
  const [reduceTransparency, setReduceTransparency] = useState(initialState.settings.reduceTransparency);
  const [paperTexture, setPaperTexture] = useState(initialState.settings.paperTexture ?? true);
  const [masbahaAppearance, setMasbahaAppearance] = useState(initialState.settings.masbahaAppearance ?? "beads");
  const [categoryImages, setCategoryImages] = useState(initialState.settings.categoryImages ?? false);
  const homeWirdImages = categoryImages;
  const [audioPlayerExpanded, setAudioPlayerExpanded] = useState(false);
  useEffect(() => {
    if (!audioController?.state.plan) setAudioPlayerExpanded(false);
  }, [audioController?.state.plan]);
  const [wirdProgressStyle, setWirdProgressStyle] = useState(initialState.settings.wirdProgressStyle ?? "ring");
  const [prayerStripVariant, setPrayerStripVariant] = useState(initialState.settings.prayerStripVariant ?? "classic");
  const [showPrayerCards, setShowPrayerCards] = useState(initialState.settings.showPrayerCards !== false);
  const [prayerCardsAboveCountdown, setPrayerCardsAboveCountdown] = useState(
    initialState.settings.prayerCardsAboveCountdown === true,
  );
  const [hapticFeedback, setHapticFeedback] = useState(initialState.settings.hapticFeedback);
  const [forceRtl, setForceRtl] = useState(initialState.settings.forceRtl);
  const [colorBlindSupport, setColorBlindSupport] = useState<ColorBlindSupport>(
    initialState.settings.colorBlindSupport,
  );
  const [reminders, setReminders] = useState<ReminderSettings>(initialState.settings.reminders);
  const [locationSettings, setLocationSettings] = useState<LocationSettings>(
    initialState.settings.location ?? DEFAULT_LOCATION,
  );
  const handleLocationChange = useCallback((location: LocationSettings) => {
    setLocationSettings(location);
    setReminders((current) => getLocationBasedReminders(current, location));
  }, []);
  const [weeklyGoalDays, setWeeklyGoalDays] = useState(initialState.settings.weeklyGoalDays);
  const [mosquePrayerGoal, setMosquePrayerGoal] = useState(initialState.settings.mosquePrayerGoal);
  const [dailyPathStartDayKey, setDailyPathStartDayKey] = useState(initialState.settings.dailyPathStartDayKey);
  const [quietProgressEnabled, setQuietProgressEnabled] = useState(initialState.settings.quietProgressEnabled);
  const [achievementRecognitionEnabled, setAchievementRecognitionEnabled] = useState(
    initialState.settings.achievementRecognitionEnabled !== false,
  );
  const [progressDayStartHour, setProgressDayStartHour] = useState(initialState.settings.progressDayStartHour);
  const activeProgressDayRef = useRef(getProgressDayKey(new Date(), progressDayStartHour));
  const [activeProgressDay, setActiveProgressDay] = useState(activeProgressDayRef.current);
  const [calendarType, setCalendarType] = useState<"hijri" | "gregorian">(
    initialState.settings.calendarType ?? "hijri",
  );
  const [hijriDateOffset, setHijriDateOffset] = useState<number>(initialState.settings.hijriDateOffset ?? 0);
  const [masbahaState, setMasbahaState] = useState(initialState.masbahaState);
  const [occasions, setOccasions] = useState(() => normalizeOccasions(initialState.occasions));
  const [dailyCompletions, setDailyCompletions] = useState(initialState.dailyCompletions);
  const [zikrHistory, setZikrHistory] = useState(initialState.zikrHistory ?? []);
  const [prayerTracking, setPrayerTracking] = useState(initialState.prayerTracking);
  const [dailyHabits, setDailyHabits] = useState(initialState.dailyHabits ?? []);
  const [khatmahPage, setKhatmahPage] = useState(
    () => quranPage ?? initialState.quranReadingPosition?.page ?? initialState.khatmahPage ?? 1,
  );
  const [quizVerseKey, setQuizVerseKey] = useState<string>();
  useEffect(() => {
    if (view !== "khatmah") setQuizVerseKey(undefined);
  }, [view]);

  const [mushafSurahSelection, setMushafSurahSelection] = useState<{ page: number; surah: number } | null>(null);

  useEffect(() => {
    if (quranPage && quranPage !== khatmahPage) {
      setKhatmahPage(quranPage);
    }
  }, [quranPage, khatmahPage]);

  const handleKhatmahPageChange = useCallback(
    (pageOrUpdater: number | ((prev: number) => number)) => {
      setKhatmahPage((prev) => {
        const next = typeof pageOrUpdater === "function" ? pageOrUpdater(prev) : pageOrUpdater;
        setQuranPage(next);
        return next;
      });
    },
    [setQuranPage],
  );
  const [mushafTheme, setMushafTheme] = useState<MushafTheme>(initialState.mushafTheme ?? "follow-app");
  const [mushafColorGestures, setMushafColorGestures] = useState(initialState.mushafColorGestures !== false);
  const [mushafLayout, setMushafLayout] = useState<MushafLayout>(initialState.mushafLayout ?? "auto");
  const [mushafToolbarSide, setMushafToolbarSide] = useState<MushafToolbarSide>(
    initialState.mushafToolbarSide ?? "right",
  );
  const [mushafTextScale, setMushafTextScale] = useState<MushafTextScale>(initialState.mushafTextScale ?? "medium");
  const [mushafTajweed, setMushafTajweed] = useState<MushafTajweedPreferences>(
    () =>
      initialState.mushafTajweed ?? {
        enabled: false,
        interactive: true,
        highlightStyle: "word",
        focusedRules: [],
        showRuleExplanations: true,
        followRecitation: true,
        explanationLanguage: "app",
      },
  );
  const [mushafBookmarks, setMushafBookmarks] = useState<number[]>(initialState.mushafBookmarks ?? []);
  const [mushafQuickShortcuts, setMushafQuickShortcuts] = useState(initialState.mushafQuickShortcuts);
  /** Where each multi-page surah was last left, so reopening resumes it. */
  const [surahReadingPages, setSurahReadingPages] = useState<Record<string, number>>(
    initialState.surahReadingPages ?? {},
  );
  const rememberSurahPage = useCallback((zikrId: string, page: number) => {
    setSurahReadingPages((previous) => (previous[zikrId] === page ? previous : { ...previous, [zikrId]: page }));
  }, []);
  /** In-progress partial zikr counts across sections and reloads until completion or reset. */
  const [partialZikrCounts, setPartialZikrCounts] = useState<Record<string, number>>(
    initialState.partialZikrCounts ?? {},
  );
  const [counterResetVersion, setCounterResetVersion] = useState(0);
  const handlePartialZikrCountChange = useCallback((zikrId: string, count: number) => {
    setPartialZikrCounts((current) => {
      if (count <= 0) {
        if (!(zikrId in current)) return current;
        const next = { ...current };
        delete next[zikrId];
        return next;
      }
      if (current[zikrId] === count) return current;
      return { ...current, [zikrId]: count };
    });
  }, []);
  /** Whether the reader is currently showing a surah as Mushaf pages. */
  const [readerInMushafMode, setReaderInMushafMode] = useState(false);
  // Seeded from both sides: the local keys are what the Friday screens actually
  // read, while the snapshot is what a previous session synced. Neither is
  // reliably ahead of the other, and merging can only move progress forward.
  const [fridayProgress, setFridayProgress] = useState<FridayCycleProgress>(() => {
    const local = readFridayCycle();
    return initialState.fridayProgress ? mergeFridayCycles(local, initialState.fridayProgress) : local;
  });
  const [mushafVerseBookmarks, setMushafVerseBookmarks] = useState<QuranVerseBookmark[]>(
    initialState.mushafVerseBookmarks ?? [],
  );
  const [dailyWirdGoal, setDailyWirdGoal] = useState<number>(initialState.dailyWirdGoal ?? 4);
  const [wirdHistory, setWirdHistory] = useState<Record<string, number[]>>(initialState.wirdHistory ?? {});
  const [quranWirdCompletionAnnounced, setQuranWirdCompletionAnnounced] = useState<string | undefined>(
    initialState.quranWirdCompletionAnnounced,
  );
  const [quranWirdDailyGoals, setQuranWirdDailyGoals] = useState<Record<string, number>>(
    initialState.quranWirdDailyGoals ?? {},
  );
  const [quranLastReadingEvent, setQuranLastReadingEvent] = useState<QuranReadingEvent | undefined>(
    initialState.quranLastReadingEvent,
  );
  const [quranReadingPosition, setQuranReadingPosition] = useState<QuranReadingPosition>(
    initialState.quranReadingPosition ?? { page: initialState.khatmahPage ?? 1 },
  );
  const [quranWirdPlan, setQuranWirdPlan] = useState<QuranWirdPlan>(
    initialState.quranWirdPlan ?? { kind: "daily", dailyPages: initialState.dailyWirdGoal ?? 4 },
  );

  // The overview is a strong signal that reading is next. Warm the exact
  // continuation page and its route while the reader reviews today's plan,
  // but respect data-saver and constrained 2G connections.
  useEffect(() => {
    if (view === "khatmah_overview") warmMushafReader(quranReadingPosition.page);
  }, [quranReadingPosition.page, view]);

  /**
   * Upserts what is recorded about a prayer on the current progress day.
   *
   * Keyed by (dayKey, prayer) so a record always names the prayer it belongs
   * to; nothing here consults the clock, which keeps tracking independent of
   * which prayer happens to be current when the tick is made.
   */
  /**
   * Stamps the day the daily path starts counting, once.
   *
   * Everything before it keeps the verdict it was lived under, which is the
   * whole of the migration: the new rules read Qur'an and prayer records that
   * did not sync until recently and may be absent for a past day entirely, so
   * judging history by them would delete palms people earned.
   *
   * Written on first launch rather than baked in as a date, because a reader
   * who installs next month should not have last month judged by rules their
   * device never applied. It syncs, and merges to the earlier of two values.
   */
  useEffect(() => {
    if (dailyPathStartDayKey) return;
    setDailyPathStartDayKey(getProgressDayKey(new Date(), progressDayStartHour));
  }, [dailyPathStartDayKey, progressDayStartHour]);

  const handleTogglePrayerTracking = useCallback(
    (prayer: PrayerName, field: PrayerTrackingWrite, next: boolean | "mosque" | "home" | null) => {
      const dayKey = getProgressDayKey(new Date(), progressDayStartHour);
      setPrayerTracking((current) => {
        // Guarded rather than trusted: this reducer is the one place a bad
        // restore turns into a crash on the user's first tap.
        const records = current ?? [];
        const index = records.findIndex((record) => record.dayKey === dayKey && record.prayer === prayer);
        const existing = index >= 0 ? records[index]! : { dayKey, prayer, mosque: false, adhkar: false };
        /* Where it was prayed is one answer, not two flags: writing it keeps
           the older `mosque` boolean in step so a client that only knows that
           field still reads the record correctly, and clearing it removes the
           answer rather than recording "at home". */
        /* Stamped on every write, because two devices that both recorded this
           prayer have to agree on one answer without knowing which of them is
           merging — and without a time, the only deterministic rule is an
           ordering on the values, under which correcting "at the mosque" to
           "at home" never survives a sync. See syncMerge.ts. */
        const updatedAt = new Date().toISOString();
        let updated: PrayerTrackingRecord;
        if (field === "location") {
          updated = {
            ...existing,
            updatedAt,
            mosque: next === "mosque",
            ...(next === "mosque" || next === "home"
              ? { location: next as "mosque" | "home" }
              : { location: undefined }),
          };
        } else if (field === "sunnahBefore") {
          const sunnahBefore = next === true;
          const sunnahAfter = existing.sunnahAfter === true;
          updated = {
            ...existing,
            updatedAt,
            sunnahBefore,
            sunnah: sunnahBefore || sunnahAfter,
          };
        } else if (field === "sunnahAfter") {
          const sunnahBefore = existing.sunnahBefore === true;
          const sunnahAfter = next === true;
          updated = {
            ...existing,
            updatedAt,
            sunnahAfter,
            sunnah: sunnahBefore || sunnahAfter,
          };
        } else if (field === "sunnah") {
          updated = {
            ...existing,
            updatedAt,
            sunnah: next === true,
            ...(next === true ? {} : { sunnahBefore: false, sunnahAfter: false }),
          };
        } else {
          updated = { ...existing, updatedAt, [field]: next === true };
        }
        if (index >= 0) {
          const copy = records.slice();
          copy[index] = updated;
          return copy;
        }
        return [...records, updated];
      });
    },
    [progressDayStartHour],
  );

  const handleToggleDailyHabit = useCallback((dayKey: string, habit: DailyHabitId) => {
    setDailyHabits((current) => {
      const records = current ?? [];
      const exists = records.some((r) => r.dayKey === dayKey && r.habit === habit);
      if (exists) {
        return records.filter((r) => !(r.dayKey === dayKey && r.habit === habit));
      }
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      return [...records, { dayKey, habit, timeZone }];
    });
  }, []);

  const handleCycleMosqueHabit = useCallback((dayKey: string) => {
    setDailyHabits((current) => {
      const records = current ?? [];
      const existingMosque = records.find((r) => r.dayKey === dayKey && r.habit.startsWith("mosque_"));
      const withoutMosque = records.filter((r) => !(r.dayKey === dayKey && r.habit.startsWith("mosque_")));
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

      if (!existingMosque) {
        return [...withoutMosque, { dayKey, habit: "mosque_3", timeZone }];
      }
      if (existingMosque.habit === "mosque_3") {
        return [...withoutMosque, { dayKey, habit: "mosque_5", timeZone }];
      }
      return withoutMosque;
    });
  }, []);

  const [lastGrowthEvent, setLastGrowthEvent] = useState<GrowthEvent | null>(null);
  const [completed, setCompleted] = useState<Record<CategoryId, Set<string>>>(() =>
    resetStaleCompletedCollections(
      toCompletedSets(initialState.completed),
      initialState.dailyCompletions,
      new Date(),
      initialState.settings.progressDayStartHour,
    ),
  );
  const [fridayDuaCompletedIds, setFridayDuaCompletedIds] = useState<Set<string>>(() => new Set());
  const [fridayDuaTotalCount, setFridayDuaTotalCount] = useState(0);
  const [fridayDuaFlow, setFridayDuaFlow] = useState(false);
  const [isFridayDuasLoading, setIsFridayDuasLoading] = useState(false);
  const [fridayDuasError, setFridayDuasError] = useState(false);

  /* Keyed to the Friday the progress belongs to, not the ISO week. The week
     rolls on Monday, which left a finished Friday on screen all weekend; the
     cycle rolls the moment Friday ends. This is the trigger for the actual
     reset, so it has to agree with the storage keys in fridayProgress. */
  const ensureCurrentFridayWeek = useCallback(() => {
    const currentCycle = getFridayCycleKey();
    try {
      if (window.localStorage.getItem(FRIDAY_KAHF_WEEK_KEY) === currentCycle) return true;
      window.localStorage.setItem(FRIDAY_KAHF_WEEK_KEY, currentCycle);
    } catch {
      // Keep the in-memory reset when persistent storage is unavailable.
    }
    setCompleted((previous) => ({ ...previous, friday_kahf: new Set() }));
    setFridayDuaCompletedIds(new Set());
    setSurahReadingPages((previous) => {
      if (!previous["friday-kahf"]) return previous;
      const next = { ...previous };
      delete next["friday-kahf"];
      return next;
    });
    return false;
  }, []);

  // Every Friday write announces itself, so this one subscription keeps the
  // synced snapshot current no matter which screen did the writing — rather
  // than each of the five write sites remembering to push state itself.
  useEffect(() => onFridayProgressChange(() => setFridayProgress(readFridayCycle())), []);

  const hydrateFridayDuaProgress = useCallback(async () => {
    try {
      setIsFridayDuasLoading(true);
      setFridayDuasError(false);
      const { COMPREHENSIVE_DUAS } = await import("./content/comprehensiveDuas");
      registerLazyCollection("comprehensive_duas", COMPREHENSIVE_DUAS);
      const duaIds = COMPREHENSIVE_DUAS.filter((dua) => !dua.isCollectionIntroduction).map((dua) => dua.id);
      const stored = readDailyFridayDuaProgress(duaIds);
      setFridayDuaTotalCount(duaIds.length);
      setFridayDuaCompletedIds(stored);
      return true;
    } catch (error) {
      reportError(error, "friday-duas-load");
      setFridayDuasError(true);
      return false;
    } finally {
      setIsFridayDuasLoading(false);
    }
  }, []);

  useEffect(() => {
    if (view === "friday") void hydrateFridayDuaProgress();
  }, [hydrateFridayDuaProgress, view]);

  useEffect(() => {
    ensureCurrentFridayWeek();
  }, [ensureCurrentFridayWeek]);

  const [sessions, setSessions] = useState<StoredSession[]>(initialState.sessions);
  const [savedZikrIds, setSavedZikrIds] = useState<Set<string>>(() => new Set(initialState.savedZikrIds));
  const [displayName, setDisplayName] = useState(initialState.profile.displayName);
  const [email, setEmail] = useState(initialState.profile.email);
  const [avatarUrl, setAvatarUrl] = useState(initialState.profile.avatarUrl);
  const [isGuest, setIsGuest] = useState(initialState.profile.isGuest);
  const [accountUserId, setAccountUserId] = useState(initialState.profile.accountUserId);
  const [remoteSyncReady, setRemoteSyncReady] = useState(false);
  const [localSaveStatus, setLocalSaveStatus] = useState<"pending" | "saved" | "error">("pending");
  const [persistenceError, setPersistenceError] = useState(false);
  const [persistenceNoticeDismissed, setPersistenceNoticeDismissed] = useState(false);

  // ── Confirmation dialog state ──────────────────────────────────────────────
  const [pendingConfirm, setPendingConfirm] = useState<ConfirmDialogOptions | null>(null);
  const [guestMigrationOpen, setGuestMigrationOpen] = useState(false);
  const guestMigrationResolver = useRef<((decision: GuestMigrationDecision) => void) | null>(null);

  const requestGuestMigrationDecision = useCallback(
    () =>
      new Promise<GuestMigrationDecision>((resolve) => {
        guestMigrationResolver.current?.("cancel");
        guestMigrationResolver.current = resolve;
        setGuestMigrationOpen(true);
      }),
    [],
  );

  const resolveGuestMigration = useCallback((decision: GuestMigrationDecision) => {
    const resolve = guestMigrationResolver.current;
    guestMigrationResolver.current = null;
    setGuestMigrationOpen(false);
    resolve?.(decision);
  }, []);

  const showConfirm = useCallback(
    (
      title: string,
      description: string,
      confirmLabel: string,
      cancelLabel: string,
      onConfirm: () => void | Promise<void>,
      destructive = false,
    ) => {
      setPendingConfirm({ title, description, confirmLabel, cancelLabel, onConfirm, destructive });
    },
    [],
  );

  const { currentPalmRhythm: currentStreak, longestPalmRhythm: longestStreak } = useMemo(
    () => getPalmStreakSummary(dailyCompletions, new Date(`${activeProgressDay}T12:00:00`), progressDayStartHour),
    // Completion history and the practice-day boundary determine the streak.
    [dailyCompletions, progressDayStartHour, activeProgressDay],
  );
  const isArabic = selectedLang === "ar";
  const layoutDirection = isArabic || forceRtl ? "rtl" : "ltr";

  const appStateBase = useMemo<Omit<AppStateSnapshot, "partialZikrCounts" | "masbahaState">>(
    () => ({
      settings: {
        language: selectedLang,
        darkMode,
        themeMode,
        showTransliteration,
        showTranslation,
        textSize,
        zikrFont,
        highContrast,
        boldText,
        reduceMotion,
        readerToolLabels,
        readerMeaningOnly,
        paperTexture,
        masbahaAppearance,
        reduceTransparency,
        homeWirdImages,
        categoryImages,
        wirdProgressStyle,
        prayerStripVariant,
        showPrayerCards,
        prayerCardsAboveCountdown,
        appMaterial,
        homeMaterial,
        hapticFeedback,
        forceRtl,
        colorBlindSupport,
        reminders,
        location: locationSettings,
        weeklyGoalDays,
        mosquePrayerGoal,
        dailyPathStartDayKey,
        quietProgressEnabled,
        achievementRecognitionEnabled,
        progressDayStartHour,
        calendarType,
        hijriDateOffset,
        routineModes,
      },
      profile: { displayName, email, avatarUrl, isGuest, accountUserId },
      completed: fromCompletedSets(completed),
      sessions,
      dailyCompletions,
      zikrHistory,
      occasions,
      prayerTracking,
      dailyHabits,
      savedZikrIds: [...savedZikrIds].sort(),
      khatmahPage,
      mushafTheme,
      mushafQuickShortcuts,
      mushafColorGestures,
      mushafLayout,
      mushafToolbarSide,
      mushafTextScale,
      mushafTajweed,
      mushafBookmarks,
      surahReadingPages,
      mushafVerseBookmarks,
      dailyWirdGoal,
      wirdHistory,
      quranWirdDailyGoals,
      quranWirdCompletionAnnounced,
      quranLastReadingEvent,
      quranReadingPosition,
      quranWirdPlan,
      fridayProgress,
    }),
    [
      boldText,
      accountUserId,
      calendarType,
      colorBlindSupport,
      completed,
      darkMode,
      displayName,
      email,
      forceRtl,
      hapticFeedback,
      highContrast,
      isGuest,
      homeWirdImages,
      categoryImages,
      wirdProgressStyle,
      prayerStripVariant,
      showPrayerCards,
      prayerCardsAboveCountdown,
      paperTexture,
      masbahaAppearance,
      appMaterial,
      homeMaterial,
      avatarUrl,
      reduceMotion,
      readerToolLabels,
      readerMeaningOnly,
      reduceTransparency,
      reminders,
      locationSettings,
      weeklyGoalDays,
      mosquePrayerGoal,
      dailyPathStartDayKey,
      quietProgressEnabled,
      achievementRecognitionEnabled,
      progressDayStartHour,
      routineModes,
      selectedLang,
      sessions,
      dailyCompletions,
      zikrHistory,
      occasions,
      prayerTracking,
      dailyHabits,
      savedZikrIds,
      khatmahPage,
      mushafTheme,
      mushafQuickShortcuts,
      mushafColorGestures,
      mushafLayout,
      mushafToolbarSide,
      mushafTextScale,
      mushafTajweed,
      mushafBookmarks,
      surahReadingPages,
      mushafVerseBookmarks,
      dailyWirdGoal,
      wirdHistory,
      quranWirdDailyGoals,
      quranWirdCompletionAnnounced,
      quranLastReadingEvent,
      quranReadingPosition,
      quranWirdPlan,
      showTranslation,
      showTransliteration,
      textSize,
      zikrFont,
      themeMode,
      fridayProgress,
      hijriDateOffset,
    ],
  );

  const appStateSnapshot = useMemo<AppStateSnapshot>(
    () => ({ ...appStateBase, partialZikrCounts, masbahaState }),
    [appStateBase, partialZikrCounts, masbahaState],
  );

  // Hook modules
  const {
    isRepeatSession,
    repeatCompleted,
    handleResetCategory,
    openCategory: openCategoryWithoutHydration,
    openReader,
    resumeCategory,
    repeatCategory,
    startNewSession,
    leaveReader,
    viewAllAzkar,
    toggleSavedZikr,
    markComplete,
    toggleZikrCompletion,
    completeAudioEntries,
    advanceAfterCompletion,
    goHome,
  } = useSessionHandlers({
    onRecordZikrDay: (category, offeredIds, completedIds) => {
      const dayKey = getProgressDayKey(new Date(), progressDayStartHour);
      setZikrHistory((previous) => mergeZikrHistory(previous, [{ dayKey, category, offeredIds, completedIds }]));
    },
    activeCat,
    activeRoutineMode,
    setActiveCat,
    activeSubCategory,
    setActiveSubCategory,
    activeIdx,
    setActiveIdx,
    completed,
    setCompleted,
    dailyCompletions,
    setDailyCompletions,
    onAfterPrayerCompleted: (prayer) => {
      if (isPrayerName(prayer)) handleTogglePrayerTracking(prayer, "adhkar", true);
    },
    setLastGrowthEvent,
    setSessions,
    setSavedZikrIds,
    progressDayStartHour,
    selectedLang,
    routineModes,
    setRoutineModes,
    push,
    pop,
    replace,
    view,
    setView,
    setActiveTab,
    showConfirm,
    onResetPartialCounts: (ids) => {
      setPartialZikrCounts((current) =>
        Object.fromEntries(Object.entries(current).filter(([id]) => !ids.includes(id))),
      );
      setCounterResetVersion((version) => version + 1);
    },
    onResetSurahPages: (ids) => {
      setSurahReadingPages((current) =>
        Object.fromEntries(Object.entries(current).filter(([id]) => !ids.includes(id))),
      );
    },
  });

  const finishedReading =
    view === "completion"
      ? readFinishedReading(completionEntry(), sessions, activeProgressDay, progressDayStartHour)
      : null;

  useEffect(() => {
    if (view === "completion" && !finishedReading) replace("home");
  }, [view, finishedReading, replace]);

  const openCategory = useCallback(
    async (categoryId: CategoryId) => {
      if (isLazyRouteCategory(categoryId) && !(await hydrateRouteCategory(categoryId, "reader"))) {
        setActiveCat(categoryId);
        setActiveTab("azkar");
        push("reader");
        return;
      }
      openCategoryWithoutHydration(categoryId);
    },
    [hydrateRouteCategory, openCategoryWithoutHydration, push, setActiveCat, setActiveTab],
  );

  const handleViewAllAzkar = useCallback(async () => {
    if (activeCat === "friday_kahf") {
      replace("friday");
      return;
    }
    if (isLazyRouteCategory(activeCat)) {
      await hydrateRouteCategory(activeCat, "category");
    }
    viewAllAzkar(activeCat, activeSubCategory);
  }, [activeCat, activeSubCategory, hydrateRouteCategory, replace, viewAllAzkar]);

  const updateFridayDuaProgress = useCallback((index: number, shouldComplete: boolean) => {
    const zikrId = getAzkarForMode("comprehensive_duas")[index]?.id;
    if (!zikrId) return;
    setFridayDuaCompletedIds((previous) => {
      const next = new Set(previous);
      if (shouldComplete) next.add(zikrId);
      else next.delete(zikrId);
      writeDailyFridayDuaProgress(next);
      // Starting/undoing today's reading must not erase earlier weekly activity.
      const allIds = getAzkarForMode("comprehensive_duas").map((zikr) => zikr.id);
      writeFridayDuaProgress(new Set([...readFridayDuaProgress(allIds), ...next]));
      return next;
    });
  }, []);

  const resetFridayDuaProgress = useCallback(() => {
    const next = new Set<string>();
    setFridayDuaCompletedIds(next);
    writeDailyFridayDuaProgress(next);
  }, []);

  // The fridayDuaFlow state is cleared manually when navigating away (e.g. via nav tabs or back button)
  // to avoid race conditions with asynchronous View Transitions.

  useEffect(() => {
    if (view !== "category" && view !== "reader") setRouteContentError(null);
  }, [view, setRouteContentError]);

  const lastSyncedAudioTrackRef = useRef<string | null>(null);
  const lastSyncedReaderZikrKeyRef = useRef<string | null>(null);
  const pausedForUnavailableAudioRef = useRef(false);

  useEffect(() => {
    const plan = audioController?.state.plan ?? null;
    const entryIndex = audioController?.state.entryIndex ?? 0;
    const playingEntry = plan?.entries[entryIndex] ?? null;
    const playingZikrId = playingEntry?.zikrId ?? null;
    const audioTrackKey = plan && playingZikrId ? `${plan.id}:${entryIndex}:${playingZikrId}` : null;

    if (
      view !== "reader" ||
      !audioController ||
      !plan ||
      plan.context.category !== activeCat ||
      (plan.context.subCategory ?? undefined) !== (activeSubCategory ?? undefined)
    ) {
      lastSyncedAudioTrackRef.current = audioTrackKey;
      const currentZikr = activeAzkarList[activeIdx];
      lastSyncedReaderZikrKeyRef.current = currentZikr
        ? `${activeCat}:${activeSubCategory ?? ""}:${activeIdx}:${currentZikr.id}`
        : null;
      pausedForUnavailableAudioRef.current = false;
      return;
    }

    const currentZikr = activeAzkarList[activeIdx];
    const readerZikrKey = currentZikr ? `${activeCat}:${activeSubCategory ?? ""}:${activeIdx}:${currentZikr.id}` : null;

    const audioTrackChanged = audioTrackKey !== lastSyncedAudioTrackRef.current;
    const readerZikrChanged = readerZikrKey !== lastSyncedReaderZikrKeyRef.current;

    lastSyncedAudioTrackRef.current = audioTrackKey;
    lastSyncedReaderZikrKeyRef.current = readerZikrKey;

    if (!currentZikr || !playingZikrId) return;

    // 1. Audio track changed (e.g., track finished and advanced, or user used player Next/Previous):
    //    keep the Reader screen aligned with the zikr currently being recited.
    if (audioTrackChanged) {
      pausedForUnavailableAudioRef.current = false;
      if (playingZikrId !== currentZikr.id) {
        const matchingIndex = activeAzkarList.findIndex((zikr) => zikr.id === playingZikrId);
        if (matchingIndex >= 0 && matchingIndex !== activeIdx) {
          const matchedZikr = activeAzkarList[matchingIndex];
          if (matchedZikr) {
            lastSyncedReaderZikrKeyRef.current = `${activeCat}:${activeSubCategory ?? ""}:${matchingIndex}:${matchedZikr.id}`;
          }
          setActiveIdx(matchingIndex);
        }
      }
      return;
    }

    // 2. User moved to another zikr in the Reader (Next/Prev/Navigator/Swipe/Completion):
    //    update the active audio track to match the newly selected zikr.
    if (readerZikrChanged && playingZikrId !== currentZikr.id) {
      const wasPlaying =
        ["playing", "loading", "buffering"].includes(audioController.state.status) ||
        pausedForUnavailableAudioRef.current;
      const targetEntryIndex = plan.entries.findIndex((entry) => entry.zikrId === currentZikr.id);

      if (targetEntryIndex >= 0) {
        pausedForUnavailableAudioRef.current = false;
        const targetEntry = plan.entries[targetEntryIndex];
        if (targetEntry) {
          lastSyncedAudioTrackRef.current = `${plan.id}:${targetEntryIndex}:${targetEntry.zikrId}`;
        }
        audioController.selectEntry(targetEntryIndex, wasPlaying);
        return;
      }

      if (plan.context.source === "single" && buildPlaybackPlan) {
        const audioLanguage: AppLanguage = audioController.state.currentVoiceId === "english-george" ? "en" : "ar";
        const nextPlan = buildPlaybackPlan({
          zikrs: [currentZikr],
          context: {
            ...plan.context,
            category: activeCat,
            routineMode: activeRoutineMode,
            subCategory: activeSubCategory,
            fridayDuaFlow,
          },
          mode: playingEntry?.repetitions && playingEntry.repetitions > 1 ? "repeat-prescribed-count" : "play-once",
          preferences: audioController.preferences,
          audioLanguage,
        });
        if (nextPlan.entries.length > 0) {
          pausedForUnavailableAudioRef.current = false;
          const nextEntry = nextPlan.entries[0]!;
          lastSyncedAudioTrackRef.current = `${nextPlan.id}:0:${nextEntry.zikrId}`;
          audioController.startPlan(nextPlan, { initialEntryIndex: 0, autoPlay: wasPlaying });
          return;
        }
      }

      if (["playing", "loading", "buffering"].includes(audioController.state.status)) {
        pausedForUnavailableAudioRef.current = true;
        audioController.pause();
      }
    }
  }, [
    activeAzkarList,
    activeCat,
    activeIdx,
    activeRoutineMode,
    activeSubCategory,
    audioController,
    buildPlaybackPlan,
    fridayDuaFlow,
    setActiveIdx,
    view,
  ]);

  const audioCompletionSequence = audioController?.state.completionSequence ?? 0;
  const audioCompletionSession = audioController?.state.completionSessionId;
  const audioCompletionReceipt = useRef({ session: "", sequence: 0 });
  useEffect(() => {
    let zikrId = audioController?.state.completedEntryId;
    const context = audioController?.state.plan?.context;
    if (!zikrId || !context || context.purpose === "learning") return;

    const planAzkar =
      context.category === "after_prayer" && isPrayerName(context.subCategory)
        ? getAzkarForPrayer(context.subCategory, context.routineMode)
        : getAzkarForMode(context.category, context.routineMode);
    if (audioController?.state.completedEntries) {
      const batch = collectBackgroundCompletions(
        audioController.state,
        audioCompletionReceipt.current,
        progressDayStartHour,
      );
      audioCompletionReceipt.current = batch.receipt;
      const allowed = new Set(planAzkar.map((zikr) => zikr.id));
      const today = batch.today.filter((id) => allowed.has(id));
      completeAudioEntries(context.category, today, context.subCategory, context.routineMode);
      if (context.fridayDuaFlow && context.category === "comprehensive_duas")
        for (const id of today)
          updateFridayDuaProgress(
            planAzkar.findIndex((zikr) => zikr.id === id),
            true,
          );
      if (isTrackedRoutine(context.category)) {
        const category = context.category;
        const offeredIds = planAzkar.filter((zikr) => !zikr.isCollectionIntroduction).map((zikr) => zikr.id);
        for (const [dayKey, ids] of batch.past) {
          const completedIds = [...ids].filter((id) => allowed.has(id));
          if (completedIds.length)
            setZikrHistory((previous) => mergeZikrHistory(previous, [{ dayKey, category, offeredIds, completedIds }]));
        }
      }
      zikrId = today.at(-1);
      if (!zikrId) return;
    }
    const completedIndex = planAzkar.findIndex((zikr) => zikr.id === zikrId);
    if (completedIndex < 0) return;
    if (
      !audioController?.state.completedEntries &&
      context.fridayDuaFlow &&
      context.category === "comprehensive_duas"
    ) {
      updateFridayDuaProgress(completedIndex, true);
    }
    const alreadyCompleted = getEffectiveCompletedForSubcategory(completed, context.category, context.subCategory).has(
      zikrId,
    );
    if (!audioController?.state.completedEntries && !alreadyCompleted) {
      toggleZikrCompletion(context.category, completedIndex, context.subCategory, context.routineMode);
    }

    // When a single-zikr playback or the final item in a queue finishes while the
    // user is reading that zikr, advance the Reader to the next incomplete zikr
    // just as completing the counter manually does.
    if (
      audioController?.state.status === "ended" &&
      view === "reader" &&
      context.category === activeCat &&
      (context.subCategory ?? undefined) === (activeSubCategory ?? undefined) &&
      activeIdx === completedIndex
    ) {
      if (context.category === "friday_kahf") {
        replace("friday");
      } else if (context.fridayDuaFlow && context.category === "comprehensive_duas") {
        const effectiveProgress = new Set(fridayDuaCompletedIds);
        effectiveProgress.add(zikrId);
        const nextIndex = getNextIncompleteZikrIndex(planAzkar, effectiveProgress, completedIndex);
        if (nextIndex !== null) {
          setActiveIdx(nextIndex);
        } else {
          replace("friday");
          setFridayDuaFlow(false);
        }
      } else {
        advanceAfterCompletion(completedIndex);
      }
    }
    // completionSequence is the event identity; the plan freezes the category
    // context so navigation cannot redirect completion to another session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioCompletionSequence, audioCompletionSession]);

  const markOnboardingComplete = useCallback(() => {
    if (isNewInstallation) setReminders((current) => recommendedReminders(current));
    setFirstUseSetupOpen(true);
    setHasCompletedOnboarding(true);
    try {
      window.localStorage.setItem(ONBOARDING_COMPLETE_KEY, "true");
    } catch {
      // Storage failure non-fatal
    }
  }, [isNewInstallation]);

  const applyStateSnapshot = useCallback((state: AppStateSnapshot) => {
    setSelectedLang(state.settings.language);
    setThemeMode(state.settings.themeMode);
    setShowTransliteration(state.settings.showTransliteration);
    setShowTranslation(state.settings.showTranslation);
    setTextSize(state.settings.textSize);
    setZikrFont(state.settings.zikrFont ?? "humanist");
    setHighContrast(state.settings.highContrast);
    setBoldText(state.settings.boldText);
    setReduceMotion(state.settings.reduceMotion);
    setReaderToolLabels(state.settings.readerToolLabels ?? true);
    setReaderMeaningOnly(state.settings.readerMeaningOnly ?? false);
    setReduceTransparency(state.settings.reduceTransparency);
    setAppMaterial(state.settings.appMaterial ?? "solid");
    setHomeMaterial(state.settings.homeMaterial ?? "inherit");
    setCategoryImages(state.settings.categoryImages ?? false);
    setWirdProgressStyle(state.settings.wirdProgressStyle ?? "ring");
    setPrayerStripVariant(state.settings.prayerStripVariant ?? "classic");
    setShowPrayerCards(state.settings.showPrayerCards !== false);
    setPrayerCardsAboveCountdown(state.settings.prayerCardsAboveCountdown === true);
    setPaperTexture(state.settings.paperTexture ?? true);
    setMasbahaAppearance(state.settings.masbahaAppearance ?? "beads");
    setHapticFeedback(state.settings.hapticFeedback);
    setForceRtl(state.settings.forceRtl);
    setColorBlindSupport(state.settings.colorBlindSupport);
    setReminders(state.settings.reminders);
    setLocationSettings(state.settings.location ?? DEFAULT_LOCATION);
    setWeeklyGoalDays(state.settings.weeklyGoalDays);
    setMosquePrayerGoal(state.settings.mosquePrayerGoal);
    setDailyPathStartDayKey(state.settings.dailyPathStartDayKey);
    setQuietProgressEnabled(state.settings.quietProgressEnabled);
    setAchievementRecognitionEnabled(state.settings.achievementRecognitionEnabled !== false);
    setProgressDayStartHour(state.settings.progressDayStartHour);
    setCalendarType(state.settings.calendarType ?? "hijri");
    setHijriDateOffset(state.settings.hijriDateOffset ?? 0);
    setRoutineModes(state.settings.routineModes);
    setDisplayName(state.profile.displayName);
    setEmail(state.profile.email);
    setAvatarUrl(state.profile.avatarUrl);
    setIsGuest(state.profile.isGuest);
    setAccountUserId(state.profile.accountUserId);
    setDailyCompletions(state.dailyCompletions);
    setOccasions(normalizeOccasions(state.occasions));
    setZikrHistory(state.zikrHistory ?? []);
    // Any snapshot written before this field existed — which is every stored
    // or synced state from an earlier version — has no prayerTracking. The
    // type says otherwise, but restore data does not obey the type.
    setPrayerTracking(state.prayerTracking ?? []);
    setDailyHabits(state.dailyHabits ?? []);
    setCompleted(
      resetStaleCompletedCollections(
        toCompletedSets(state.completed),
        state.dailyCompletions,
        new Date(),
        state.settings.progressDayStartHour,
      ),
    );
    setSessions(state.sessions);
    setSavedZikrIds(new Set(state.savedZikrIds));
    setKhatmahPage(state.khatmahPage ?? 1);
    setMushafTheme(state.mushafTheme ?? "follow-app");
    setMushafQuickShortcuts(state.mushafQuickShortcuts);
    setMushafColorGestures(state.mushafColorGestures !== false);
    setMushafLayout(state.mushafLayout ?? "auto");
    setMushafToolbarSide(state.mushafToolbarSide ?? "right");
    setMushafTextScale(state.mushafTextScale ?? "medium");
    if (state.mushafTajweed) setMushafTajweed(state.mushafTajweed);
    setMushafBookmarks(state.mushafBookmarks ?? []);
    setSurahReadingPages(state.surahReadingPages ?? {});
    setMushafVerseBookmarks(state.mushafVerseBookmarks ?? []);
    setDailyWirdGoal(state.dailyWirdGoal ?? 4);
    setWirdHistory(state.wirdHistory ?? {});
    setQuranWirdDailyGoals(state.quranWirdDailyGoals ?? {});
    setQuranWirdCompletionAnnounced(state.quranWirdCompletionAnnounced);
    setQuranLastReadingEvent(state.quranLastReadingEvent);
    setQuranReadingPosition(state.quranReadingPosition ?? { page: state.khatmahPage ?? 1 });
    setQuranWirdPlan(state.quranWirdPlan ?? { kind: "daily", dailyPages: state.dailyWirdGoal ?? 4 });
    setPartialZikrCounts(state.partialZikrCounts ?? {});
    setMasbahaState(state.masbahaState);
    // Friday is merged rather than replaced. Restoring an account should never
    // erase a deed done on this device before it signed in, and the remote copy
    // is not automatically the newer one.
    if (state.fridayProgress) {
      const merged = mergeFridayCycles(readFridayCycle(), state.fridayProgress);
      if (merged.cycle === getFridayCycleKey()) writeFridayCycle(merged);
      setFridayProgress(merged);
    }
  }, []);

  const {
    isSendingOtp,
    isVerifyingOtp,
    isResendingOtp,
    isCompletingProfile,
    isAuthenticatingOAuth,
    authError,
    setAuthError,
    handleOpenAccountAuth,
    handleSendOtp,
    handleVerifyOtp,
    handleResendOtp,
    handleOAuth,
    handleAuthCallback,
    handleCompleteProfile,
    handleSignOut,
  } = useAuthHandlers({
    selectedLang,
    email,
    setEmail,
    setRemoteSyncReady,
    appStateSnapshot,
    applyStateSnapshot,
    markOnboardingComplete,
    requestGuestMigrationDecision,
    showConfirm,
    setView,
    setActiveTab,
  });

  const { handleExportData, handleRestoreData, handleResetPreferences, handleClearLocalData, handleDeleteAccount } =
    useSettingsHandlers({
      selectedLang,
      appStateSnapshot,
      showConfirm,
    });

  const handleSplashDone = useCallback(() => {
    setView(hasCompletedOnboarding ? "home" : "language");
  }, [hasCompletedOnboarding, setView]);

  const {
    isSyncing: isSyncingRemote,
    lastSuccessfulSyncAt,
    retry: retrySync,
    syncError,
    syncStatus,
  } = useRemoteAccountSync({
    initialState,
    state: appStateSnapshot,
    isGuest,
    currentStreak,
    longestStreak,
    remoteSyncReady,
    onRemoteState: applyStateSnapshot,
    onRemoteHydrationChange: setRemoteSyncReady,
    requestGuestMigrationDecision,
    skipInitialHydration: view === "auth-callback",
  });

  useCloudflareDeviceSync(appStateSnapshot, applyStateSnapshot);
  useNativeServices(appStateSnapshot);
  const restoreNativeCounter = useCallback((state: NonNullable<AppStateSnapshot["masbahaState"]>) => {
    setMasbahaState((previous) => ({ ...state, completions: { ...previous?.completions, ...state.completions } }));
    setCounterResetVersion((version) => version + 1);
  }, []);
  const saveMasbaha = useCallback((state: NonNullable<AppStateSnapshot["masbahaState"]>) => {
    setMasbahaState((previous) => ({
      ...state,
      completions: { ...previous?.completions, ...state.completions },
      nativeSessionId: previous?.nativeSessionId,
    }));
  }, []);
  const nativeCounter = useNativeCounter(appStateSnapshot, restoreNativeCounter, view);

  useForegroundReminders({
    reminders,
    dailyCompletions,
    progressDayStartHour,
    language: selectedLang,
    location: locationSettings,
    hijriDateOffset,
  });

  const reconcileDailyProgress = useCallback(() => {
    const currentDayKey = getProgressDayKey(new Date(), progressDayStartHour);
    if (activeProgressDayRef.current === currentDayKey) return;

    activeProgressDayRef.current = currentDayKey;
    setActiveProgressDay(currentDayKey);
    setCompleted((previous) => resetDailyRoutineProgress(previous));
    setFridayDuaCompletedIds(new Set());
    setPartialZikrCounts(resetDailyPartialCounts);
    setMasbahaState((previous) => (previous ? resetDailyMasbahaState(previous, currentDayKey) : previous));
    setSurahReadingPages(resetDailySurahPages);
  }, [progressDayStartHour]);

  useEffect(() => {
    let timerId: number | undefined;

    const scheduleNextBoundary = () => {
      timerId = window.setTimeout(
        () => {
          reconcileDailyProgress();
          scheduleNextBoundary();
        },
        millisecondsUntilNextProgressDay(new Date(), progressDayStartHour),
      );
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        reconcileDailyProgress();
      }
    };

    reconcileDailyProgress();
    scheduleNextBoundary();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [progressDayStartHour, reconcileDailyProgress]);

  useEffect(() => {
    const apply = () =>
      applyAppAppearance({
        themeMode,
        language: selectedLang,
        textSize,
        zikrFont,
        highContrast,
        boldText,
        reduceMotion,
        readerToolLabels,
        reduceTransparency,
        paperTexture,
        appMaterial,
        forceRtl,
        colorBlindSupport,
      });
    apply();
    const media = [
      window.matchMedia("(prefers-reduced-transparency: reduce)"),
      window.matchMedia("(forced-colors: active)"),
    ];
    for (const query of media) query.addEventListener("change", apply);
    return () => {
      for (const query of media) query.removeEventListener("change", apply);
    };
  }, [
    boldText,
    colorBlindSupport,
    forceRtl,
    themeMode,
    highContrast,
    reduceMotion,
    readerToolLabels,
    reduceTransparency,
    paperTexture,
    appMaterial,
    selectedLang,
    textSize,
    zikrFont,
  ]);

  const handlePersistenceResult = useCallback((saved: boolean) => {
    setLocalSaveStatus(saved ? "saved" : "error");
    setPersistenceError(!saved);
    if (saved) setPersistenceNoticeDismissed(false);
  }, []);
  const handleSavePending = useCallback(() => setLocalSaveStatus("pending"), []);
  const applyOtherTabState = useCallback(
    (state: AppStateSnapshot) => {
      applyStateSnapshot(state);
      setCounterResetVersion((version) => version + 1);
    },
    [applyStateSnapshot],
  );
  useAppStatePersistence(appStateSnapshot, handlePersistenceResult, handleSavePending, applyOtherTabState);
  /**
   * The Mushaf is a reading surface, not a screen with a menu bar.
   *
   * Its own route carries no app navigation, and the surah view now renders as
   * the reader's body rather than a modal over it — so without this the nav
   * that the modal used to cover would sit beside the page.
   */
  const showBottomNav =
    !readerInMushafMode &&
    view !== "learning_reader" &&
    [
      "home",
      "more",
      "qibla",
      "library",
      "learn",
      "learning_reader",
      "benefits",
      "wird_benefits",
      "category",
      "reader",
      "settings",
      "search",
      "progress",
      "friday",
      "friday_salawat",
      "custom_counter",
      "khatmah_overview",
    ].includes(view);
  const azkar = activeAzkarList;
  const activeZikr = azkar[activeIdx];
  useEffect(() => {
    if (view !== "category" && view !== "reader") return;
    const candidates = view === "category" ? azkar : azkar.slice(activeIdx + 1, activeIdx + 3);
    if (!candidates.some((entry) => entry.canonicalKey || entry.mushafPages?.length)) return;
    let active = true;
    void import("./content/quranReadiness")
      .then((module) => {
        if (active) module.warmQuranPassages(candidates);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [view, azkar, activeIdx]);
  const [readerFloatingCounterHost, setReaderFloatingCounterHost] = useState<HTMLDivElement | null>(null);
  const isAudioPlayerDockedInReader =
    view === "reader" &&
    !readerInMushafMode &&
    Boolean(audioController?.state.plan) &&
    audioController?.state.plan?.context.category === activeCat &&
    (!audioController?.state.plan?.context.subCategory ||
      audioController?.state.plan?.context.subCategory === activeSubCategory);
  const audioContext = JSON.stringify([
    view,
    activeCat,
    activeRoutineMode,
    activeSubCategory,
    selectedLang,
    activeZikr?.id,
    fridayDuaFlow,
  ]);
  const [queuedAudioContext, setQueuedAudioContext] = useState<string | null>(null);
  const [queuedAudioZikrId, setQueuedAudioZikrId] = useState<string | null>(null);
  const [queuedAudioLanguage, setQueuedAudioLanguage] = useState<AppLanguage>("ar");
  /**
   * A reviewed assignment is enough to expose the listen action while the
   * lazy audio chunk is still arriving. Treating that short interval as
   * "unavailable" made Al-Kahf's only approved recording look broken on slow
   * mobile/PWA starts. Once loaded, the manifest remains the source of truth.
   */
  const activeZikrHasArabicAudio = activeZikr
    ? getAudioCoverage
      ? getAudioCoverage([activeZikr], { language: "ar", preferences: audioController?.preferences }).available === 1
      : Boolean(activeZikr.audioAssetId)
    : false;
  const activeZikrHasEnglishAudio = Boolean(
    activeZikr &&
    getAudioCoverage?.([activeZikr], { language: "en", preferences: audioController?.preferences }).available === 1,
  );

  /**
   * The active zikr's own playback status, or "idle" when the player is
   * carrying something else. Read from the one controller rather than kept
   * as separate state, so the Mushaf's listen control and the floating
   * player can never disagree about what is playing.
   */
  const activeZikrAudioStatus: AudioStatus = (() => {
    if (activeZikr && queuedAudioZikrId === activeZikr.id) return "loading";
    if (!audioController || !activeZikr) return "idle";
    const plan = audioController.state.plan;
    const playingZikrId = plan?.entries[audioController.state.entryIndex]?.zikrId;
    return playingZikrId === activeZikr.id ? audioController.state.status : "idle";
  })();

  const startAudio = useCallback(
    (
      items: typeof azkar,
      source: "single" | "full-session",
      repeatPrescribed = true,
      audioLanguage: AppLanguage = selectedLang,
    ) => {
      if (!audioController || !buildPlaybackPlan) return false;
      const plan = buildPlaybackPlan({
        zikrs: source === "single" && items.length === 1 ? azkar : items,
        context: {
          category: activeCat,
          routineMode: activeRoutineMode,
          source,
          subCategory: activeSubCategory,
          fridayDuaFlow,
        },
        mode: repeatPrescribed ? "repeat-prescribed-count" : "play-once",
        preferences: audioController.preferences,
        audioLanguage,
      });
      const initialEntryIndex =
        source === "single" ? plan.entries.findIndex((entry) => entry.zikrId === items[0]?.id) : 0;
      if (initialEntryIndex < 0) return false;
      return audioController.startPlan(plan, { initialEntryIndex });
    },
    [
      activeCat,
      activeRoutineMode,
      activeSubCategory,
      audioController,
      azkar,
      buildPlaybackPlan,
      fridayDuaFlow,
      selectedLang,
    ],
  );

  useEffect(() => {
    if (!queuedAudioZikrId) return;
    if (!activeZikr || queuedAudioZikrId !== activeZikr.id || queuedAudioContext !== audioContext) {
      setQueuedAudioZikrId(null);
      return;
    }
    if (!audioController || !buildPlaybackPlan) return;
    void startAudio([activeZikr], "single", true, queuedAudioLanguage);
    setQueuedAudioZikrId(null);
  }, [
    activeZikr,
    audioContext,
    queuedAudioContext,
    audioController,
    buildPlaybackPlan,
    queuedAudioZikrId,
    queuedAudioLanguage,
    startAudio,
  ]);

  useEffect(() => {
    if (queuedAudioZikrId && audioModuleError && !audioModuleLoading) {
      setQueuedAudioZikrId(null);
    }
  }, [audioModuleError, audioModuleLoading, queuedAudioZikrId]);

  /**
   * One control for the whole listen cycle: start the surah the first time,
   * then pause and resume the same playback rather than restarting it from
   * the beginning — the Mushaf's rail and the floating player drive the same
   * controller, so either can pick up where the other left off.
   */
  const playActiveZikrAudio = (language: AppLanguage) => {
    if (!activeZikr) return;
    if (!audioController || !buildPlaybackPlan) {
      setQueuedAudioLanguage(language);
      setQueuedAudioContext(audioContext);
      setQueuedAudioZikrId(activeZikr.id);
      requestAudioModule();
      return;
    }
    void startAudio([activeZikr], "single", true, language);
  };
  const toggleActiveZikrAudio = () => {
    if (!activeZikr || !activeZikrHasArabicAudio) return;
    if (!audioController || !buildPlaybackPlan) {
      playActiveZikrAudio("ar");
      return;
    }
    if (activeZikrAudioStatus === "playing" || activeZikrAudioStatus === "buffering") {
      audioController.pause();
      return;
    }
    if (activeZikrAudioStatus === "paused" || activeZikrAudioStatus === "ready") {
      audioController.play();
      return;
    }
    void startAudio([activeZikr], "single", true, "ar");
  };

  const [queuedBaqarahContext, setQueuedBaqarahContext] = useState<string | null>(null);
  const [mushafAudioLoading, setMushafAudioLoading] = useState(false);
  const [mushafAudioError, setMushafAudioError] = useState(false);
  const mushafAudioRequest = useRef(0);
  const mushafSurah =
    mushafSurahSelection?.page === khatmahPage ? mushafSurahSelection.surah : getSurahNumberForPage(khatmahPage);
  const baqarahContext = JSON.stringify([view, selectedLang, khatmahPage, mushafSurah]);
  useEffect(() => {
    mushafAudioRequest.current += 1;
    setMushafAudioLoading(false);
    setMushafAudioError(false);
  }, [baqarahContext]);
  const queuedBaqarahAudio = queuedBaqarahContext !== null;
  const baqarahOwnsAudio = audioController?.currentEntry?.quranRange?.surah === mushafSurah;
  const baqarahAudioStatus =
    queuedBaqarahAudio || mushafAudioLoading
      ? "loading"
      : mushafAudioError
        ? "error"
        : baqarahOwnsAudio
          ? audioController!.state.status
          : "idle";
  const startBaqarahAudio = useCallback(() => {
    if (!audioController || !buildPlaybackPlan) return;
    if (mushafSurah !== 2) {
      const request = ++mushafAudioRequest.current;
      setMushafAudioLoading(true);
      setMushafAudioError(false);
      void audioController
        .buildMushafSurahPlan?.(mushafSurah)
        .then((plan) => {
          if (request !== mushafAudioRequest.current) return;
          const firstPage = getSurahMeta(mushafSurah)!.startPage;
          setMushafSurahSelection({ page: firstPage, surah: mushafSurah });
          handleKhatmahPageChange(firstPage);
          audioController.startPlan(plan);
        })
        .catch((error) => {
          reportError(error, "mushaf-surah-audio");
          if (request === mushafAudioRequest.current) setMushafAudioError(true);
        })
        .finally(() => {
          if (request === mushafAudioRequest.current) setMushafAudioLoading(false);
        });
      return;
    }
    const baqarahZikr = getAzkarForMode(BAQARAH_METADATA.category).find((item) => item.id === BAQARAH_METADATA.id);
    if (!baqarahZikr) return;
    const plan = buildPlaybackPlan({
      zikrs: [baqarahZikr],
      context: { category: "illness_ruqyah", routineMode: "complete", source: "single" },
      mode: "play-once",
      preferences: audioController.preferences,
      audioLanguage: "ar",
    });
    audioController.startPlan(plan);
  }, [audioController, buildPlaybackPlan, mushafSurah, handleKhatmahPageChange]);
  useEffect(() => {
    if (!queuedBaqarahAudio) return;
    if (view !== "khatmah" || queuedBaqarahContext !== baqarahContext) {
      setQueuedBaqarahContext(null);
      return;
    }
    if (audioController && buildPlaybackPlan) {
      setQueuedBaqarahContext(null);
      startBaqarahAudio();
    } else if (audioModuleError && !audioModuleLoading) setQueuedBaqarahContext(null);
  }, [
    queuedBaqarahAudio,
    queuedBaqarahContext,
    baqarahContext,
    view,
    audioController,
    buildPlaybackPlan,
    audioModuleLoading,
    audioModuleError,
    startBaqarahAudio,
  ]);
  const toggleBaqarahAudio = () => {
    if (mushafAudioLoading) return;
    if (!audioController || !buildPlaybackPlan) {
      setQueuedBaqarahContext(baqarahContext);
      requestAudioModule();
    } else if (baqarahOwnsAudio && ["playing", "buffering"].includes(audioController.state.status))
      audioController.pause();
    else if (baqarahOwnsAudio && ["paused", "ready"].includes(audioController.state.status)) audioController.play();
    else startBaqarahAudio();
  };

  const performPlayAllAudio = useCallback(() => {
    if (!audioController || !buildPlaybackPlan) return;
    const playAvailable = () => {
      audioController.setAutoAdvance(true);
      const plan = buildPlaybackPlan({
        zikrs: azkar,
        context: {
          category: activeCat,
          routineMode: activeRoutineMode,
          source: "full-session",
          subCategory: activeSubCategory,
          fridayDuaFlow,
        },
        preferences: { ...audioController.preferences, autoAdvance: true },
        audioLanguage: selectedLang,
      });
      const currentZikrId = view === "reader" ? activeZikr?.id : undefined;
      const initialEntryIndex = currentZikrId
        ? Math.max(
            0,
            plan.entries.findIndex((entry) => entry.zikrId === currentZikrId),
          )
        : 0;
      const targetZikrId = plan.entries[initialEntryIndex]?.zikrId;
      if (!targetZikrId || !audioController.startPlan(plan, { initialEntryIndex })) return;
      const targetIndex = azkar.findIndex((zikr) => zikr.id === targetZikrId);
      if (view === "reader") {
        if (targetIndex >= 0 && targetIndex !== activeIdx) {
          setActiveIdx(targetIndex);
        }
        return;
      }
      openReader(activeCat, Math.max(0, targetIndex), undefined, activeSubCategory);
    };

    if (audioCoverage.unavailable > 0) {
      showConfirm(
        t(selectedLang, "auth.audioCoverageTitle"),
        t(selectedLang, "auth.audioCoverageBody", {
          available: audioCoverage.available,
          total: audioCoverage.total,
          unavailable: audioCoverage.unavailable,
        }),
        t(selectedLang, "auth.playAvailableAudio"),
        t(selectedLang, "common.cancel"),
        playAvailable,
      );
      return;
    }
    playAvailable();
  }, [
    activeCat,
    activeIdx,
    activeRoutineMode,
    activeSubCategory,
    activeZikr,
    audioController,
    audioCoverage,
    azkar,
    buildPlaybackPlan,
    fridayDuaFlow,
    openReader,
    selectedLang,
    setActiveIdx,
    showConfirm,
    view,
  ]);

  const playAllAction = useQueuedAudioAction({
    context: audioContext,
    ready: Boolean(audioController && buildPlaybackPlan),
    loading: audioModuleLoading,
    error: audioModuleError,
    requestLoad: requestAudioModule,
    perform: performPlayAllAudio,
  });
  const startPlayAllAudio = playAllAction.start;
  // An assignment exposes the action while the lazy manifest loads. Coverage
  // counts and the confirmation always come from the loaded manifest.
  const canRequestPlayAll = getAudioCoverage
    ? audioCoverage.available > (view === "reader" ? 1 : 0)
    : selectedLang === "ar" && azkar.filter((zikr) => zikr.audioAssetId).length > (view === "reader" ? 1 : 0);

  // All three nav variants share the same view whitelist, so splash, onboarding
  // and auth never render app navigation regardless of viewport.
  // The reader is a full-screen reading surface on mobile: its
  // own header row carries every action it needs, so the tab bar is hidden
  // there and the zikr text plus counter get the whole viewport back.
  // On tablet (medium) and larger, we preserve navigation even during active reading.
  const showBottomNavArea =
    showBottomNav &&
    ((layoutMode === "compact" && view !== "reader" && view !== "custom_counter" && view !== "friday_salawat") ||
      layoutMode === "medium");
  const showRail = showBottomNav && layoutMode === "expanded";
  const showSidebar = showBottomNav && layoutMode === "large";
  // Utility pages have their own sidebar entry. Smaller nav variants must
  // not pretend that the previously visited primary destination is current.
  const activeNavigationTab =
    view === "custom_counter" ||
    view === "qibla" ||
    view === "more" ||
    view === "learn" ||
    view === "learning_reader" ||
    view === "benefits" ||
    view === "wird_benefits"
      ? undefined
      : activeTab;

  const utilityNavigation = {
    activeUtility: view === "custom_counter" ? ("masbaha" as const) : view === "qibla" ? ("qibla" as const) : undefined,
    onOpenQibla: () => {
      setFridayDuaFlow(false);
      push("qibla");
    },
    onOpenMasbaha: () => {
      setFridayDuaFlow(false);
      push("custom_counter");
    },
  };
  const handleNavigationTab = (tab: NavTab) => {
    setFridayDuaFlow(false);
    if (tab === "home" && view === "home") {
      const scrollRegion = document.querySelector(".home-content-scroll");
      if (scrollRegion && scrollRegion.scrollTop > 0) {
        scrollRegion.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      }
    }
    handleNavTab(tab);
  };

  return (
    <div className="app-viewport flex items-center justify-center">
      <div
        // No elevation utility here: theme.css sets `box-shadow: none` on
        // .app-shell both at <=599px and at >=600px, so the shadow-2xl that used
        // to sit here never rendered at any viewport width (DEC-067 / F11).
        data-material-reading={
          view === "reader" || view === "learning_reader" || view === "khatmah" || readerInMushafMode
            ? "true"
            : undefined
        }
        data-native-android={isNativeAndroid() ? "true" : undefined}
        className={`app-shell relative isolate overflow-hidden bg-background ${showBottomNav ? "" : "app-shell--navigation-hidden"}`}
      >
        {![
          "splash",
          "onboard1",
          "ar_onboard1",
          "language",
          "login",
          "email",
          "otp",
          "auth-callback",
          "profile-completion",
        ].includes(view) &&
          appMaterial !== "solid" &&
          !highContrast && (
            <Suspense fallback={null}>
              <AppSceneBackground
                navigationOnly={view === "home"}
                location={locationSettings}
                material={appMaterial}
                reduceTransparency={reduceTransparency}
              />
            </Suspense>
          )}
        {/* Both banners share one grid area, so they stack across the full shell
            width instead of being auto-placed into an implicit row — which put
            them underneath the rail on the expanded and large tiers. */}
        <div className="app-status">
          {notificationEvidenceId && (
            <Suspense fallback={null}>
              <NotificationEvidenceContext
                key={notificationEvidenceId}
                language={selectedLang}
                evidenceId={notificationEvidenceId as NotificationEvidenceId}
              />
            </Suspense>
          )}
          {playAllAction.pending && (
            <p className="sr-only" role="status">
              {t(selectedLang, "audioPlayer.loading")}
            </p>
          )}
          {(playAllAction.failed || audioModuleError || mushafAudioError) && (
            <div className="sync-status" role="alert">
              <span>{t(selectedLang, "audioPlayer.moduleLoadError")}</span>
              <button
                type="button"
                className="min-h-11 px-3 rounded-lg focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => window.location.reload()}
              >
                {t(selectedLang, "audioPlayer.reload")}
              </button>
            </div>
          )}
          {pwaStatus && (
            <p className="sync-status" role="status" aria-live="polite">
              {pwaStatus}
            </p>
          )}
          <NetworkStatus language={selectedLang} />
          {isSupabaseConfigured && !isGuest && (
            <SyncStatus
              isSyncing={isSyncingRemote}
              errorMessage={syncError}
              onRetry={retrySync}
              language={selectedLang}
            />
          )}
        </div>

        {/* Adaptive navigation — only one renders at a time */}
        {showRail && (
          <NavRail
            active={activeNavigationTab}
            {...utilityNavigation}
            onChange={handleNavigationTab}
            isArabic={isArabic}
          />
        )}
        {showSidebar && (
          <NavSidebar
            active={activeNavigationTab}
            {...utilityNavigation}
            onChange={handleNavigationTab}
            isArabic={isArabic}
            themeMode={themeMode}
            onThemeModeChange={setThemeMode}
            onLanguageChange={setSelectedLang}
          />
        )}

        <div className="app-main">
          <main
            id="main-content"
            data-view={view}
            tabIndex={-1}
            data-app-page={view}
            data-material-ui={(view !== "home" && view !== "learning_reader") || undefined}
            className="app-main-view flex-1 overflow-hidden flex flex-col"
          >
            <Suspense fallback={<ScreenFallback language={selectedLang} />}>
              {firstUseSetupOpen && view === "home" && (
                <FirstUseSetup
                  language={selectedLang}
                  reminders={reminders}
                  onRemindersChange={setReminders}
                  location={locationSettings}
                  needsLocation={
                    (isNewInstallation &&
                      !locationSettings.autoDetect &&
                      locationSettings.latitude === DEFAULT_LOCATION.latitude &&
                      locationSettings.longitude === DEFAULT_LOCATION.longitude) ||
                    locationSettings.latitude === undefined ||
                    locationSettings.longitude === undefined
                  }
                  onLocationChange={handleLocationChange}
                  onClose={() => setFirstUseSetupOpen(false)}
                />
              )}
              {/* Phase 2 — onboarding flow */}
              {view === "splash" && (
                <SplashScreen language={selectedLang} onDone={handleSplashDone} reduceMotion={reduceMotion} />
              )}
              {view === "onboard1" && (
                <EnglishOnboarding1Screen
                  onNext={() => {
                    markOnboardingComplete();
                    setDisplayName("Guest");
                    setIsGuest(true);
                    setView("home");
                    setActiveTab("home");
                  }}
                  onSkip={() => {
                    markOnboardingComplete();
                    setDisplayName("Guest");
                    setIsGuest(true);
                    setView("home");
                    setActiveTab("home");
                  }}
                />
              )}
              {/* Arabic onboarding — shown for Arabic-locale devices */}
              {view === "ar_onboard1" && (
                <ArOnboarding1Screen
                  onNext={() => {
                    markOnboardingComplete();
                    setDisplayName("Guest");
                    setIsGuest(true);
                    setView("home");
                    setActiveTab("home");
                  }}
                  onSkip={() => {
                    markOnboardingComplete();
                    setDisplayName("Guest");
                    setIsGuest(true);
                    setView("home");
                    setActiveTab("home");
                  }}
                />
              )}
              {view === "language" && (
                <LanguageScreen
                  initialLanguage={selectedLang}
                  onContinue={(lang) => {
                    setSelectedLang(lang);
                    setView(lang === "ar" ? "ar_onboard1" : "onboard1");
                  }}
                />
              )}
              {view === "login" && (
                <LoginScreen
                  language={selectedLang}
                  providerFlags={authProviderFlags}
                  onGoogle={() => void handleOAuth("google")}
                  onEmail={() => {
                    setAuthError("");
                    setView("email");
                  }}
                  onApple={() => void handleOAuth("apple")}
                  onGuest={() => {
                    markOnboardingComplete();
                    setDisplayName("Guest");
                    setIsGuest(true);
                    setView("home");
                    setActiveTab("home");
                  }}
                  errorMessage={authError}
                  isAuthenticating={isAuthenticatingOAuth}
                />
              )}
              {view === "email" && (
                <EmailInputScreen
                  language={selectedLang}
                  initialEmail={email}
                  errorMessage={authError}
                  isSending={isSendingOtp}
                  onSend={handleSendOtp}
                  onBack={() => {
                    setAuthError("");
                    setView("login");
                  }}
                  onSkip={() => {
                    markOnboardingComplete();
                    setView("home");
                    setActiveTab("home");
                  }}
                />
              )}
              {view === "otp" && (
                <OTPScreen
                  language={selectedLang}
                  maskedEmail={email}
                  errorMessage={authError}
                  isVerifying={isVerifyingOtp}
                  isResending={isResendingOtp}
                  onVerify={handleVerifyOtp}
                  onResend={handleResendOtp}
                  onBack={() => {
                    setAuthError("");
                    setView("email");
                  }}
                  onDifferent={() => {
                    setAuthError("");
                    setView("email");
                  }}
                />
              )}
              {view === "auth-callback" && (
                <AuthCallbackScreen
                  language={selectedLang}
                  errorMessage={authError}
                  onReady={() => void handleAuthCallback()}
                />
              )}
              {view === "profile-completion" && (
                <ProfileCompletionScreen
                  language={selectedLang}
                  errorMessage={authError}
                  isSaving={isCompletingProfile}
                  onSave={(name) => void handleCompleteProfile(name)}
                />
              )}

              {/* Phase 1 — core app */}
              {view === "home" && (
                <HomeScreen
                  themeMode={themeMode}
                  completed={completed}
                  dailyCompletions={dailyCompletions}
                  quietProgressEnabled={true}
                  homeVisualEffects={
                    resolvedHomeMaterial === "glass" || (resolvedHomeMaterial === "system" && !reduceTransparency)
                  }
                  homeMaterial={resolvedHomeMaterial}
                  reduceMotion={reduceMotion}
                  homeWirdImages={homeWirdImages}
                  wirdProgressStyle={wirdProgressStyle}
                  prayerStripVariant={prayerStripVariant}
                  showPrayerCards={showPrayerCards}
                  prayerCardsAboveCountdown={prayerCardsAboveCountdown}
                  progressDayStartHour={progressDayStartHour}
                  locationSettings={locationSettings}
                  quranReadingPosition={quranReadingPosition}
                  onOpenLocation={() => navigateSettingsPanel("location")}
                  quranWirdPlan={quranWirdPlan}
                  wirdHistory={wirdHistory}
                  onContinueKhatmah={() => {
                    const day = getProgressDayKey(new Date(), progressDayStartHour);
                    const page =
                      getQuranWirdSection(quranWirdPlan, wirdHistory, day)?.nextPage ?? quranReadingPosition.page;
                    setKhatmahPage(page);
                    warmMushafReader(page);
                    push("khatmah");
                  }}
                  onResume={(categoryId) => {
                    if (categoryId === "comprehensive_duas") {
                      void openCategory(categoryId);
                    } else {
                      resumeCategory(categoryId);
                    }
                  }}
                  onOpenPrayerAdhkar={(prayer) => resumeCategory("after_prayer", prayer)}
                  onViewPrayers={(prayer) => {
                    setActivePrayer(prayer);
                    push("prayer");
                  }}
                  mosquePrayerGoal={mosquePrayerGoal}
                  dailyPathStartDayKey={dailyPathStartDayKey}
                  onMosquePrayerGoalChange={setMosquePrayerGoal}
                  quranWirdDailyGoals={quranWirdDailyGoals}
                  onOpenFridayMode={() => {
                    ensureCurrentFridayWeek();
                    push("friday");
                  }}
                  language={selectedLang}
                  calendarType={calendarType}
                  hijriDateOffset={hijriDateOffset}
                  hapticFeedback={hapticFeedback}
                  direction={layoutDirection}
                  routineModes={routineModes}
                  onSetRoutineMode={(categoryId, mode) => {
                    setRoutineModes((prev) => ({ ...prev, [categoryId]: mode }));
                  }}
                  onOpenWirdBenefits={() => push("wird_benefits")}
                  onOpenKhatmah={() => {
                    setKhatmahPage(quranReadingPosition.page);
                    warmMushafReader(quranReadingPosition.page);
                    push("khatmah");
                  }}
                  onOpenQuizAyah={(page, verseKey) => {
                    setQuizVerseKey(verseKey);
                    setMushafSurahSelection({ page, surah: Number(verseKey.split(":")[0]) });
                    setKhatmahPage(page);
                    setQuranPage(page);
                    warmMushafReader(page);
                    push("khatmah");
                  }}
                  onOpenProgress={() => handleNavigationTab("progress")}
                  achievementRecognitionEnabled={achievementRecognitionEnabled}
                  onOpenMore={() => push("more")}
                  onOpenQibla={showQiblaShortcut ? utilityNavigation.onOpenQibla : undefined}
                  onOpenMasbaha={utilityNavigation.onOpenMasbaha}
                  onOpenDailyHadith={() => push("daily_hadith")}
                  onOpenLearn={() => push("learn")}
                  onOpenLearningResource={navigateLearningResource}
                  prayerTracking={prayerTracking}
                  onTogglePrayerTracking={handleTogglePrayerTracking}
                />
              )}
              {view === "more" && (
                <MoreScreen
                  language={selectedLang}
                  direction={layoutDirection}
                  onOpenQibla={showQiblaShortcut ? utilityNavigation.onOpenQibla : undefined}
                  onOpenMasbaha={utilityNavigation.onOpenMasbaha}
                  onOpenSettings={() => push("settings")}
                  onOpenProgress={() => handleNavigationTab("progress")}
                  onOpenLearn={() => push("learn")}
                />
              )}
              {view === "qibla" && (
                <QiblaScreen
                  language={selectedLang}
                  direction={layoutDirection}
                  locationSettings={locationSettings}
                  reduceMotion={reduceMotion}
                  hapticFeedback={hapticFeedback}
                  onBack={pop}
                />
              )}
              {view === "learn" && (
                <LearnScreen
                  language={selectedLang}
                  direction={layoutDirection}
                  onBack={() => push("more")}
                  onOpenNawawi={() => push("nawawi")}
                  onOpenDailyHadith={() => push("daily_hadith")}
                  onOpenResource={navigateLearningResource}
                  onOpenGuide={navigateWorshipGuide}
                />
              )}
              {view === "daily_hadith" && (
                <DailyHadithScreen
                  textSize={textSize}
                  language={selectedLang}
                  direction={layoutDirection}
                  onBack={backLearningResource}
                />
              )}
              {view === "nawawi" && (
                <NawawiScreen
                  themeMode={themeMode}
                  language={selectedLang}
                  direction={layoutDirection}
                  onBack={backLearningResource}
                  controller={audioController}
                />
              )}
              {view === "learning_guide" && guideId && (
                <WorshipGuideScreen
                  key={guideId}
                  guide={guideId}
                  stageId={guideStageId}
                  language={selectedLang}
                  direction={layoutDirection}
                  reduceMotion={reduceMotion}
                  onStageChange={navigateWorshipStage}
                  onBack={backLearningResource}
                  audioController={audioController}
                  requestAudioModule={requestAudioModule}
                />
              )}
              {view === "learning_reader" && learningResourceId && (
                <LearningReaderScreen
                  key={learningResourceId}
                  language={selectedLang}
                  direction={layoutDirection}
                  resourceId={learningResourceId}
                  contentLanguage={learningLanguage}
                  onLanguageChange={navigateLearningLanguage}
                  unitId={learningUnitId}
                  textSize={textSize}
                  onTextSizeChange={setTextSize}
                  reduceMotion={reduceMotion}
                  themeMode={themeMode}
                  onOpenMasbaha={() => push("custom_counter")}
                  onUnitChange={navigateLearningUnit}
                  onBack={backLearningResource}
                />
              )}
              {(view === "benefits" || view === "wird_benefits") && (
                <BenefitsScreen
                  showImages={categoryImages}
                  themeMode={themeMode}
                  language={selectedLang}
                  direction={layoutDirection}
                  onBack={pop}
                />
              )}
              {view === "library" && (
                <AzkarLibraryScreen
                  position={libraryPosition}
                  occasions={occasions}
                  themeMode={themeMode}
                  categoryImages={categoryImages}
                  completed={completed}
                  language={selectedLang}
                  direction={layoutDirection}
                  onCategory={openCategory}
                  onZikr={(catId, index) => {
                    setReadingRoutineMode(catId, "complete");
                    openReader(catId, index);
                  }}
                  onSearch={(query) => {
                    setSearchQuery(query);
                    push("search");
                  }}
                  savedZikrIds={savedZikrIds}
                  routineModes={routineModes}
                  initialSection={librarySection}
                  onSectionChange={navigateLibrarySection}
                  onOpenBenefits={() => push("benefits")}
                  hapticFeedback={hapticFeedback}
                />
              )}
              {view === "progress" && (
                <ProgressScreen
                  occasions={occasions}
                  zikrHistory={zikrHistory}
                  dailyCompletions={dailyCompletions}
                  progressDayStartHour={progressDayStartHour}
                  calendarType={calendarType}
                  language={selectedLang}
                  direction={layoutDirection}
                  onOpenShareModal={() => setShowShareModal(true)}
                  onSelectCategory={openCategory}
                  onOpenHome={() => push("home")}
                  onOpenLearn={() => push("learn")}
                  locationSettings={locationSettings}
                  prayerTracking={prayerTracking}
                  onTogglePrayerTracking={handleTogglePrayerTracking}
                  dailyHabits={dailyHabits}
                  onToggleDailyHabit={handleToggleDailyHabit}
                  onCycleMosqueHabit={handleCycleMosqueHabit}
                  onOpenFriday={() => push("friday")}
                  wirdHistory={wirdHistory}
                  quranWirdPlan={quranWirdPlan}
                  quranWirdDailyGoals={quranWirdDailyGoals}
                  mosquePrayerGoal={mosquePrayerGoal}
                  dailyPathStartDayKey={dailyPathStartDayKey}
                  weeklyGoalDays={weeklyGoalDays}
                  initialPeriod={progressPeriod}
                  onPeriodChange={navigateProgressPeriod}
                  achievementRecognitionEnabled={achievementRecognitionEnabled}
                  onAchievementRecognitionChange={setAchievementRecognitionEnabled}
                  initialAchievement={progressAchievement}
                  onAchievementChange={navigateProgressAchievement}
                  onPrayerResume={(prayer) => {
                    setActivePrayer(prayer);
                    push("prayer");
                  }}
                  onOpenKhatmah={() => {
                    setKhatmahPage(quranReadingPosition.page);
                    warmMushafReader(quranReadingPosition.page);
                    push("khatmah");
                  }}
                />
              )}
              {(view === "category" || view === "reader") && routeContentLoading && (
                <ScreenFallback language={selectedLang} />
              )}
              {(view === "category" || view === "reader") && routeContentError && !routeContentLoading && (
                <div className="flex h-full items-center justify-center p-4">
                  <StatePanel
                    kind="route-error"
                    language={selectedLang}
                    focusOnMount
                    actionLabel={t(selectedLang, "common.tryAgain")}
                    onAction={() => {
                      void hydrateRouteCategory(
                        routeContentError.categoryId,
                        routeContentError.targetView,
                        routeContentError.targetIndex,
                      );
                    }}
                    secondaryActionLabel={t(selectedLang, "common.goToLibrary")}
                    onSecondaryAction={() => {
                      setRouteContentError(null);
                      setLibrarySection("collections");
                      setActiveTab("azkar");
                      push("library");
                    }}
                  />
                </div>
              )}
              {view === "friday" && (
                <FridayModeScreen
                  isArabic={isArabic}
                  direction={layoutDirection}
                  kahfCompletedCount={completed.friday_kahf?.has("friday-kahf") ? 1 : 0}
                  duasCompletedCount={fridayDuaCompletedIds.size}
                  duasTotalCount={fridayDuaTotalCount}
                  isDuasLoading={isFridayDuasLoading}
                  duasLoadError={fridayDuasError}
                  onRetryDuas={() => void hydrateFridayDuaProgress()}
                  onBack={pop}
                  onStartKahf={() => {
                    void (async () => {
                      markFridayKahfOpened();
                      const sameWeek = ensureCurrentFridayWeek();
                      if (!(await hydrateRouteCategory("friday_kahf", "reader", 0))) {
                        setActiveCat("friday_kahf");
                        setActiveIdx(0);
                        setView("reader");
                        return;
                      }
                      const kahf = getAzkarForMode("friday_kahf");
                      const nextIndex = sameWeek ? getFirstIncompleteZikrIndex(kahf, completed.friday_kahf) : 0;
                      if (nextIndex === null) {
                        setCompleted((previous) => ({ ...previous, friday_kahf: new Set() }));
                        setSurahReadingPages((previous) => {
                          if (!previous["friday-kahf"]) return previous;
                          const next = { ...previous };
                          delete next["friday-kahf"];
                          return next;
                        });
                        openReader("friday_kahf", 0);
                        return;
                      }
                      openReader("friday_kahf", nextIndex);
                    })();
                  }}
                  onOpenSalawat={() => push("friday_salawat")}
                  onStartDuasSession={() => {
                    void (async () => {
                      ensureCurrentFridayWeek();
                      if (!(await hydrateFridayDuaProgress())) return;
                      await openCategory("comprehensive_duas");
                      setFridayDuaFlow(true);
                    })();
                  }}
                />
              )}
              {view === "friday_salawat" && (
                <FridaySalawatScreen
                  language={selectedLang}
                  direction={layoutDirection}
                  reduceMotion={reduceMotion}
                  hapticFeedback={hapticFeedback}
                  textSize={textSize}
                  onTextSizeChange={setTextSize}
                  onBack={() => replace("friday")}
                  audioController={audioController}
                  requestAudioModule={requestAudioModule}
                  audioModuleLoading={audioModuleLoading}
                  audioModuleError={audioModuleError}
                />
              )}
              {view === "category" && !routeContentLoading && !routeContentError && (
                <CategoryScreen
                  catId={activeCat}
                  subCategory={activeSubCategory}
                  completed={
                    fridayDuaFlow && activeCat === "comprehensive_duas"
                      ? fridayDuaCompletedIds
                      : getEffectiveCompletedForSubcategory(completed, activeCat, activeSubCategory)
                  }
                  isArabic={isArabic}
                  direction={layoutDirection}
                  onZikr={(i) => openReader(activeCat, i)}
                  onToggleZikr={(i) => {
                    const zikrId = activeAzkarList[i]?.id;
                    if (fridayDuaFlow && activeCat === "comprehensive_duas" && zikrId) {
                      const shouldComplete = !fridayDuaCompletedIds.has(zikrId);
                      updateFridayDuaProgress(i, shouldComplete);
                      if (shouldComplete && !completed.comprehensive_duas.has(zikrId)) {
                        toggleZikrCompletion(activeCat, i);
                      }
                      return;
                    }
                    toggleZikrCompletion(activeCat, i);
                  }}
                  onReset={() => {
                    if (fridayDuaFlow && activeCat === "comprehensive_duas") {
                      showConfirm(
                        t(selectedLang, "category.resetConfirmTitle"),
                        t(selectedLang, "category.resetConfirm"),
                        t(selectedLang, "common.reset"),
                        t(selectedLang, "common.cancel"),
                        resetFridayDuaProgress,
                        true,
                      );
                      return;
                    }
                    handleResetCategory(activeCat, activeSubCategory);
                  }}
                  onRepeat={() => {
                    if (fridayDuaFlow && activeCat === "comprehensive_duas") {
                      resetFridayDuaProgress();
                      openReader(activeCat, 0);
                      return;
                    }
                    if (SITUATIONAL_SESSION_CATEGORY_IDS.includes(activeCat)) startNewSession(activeCat);
                    else repeatCategory(activeCat);
                  }}
                  onBack={pop}
                  onPlayAllAudio={
                    activeCat === "comprehensive_duas" || !canRequestPlayAll ? undefined : startPlayAllAudio
                  }
                  audioCoverage={audioCoverage}
                  routineMode={activeRoutineMode}
                  onRoutineModeChange={changeActiveRoutineMode}
                />
              )}
              {view === "reader" && !routeContentLoading && !routeContentError && activeZikr && (
                <ReaderScreen
                  categoryImages={categoryImages}
                  occasions={occasions}
                  onOccasionsChange={setOccasions}
                  catId={activeCat}
                  subCategory={activeSubCategory}
                  idx={activeIdx}
                  routineMode={activeRoutineMode}
                  azkarList={activeAzkarList}
                  isArabic={isArabic}
                  direction={layoutDirection}
                  themeMode={themeMode}
                  isDone={
                    isRepeatSession
                      ? repeatCompleted.has(activeIdx)
                      : fridayDuaFlow && activeCat === "comprehensive_duas"
                        ? fridayDuaCompletedIds.has(azkar[activeIdx]?.id ?? "")
                        : getEffectiveCompletedForSubcategory(completed, activeCat, activeSubCategory).has(
                            azkar[activeIdx]?.id ?? "",
                          )
                  }
                  collectionCompletedCount={
                    isRepeatSession
                      ? repeatCompleted.size
                      : fridayDuaFlow && activeCat === "comprehensive_duas"
                        ? fridayDuaCompletedIds.size
                        : getEffectiveCompletedForSubcategory(completed, activeCat, activeSubCategory).size
                  }
                  hapticFeedback={hapticFeedback}
                  onHapticFeedbackChange={setHapticFeedback}
                  reduceMotion={reduceMotion}
                  showTranslation={showTranslation}
                  showTransliteration={showTransliteration}
                  readerMeaningOnly={readerMeaningOnly}
                  onReaderMeaningOnlyChange={setReaderMeaningOnly}
                  textSize={textSize}
                  onTextSizeChange={setTextSize}
                  savedZikrIds={savedZikrIds}
                  onBack={activeCat === "friday_kahf" ? () => replace("friday") : leaveReader}
                  onViewAllAzkar={handleViewAllAzkar}
                  onComplete={(i) => {
                    if (fridayDuaFlow && activeCat === "comprehensive_duas") {
                      updateFridayDuaProgress(i, true);
                      const zikrId = azkar[i]?.id;
                      if (zikrId && !completed.comprehensive_duas.has(zikrId)) markComplete(i);
                      return;
                    }
                    markComplete(i);
                  }}
                  onRoutineModeChange={changeActiveRoutineMode}
                  onReset={() => {
                    if (fridayDuaFlow && activeCat === "comprehensive_duas") {
                      showConfirm(
                        t(selectedLang, "category.resetConfirmTitle"),
                        t(selectedLang, "category.resetConfirm"),
                        t(selectedLang, "common.reset"),
                        t(selectedLang, "common.cancel"),
                        resetFridayDuaProgress,
                        true,
                      );
                    } else {
                      handleResetCategory(activeCat, activeSubCategory);
                    }
                  }}
                  onRepeat={() => {
                    if (fridayDuaFlow && activeCat === "comprehensive_duas") {
                      resetFridayDuaProgress();
                      openReader(activeCat, 0);
                      return;
                    }
                    if (SITUATIONAL_SESSION_CATEGORY_IDS.includes(activeCat)) startNewSession(activeCat);
                    else repeatCategory(activeCat);
                  }}
                  onUncomplete={(i) => {
                    if (fridayDuaFlow && activeCat === "comprehensive_duas") {
                      updateFridayDuaProgress(i, false);
                      return;
                    }
                    toggleZikrCompletion(activeCat, i);
                  }}
                  onAdvance={
                    activeCat === "friday_kahf"
                      ? () => replace("friday")
                      : fridayDuaFlow && activeCat === "comprehensive_duas"
                        ? (i) => {
                            const effectiveProgress = new Set(fridayDuaCompletedIds);
                            const zikrId = azkar[i]?.id;
                            if (zikrId) effectiveProgress.add(zikrId);
                            const nextIndex = getNextIncompleteZikrIndex(azkar, effectiveProgress, i);
                            if (nextIndex !== null) {
                              setActiveIdx(nextIndex);
                              return;
                            }
                            replace("friday");
                            setFridayDuaFlow(false);
                          }
                        : advanceAfterCompletion
                  }
                  onNext={() => {
                    if (activeIdx < azkar.length - 1) setActiveIdx((i) => i + 1);
                  }}
                  onPrev={() => {
                    if (activeIdx > 0) setActiveIdx((i) => i - 1);
                  }}
                  onSelectZikr={setActiveIdx}
                  completedZikrIds={
                    isRepeatSession
                      ? new Set(
                          [...repeatCompleted]
                            .map((completedIndex) => azkar[completedIndex]?.id)
                            .filter((id): id is string => Boolean(id)),
                        )
                      : fridayDuaFlow && activeCat === "comprehensive_duas"
                        ? fridayDuaCompletedIds
                        : getEffectiveCompletedForSubcategory(completed, activeCat, activeSubCategory)
                  }
                  onToggleSaved={toggleSavedZikr}
                  audioAvailable={activeZikrHasArabicAudio}
                  surahAudio={{
                    available: activeZikrHasArabicAudio,
                    status: activeZikrAudioStatus,
                    onToggle: toggleActiveZikrAudio,
                  }}
                  audioController={audioController}
                  mushafTextScale={mushafTextScale}
                  mushafBookmarks={mushafBookmarks}
                  mushafVerseBookmarks={mushafVerseBookmarks}
                  onToggleMushafVerseBookmark={(verseKey, page) =>
                    setMushafVerseBookmarks((previous) =>
                      previous.some((bookmark) => bookmark.verseKey === verseKey)
                        ? previous.filter((bookmark) => bookmark.verseKey !== verseKey)
                        : [...previous, { verseKey, page }],
                    )
                  }
                  surahReadingPages={surahReadingPages}
                  onSurahPageChange={rememberSurahPage}
                  partialZikrCounts={partialZikrCounts}
                  counterResetKey={`${activeProgressDayRef.current}:${counterResetVersion}`}
                  onPartialZikrCountChange={handlePartialZikrCountChange}
                  onMushafModeChange={setReaderInMushafMode}
                  mushafSettings={{
                    quickShortcuts: mushafQuickShortcuts,
                    onSaveQuickShortcuts: setMushafQuickShortcuts,
                    theme: mushafTheme,
                    colorGestures: mushafColorGestures,
                    onSelectColorGestures: setMushafColorGestures,
                    appTheme: themeMode,
                    onSelectTheme: setMushafTheme,
                    layout: mushafLayout,
                    onSelectLayout: setMushafLayout,
                    onSelectTextScale: setMushafTextScale,
                    tajweed: mushafTajweed,
                    onSelectTajweed: setMushafTajweed,
                    toolbarSide: mushafToolbarSide,
                    onSelectToolbarSide: setMushafToolbarSide,
                  }}
                  onToggleMushafBookmark={(page) =>
                    setMushafBookmarks((previous) =>
                      previous.includes(page)
                        ? previous.filter((p) => p !== page)
                        : [...previous, page].sort((a, b) => a - b),
                    )
                  }
                  onPlayAudio={activeZikrHasArabicAudio && activeZikr ? () => playActiveZikrAudio("ar") : undefined}
                  englishAudioAvailable={activeZikrHasEnglishAudio}
                  onPlayEnglishAudio={
                    activeZikrHasEnglishAudio && activeZikr ? () => playActiveZikrAudio("en") : undefined
                  }
                  onPlayAllAudio={
                    activeCat !== "comprehensive_duas" && canRequestPlayAll ? startPlayAllAudio : undefined
                  }
                  onRepeatAudio={
                    activeZikrHasArabicAudio &&
                    activeZikr?.audioBehavior.supportedModes.includes("repeat-prescribed-count")
                      ? () => playActiveZikrAudio("ar")
                      : undefined
                  }
                  audioModeActive={
                    Boolean(audioController?.state.plan) &&
                    audioController?.state.plan?.context.category === activeCat &&
                    audioController?.state.plan?.context.subCategory === activeSubCategory &&
                    audioController.state.plan?.entries.some((entry) => entry.zikrId === activeZikr.id) &&
                    ["loading", "ready", "playing", "paused", "buffering"].includes(audioController.state.status)
                  }
                  floatingCounterHost={readerFloatingCounterHost}
                  audioPlayer={
                    isAudioPlayerDockedInReader && audioController
                      ? (onClose, dockSlots) => (
                          <Suspense fallback={null}>
                            <FloatingAudioPlayer
                              expanded={audioPlayerExpanded}
                              onExpandedChange={setAudioPlayerExpanded}
                              controller={audioController}
                              textSize={textSize}
                              mushafTheme={mushafTheme === "follow-app" ? themeMode : mushafTheme}
                              mushafTextScale={mushafTextScale}
                              language={selectedLang}
                              direction={layoutDirection}
                              overReadingSurface
                              dockedInReader
                              dockSlots={dockSlots}
                              onClose={onClose}
                            />
                          </Suspense>
                        )
                      : undefined
                  }
                />
              )}
              {view === "prayer" && (
                <PrayerMomentScreen
                  prayer={activePrayer}
                  language={selectedLang}
                  direction={layoutDirection}
                  records={prayerTracking}
                  dayKey={getProgressDayKey(new Date(), progressDayStartHour)}
                  calendarType={calendarType}
                  hijriDateOffset={hijriDateOffset}
                  locationSettings={locationSettings}
                  onBack={pop}
                  onToggle={(prayer, field, value) =>
                    handleTogglePrayerTracking(prayer, field, value as boolean | "mosque" | "home" | null)
                  }
                  onOpenAdhkar={(prayer) => resumeCategory("after_prayer", prayer)}
                  onSelectPrayer={(prayer) => setActivePrayer(prayer)}
                />
              )}
              {view === "completion" && finishedReading && (
                <CompletionScreen
                  catId={finishedReading.category}
                  sessionStart={finishedReading.startedAt}
                  completedAt={finishedReading.finishedAt}
                  dailyCompletions={dailyCompletions}
                  growthEvent={lastGrowthEvent}
                  quietProgressEnabled={quietProgressEnabled}
                  progressDayStartHour={progressDayStartHour}
                  onHome={goHome}
                  onOpenBenefits={() => push("benefits")}
                  prayer={finishedReading.prayer}
                  themeMode={themeMode}
                  onNewSession={
                    SITUATIONAL_SESSION_CATEGORY_IDS.includes(finishedReading.category)
                      ? () => startNewSession(finishedReading.category)
                      : undefined
                  }
                  language={selectedLang}
                  direction={layoutDirection}
                  completionLevel={finishedReading.level}
                  onContinueComplete={
                    isRoutineCategory(finishedReading.category)
                      ? () => {
                          const completeAzkar = finishedReading.prayer
                            ? getAzkarForPrayer(finishedReading.prayer, "complete")
                            : getAzkarForMode(finishedReading.category, "complete");
                          const effectiveCompleted = getEffectiveCompletedForSubcategory(
                            completed,
                            finishedReading.category,
                            finishedReading.prayer,
                          );
                          const nextIndex = completeAzkar.findIndex((zikr) => !effectiveCompleted.has(zikr.id));
                          openReader(
                            finishedReading.category,
                            Math.max(0, nextIndex),
                            "complete",
                            finishedReading.prayer,
                          );
                        }
                      : undefined
                  }
                  reduceMotion={reduceMotion}
                  hapticFeedback={hapticFeedback}
                />
              )}
              {view === "settings" && (
                <SettingsScreen
                  localSaveStatus={localSaveStatus}
                  onRetrySave={() => handlePersistenceResult(saveAppState(appStateSnapshot))}
                  onRetrySync={retrySync}
                  onReviewUpdate={hasWaitingUpdate ? handleReviewUpdate : undefined}
                  audioController={audioController}
                  themeMode={themeMode}
                  language={selectedLang}
                  zikrFont={zikrFont}
                  onZikrFontChange={setZikrFont}
                  isGuest={isGuest}
                  isSyncing={isSyncingRemote}
                  syncError={syncError}
                  syncStatus={syncStatus}
                  lastSuccessfulSyncAt={lastSuccessfulSyncAt}
                  sessions={sessions}
                  dailyCompletions={dailyCompletions}
                  savedCount={savedZikrIds.size}
                  textSize={textSize}
                  showTranslation={showTranslation}
                  showTransliteration={showTransliteration}
                  highContrast={highContrast}
                  boldText={boldText}
                  reduceMotion={reduceMotion}
                  reduceTransparency={reduceTransparency}
                  homeWirdImages={homeWirdImages}
                  categoryImages={categoryImages}
                  onCategoryImagesChange={setCategoryImages}
                  homeMaterial={homeMaterial}
                  appMaterial={appMaterial}
                  onAppMaterialChange={setAppMaterial}
                  onHomeMaterialChange={setHomeMaterial}
                  hapticFeedback={hapticFeedback}
                  forceRtl={forceRtl}
                  colorBlindSupport={colorBlindSupport}
                  reminders={reminders}
                  locationSettings={locationSettings}
                  weeklyGoalDays={weeklyGoalDays}
                  quietProgressEnabled={quietProgressEnabled}
                  progressDayStartHour={progressDayStartHour}
                  calendarType={calendarType}
                  hijriDateOffset={hijriDateOffset}
                  direction={layoutDirection}
                  onLanguageChange={setSelectedLang}
                  onThemeModeChange={setThemeMode}
                  onCalendarTypeChange={setCalendarType}
                  onHijriDateOffsetChange={setHijriDateOffset}
                  onTextSizeChange={setTextSize}
                  onShowTranslationChange={setShowTranslation}
                  onShowTransliterationChange={setShowTransliteration}
                  onHighContrastChange={setHighContrast}
                  onBoldTextChange={setBoldText}
                  readerToolLabels={readerToolLabels}
                  onReaderToolLabelsChange={setReaderToolLabels}
                  onReduceMotionChange={setReduceMotion}
                  onReduceTransparencyChange={setReduceTransparency}
                  onHomeWirdImagesChange={setCategoryImages}
                  wirdProgressStyle={wirdProgressStyle}
                  onWirdProgressStyleChange={setWirdProgressStyle}
                  prayerStripVariant={prayerStripVariant}
                  onPrayerStripVariantChange={setPrayerStripVariant}
                  showPrayerCards={showPrayerCards}
                  onShowPrayerCardsChange={setShowPrayerCards}
                  prayerCardsAboveCountdown={prayerCardsAboveCountdown}
                  onPrayerCardsAboveCountdownChange={setPrayerCardsAboveCountdown}
                  paperTexture={paperTexture}
                  onPaperTextureChange={setPaperTexture}
                  masbahaAppearance={masbahaAppearance}
                  onMasbahaAppearanceChange={setMasbahaAppearance}
                  onHapticFeedbackChange={setHapticFeedback}
                  onForceRtlChange={setForceRtl}
                  onColorBlindSupportChange={setColorBlindSupport}
                  onRemindersChange={setReminders}
                  onLocationChange={handleLocationChange}
                  onWeeklyGoalDaysChange={setWeeklyGoalDays}
                  onQuietProgressEnabledChange={setQuietProgressEnabled}
                  onActivateAccount={handleOpenAccountAuth}
                  onSignOut={handleSignOut}
                  onExportData={handleExportData}
                  onExportProgress={async (range) => {
                    const { saveProgressExport } = await import("./progressExport");
                    await saveProgressExport(appStateSnapshot, range);
                  }}
                  onRestoreData={handleRestoreData}
                  onResetPreferences={handleResetPreferences}
                  onClearLocalData={handleClearLocalData}
                  onDeleteAccount={handleDeleteAccount}
                  initialSub={settingsPanel}
                  onSubChange={navigateSettingsPanel}
                  onSubBack={backSettingsPanel}
                />
              )}
              {view === "search" && (
                <SearchScreen
                  language={selectedLang}
                  direction={layoutDirection}
                  initialQuery={searchQuery}
                  onQueryChange={setSearchQuery}
                  onBack={pop}
                  onZikr={(catId, i) => {
                    setReadingRoutineMode(catId, "complete");
                    openReader(catId, i);
                  }}
                />
              )}
              {view === "khatmah_overview" && (
                <QuranWirdScreen
                  language={selectedLang}
                  direction={layoutDirection}
                  calendarType={calendarType}
                  position={quranReadingPosition}
                  plan={quranWirdPlan}
                  progressDayStartHour={progressDayStartHour}
                  wirdHistory={wirdHistory}
                  quranWirdDailyGoals={quranWirdDailyGoals}
                  lastReadingEvent={quranLastReadingEvent}
                  onBack={pop}
                  onContinue={(targetPage?: number) => {
                    const page = typeof targetPage === "number" ? targetPage : quranReadingPosition.page;
                    if (typeof targetPage === "number" && targetPage !== quranReadingPosition.page) {
                      setQuranReadingPosition((current) => ({ ...current, page: targetPage }));
                    }
                    setKhatmahPage(page);
                    warmMushafReader(page);
                    push("khatmah");
                  }}
                  onPlanChange={(plan) => {
                    setQuranWirdPlan(plan);
                    if (plan.dailyPages > 0) setDailyWirdGoal(plan.dailyPages);
                  }}
                  onUndoReadingEvent={() => {
                    const dayKey = getProgressDayKey(new Date(), progressDayStartHour);
                    if (!quranLastReadingEvent || quranLastReadingEvent.dayKey !== dayKey) return;
                    setWirdHistory((current) => {
                      const pages = current[dayKey] ?? [];
                      const undone = new Set(quranLastReadingEvent.pages);
                      return { ...current, [dayKey]: pages.filter((page) => !undone.has(page)) };
                    });
                    setQuranLastReadingEvent(undefined);
                  }}
                />
              )}
              {view === "khatmah" && (
                <KhatmahReaderScreen
                  language={selectedLang}
                  direction={layoutDirection}
                  onBack={pop}
                  khatmahPage={khatmahPage}
                  initialHighlightedVerseKey={quizVerseKey}
                  selectedSurah={mushafSurah}
                  onSelectSurah={(surah) => {
                    const metadata = getSurahMeta(surah);
                    if (metadata) setMushafSurahSelection({ page: metadata.startPage, surah });
                  }}
                  audioController={audioController}
                  textSize={textSize}
                  baqarahAudio={{
                    available: mushafSurah !== 2 || Boolean(APPROVED_AUDIO_ASSIGNMENTS[BAQARAH_METADATA.id]),
                    status: baqarahAudioStatus,
                    onToggle: toggleBaqarahAudio,
                  }}
                  setKhatmahPage={handleKhatmahPageChange}
                  progressDayStartHour={progressDayStartHour}
                  reduceMotion={reduceMotion}
                  hapticFeedback={hapticFeedback}
                  mushafTheme={mushafTheme}
                  quickShortcuts={mushafQuickShortcuts}
                  onSaveQuickShortcuts={setMushafQuickShortcuts}
                  colorGestures={mushafColorGestures}
                  onSelectColorGestures={setMushafColorGestures}
                  appTheme={themeMode}
                  setMushafTheme={setMushafTheme}
                  mushafLayout={mushafLayout}
                  setMushafLayout={setMushafLayout}
                  mushafToolbarSide={mushafToolbarSide}
                  setMushafToolbarSide={setMushafToolbarSide}
                  mushafTextScale={mushafTextScale}
                  setMushafTextScale={setMushafTextScale}
                  mushafTajweed={mushafTajweed}
                  setMushafTajweed={setMushafTajweed}
                  mushafBookmarks={mushafBookmarks}
                  setMushafBookmarks={setMushafBookmarks}
                  mushafVerseBookmarks={mushafVerseBookmarks}
                  setMushafVerseBookmarks={setMushafVerseBookmarks}
                  wirdHistory={wirdHistory}
                  quranWirdDailyGoals={quranWirdDailyGoals}
                  lastReadingEvent={quranLastReadingEvent}
                  onUndoReadingEvent={() => {
                    const dayKey = getProgressDayKey(new Date(), progressDayStartHour);
                    if (!quranLastReadingEvent || quranLastReadingEvent.dayKey !== dayKey) return;
                    setWirdHistory((current) => {
                      const undone = new Set(quranLastReadingEvent.pages);
                      return { ...current, [dayKey]: (current[dayKey] ?? []).filter((page) => !undone.has(page)) };
                    });
                    setQuranLastReadingEvent(undefined);
                  }}
                  onRecordPages={(dayKey, pages, goal) => {
                    const alreadyRead = new Set(wirdHistory[dayKey] ?? []);
                    const newlyRead = pages.filter((page) => !alreadyRead.has(page));
                    if (newlyRead.length === 0) return;
                    setWirdHistory((current) => ({
                      ...current,
                      [dayKey]: Array.from(new Set([...(current[dayKey] ?? []), ...newlyRead])).sort((a, b) => a - b),
                    }));
                    setQuranLastReadingEvent({ dayKey, pages: newlyRead });
                    if (goal > 0) {
                      setQuranWirdDailyGoals((current) =>
                        current[dayKey] === goal ? current : { ...current, [dayKey]: goal },
                      );
                    }
                  }}
                  quranWirdPlan={quranWirdPlan}
                  onOpenReadingPlan={() => push("khatmah_overview")}
                  readingPosition={quranReadingPosition}
                  calendarType={calendarType}
                  onPlanChange={(plan) => {
                    setQuranWirdPlan(plan);
                    if (plan.dailyPages > 0) setDailyWirdGoal(plan.dailyPages);
                  }}
                  wirdCompletionAnnouncedDayKey={quranWirdCompletionAnnounced}
                  onWirdCompletionAnnounced={setQuranWirdCompletionAnnounced}
                  onReadingPositionChange={setQuranReadingPosition}
                />
              )}
              {view === "custom_counter" && (
                <CustomCounterScreen
                  key={counterResetVersion}
                  nativeCounter={nativeCounter}
                  isArabic={selectedLang === "ar"}
                  direction={layoutDirection}
                  onBack={pop}
                  hapticFeedback={hapticFeedback}
                  reduceMotion={reduceMotion}
                  textSize={textSize}
                  onTextSizeChange={setTextSize}
                  initialMasbahaState={masbahaState}
                  appearance={masbahaAppearance}
                  onAppearanceChange={setMasbahaAppearance}
                  onSaveMasbahaState={saveMasbaha}
                  progressDayStartHour={progressDayStartHour}
                  audioController={audioController}
                  requestAudioModule={requestAudioModule}
                  audioModuleLoading={audioModuleLoading}
                  audioModuleError={audioModuleError}
                />
              )}
            </Suspense>
          </main>
        </div>
        {/* end app-main */}

        <AppModalHost
          language={selectedLang}
          dailyCompletions={dailyCompletions}
          progressDayStartHour={progressDayStartHour}
          showShareModal={showShareModal}
          onCloseShareModal={() => setShowShareModal(false)}
          showAudioReview={showAudioReview}
          onCloseAudioReview={() => setShowAudioReview(false)}
          audioController={audioController}
          guestMigrationOpen={guestMigrationOpen}
          resolveGuestMigration={resolveGuestMigration}
          pendingConfirm={pendingConfirm}
          onClearPendingConfirm={() => setPendingConfirm(null)}
        />

        {/* Floating Audio Player */}
        {!isAudioPlayerDockedInReader && audioController?.state.plan && (
          <Suspense fallback={null}>
            <FloatingAudioPlayer
              expanded={audioPlayerExpanded}
              onExpandedChange={setAudioPlayerExpanded}
              controller={audioController}
              textSize={textSize}
              mushafTheme={mushafTheme === "follow-app" ? themeMode : mushafTheme}
              mushafTextScale={mushafTextScale}
              language={selectedLang}
              direction={layoutDirection}
              counterHostRef={view === "reader" && !readerInMushafMode ? setReaderFloatingCounterHost : undefined}
              overReadingSurface={
                view === "khatmah" ||
                view === "reader" ||
                view === "learning_reader" ||
                view === "custom_counter" ||
                view === "friday_salawat"
              }
              preferCompactReading={view === "khatmah" || (view === "reader" && readerInMushafMode)}
            />
          </Suspense>
        )}

        {((persistenceError && !persistenceNoticeDismissed) ||
          updateAvailable ||
          updatedNotes ||
          (installPrompt && sessions.length > 0 && !installDismissed)) && (
          <div
            className="absolute inset-x-0 z-40"
            style={{
              bottom: showBottomNavArea
                ? "calc(4.5rem + var(--app-safe-area-bottom))"
                : "max(0.75rem, var(--app-safe-area-bottom))",
            }}
          >
            {persistenceError && !persistenceNoticeDismissed ? (
              <PwaNotice
                title={t(selectedLang, "persistence.title")}
                body={t(selectedLang, "persistence.body")}
                actionLabel={t(selectedLang, "persistence.retry")}
                dismissLabel={t(selectedLang, "common.dismiss")}
                onAction={() => handlePersistenceResult(saveAppState(appStateSnapshot))}
                onDismiss={() => setPersistenceNoticeDismissed(true)}
              />
            ) : updateAvailable ? (
              <PwaNotice
                title={t(selectedLang, updateReady ? "pwa.updateTitle" : "pwa.preparingTitle")}
                actionRef={updateActionRef}
                body={t(selectedLang, "pwa.deferHint")}
                items={releaseNotes?.[selectedLang]}
                actionLabel={t(
                  selectedLang,
                  updateReady ? "pwa.refresh" : isPreparingUpdate ? "pwa.preparing" : "pwa.retryPreparation",
                )}
                actionDisabled={isPreparingUpdate}
                dismissLabel={t(selectedLang, "pwa.later")}
                isActionLoading={isUpdating}
                statusMessage={
                  isUpdating
                    ? t(selectedLang, "pwa.updating")
                    : isPreparingUpdate
                      ? t(selectedLang, "pwa.preparingBody")
                      : undefined
                }
                errorMessage={pwaError}
                onAction={applyUpdate}
                onDismiss={dismissUpdate}
              />
            ) : updatedNotes ? (
              <PwaNotice
                title={t(selectedLang, "pwa.updatedTitle")}
                body={t(selectedLang, "pwa.updatedBody")}
                items={updatedNotes[selectedLang]}
                dismissLabel={t(selectedLang, "common.close")}
                onDismiss={dismissUpdatedNotes}
              />
            ) : (
              <PwaNotice
                title={t(selectedLang, "pwa.installTitle")}
                body={t(selectedLang, "pwa.installBody")}
                actionLabel={t(selectedLang, "pwa.install")}
                dismissLabel={t(selectedLang, "pwa.later")}
                isActionLoading={isInstalling}
                statusMessage={isInstalling ? t(selectedLang, "pwa.installing") : undefined}
                onAction={() => void installApp()}
                onDismiss={dismissInstall}
              />
            )}
          </div>
        )}

        {/* Bottom nav — compact and medium only, shown in its own grid area */}
        {showBottomNavArea && (
          <div className="app-bottom-nav">
            <BottomNav
              active={activeNavigationTab}
              {...utilityNavigation}
              onChange={handleNavigationTab}
              isArabic={isArabic}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function App({ loadStartupState }: { loadStartupState?: () => AppStateSnapshot } = {}) {
  const [audioLanguage, setAudioLanguage] = useState<AppLanguage>("ar");
  const [audioModule, setAudioModule] = useState<AudioModule | null>(null);
  const [audioController, setAudioController] = useState<AudioController | null>(null);
  const [audioModuleLoading, setAudioModuleLoading] = useState(false);
  const [audioModuleError, setAudioModuleError] = useState(false);
  const [audioLoadAttempt, setAudioLoadAttempt] = useState(0);

  useEffect(() => {
    if (audioLoadAttempt === 0) return;
    let cancelled = false;
    loadAudioModule()
      .then((loaded) => {
        if (!cancelled) setAudioModule(loaded);
      })
      .catch((error) => {
        reportError(error, "audio-module-load");
        if (!cancelled) setAudioModuleError(true);
      })
      .finally(() => {
        if (!cancelled) setAudioModuleLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [audioLoadAttempt]);

  const requestAudioModule = useCallback(() => {
    if (audioModule || audioModuleLoading) return;
    setAudioModuleError(false);
    setAudioModuleLoading(true);
    setAudioLoadAttempt((attempt) => attempt + 1);
  }, [audioModule, audioModuleLoading]);

  return (
    <ActiveVisitorPresence>
      <AppContent
        loadStartupState={loadStartupState}
        audioController={audioController}
        audioModuleLoading={audioModuleLoading}
        audioModuleError={audioModuleError}
        requestAudioModule={requestAudioModule}
        buildPlaybackPlan={audioModule?.buildPlaybackPlan ?? null}
        getAudioCoverage={audioModule?.getAudioCoverage ?? null}
        onAudioLanguageChange={setAudioLanguage}
      />
      {/* A sibling of AppContent, not an ancestor: the audio chunk loads in
          the background and reports its controller through this callback
          rather than through Context, so the rest of the app never waits on
          it to reach first paint, and AppContent never gets remounted (and
          its state lost) once the chunk arrives. */}
      {audioModule && <audioModule.AudioProvider onControllerReady={setAudioController} language={audioLanguage} />}
    </ActiveVisitorPresence>
  );
}
