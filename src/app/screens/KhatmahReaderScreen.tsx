import { ResponsiveSheet, SheetHeader } from "../components/ResponsiveSheet";
import "../components/reader-quiet-mobile-controls.css";
import "../components/reader-quiet-zoom.css";
import { isMushafShortcutBlocked, scrollEnlargedMushaf } from "../components/mushafKeyboard";
import { toMushafLines } from "../content/mushafLines";
import { useMediaQuery } from "../hooks/useMediaQuery";
import {
  MushafChromeButton,
  MushafDesktopHeader,
  MushafDesktopFooter,
  MushafLocationLabel,
} from "../components/MushafReadingChrome";
import { MushafThemeNotice } from "../components/MushafThemeNotice";
import { useTransientThemeNotice } from "../hooks/useTransientThemeNotice";
import { trimMushafPrefetch } from "../content/mushafScheduler";
import { MushafDailyProgress } from "../components/MushafDailyProgress";
import { MushafReadingPlanPanel } from "../components/MushafReadingPlanPanel";
import { readingPlanText } from "../i18n/mushafReadingPlan";
import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { ScreenContainer } from "../components/ScreenContainer";
import { t } from "../i18n";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Languages as BookOpen,
  BookOpenText as Translate,
  SlidersHorizontal,
} from "../components/mushafToolbarIcons";
import { readerOptionsText } from "../i18n/mushafReaderOptions";
import type {
  AppLanguage,
  MushafLayout,
  MushafTajweedPreferences,
  MushafTextScale,
  MushafToolbarSide,
  MushafTheme,
  QuranReadingPosition,
  QuranReadingEvent,
  QuranVerseBookmark,
  QuranWirdPlan,
  ThemeMode,
  TextSizeOption,
} from "../types";
import { DEFAULT_MUSHAF_TAJWEED_PREFERENCES } from "../state";
import type { AudioController } from "../audio/AudioProvider";
import { useMushafPlayback } from "../hooks/useMushafPlayback";
import { useMushafMeaningsReady } from "../hooks/useMushafMeaningsReady";
import { useTajweedPages } from "../hooks/useTajweedPages";
import { useMushafTajweedSession } from "../hooks/useMushafTajweedSession";
import { MushafTajweedGuide } from "../components/MushafTajweedGuide";
import { CheckCircle2, ChevronDown, X, RotateCcw } from "../components/icons";
import {
  MUSHAF_PHONE_QUERY,
  PAPER_ASPECT,
  getNextMushafTheme,
  spreadStart,
  useMushafShell,
} from "../components/mushafShell";
import { shouldReduceMotion, vibrateIfEnabled } from "../motionPreferences";
import { MushafPageViewer } from "../components/MushafPageViewer";
import { MushafLoadingPlaceholder } from "../components/MushafLoadingPlaceholder";
import { MushafNavigationModal } from "../components/MushafNavigationModal";
import { MushafAyahSelectionBar } from "../components/MushafAyahSelectionBar";
import { useAyahClipboard } from "../hooks/useAyahClipboard";
import { AyahInteractionSheet } from "../components/AyahInteractionSheet";
import { MushafReaderOptions } from "../components/MushafReaderOptions";
import {
  mushafRailSpace,
  MushafToolRail,
  MushafRecitationButton,
  type SurahAudioControl,
} from "../components/MushafToolRail";
import { MushafFocusExit } from "../components/MushafFocusExit";
import { useMushafStudy } from "../hooks/useMushafStudy";
import { MushafStudyPanel, MushafStudySheet, type MushafStudyPanelProps } from "../components/MushafStudyPanel";
import { QuranBilingualStreamView } from "../components/QuranBilingualStreamView";
import {
  getSurahDisplayName,
  getSurahShortName,
  getJuzNumberForPage,
  getSurahNumberForPage,
} from "../content/surahInfo";
import { loadSurahWordMeanings } from "../content/quranWordMeanings";
import { formatNumerals } from "../formatting";
import { getProgressDayKey } from "../progress";
import { useNow } from "../hooks/useNow";
import { getQuranWirdDayProgress } from "./quranWirdGoal";
import {
  getReadyMushafPage,
  loadCanonicalAyahText,
  prefetchMushafPage,
  resolveSpreadQcfMode,
  resolveMushafPage,
  type MushafVerseData,
} from "../content/qcfMushaf";
import { reportError } from "../../lib/observability";

const LAST_PAGE = 604;
/** Past this many pixels of horizontal travel a drag is a page turn. */
const SWIPE_THRESHOLD = 60;
/** Only incomplete drags settle; committed turns use the viewer's animation. */
const PAPER_SETTLE = "transform var(--motion-duration-fast) var(--motion-ease-standard)";

const COMPLETION_NOTICE_MS = 4000;

/** A page's words, bucketed into the reference's fifteen line slots. */

interface ResolvedPage {
  page: number;
  data: MushafVerseData[];
  /** Settled with the page, never after it: flipping this later reflowed the
   *  whole canvas as the Unicode fallback gave way to QCF. */
  qcf: boolean;
}

export function KhatmahReaderScreen({
  language,
  direction,
  onBack,
  khatmahPage,
  setKhatmahPage,
  selectedSurah,
  initialHighlightedVerseKey,
  onSelectSurah,
  mushafTheme: initialTheme = "follow-app",
  quickShortcuts,
  onSaveQuickShortcuts,
  colorGestures = true,
  onSelectColorGestures,
  appTheme = "midnight",
  setMushafTheme: onUpdateTheme,
  mushafLayout = "auto",
  setMushafLayout,
  mushafToolbarSide = "right",
  setMushafToolbarSide,
  mushafTextScale = "medium",
  setMushafTextScale,
  mushafTajweed: initialTajweed,
  setMushafTajweed: onUpdateTajweed,
  mushafBookmarks: initialBookmarks = [],
  setMushafBookmarks: onUpdateBookmarks,
  mushafVerseBookmarks: initialVerseBookmarks = [],
  setMushafVerseBookmarks: onUpdateVerseBookmarks,
  wirdHistory = {},
  quranWirdDailyGoals = {},
  lastReadingEvent,
  onUndoReadingEvent,
  onRecordPages,
  quranWirdPlan,
  onOpenReadingPlan,
  onPlanChange,
  readingPosition,
  calendarType = "hijri",
  wirdCompletionAnnouncedDayKey,
  onWirdCompletionAnnounced,
  onReadingPositionChange,
  progressDayStartHour,
  reduceMotion = false,
  hapticFeedback = false,
  baqarahAudio,
  audioController = null,
  textSize = "medium",
}: {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  onBack: () => void;
  khatmahPage: number;
  setKhatmahPage: (page: number) => void;
  selectedSurah?: number;
  initialHighlightedVerseKey?: string;
  onSelectSurah?: (surah: number) => void;
  mushafTheme?: MushafTheme;
  quickShortcuts?: readonly string[];
  onSaveQuickShortcuts?: (ids: string[]) => void;
  colorGestures?: boolean;
  onSelectColorGestures?: (enabled: boolean) => void;
  appTheme?: ThemeMode;
  setMushafTheme?: (theme: MushafTheme) => void;
  baqarahAudio?: SurahAudioControl;
  audioController?: AudioController | null;
  textSize?: TextSizeOption;
  mushafLayout?: MushafLayout;
  setMushafLayout?: (layout: MushafLayout) => void;
  mushafToolbarSide?: MushafToolbarSide;
  setMushafToolbarSide?: (side: MushafToolbarSide) => void;
  mushafTextScale?: MushafTextScale;
  setMushafTextScale?: (scale: MushafTextScale) => void;
  mushafTajweed?: MushafTajweedPreferences;
  setMushafTajweed?: (prefs: MushafTajweedPreferences) => void;
  mushafBookmarks?: number[];
  setMushafBookmarks?: (bookmarks: number[]) => void;
  mushafVerseBookmarks?: QuranVerseBookmark[];
  setMushafVerseBookmarks?: (bookmarks: QuranVerseBookmark[]) => void;
  wirdHistory?: Record<string, number[]>;
  quranWirdDailyGoals?: Record<string, number>;
  lastReadingEvent?: QuranReadingEvent;
  onUndoReadingEvent?: () => void;
  onRecordPages?: (dayKey: string, pages: number[], dailyGoal: number) => void;
  quranWirdPlan?: QuranWirdPlan;
  onOpenReadingPlan?: () => void;
  onPlanChange?: (plan: QuranWirdPlan) => void;
  readingPosition?: QuranReadingPosition;
  calendarType?: "hijri" | "gregorian";
  /** The day whose completion has already been announced, from stored state. */
  wirdCompletionAnnouncedDayKey?: string;
  onWirdCompletionAnnounced?: (dayKey: string) => void;
  onReadingPositionChange?: (position: QuranReadingPosition) => void;
  progressDayStartHour: number;
  reduceMotion?: boolean;
  hapticFeedback?: boolean;
}) {
  const currentPage = Math.max(1, Math.min(LAST_PAGE, khatmahPage || 1));
  const playback = useMushafPlayback(audioController, currentPage, setKhatmahPage);
  const { pauseFollowing } = playback;
  const pendingTurnRef = useRef<{ page: number; direction: "forward" | "backward" } | undefined>(undefined);
  const selectPage = useCallback(
    (page: number) => {
      pendingTurnRef.current = undefined;
      pauseFollowing();
      setKhatmahPage(page);
    },
    [pauseFollowing, setKhatmahPage],
  );

  const [theme, setTheme] = useState<MushafTheme>(initialTheme);
  const resolvedTheme = theme === "follow-app" ? appTheme : theme;
  const [resolved, setResolved] = useState<ResolvedPage | null>(() => getReadyMushafPage(currentPage));
  const settledPage = useRef(resolved?.page ?? currentPage);
  const [pageTransitionDirection, setPageTransitionDirection] = useState<"forward" | "backward" | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [isIndexOpen, setIsIndexOpen] = useState(false);
  const [isPlanOpen, setIsPlanOpen] = useState(false);
  const isPhone = useMediaQuery(MUSHAF_PHONE_QUERY);
  const [jumpPage, setJumpPage] = useState<number>();
  const closeIndex = useCallback(() => {
    setIsIndexOpen(false);
    setJumpPage(undefined);
  }, []);
  const [isOptionsMenuOpen, setIsOptionsMenuOpen] = useState(false);
  const [showWordMeanings, setShowWordMeanings] = useState(false);
  const [isLoadingWordMeanings, setIsLoadingWordMeanings] = useState(false);
  const [completionSeen, setCompletionSeen] = useState<string | null>(null);
  const [activeAyah, setActiveAyah] = useState<{
    verseKey: string;
    text: string | null;
    pageNumber: number;
    action?: "details" | "share";
  } | null>(null);
  const [highlightedVerseKey, setHighlightedVerseKey] = useState<string | null>(initialHighlightedVerseKey ?? null);
  const ayahRequestId = useRef(0);
  const tajweedAyahs = useRef<Record<string, string>>({});

  const handleAyahAction = useCallback(
    (verseKey: string, pageNumber: number, action: "details" | "share" = "details") => {
      const requestId = ++ayahRequestId.current;
      const sourceText = tajweedAyahs.current[verseKey];
      if (sourceText) {
        setActiveAyah({ verseKey, text: sourceText, pageNumber, action });
        return;
      }
      setActiveAyah({ verseKey, text: null, pageNumber, action });
      void loadCanonicalAyahText(verseKey, pageNumber)
        .then((text) => {
          if (ayahRequestId.current === requestId) setActiveAyah({ verseKey, text, pageNumber, action });
        })
        .catch((error) => {
          reportError(error, "mushaf-ayah-text");
          if (ayahRequestId.current === requestId) setActiveAyah(null);
        });
    },
    [],
  );

  useEffect(() => {
    if (!highlightedVerseKey) return;
    const timer = window.setTimeout(() => setHighlightedVerseKey(null), 4_000);
    return () => window.clearTimeout(timer);
  }, [highlightedVerseKey]);

  const [readingMode, setReadingMode] = useState<"mushaf" | "bilingual">("mushaf");
  const study = useMushafStudy({
    initialTranslationSize: textSize,
    page: currentPage,
    verses: resolved?.page === currentPage ? resolved.data : null,
    playbackKey: playback.cue.verseKey,
    following: playback.follow,
    onNavigate: selectPage,
  });
  const studyWide = useMediaQuery("(min-width: 64rem)");
  const [internalLayout, setInternalLayout] = useState<MushafLayout>(mushafLayout);

  useEffect(() => {
    if (mushafLayout) setInternalLayout(mushafLayout);
  }, [mushafLayout]);

  const handleSelectLayout = useCallback(
    (newLayout: MushafLayout) => {
      setInternalLayout(newLayout);
      setMushafLayout?.(newLayout);
    },
    [setMushafLayout],
  );

  const shell = useMushafShell();

  // The Mushaf always keeps one canonical page. Wide landscape surfaces place
  // the same reading actions in a right-side rail so the page gains vertical
  // room; compact and portrait surfaces retain the four corner actions.
  const [pageMagnification, setPageMagnification] = useState(100);
  const [readingZoomActive, setReadingZoomActive] = useState(false);
  const pairedMeaning =
    !readingZoomActive &&
    studyWide &&
    pageMagnification === 100 &&
    shell.spreadRoom &&
    (internalLayout === "spread" || (internalLayout === "auto" && shell.pageAspect >= 0.78));
  const autoSpreadRoom = shell.spreadRoom && shell.pageAspect >= 0.78;
  /**
   * Whether the reading type size can change anything here.
   *
   * On a phone the page is width-bound and the setting was inert — all three
   * steps rendered the identical measure and the identical 22.4px type. A
   * control that silently does nothing is worse than one that says it cannot.
   */
  const typeSizeApplies = shell.pageAspect >= PAPER_ASPECT;
  // A stored desktop preference never forces two pages onto a phone or tall
  // tablet. The physical fit gate is authoritative; settings only opt out.
  const spreadRoom =
    readingMode === "mushaf" &&
    !readingZoomActive &&
    pageMagnification === 100 &&
    shell.spreadRoom &&
    !study.mode &&
    (internalLayout === "spread" || (internalLayout === "auto" && autoSpreadRoom));
  const useRail = shell.rail;
  const [other, setOther] = useState<ResolvedPage | null>(() => {
    if (!spreadRoom) return null;
    const right = spreadStart(currentPage);
    const left = right + 1 <= LAST_PAGE ? right + 1 : null;
    return left === null ? null : getReadyMushafPage(currentPage === right ? left : right);
  });

  const paperRef = useRef<HTMLDivElement>(null);
  const readerRootRef = useRef<HTMLDivElement>(null);
  /**
   * Focus mode lasts as long as the sitting, not as long as the account. It is
   * something you do when you settle in to read, and reopening the Mushaf
   * tomorrow to a page with no visible controls would be a puzzle, not a
   * preference honoured.
   */
  const [isFocusMode, setIsFocusMode] = useState(false);
  const compactTranslation = false;
  useEffect(() => {
    if (isFocusMode) {
      document.documentElement.dataset.mushafFocus = "true";
    } else {
      delete document.documentElement.dataset.mushafFocus;
    }
    return () => {
      delete document.documentElement.dataset.mushafFocus;
    };
  }, [isFocusMode]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [indexTab, setIndexTab] = useState<"surahs" | "juzs" | "jump" | "bookmarks">("surahs");
  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    sync();
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  // When audio is reciting and page is vertically scrolled or magnified, keep active verse in view
  useEffect(() => {
    if (!playback.follow || !playback.cue.verseKey) return;
    const paper = paperRef.current;
    if (!paper) return;
    if (paper.scrollHeight <= paper.clientHeight + 1) return;
    const target =
      paper.querySelector<HTMLElement>('[data-playback-word="true"]') ??
      paper.querySelector<HTMLElement>(`[data-playback-verse="${playback.cue.verseKey}"]`) ??
      paper.querySelector<HTMLElement>("[data-playback-verse]");
    if (!target) return;
    const paperBounds = paper.getBoundingClientRect();
    const targetBounds = target.getBoundingClientRect();
    const topMargin = 48;
    const bottomMargin = 48;
    if (targetBounds.top < paperBounds.top + topMargin || targetBounds.bottom > paperBounds.bottom - bottomMargin) {
      paper.scrollTo({
        top: Math.max(0, paper.scrollTop + targetBounds.top - paperBounds.top - topMargin),
        behavior: "instant",
      });
    }
  }, [playback.follow, playback.cue.verseKey, playback.cue.word?.position, pageMagnification]);

  useEffect(() => {
    const paper = paperRef.current;
    if (!paper) return;
    const pause = () => {
      if (playback.follow) playback.pauseFollowing();
    };
    paper.addEventListener("wheel", pause, { passive: true });
    paper.addEventListener("touchmove", pause, { passive: true });
    return () => {
      paper.removeEventListener("wheel", pause);
      paper.removeEventListener("touchmove", pause);
    };
  }, [playback]);

  /** Browser chrome is the last thing between the reader and the page. Not
   *  every browser grants this (iOS Safari has no Fullscreen API on the
   *  element), so a refusal is reported and otherwise ignored. */
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch((reason) => reportError(reason, "mushaf-exit-fullscreen"));
      return;
    }
    void document.documentElement.requestFullscreen?.().catch((reason) => reportError(reason, "mushaf-fullscreen"));
  }, []);

  // Sync internal theme with prop updates
  useEffect(() => {
    if (initialTheme) setTheme(initialTheme);
  }, [initialTheme]);

  /**
   * Choosing a theme leaves the settings open.
   *
   * It used to close them, which made the one control whose whole point is
   * comparison the only one you could not try twice — and every other control
   * on the same surface stays put. With the settings docked beside the page,
   * closing them also took away the view of what the choice had just done.
   */
  const handleSelectTheme = useCallback(
    (newTheme: MushafTheme) => {
      setTheme(newTheme);
      onUpdateTheme?.(newTheme);
    },
    [onUpdateTheme],
  );

  const { notice: themeHud, show: showThemeHud } = useTransientThemeNotice();

  const cycleTheme = useCallback(
    (step: 1 | -1 = 1) => {
      const nextTheme = getNextMushafTheme(theme, appTheme, step);
      handleSelectTheme(nextTheme);
      vibrateIfEnabled(hapticFeedback, 10);
      showThemeHud(nextTheme);
    },
    [appTheme, handleSelectTheme, hapticFeedback, showThemeHud, theme],
  );

  useEffect(() => {
    const root = readerRootRef.current;
    if (!root || root.contains(document.activeElement)) return;
    root.focus({ preventScroll: true });
  }, []);

  const now = useNow();
  const todayKey = getProgressDayKey(now, progressDayStartHour);

  // The goal and progress computed by the shared function so the reader,
  // overview, Home card, and Daily Path can never disagree about today's target.
  const wirdProgress = useMemo(
    () => getQuranWirdDayProgress(quranWirdPlan, wirdHistory, todayKey),
    [quranWirdPlan, todayKey, wirdHistory],
  );
  const wirdGoal = wirdProgress.goal;
  const wirdRead = Math.min(wirdProgress.read, wirdGoal || wirdProgress.read);
  const wirdComplete = wirdProgress.complete;

  /**
   * The page never blanks to a spinner mid-turn. `resolved` keeps the paper that
   * is on screen until the next one is in hand, and every page now comes from a
   * local file behind an in-memory cache, so a prefetched neighbour resolves in
   * the same tick that the button is pressed.
   */
  useEffect(() => {
    let active = true;
    const rightPage = spreadStart(currentPage);
    const leftPage = rightPage + 1 <= LAST_PAGE ? rightPage + 1 : null;
    const facingPage = spreadRoom && leftPage !== null ? (currentPage === rightPage ? leftPage : rightPage) : null;

    void (async () => {
      // Settle both halves together.
      const [next, facing] = await Promise.all([
        resolveMushafPage(currentPage).catch((reason) => {
          reportError(reason, "mushaf-page-load");
          return null;
        }),
        facingPage === null
          ? Promise.resolve(null)
          : resolveMushafPage(facingPage).catch((reason) => {
              reportError(reason, "mushaf-facing-page-load");
              return null;
            }),
      ]);
      if (!active) return;
      if (!next) {
        setError(t(language, "mushaf.loadFailed"));
        return;
      }
      const pendingTurn = pendingTurnRef.current;
      pendingTurnRef.current = undefined;
      setPageTransitionDirection(
        next.page === settledPage.current
          ? undefined
          : pendingTurn && pendingTurn.page === next.page
            ? pendingTurn.direction
            : undefined,
      );
      settledPage.current = next.page;
      setResolved(next);
      setOther(facing);
      setError(null);
    })();

    return () => {
      active = false;
    };
  }, [currentPage, language, reloadToken, spreadRoom]);

  /**
   * A page counts itself once it has actually been read.
   *
   * Asking for a tap to record a page you have just finished reading is a
   * receipt for work already done — and the reader's hands are on the swipe,
   * not on a button. A short dwell separates reading a page from flicking past
   * it on the way somewhere else.
   */

  /**
   * Finishing the day's wird is worth saying out loud once — the progress bar
   * filling is easy to miss when your eyes are on the text. It is a notice, not
   * a dialog: nothing to dismiss before carrying on reading, because reading
   * past the goal is a perfectly good thing to do.
   *
   * Once a day, not once a visit. This used to live only in component state, so
   * every return to the Mushaf was a fresh mount and congratulated the reader
   * again for the same day's reading. The day it was said is stored, and the
   * ref stops a second announcement inside one mount before that store lands.
   */
  const announcedThisMount = useRef(false);
  useEffect(() => {
    announcedThisMount.current = false;
  }, [todayKey]);

  useEffect(() => {
    if (!wirdComplete) return;
    if (announcedThisMount.current) return;
    if (wirdCompletionAnnouncedDayKey === todayKey) return;
    announcedThisMount.current = true;
    setCompletionSeen(todayKey);
    onWirdCompletionAnnounced?.(todayKey);
  }, [onWirdCompletionAnnounced, todayKey, wirdComplete, wirdCompletionAnnouncedDayKey]);

  useEffect(() => {
    if (completionSeen === null) return;
    const timer = window.setTimeout(() => setCompletionSeen(null), COMPLETION_NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [completionSeen]);

  const [localTajweedPrefs, setLocalTajweedPrefs] = useState<MushafTajweedPreferences>(
    () => initialTajweed ?? DEFAULT_MUSHAF_TAJWEED_PREFERENCES,
  );
  const tajweedPrefs = initialTajweed ?? localTajweedPrefs;
  const updateTajweedPrefs = onUpdateTajweed ?? setLocalTajweedPrefs;
  const tajweedEnabled = tajweedPrefs.enabled;
  const setTajweedEnabled = useCallback(
    (enabled: boolean) => updateTajweedPrefs({ ...tajweedPrefs, enabled }),
    [tajweedPrefs, updateTajweedPrefs],
  );
  const forcedColors = useMediaQuery("(forced-colors: active)");
  const colourFacing = spreadRoom
    ? currentPage === spreadStart(currentPage)
      ? Math.min(currentPage + 1, LAST_PAGE)
      : spreadStart(currentPage)
    : null;
  const tajweed = useTajweedPages(
    tajweedEnabled && !forcedColors && readingMode === "mushaf",
    currentPage,
    colourFacing,
    resolvedTheme,
  );
  const currentTajweed = tajweed.pages.find((page) => page.page === currentPage);
  const otherTajweed = tajweed.pages.find((page) => page.page === colourFacing);
  tajweedAyahs.current = { ...currentTajweed?.ayahTexts, ...otherTajweed?.ayahTexts };
  const visibleResolved = currentTajweed ?? resolved;
  const visibleOther = otherTajweed ?? other;
  const displayPage = visibleResolved?.page ?? currentPage;
  const pageData = visibleResolved?.data ?? null;
  const wordMeaningsReady = useMushafMeaningsReady(pageData, visibleOther?.data, showWordMeanings);

  const isPageBookmarked = initialBookmarks.includes(displayPage);
  const togglePageBookmark = useCallback(() => {
    const next = initialBookmarks.includes(displayPage)
      ? initialBookmarks.filter((page) => page !== displayPage)
      : Array.from(new Set([...initialBookmarks, displayPage])).sort((a, b) => a - b);
    onUpdateBookmarks?.(next);
  }, [displayPage, initialBookmarks, onUpdateBookmarks]);

  /**
   * The other half of the spread.
   *
   * The Mushaf opens with page 1 on the right, so pairs run (1,2), (3,4) and so
   * on: the odd page is always the right-hand one. The page the reader is on
   * can be either half, so the pair is derived from its parity rather than
   * assuming it is the right — assuming that showed page 50 twice.
   */
  const rightNumber = spreadRoom ? spreadStart(displayPage) : displayPage;
  const leftNumber = spreadRoom && rightNumber + 1 <= LAST_PAGE ? rightNumber + 1 : null;
  const otherNumber = leftNumber === null ? null : displayPage === rightNumber ? leftNumber : rightNumber;

  useEffect(() => trimMushafPrefetch([currentPage - 1, currentPage, currentPage + 1]), [currentPage]);

  // Warm the two most likely next turns immediately. Page JSON is local and
  // the corresponding QCF fonts are the only cold resource, so waiting for
  // the current page to settle before starting these requests made quick
  // mobile turns pause unnecessarily. Save-data users keep the conservative
  // path.
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    if (spreadRoom && leftNumber !== null) {
      if (leftNumber + 1 <= LAST_PAGE) prefetchMushafPage(leftNumber + 1);
      if (rightNumber - 1 >= 1) prefetchMushafPage(rightNumber - 1);
      return;
    }
    if (currentPage + 1 <= LAST_PAGE) prefetchMushafPage(currentPage + 1);
    if (currentPage - 1 >= 1) prefetchMushafPage(currentPage - 1);
  }, [currentPage, leftNumber, rightNumber, spreadRoom]);

  // Fill the farther look-ahead only after the visible page settles, so those
  // lower-probability fonts never compete with first paint.
  useEffect(() => {
    if (!resolved || resolved.page !== currentPage) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    const timer = window.setTimeout(() => {
      if (spreadRoom && leftNumber !== null) {
        for (let offset = 2; offset <= 4; offset++) {
          if (leftNumber + offset <= LAST_PAGE) prefetchMushafPage(leftNumber + offset, "prefetch");
          if (rightNumber - offset >= 1) prefetchMushafPage(rightNumber - offset, "prefetch");
        }
      } else {
        for (let offset = 2; offset <= 3; offset++) {
          if (currentPage + offset <= LAST_PAGE) prefetchMushafPage(currentPage + offset, "prefetch");
          if (currentPage - offset >= 1) prefetchMushafPage(currentPage - offset, "prefetch");
        }
      }
    }, 100);
    return () => window.clearTimeout(timer);
  }, [currentPage, resolved?.page, resolved, spreadRoom, leftNumber, rightNumber]);

  // Transform data into the reference 15 lines
  const lines = useMemo(() => toMushafLines(pageData, currentTajweed), [pageData, currentTajweed]);

  const otherLines = useMemo(
    () => (visibleOther ? toMushafLines(visibleOther.data, otherTajweed) : []),
    [visibleOther, otherTajweed],
  );
  const otherReady = useMemo(
    () => (visibleOther && visibleOther.page === otherNumber ? { ...visibleOther, lines: otherLines } : null),
    [visibleOther, otherNumber, otherLines],
  );

  // The right-hand page is drawn first, because that is the one read first.
  const rightSide = useMemo(
    () =>
      displayPage === rightNumber
        ? { page: displayPage, lines, qcf: visibleResolved?.qcf ?? false }
        : otherReady && { page: otherReady.page, lines: otherReady.lines, qcf: otherReady.qcf },
    [displayPage, rightNumber, lines, visibleResolved?.qcf, otherReady],
  );
  const leftSide = useMemo(
    () =>
      displayPage === rightNumber
        ? otherReady && { page: otherReady.page, lines: otherReady.lines, qcf: otherReady.qcf }
        : { page: displayPage, lines, qcf: visibleResolved?.qcf ?? false },
    [displayPage, rightNumber, lines, visibleResolved?.qcf, otherReady],
  );
  const spreadReady = Boolean(leftNumber && rightSide && leftSide);
  // Available space alone cannot confirm that the facing page loaded.
  const visiblePages = useMemo(() => {
    if (!pageData || displayPage !== currentPage) return [];
    return spreadReady && leftNumber !== null ? [rightNumber, leftNumber] : [displayPage];
  }, [currentPage, displayPage, leftNumber, pageData, rightNumber, spreadReady]);

  const recordCurrentSpread = useCallback(() => {
    if (quranWirdPlan?.kind === "free") return;
    const currentList = wirdHistory[todayKey] ?? [];
    const newlyRead = visiblePages.filter((page) => !currentList.includes(page));
    if (newlyRead.length > 0) onRecordPages?.(todayKey, newlyRead, wirdGoal);
  }, [onRecordPages, quranWirdPlan?.kind, todayKey, visiblePages, wirdGoal, wirdHistory]);

  const spreadQcf = spreadReady && rightSide && leftSide ? resolveSpreadQcfMode(rightSide.qcf, leftSide.qcf) : false;

  const useQcfGlyphs = visibleResolved?.qcf ?? false;

  const visibleTajweedWords = useMemo(
    () =>
      spreadReady && rightSide && leftSide
        ? [
            ...(rightSide.page === currentPage ? (currentTajweed?.studyWords ?? []) : (otherTajweed?.studyWords ?? [])),
            ...(leftSide.page === currentPage ? (currentTajweed?.studyWords ?? []) : (otherTajweed?.studyWords ?? [])),
          ]
        : (currentTajweed?.studyWords ?? []),
    [spreadReady, rightSide, leftSide, currentPage, currentTajweed?.studyWords, otherTajweed?.studyWords],
  );
  const studyPages = useMemo(
    () =>
      spreadReady && rightSide && leftSide
        ? [
            { page: rightSide.page, lines: rightSide.lines },
            { page: leftSide.page, lines: leftSide.lines },
          ]
        : [{ page: displayPage, lines }],
    [spreadReady, rightSide, leftSide, displayPage, lines],
  );
  const tajweedSession = useMushafTajweedSession({
    tajweedEnabled,
    prefs: tajweedPrefs,
    setPrefs: updateTajweedPrefs,
    visiblePageWords: visibleTajweedWords,
    studyPages,
    pageKey: `${displayPage}:${spreadReady ? leftSide?.page : ""}`,
    audioController,
    playbackTiming: playback.timing,
    language,
    direction,
    theme: resolvedTheme,
    toolbarSide: mushafToolbarSide,
    panelInset: useRail ? mushafRailSpace(shell.railCompact) : 0,
  });

  // Compute Surah and Juz for the header
  const { surahName, surahShortName, juzNumber } = useMemo(() => {
    const juz = getJuzNumberForPage(displayPage);
    if (!pageData || pageData.length === 0) return { surahName: "", surahShortName: "", juzNumber: juz };
    const canonicalSurah = String(selectedSurah ?? getSurahNumberForPage(displayPage));
    const hasCanonicalSurah = pageData.some((v) => v.k.startsWith(`${canonicalSurah}:`));
    const [firstSurah] = (pageData[0]?.k || "1:1").split(":");
    const surah = hasCanonicalSurah ? canonicalSurah : firstSurah || "1";
    return {
      surahName: getSurahDisplayName(surah, language),
      surahShortName: getSurahShortName(surah, language),
      juzNumber: juz,
    };
  }, [pageData, displayPage, language, selectedSurah]);

  useEffect(() => {
    if (!pageData?.length) return;
    const [surahNumber] = (pageData[0]?.k ?? "1:1").split(":").map(Number);
    onReadingPositionChange?.({ page: displayPage, surahNumber, juzNumber });
  }, [displayPage, juzNumber, onReadingPositionChange, pageData]);

  const toggleWordMeanings = useCallback(async () => {
    if (showWordMeanings) {
      setShowWordMeanings(false);
      return;
    }

    setIsLoadingWordMeanings(true);
    const visibleData = [...(pageData ?? []), ...(other?.data ?? [])];
    const surahs = [...new Set(visibleData.map((verse) => verse.k.split(":")[0] ?? ""))].filter(Boolean);
    await Promise.all(surahs.map((surah) => loadSurahWordMeanings(surah)));
    setShowWordMeanings(true);
    setIsLoadingWordMeanings(false);
  }, [other?.data, pageData, showWordMeanings]);

  /** One page at a time, or a whole spread when two are showing. */
  const pageStep = visiblePages.length || 1;
  const paginate = useCallback(
    (delta: number) => {
      const nextPage = currentPage + delta * pageStep;
      if (nextPage < 1 || nextPage > LAST_PAGE) return;
      if (delta > 0) recordCurrentSpread();
      pendingTurnRef.current = { page: nextPage, direction: delta > 0 ? "forward" : "backward" };
      pauseFollowing();
      setKhatmahPage(nextPage);
    },
    [currentPage, pageStep, pauseFollowing, setKhatmahPage, recordCurrentSpread],
  );

  const activeAudioControl: SurahAudioControl | undefined = useMemo(() => {
    if (baqarahAudio?.available) {
      return baqarahAudio;
    }
    if (audioController?.state.plan && audioController.currentEntry) {
      const isReciting = audioController.state.status === "playing" || audioController.state.status === "buffering";
      return {
        available: true,
        status: audioController.state.status,
        onToggle: () => {
          if (isReciting) audioController.pause();
          else audioController.play();
        },
      };
    }
    return undefined;
  }, [baqarahAudio, audioController]);

  /** Mushaf direction: left advances, right goes back.
   *  Buttons, keys, and swipes all call the same signed paginator. */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isIndexOpen || isOptionsMenuOpen || activeAyah) return;
      const root = readerRootRef.current;
      if (isMushafShortcutBlocked(e, root)) return;
      const target = e.target instanceof Element ? e.target : null;
      if (scrollEnlargedMushaf(e, root)) return;
      if (
        pageMagnification > 100 &&
        target?.closest(".mushaf-paper") &&
        ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key)
      )
        return;
      let handled = true;
      if (e.key === "ArrowLeft" || e.key === "PageDown") paginate(1);
      else if (e.key === "ArrowRight" || e.key === "PageUp") paginate(-1);
      else if (e.key === "Home") selectPage(1);
      else if (e.key === "End") selectPage(LAST_PAGE);
      else if (e.key === "Escape") {
        if (isFocusMode) {
          setIsFocusMode(false);
        } else {
          onBack();
        }
      } else if (e.key === "f" || e.key === "F") {
        setIsFocusMode((prev) => !prev);
      } else if ((e.key === " " || e.key === "l" || e.key === "L") && activeAudioControl?.available) {
        if (e.key === " " && target?.closest("button, [role=button], a[href]")) return;
        activeAudioControl.onToggle();
      } else handled = false;
      if (handled) e.preventDefault();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    pageMagnification,
    activeAyah,
    activeAudioControl,
    pageData,
    isFocusMode,
    isIndexOpen,
    isOptionsMenuOpen,
    onBack,
    paginate,
    selectPage,
  ]);

  // Pointer-driven page turn. The transform is written straight to the node, so
  // dragging costs no React render at all — the previous implementation ran a
  // spring through component state on every frame.
  const drag = useRef({ pointerId: -1, startX: 0, startY: 0, startedAt: 0, engaged: false, vertical: false });

  const endDrag = useCallback(
    (clientX: number | null, clientY: number | null, cancelled = false) => {
      const { engaged, startX, startY } = drag.current;
      const commits = !cancelled && engaged && clientX !== null && Math.abs(clientX - startX) >= SWIPE_THRESHOLD;
      const paper = paperRef.current;
      if (paper) {
        paper.style.transition = engaged && !commits && !shouldReduceMotion(reduceMotion) ? PAPER_SETTLE : "none";
        paper.style.transform = "";
      }
      drag.current = { pointerId: -1, startX: 0, startY: 0, startedAt: 0, engaged: false, vertical: false };
      // The browser cancels the pointer when it takes the gesture over for
      // scrolling. Committing a page turn on that would turn a scroll into a
      // page the reader never asked for.
      if (cancelled) return;

      if (engaged && clientX !== null) {
        const offset = clientX - startX;
        if (offset >= SWIPE_THRESHOLD) paginate(1);
        else if (offset <= -SWIPE_THRESHOLD) paginate(-1);
        return;
      }

      if (clientX === null || clientY === null) return;
      const offsetY = clientY - startY;
      if (!colorGestures) return;
      if (offsetY <= -SWIPE_THRESHOLD) {
        cycleTheme();
        return;
      }
      if (offsetY >= SWIPE_THRESHOLD) {
        cycleTheme(-1);
        return;
      }
      // MushafPageViewer owns ordinary edge/centre taps. This ancestor owns
      // swipes only; toggling here too reversed a centre tap a second time.
    },
    [colorGestures, cycleTheme, paginate, reduceMotion],
  );

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) return;
    if (event.button !== 0) return;
    if (
      event.target instanceof Element &&
      event.target.closest(".quran-page-meaning, .mushaf-study, [data-mushaf-inline-index]")
    )
      return;
    if ((event.target as HTMLElement).closest("button, a, input, label, select, textarea, [role='switch']")) return;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startedAt: performance.now(),
      engaged: false,
      vertical: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current.pointerId !== event.pointerId) return;
    const offset = event.clientX - drag.current.startX;
    const verticalOffset = event.clientY - drag.current.startY;
    if (!drag.current.engaged && Math.abs(verticalOffset) >= 12 && Math.abs(verticalOffset) > Math.abs(offset)) {
      drag.current.vertical = true;
    }
    if (drag.current.vertical) return;
    if (!drag.current.engaged) {
      if (Math.abs(offset) < 12) return;
      drag.current.engaged = true;
      if (event.currentTarget.hasPointerCapture?.(event.pointerId) === false) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    }
    const paper = paperRef.current;
    if (paper && !shouldReduceMotion(reduceMotion)) {
      paper.style.transition = "none";
      paper.style.transform = `translateX(${offset.toFixed(1)}px)`;
    }
  };

  const onPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current.pointerId !== event.pointerId) return;
    endDrag(event.clientX, event.clientY);
  };

  const onPointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current.pointerId !== event.pointerId) return;
    endDrag(null, null, true);
  };

  const isRtl = direction === "rtl";
  const MobileBackIcon = isRtl ? ArrowRight : ArrowLeft;

  const inlineIndex = isPhone && readingMode === "mushaf" && !compactTranslation;
  const mobileBack =
    (!useRail || compactTranslation) && !isFocusMode ? (
      <MushafChromeButton
        appearance="icon"
        onClick={() => {
          if (inlineIndex && (isIndexOpen || isOptionsMenuOpen)) {
            closeIndex();
            setIsOptionsMenuOpen(false);
          } else onBack();
        }}
        data-testid="mushaf-top-left-back"
        aria-label={t(language, "common.back")}
      >
        <MobileBackIcon size={20} aria-hidden="true" />
      </MushafChromeButton>
    ) : undefined;

  const mobileMore =
    (!useRail || compactTranslation) && !isFocusMode ? (
      <MushafChromeButton
        appearance="icon"
        onClick={() => {
          closeIndex();
          setIsOptionsMenuOpen((value) => !value);
        }}
        aria-expanded={isOptionsMenuOpen}
        data-testid="mushaf-more-actions"
        aria-label={readerOptionsText(language, "title")}
        title={readerOptionsText(language, "title")}
      >
        <SlidersHorizontal size={20} aria-hidden="true" />
      </MushafChromeButton>
    ) : undefined;

  const indexPanel = (
    <MushafNavigationModal
      quickShortcuts={quickShortcuts}
      onSaveQuickShortcuts={onSaveQuickShortcuts}
      theme={resolvedTheme}
      isOpen={isIndexOpen}
      inline={inlineIndex}
      initialTab={indexTab}
      initialJumpPage={jumpPage}
      currentPage={currentPage}
      onClose={closeIndex}
      onSelectPage={selectPage}
      selectedSurah={selectedSurah}
      onSelectSurah={onSelectSurah}
      language={language}
      direction={direction}
      bookmarks={initialBookmarks}
      verseBookmarks={initialVerseBookmarks}
      onSelectVerseBookmark={(bookmark) => setHighlightedVerseKey(bookmark.verseKey)}
    />
  );
  const focusHandle = <MushafFocusExit language={language} onExit={() => setIsFocusMode(false)} iconOnly={isPhone} />;

  const mobileTopLeft = isRtl ? mobileMore : mobileBack;
  const mobileTopRight = isRtl ? mobileBack : mobileMore;

  const mobileBottomCenter =
    !useRail && !isFocusMode ? (
      <MushafChromeButton
        dir={direction}
        onClick={() => {
          setIndexTab("jump");
          setIsIndexOpen(!(inlineIndex && isIndexOpen && indexTab === "jump"));
        }}
        data-testid="mushaf-furniture-page-btn"
        aria-expanded={isIndexOpen && indexTab === "jump"}
        aria-label={t(language, "mushaf.pagePosition", { position: formatNumerals(currentPage, language) })}
      >
        <bdi className="tabular-nums">{formatNumerals(currentPage, language)}</bdi>
        <ChevronDown className="mushaf-control-chevron" size={14} aria-hidden="true" />
      </MushafChromeButton>
    ) : undefined;

  const mobileTopCenter =
    !useRail && !isFocusMode ? (
      <MushafChromeButton
        dir={direction}
        onClick={() => {
          setIndexTab("surahs");
          setIsIndexOpen(!(inlineIndex && isIndexOpen && indexTab === "surahs"));
        }}
        data-testid="mushaf-top-center-index"
        aria-expanded={isIndexOpen && indexTab === "surahs"}
        aria-label={t(language, "mushaf.indexTitle")}
        title={t(language, "mushaf.indexTitle")}
      >
        <MushafLocationLabel language={language} surahName={surahShortName} juzNumber={juzNumber} />
      </MushafChromeButton>
    ) : undefined;

  const mobileBookmark =
    !useRail && !isFocusMode ? (
      <MushafChromeButton
        appearance="icon"
        role="switch"
        aria-checked={isPageBookmarked}
        onClick={togglePageBookmark}
        data-testid="mushaf-page-bookmark"
        aria-label={t(language, "mushaf.bookmarkCurrentPage")}
        title={t(language, "mushaf.bookmarkCurrentPage")}
      >
        <Bookmark size={20} className={isPageBookmarked ? "fill-current" : undefined} aria-hidden="true" />
      </MushafChromeButton>
    ) : undefined;

  const mobileBottomRight =
    !useRail && !isFocusMode ? (
      <MushafChromeButton
        dir={direction}
        role="switch"
        aria-checked={showWordMeanings}
        aria-busy={isLoadingWordMeanings}
        disabled={isLoadingWordMeanings}
        onClick={() => {
          if (inlineIndex) closeIndex();
          void toggleWordMeanings();
        }}
        data-testid="mushaf-difficult-words-switch"
        aria-label={t(language, "mushaf.difficultWordsInvite")}
        title={t(language, "mushaf.difficultWordsInvite")}
      >
        <Translate size={20} aria-hidden="true" />
        <span className="mushaf-control-label">{t(language, "mushaf.railMeanings")}</span>
      </MushafChromeButton>
    ) : undefined;
  /**
   * The same actions, stood on end. Where the rail is shown it is the only
   * chrome, so every control the bars carry has to be here.
   */
  const openStudy = () => {
    closeIndex();
    setIsOptionsMenuOpen(false);
    setReadingMode("mushaf");
    if (study.mode) study.close();
    else study.open(language === "ar" ? "tafsir" : "translation");
  };
  const studyControl = !isFocusMode ? (
    <MushafChromeButton
      appearance="icon"
      data-testid="mushaf-study-trigger"
      aria-label={readerOptionsText(language, "resources")}
      title={readerOptionsText(language, "resources")}
      aria-expanded={study.mode !== null}
      onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        openStudy();
      }}
    >
      <BookOpen size={20} aria-hidden="true" />
    </MushafChromeButton>
  ) : undefined;
  const toolRail = (
    <MushafToolRail
      enlarged={readingZoomActive}
      language={language}
      direction={direction}
      side={mushafToolbarSide}
      compact={shell.railCompact}
      navigationInHeader
      externalPlayback
      consolidatedOptions
      onOpenStudy={openStudy}
      studyOpen={study.mode !== null}
      surahName={surahShortName}
      juzNumber={juzNumber}
      pageNumber={displayPage}
      lastPage={LAST_PAGE}
      atFirstPage={currentPage <= 1}
      atLastPage={currentPage >= LAST_PAGE}
      showWordMeanings={showWordMeanings}
      isLoadingWordMeanings={isLoadingWordMeanings}
      isPageBookmarked={isPageBookmarked}
      isFullscreen={isFullscreen}
      onBack={onBack}
      onOpenIndex={() => {
        setIndexTab("surahs");
        setIsIndexOpen(true);
      }}
      onPrevious={() => paginate(-1)}
      onNext={() => paginate(1)}
      onToggleWordMeanings={() => void toggleWordMeanings()}
      onTogglePageBookmark={togglePageBookmark}
      onToggleFullscreen={toggleFullscreen}
      onOpenSettings={() => setIsOptionsMenuOpen(true)}
      surahAudio={activeAudioControl}
      playbackFollowing={
        playback.available ? { enabled: playback.follow, onToggle: playback.toggleFollowing } : undefined
      }
    />
  );

  const readingProgress =
    wirdGoal > 0 ? (
      <MushafDailyProgress
        compact
        language={language}
        read={wirdRead}
        goal={wirdGoal}
        complete={wirdComplete}
        onOpenPlan={() => setIsPlanOpen(true)}
      />
    ) : null;

  const studyProps: MushafStudyPanelProps | null =
    study.mode && pageData
      ? {
          mode: study.mode,
          sizes: study.sizes,
          theme: resolvedTheme,
          pageBounds: [1, LAST_PAGE],
          onSize: study.setSize,
          language,
          pageNumber: displayPage,
          verses: pageData,
          activeKey: study.activeKey,
          linked: study.linked,
          follow: study.following,
          textSize,
          onLinked: study.setLinked,
          onMode: (mode) => study.open(mode),
          onSelect: (key, page) => {
            playback.pauseFollowing();
            study.toggleSelection(key, page);
          },
          onNavigate: (key, page) => {
            playback.pauseFollowing();
            study.navigate(key, page);
          },
          onManualBrowse: () => {
            study.pauseFollowing();
            playback.pauseFollowing();
          },
          onClose: study.close,
          onContext: handleAyahAction,
        }
      : null;

  const selectedAyah =
    study.manualSelection &&
    (study.manualSelection.page === displayPage || (spreadReady && study.manualSelection.page === leftSide?.page))
      ? study.manualSelection
      : null;
  const clipboard = useAyahClipboard(selectedAyah, language);
  const selectionActions = (variant: "compact" | "share" | "menu" | "menu-items" = "compact") => (
    <MushafAyahSelectionBar
      selection={selectedAyah}
      variant={variant}
      showShareInMenu={variant === "menu-items" || (variant === "menu" && study.mode === "tafsir")}
      language={language}
      theme={resolvedTheme}
      onShare={() => {
        if (selectedAyah) handleAyahAction(selectedAyah.key, selectedAyah.page, "share");
      }}
      onDetails={() => {
        if (selectedAyah) handleAyahAction(selectedAyah.key, selectedAyah.page);
      }}
      onCopy={() => void clipboard.copy()}
      copying={clipboard.copying}
      feedback={clipboard.feedback}
      isBookmarked={initialVerseBookmarks.some((bookmark) => bookmark.verseKey === selectedAyah?.key)}
      onBookmark={
        onUpdateVerseBookmarks && selectedAyah
          ? () => {
              const exists = initialVerseBookmarks.some((bookmark) => bookmark.verseKey === selectedAyah.key);
              onUpdateVerseBookmarks(
                exists
                  ? initialVerseBookmarks.filter((bookmark) => bookmark.verseKey !== selectedAyah.key)
                  : [...initialVerseBookmarks, { verseKey: selectedAyah.key, page: selectedAyah.page }],
              );
            }
          : undefined
      }
    />
  );

  return (
    <ScreenContainer
      dir={direction}
      edgeToEdge
      screenName={t(language, "common.mushaf")}
      style={{ paddingBlockEnd: "var(--mushaf-audio-clearance, 0px)" }}
      className="reader-quiet-mobile-controls relative flex h-full select-none flex-col overflow-hidden bg-background"
    >
      {/* The Mushaf page is the screen: no card, no gutter, no letterbox. */}
      {/* Focusable and focused on arrival, so the page keys work without asking
          the reader to click the paper first. `useViewFocus` skips the initial
          view, which is exactly the deep link or reload case. */}
      <div
        ref={readerRootRef}
        data-mushaf-reader
        tabIndex={-1}
        className={`relative flex min-h-0 flex-1 flex-col overflow-hidden bg-background text-foreground outline-none theme-${resolvedTheme}`}
        onPointerDown={readingMode === "mushaf" && pageMagnification === 100 ? onPointerDown : undefined}
        onPointerMove={readingMode === "mushaf" && pageMagnification === 100 ? onPointerMove : undefined}
        onPointerUp={readingMode === "mushaf" && pageMagnification === 100 ? onPointerEnd : undefined}
        onPointerCancel={readingMode === "mushaf" ? onPointerCancel : undefined}
        style={{
          touchAction:
            readingMode === "mushaf" && pageMagnification > 100
              ? "pan-x pan-y pinch-zoom"
              : readingMode === "mushaf"
                ? "pan-y pinch-zoom"
                : "auto",
        }}
      >
        {!pageData && !error && <MushafLoadingPlaceholder language={language} spread={spreadRoom} />}

        {error && !pageData && (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-subtitle font-bold text-destructive">{error}</p>
            <button
              type="button"
              onClick={() => setReloadToken((token) => token + 1)}
              className="flex items-center gap-2 rounded-btn bg-primary px-4 py-2 text-sm font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <RotateCcw size={16} />
              <span>{t(language, "mushaf.retry")}</span>
            </button>
          </div>
        )}

        {pageData && readingMode === "bilingual" ? (
          <QuranBilingualStreamView
            pageNumber={displayPage}
            surahName={surahName}
            juzNumber={juzNumber}
            pageData={pageData}
            language={language}
            direction={direction}
            bookmarkedVerses={initialVerseBookmarks}
            onToggleVerseBookmark={(verseKey, pageNum) => {
              const exists = initialVerseBookmarks.some((b) => b.verseKey === verseKey);
              const next = exists
                ? initialVerseBookmarks.filter((b) => b.verseKey !== verseKey)
                : [...initialVerseBookmarks, { verseKey, page: pageNum }];
              onUpdateVerseBookmarks?.(next);
            }}
            onAyahAction={handleAyahAction}
            onShareAyah={(verseKey, page) => handleAyahAction(verseKey, page, "share")}
            showWordMeanings={showWordMeanings}
            onPaginate={paginate}
            atFirstPage={currentPage <= 1}
            atLastPage={currentPage >= LAST_PAGE}
            theme={theme}
            appTheme={appTheme}
            onBack={onBack}
            onOpenMore={() => setIsOptionsMenuOpen(true)}
          />
        ) : pageData ? (
          <div className="min-h-0 flex-1 w-full">
            <MushafPageViewer
              fullscreen={{ active: isFullscreen, onToggle: toggleFullscreen }}
              zoomToolsContent={toolRail}
              themeNotice={
                themeHud ? (
                  <MushafThemeNotice theme={themeHud.theme} open={themeHud.open} language={language} />
                ) : undefined
              }
              desktopHeader={
                useRail && !isFocusMode ? (
                  <MushafDesktopHeader
                    language={language}
                    direction={direction}
                    toolbarSide={mushafToolbarSide}
                    surahName={surahShortName}
                    juzNumber={juzNumber}
                    isFullscreen={isFullscreen}
                    onBack={onBack}
                    onToggleFullscreen={toggleFullscreen}
                    onSurahs={() => {
                      setIndexTab("surahs");
                      setIsIndexOpen(true);
                    }}
                    onJuzs={() => {
                      setIndexTab("juzs");
                      setIsIndexOpen(true);
                    }}
                  />
                ) : undefined
              }
              desktopFooter={
                useRail && !isFocusMode ? (
                  <MushafDesktopFooter
                    language={language}
                    direction={direction}
                    selectionActions={!studyProps && selectedAyah ? selectionActions("compact") : undefined}
                    firstPage={spreadReady && rightSide ? rightSide.page : displayPage}
                    secondPage={spreadReady && leftSide ? leftSide.page : undefined}
                    onJump={(page) => {
                      setJumpPage(page);
                      setIndexTab("jump");
                      setIsIndexOpen(true);
                    }}
                  />
                ) : undefined
              }

              lines={spreadReady && rightSide ? rightSide.lines : lines}
              language={language}
              pageNumber={spreadReady && rightSide ? rightSide.page : displayPage}
              surahName={surahName}
              juzNumber={juzNumber}
              direction={direction}
              theme={resolvedTheme}
              isBookmarked={isPageBookmarked}
              useQcfGlyphs={spreadReady && rightSide ? (spreadRoom ? spreadQcf : rightSide.qcf) : useQcfGlyphs}
              showWordMeanings={wordMeaningsReady}
              highlightedVerseKey={
                tajweedEnabled && !tajweedPrefs.followRecitation
                  ? highlightedVerseKey
                  : (playback.cue.verseKey ?? highlightedVerseKey)
              }
              highlightedWord={tajweedEnabled && !tajweedPrefs.followRecitation ? undefined : playback.cue.word}
              facingPage={
                spreadReady && leftSide
                  ? { pageNumber: leftSide.page, lines: leftSide.lines, useQcfGlyphs: spreadQcf }
                  : undefined
              }
              facingContent={
                studyProps && pairedMeaning && !isFocusMode ? (
                  <MushafStudyPanel
                    {...studyProps}
                    selectionMenu={selectedAyah ? selectionActions("menu-items") : undefined}
                  />
                ) : undefined
              }
              selectedVerseKey={study.mode ? (study.linked ? study.activeKey : null) : selectedAyah?.key}
              headerContent={undefined}
              footerContent={undefined}
              selectionActions={!studyProps && selectedAyah ? selectionActions("compact") : undefined}
              railProgress={
                wirdGoal > 0 ? (
                  <MushafDailyProgress
                    language={language}
                    read={wirdRead}
                    goal={wirdGoal}
                    complete={wirdComplete}
                    onOpenPlan={() => setIsPlanOpen(true)}
                    compact
                  />
                ) : null
              }
              railContent={useRail && !isFocusMode ? toolRail : undefined}
              railSide={mushafToolbarSide}
              railCompact={shell.railCompact}
              readingSettingsOpen={isOptionsMenuOpen}
              onReadingSettings={() => {
                closeIndex();
                setIsOptionsMenuOpen(true);
              }}
              railPlayback={(compact) => (
                <MushafRecitationButton language={language} audio={activeAudioControl} compact={compact} />
              )}
              topLeftControl={compactTranslation ? undefined : mobileTopLeft}
              topRightControl={compactTranslation ? undefined : mobileTopRight}
              topCenterControl={compactTranslation ? undefined : mobileTopCenter}
              phoneBookmark={isPhone && !compactTranslation ? mobileBookmark : undefined}
              inlineIndex={inlineIndex ? indexPanel : undefined}
              inlineIndexOpen={inlineIndex && isIndexOpen}
              phoneControls={isPhone}
              bottomLeftControl={isPhone ? undefined : mobileBookmark}
              zoomReplacesFocus={isPhone && !isFocusMode}
              bottomCenterControl={
                isFocusMode ? (
                  focusHandle
                ) : isPhone ? (
                  mobileBottomCenter
                ) : !useRail ? (
                  <div className="mushaf-compact-focus">{mobileBottomCenter}</div>
                ) : undefined
              }
              bottomRightControl={
                <>
                  {mobileBottomRight}
                  {!useRail && studyControl}
                </>
              }
              onSurahClick={() => {
                setIndexTab("surahs");
                setIsIndexOpen(true);
              }}
              onJuzClick={() => {
                setIndexTab("juzs");
                setIsIndexOpen(true);
              }}
              onPageClick={() => {
                setIndexTab("jump");
                setIsIndexOpen(true);
              }}
              onEdgeTap={(edge) => {
                if (edge === "left") paginate(1);
                else paginate(-1);
              }}
              onPrevious={() => paginate(-1)}
              onNext={() => paginate(1)}
              onReadingZoomOpen={() => {
                setReadingZoomActive(true);
                setIsOptionsMenuOpen(false);
                playback.pauseFollowing();
              }}
              onReadingZoomChange={setReadingZoomActive}
              readingProgress={readingProgress}
              paperRef={paperRef}
              verticalGestures={pageMagnification === 100 && colorGestures}
              magnification={pageMagnification}
              onMagnificationChange={setPageMagnification}
              showFloatingPageIndicator={!isFocusMode}
              focusMode={isFocusMode}
              pageTransitionDirection={pageTransitionDirection}
              reduceMotion={reduceMotion}
              hapticFeedback={hapticFeedback}
              textScale={mushafTextScale}
              tajweed={tajweedSession.viewerConfig}
              onAyahContext={handleAyahAction}
              onAyahAction={(key, page) => {
                playback.pauseFollowing();
                study.toggleSelection(key, page);
              }}
            />
          </div>
        ) : null}
        {isFocusMode && (
          <p className="sr-only" role="status" aria-live="polite">
            {t(language, "mushaf.focusModeActive")}
          </p>
        )}
        {pageData && (
          <p className="sr-only" role="status" aria-live="polite">
            {t(language, "mushaf.positionAnnouncement", {
              page: formatNumerals(displayPage, language),
              surah: surahName,
              juz: formatNumerals(juzNumber, language),
            })}
          </p>
        )}
      </div>

      {studyProps && (
        <MushafStudySheet
          {...studyProps}
          selectionMenu={selectedAyah ? selectionActions("menu-items") : undefined}
          open={!pairedMeaning && !readingZoomActive && !isFocusMode}
        />
      )}
      <AyahInteractionSheet
        sourceWords={
          activeAyah
            ? (currentTajweed?.ayahWords[activeAyah.verseKey] ?? otherTajweed?.ayahWords[activeAyah.verseKey])
            : undefined
        }
        initialAction={activeAyah?.action}
        isOpen={activeAyah !== null}
        onClose={() => {
          ayahRequestId.current += 1;
          setActiveAyah(null);
        }}
        verseKey={activeAyah?.verseKey ?? null}
        text={activeAyah?.text ?? null}
        pageNumber={activeAyah?.pageNumber}
        onNavigateAyah={handleAyahAction}
        onStudy={(mode, key, page) => {
          playback.pauseFollowing();
          setActiveAyah(null);
          setReadingMode("mushaf");
          study.open(mode, key, page);
        }}
        language={language}
        isBookmarked={
          activeAyah?.verseKey
            ? initialVerseBookmarks.some((bookmark) => bookmark.verseKey === activeAyah.verseKey)
            : false
        }
        onBookmark={() => {
          if (!activeAyah?.verseKey) return;
          const exists = initialVerseBookmarks.some((bookmark) => bookmark.verseKey === activeAyah.verseKey);
          const next = exists
            ? initialVerseBookmarks.filter((bookmark) => bookmark.verseKey !== activeAyah.verseKey)
            : [...initialVerseBookmarks, { verseKey: activeAyah.verseKey, page: activeAyah.pageNumber }];
          onUpdateVerseBookmarks?.(next);
        }}
      />

      {/* Wird completed */}
      {wirdComplete && completionSeen === todayKey && (
        <div
          role="status"
          data-testid="mushaf-wird-complete"
          className="pointer-events-none absolute inset-x-0 z-20 flex justify-center px-4"
          style={{ bottom: "4.5rem" }}
        >
          <div className="pointer-events-auto inline-flex w-auto min-w-0 max-w-full items-center gap-3 rounded-2xl border border-border bg-popover px-3 py-2 text-popover-foreground shadow-overlay">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
              <CheckCircle2 size={16} strokeWidth={2.5} aria-hidden="true" />
            </div>
            <div className="flex min-w-0 flex-col text-start [overflow-wrap:anywhere]" dir={direction}>
              <p className="text-label font-extrabold leading-tight">{t(language, "mushaf.wirdComplete")}</p>
              <p className="text-micro font-medium leading-tight opacity-80">
                {t(language, "mushaf.wirdCompleteBody", { goal: formatNumerals(wirdGoal, language) })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCompletionSeen(null)}
              className="flex size-11 shrink-0 items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
              aria-label={t(language, "common.close")}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Reading Settings Sheet */}
      <MushafReaderOptions
        enlarged={readingZoomActive}
        onOpenReadingPlan={() => setIsPlanOpen(true)}
        onOpenBookmarks={() => {
          setIndexTab("bookmarks");
          setIsIndexOpen(true);
        }}
        onEnterFocusMode={() => setIsFocusMode(true)}
        readingMode={readingMode}
        onSelectReadingMode={setReadingMode}
        playbackFollowing={
          playback.available ? { enabled: playback.follow, onToggle: playback.toggleFollowing } : undefined
        }
        tajweed={{
          language,
          enabled: tajweedEnabled,
          onSelect: setTajweedEnabled,
          preferences: tajweedPrefs,
          onUpdatePreferences: updateTajweedPrefs,
          onOpenGuide: () => tajweedSession.setGuideOpen(true),
          occurrenceCount: tajweedSession.occurrences.length,
          occurrenceIndex: tajweedSession.occurrenceIndex,
          onStepOccurrence: tajweedSession.stepOccurrence,
          audioTimingAvailable: playback.available,
          status: tajweed.status,
          forcedColors,
          onRetry: tajweed.retry,
          words: visibleTajweedWords,
          onRemove: async () => {
            setTajweedEnabled(false);
            const service = await import("../content/tajweedPages");
            await service.clearTajweedPages();
          },
        }}
        open={isOptionsMenuOpen}
        onClose={() => setIsOptionsMenuOpen(false)}
        language={language}
        direction={direction}
        theme={theme}
        colorGestures={colorGestures}
        onSelectColorGestures={onSelectColorGestures}
        appTheme={appTheme}
        onSelectTheme={handleSelectTheme}
        mushafLayout={internalLayout}
        onSelectLayout={handleSelectLayout}
        autoSpreadRoom={shell.spreadRoom}
        magnification={pageMagnification}
        onSelectMagnification={setPageMagnification}
        textScale={mushafTextScale}
        onSelectTextScale={setMushafTextScale}
        textScaleApplies={typeSizeApplies}
        toolbarSide={mushafToolbarSide}
        onSelectToolbarSide={setMushafToolbarSide}
        showToolbarSide={useRail}
        showKeyboardHelp={useRail}
        presentation={useRail ? "side-panel" : "sheet"}
        panelInset={useRail ? mushafRailSpace(shell.railCompact) : 0}
        pageNumber={displayPage}
        surahName={surahName}
      />

      <MushafTajweedGuide {...tajweedSession.guideProps} />

      {/* Everything a phone has no room for, one tap behind the header. */}

      <ResponsiveSheet
        open={isPlanOpen}
        onClose={() => setIsPlanOpen(false)}
        title={readingPlanText(language, "title")}
        direction={direction}
        language={language}
        testId="mushaf-plan-dialog"
        protectedSurface
        dialogClassName={`mushaf-protected-overlay theme-${resolvedTheme} bg-card text-card-foreground border-border`}
        drawerClassName={`mushaf-protected-overlay theme-${resolvedTheme} bg-card text-card-foreground border-border`}
        maxWidthClassName="max-w-lg"
      >
        <SheetHeader
          title={readingPlanText(language, "title")}
          onClose={() => setIsPlanOpen(false)}
          language={language}
          direction={direction}
        />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {isPlanOpen && quranWirdPlan && (
            <MushafReadingPlanPanel
              language={language}
              direction={direction}
              plan={quranWirdPlan}
              position={readingPosition ?? { page: displayPage }}
              history={wirdHistory}
              dailyGoals={quranWirdDailyGoals}
              todayKey={todayKey}
              now={now}
              calendarType={calendarType}
              progressDayStartHour={progressDayStartHour}
              lastReadingEvent={lastReadingEvent}
              onUndo={onUndoReadingEvent}
              finalPages={visiblePages.includes(LAST_PAGE) ? visiblePages : undefined}
              onRecordPages={onRecordPages}
              onPlanChange={onPlanChange}
              onClose={() => setIsPlanOpen(false)}
            />
          )}
          {!onPlanChange && onOpenReadingPlan && (
            <button
              type="button"
              className="min-h-11 rounded-xl bg-primary px-4 font-bold text-primary-foreground"
              onClick={() => {
                setIsPlanOpen(false);
                onOpenReadingPlan();
              }}
            >
              {readerOptionsText(language, "managePlan")}
            </button>
          )}
        </div>
      </ResponsiveSheet>
      {/* Index & Navigation Modal */}
      {!inlineIndex && indexPanel}
    </ScreenContainer>
  );
}
