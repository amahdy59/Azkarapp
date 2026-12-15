import { isMushafShortcutBlocked, scrollEnlargedMushaf } from "./mushafKeyboard";
import { toMushafLines } from "../content/mushafLines";
import { useMediaQuery } from "../hooks/useMediaQuery";
import {
  MushafChromeButton,
  MushafDesktopHeader,
  MushafDesktopFooter,
  MushafLocationLabel,
} from "./MushafReadingChrome";
import { MushafThemeNotice } from "./MushafThemeNotice";
import { useTransientThemeNotice } from "../hooks/useTransientThemeNotice";
import { trimMushafPrefetch } from "../content/mushafScheduler";
import { progressFillStyle } from "./progressFillStyle";
import { useCallback, useEffect, useMemo, useRef, useState, startTransition, type CSSProperties } from "react";
import { CheckCircle2, ChevronDown } from "./icons";
import { useSwipeGestures } from "../hooks/useSwipeGestures";
import { MUSHAF_PHONE_QUERY, PAPER_ASPECT, getNextMushafTheme, spreadStart, useMushafShell } from "./mushafShell";
import { shouldReduceMotion, vibrateIfEnabled } from "../motionPreferences";
import { MushafToolRail, MushafRecitationButton, mushafRailSpace, type SurahAudioControl } from "./MushafToolRail";
import { MushafNavigationModal } from "./MushafNavigationModal";
import { MushafReaderOptions } from "./MushafReaderOptions";
import { MushafFocusExit } from "./MushafFocusExit";
import { t } from "../i18n";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Languages as BookOpen,
  BookOpenText as Translate,
  SlidersHorizontal,
} from "./mushafToolbarIcons";
import { readerOptionsText } from "../i18n/mushafReaderOptions";
import type {
  AppLanguage,
  MushafLayout,
  MushafPageTheme,
  MushafTajweedPreferences,
  MushafTextScale,
  MushafTheme,
  MushafToolbarSide,
  QuranVerseBookmark,
  ThemeMode,
  Zikr,
} from "../types";
import { DEFAULT_MUSHAF_TAJWEED_PREFERENCES } from "../state";
import {
  getReadyMushafPage,
  loadCanonicalAyahText,
  prefetchMushafPage,
  resolveSpreadQcfMode,
  resolveMushafPage,
  type MushafVerseData,
} from "../content/qcfMushaf";
import {
  SURAHS,
  getJuzNumberForPage,
  getSurahDisplayName,
  getSurahNumberForPage,
  getSurahShortName,
} from "../content/surahInfo";
import { SURAH_PLACEMENTS } from "../content/mushafSurahPlacements";
import { type QuranWordMeaning, type WordMeaningSelection } from "../content/quranWordMeanings";
import { formatNumerals } from "../formatting";
import { MushafPageViewer } from "./MushafPageViewer";
import { MushafLoadingPlaceholder } from "./MushafLoadingPlaceholder";
import { MushafAyahSelectionBar } from "./MushafAyahSelectionBar";
import { useAyahClipboard } from "../hooks/useAyahClipboard";
import { AyahInteractionSheet } from "./AyahInteractionSheet";
import { reportError } from "../../lib/observability";
import type { AudioController } from "../audio/AudioProvider";
import { useMushafStudy } from "../hooks/useMushafStudy";
import { MushafStudyPanel, MushafStudySheet, type MushafStudyPanelProps } from "./MushafStudyPanel";
import { useMushafPlayback } from "../hooks/useMushafPlayback";
import { useMushafMeaningsReady } from "../hooks/useMushafMeaningsReady";
import { useTajweedPages } from "../hooks/useTajweedPages";
import { useMushafTajweedSession } from "../hooks/useMushafTajweedSession";
import { MushafTajweedGuide } from "./MushafTajweedGuide";
export type { SurahAudioControl } from "./MushafToolRail";

interface ResolvedPage {
  page: number;
  data: MushafVerseData[];
  qcf: boolean;
}

/**
 * The Mushaf-wide reading preferences, handed in so the surah view changes the
 * same settings the Mushaf does rather than keeping a second set of its own.
 */
export interface MushafSurahSettings {
  quickShortcuts?: readonly string[];
  onSaveQuickShortcuts?: (ids: string[]) => void;
  theme: MushafTheme;
  colorGestures?: boolean;
  onSelectColorGestures?: (enabled: boolean) => void;
  appTheme: ThemeMode;
  onSelectTheme: (theme: MushafTheme) => void;
  layout: MushafLayout;
  onSelectLayout: (layout: MushafLayout) => void;
  onSelectTextScale: (scale: MushafTextScale) => void;
  tajweed?: MushafTajweedPreferences;
  onSelectTajweed?: (prefs: MushafTajweedPreferences) => void;
  toolbarSide: MushafToolbarSide;
  onSelectToolbarSide: (side: MushafToolbarSide) => void;
}

export function MushafImmersiveReader({
  zikr,
  pageTuple,
  setPageTuple,
  language,
  direction,
  title,
  theme = "midnight",
  reducedMotion = false,
  hapticFeedback = false,
  textScale = "medium",
  bookmarkedPages = [],
  onTogglePageBookmark,
  verseBookmarks = [],
  onToggleVerseBookmark,
  mushafSettings,
  surahAudio,
  audioController,
  onClose,
  onComplete,
  onReadExternally,
  onOpenBenefit,
}: {
  zikr: Zikr;
  /** The page position, held above so it survives closing this view. */
  pageTuple: readonly [number, number];
  setPageTuple: (
    next: readonly [number, number] | ((prev: readonly [number, number]) => readonly [number, number]),
  ) => void;
  arabicText?: string;
  meanings?: readonly QuranWordMeaning[];
  language: AppLanguage;
  direction: "ltr" | "rtl";
  title: string;
  theme?: MushafPageTheme;
  reducedMotion?: boolean;
  hapticFeedback?: boolean;
  /** The Mushaf reading size, so this view matches the Mushaf proper. */
  textScale?: MushafTextScale;
  /** Pages the reader has marked, so the rail can show and toggle the state. */
  bookmarkedPages?: readonly number[];
  onTogglePageBookmark?: (page: number) => void;
  verseBookmarks?: readonly QuranVerseBookmark[];
  onToggleVerseBookmark?: (verseKey: string, page: number) => void;
  /** The Mushaf-wide reading preferences, so this view can change them too. */
  mushafSettings?: MushafSurahSettings;
  /** The surah's recitation, driven by the app's one audio controller. */
  surahAudio?: SurahAudioControl;
  audioController?: AudioController | null;
  textStyle?: CSSProperties;
  onSelectMeanings?: (selection: WordMeaningSelection) => void;
  activeWordId?: string | null;
  onClose: () => void;
  onComplete?: () => void;
  onReadExternally?: () => void;
  onOpenBenefit?: () => void;
}) {
  const [customPages, setCustomPages] = useState<number[] | null>(null);
  useEffect(() => {
    setCustomPages(null);
  }, [zikr.id]);

  const pageNumbers = useMemo(() => {
    if (customPages && customPages.length > 0) {
      return customPages;
    }
    if (zikr.mushafPages && zikr.mushafPages.length > 0) {
      return zikr.mushafPages.map((p) => p.page);
    }
    return [1];
  }, [customPages, zikr.mushafPages]);

  /**
   * Where the reader is in the surah, owned by the screen above.
   *
   * It used to live here, and this view is mounted only while it is open — so
   * closing it on page four of Al-Kahf and opening it again put the reader back
   * on page one. Position is the thing a reader would notice losing, so it
   * belongs to something that outlives the view.
   */
  const [pageIndex, slideDir] = pageTuple;
  const [showWordMeanings, setShowWordMeanings] = useState(false);
  const [isIndexOpen, setIsIndexOpen] = useState(false);
  const isPhone = useMediaQuery(MUSHAF_PHONE_QUERY);
  const [jumpPage, setJumpPage] = useState<number>();
  const closeIndex = useCallback(() => {
    setIsIndexOpen(false);
    setJumpPage(undefined);
  }, []);
  const [indexTab, setIndexTab] = useState<"surahs" | "juzs" | "jump" | "bookmarks">("surahs");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const readerRootRef = useRef<HTMLElement>(null);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeAyah, setActiveAyah] = useState<{
    verseKey: string;
    text: string | null;
    pageNumber: number;
    action?: "details" | "share";
  } | null>(null);
  const [selectedVerseKey, setSelectedVerseKey] = useState<string | null>(null);
  useEffect(() => {
    if (!selectedVerseKey) return;
    const timer = window.setTimeout(() => setSelectedVerseKey(null), 4000);
    return () => window.clearTimeout(timer);
  }, [selectedVerseKey]);
  const [localTheme, setLocalTheme] = useState<MushafPageTheme>(theme ?? "midnight");
  const { notice: themeHud, show: showThemeHud } = useTransientThemeNotice();

  const resolvedTheme: MushafPageTheme = mushafSettings
    ? mushafSettings.theme === "follow-app"
      ? mushafSettings.appTheme
      : mushafSettings.theme
    : localTheme;

  const handleThemeSwipe = useCallback(
    (step: 1 | -1 = 1) => {
      const currentTheme = mushafSettings ? mushafSettings.theme : localTheme;
      const currentAppTheme = mushafSettings ? mushafSettings.appTheme : "midnight";
      const nextTheme = getNextMushafTheme(currentTheme, currentAppTheme, step);
      if (mushafSettings) {
        mushafSettings.onSelectTheme(nextTheme);
      } else {
        setLocalTheme(nextTheme);
      }
      vibrateIfEnabled(hapticFeedback, 10);
      showThemeHud(nextTheme);
    },
    [hapticFeedback, localTheme, mushafSettings, showThemeHud],
  );

  const ayahRequestId = useRef(0);
  const tajweedAyahs = useRef<Record<string, string>>({});
  const paperRef = useRef<HTMLDivElement>(null);
  /**
   * Read by the key handler instead of closing over the prop.
   *
   * `surahAudio` is rebuilt on every render of the screen above, and playback
   * re-renders it several times a second while the recitation runs. In the
   * effect's dependencies that tore the window listener down and rebuilt it on
   * every tick; the ref keeps the listener installed once and still current.
   */
  const surahAudioRef = useRef(surahAudio);
  surahAudioRef.current = surahAudio;

  const currentPage = pageNumbers[pageIndex] ?? pageNumbers[0]!;
  const pageCount = pageNumbers.length;

  const playback = useMushafPlayback(audioController ?? null, currentPage, (page) => {
    const index = pageNumbers.indexOf(page);
    if (index >= 0) setPageTuple([index, 0]);
  });

  const [resolved, setResolved] = useState<ResolvedPage | null>(() => getReadyMushafPage(currentPage));
  const study = useMushafStudy({
    page: currentPage,
    verses: resolved?.page === currentPage ? resolved.data : null,
    playbackKey: playback.cue.verseKey,
    following: playback.follow,
    onNavigate: (page) => {
      const index = pageNumbers.indexOf(page);
      if (index >= 0) {
        playback.pauseFollowing();
        setPageTuple([index, 0]);
      }
    },
  });
  const studyWide = useMediaQuery("(min-width: 64rem)");
  const shell = useMushafShell();
  const [pageMagnification, setPageMagnification] = useState(100);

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

  /**
   * The facing page, when there is room and when it belongs to this surah.
   *
   * A Mushaf opens with page 1 on the right, so pairs run (1,2), (3,4). The
   * odd page is always on the right and the even page on the left.
   */
  const [readingZoomActive, setReadingZoomActive] = useState(false);
  const rightNumber =
    !readingZoomActive && pageMagnification === 100 && shell.spreadRoom && !study.mode
      ? spreadStart(currentPage)
      : currentPage;
  const leftNumber =
    !readingZoomActive &&
    pageMagnification === 100 &&
    shell.spreadRoom &&
    !study.mode &&
    pageNumbers.includes(rightNumber) &&
    pageNumbers.includes(rightNumber + 1)
      ? rightNumber + 1
      : null;
  const hasSpread = leftNumber !== null;
  const facingNumber = hasSpread ? (currentPage === rightNumber ? leftNumber : rightNumber) : null;
  const [localTajweedPrefs, setLocalTajweedPrefs] = useState<MushafTajweedPreferences>(
    () => mushafSettings?.tajweed ?? DEFAULT_MUSHAF_TAJWEED_PREFERENCES,
  );
  const tajweedPrefs = mushafSettings?.tajweed ?? localTajweedPrefs;
  const updateTajweedPrefs = mushafSettings?.onSelectTajweed ?? setLocalTajweedPrefs;
  const tajweedEnabled = tajweedPrefs.enabled;
  const setTajweedEnabled = useCallback(
    (enabled: boolean) => updateTajweedPrefs({ ...tajweedPrefs, enabled }),
    [tajweedPrefs, updateTajweedPrefs],
  );
  const forcedColors = useMediaQuery("(forced-colors: active)");
  const tajweed = useTajweedPages(tajweedEnabled && !forcedColors, currentPage, facingNumber, resolvedTheme);
  const rightTajweed = tajweed.pages.find((page) => page.page === rightNumber);
  const leftTajweed = tajweed.pages.find((page) => page.page === leftNumber);
  tajweedAyahs.current = { ...rightTajweed?.ayahTexts, ...leftTajweed?.ayahTexts };

  const [facing, setFacing] = useState<ResolvedPage | null>(() =>
    facingNumber === null ? null : getReadyMushafPage(facingNumber),
  );

  const rightResolved =
    rightTajweed ?? (resolved?.page === rightNumber ? resolved : facing?.page === rightNumber ? facing : null);
  const leftResolved =
    leftTajweed ?? (resolved?.page === leftNumber ? resolved : facing?.page === leftNumber ? facing : null);

  const displayPage = rightResolved?.page ?? (hasSpread ? rightNumber : (resolved?.page ?? currentPage));
  const pageData = rightResolved?.data ?? resolved?.data ?? null;
  const wordMeaningsReady = useMushafMeaningsReady(pageData, leftResolved?.data ?? facing?.data, showWordMeanings);
  const useQcfGlyphs = rightResolved?.qcf ?? resolved?.qcf ?? false;
  const spreadQcf =
    hasSpread && rightResolved && leftResolved
      ? resolveSpreadQcfMode(rightResolved.qcf, leftResolved.qcf)
      : useQcfGlyphs;

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        // Both halves settle together, so a spread never shows one page of a
        // pair while the other is still resolving.
        const [next, other] = await Promise.all([
          resolveMushafPage(currentPage),
          facingNumber === null ? Promise.resolve(null) : resolveMushafPage(facingNumber),
        ]);
        if (!active) return;
        if (next) setResolved(next);
        setFacing(other);
      } catch (err) {
        reportError(err, "mushaf-immersive-load");
      }
    })();

    return () => {
      active = false;
    };
  }, [currentPage, facingNumber]);

  useEffect(() => trimMushafPrefetch([currentPage - 1, currentPage, currentPage + 1]), [currentPage]);

  // Start immediate neighbours first. Farther fonts wait for the visible page
  // so a cold surah opening never competes with six speculative downloads.
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    for (const offset of [-1, 1]) {
      const page = pageNumbers[pageIndex + offset];
      if (page) prefetchMushafPage(page);
    }
  }, [pageIndex, pageNumbers]);

  useEffect(() => {
    if (resolved?.page !== currentPage) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    const timer = window.setTimeout(() => {
      for (const offset of [2, 3]) {
        const next = pageNumbers[pageIndex + offset];
        const previous = pageNumbers[pageIndex - offset];
        if (next) prefetchMushafPage(next, "prefetch");
        if (previous) prefetchMushafPage(previous, "prefetch");
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [currentPage, pageIndex, pageNumbers, resolved?.page]);

  const paginate = useCallback(
    (delta: number) => {
      setPageTuple((prev) => {
        // A spread shows two leaves, so a turn moves by two: stepping one would
        // re-show the page the reader just finished, on the other half.
        const step = hasSpread ? delta * 2 : delta;
        const nextIndex = Math.max(0, Math.min(pageCount - 1, prev[0] + step));
        return nextIndex !== prev[0] ? [nextIndex, delta] : prev;
      });
    },
    [hasSpread, pageCount, setPageTuple],
  );

  // Keyboard navigation: Mushaf direction (ArrowLeft/PageDown = next page,
  // ArrowRight/PageUp = previous), Home/End jump to the surah's first and last
  // page, and Escape steps back when no nested ayah sheet is open.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeAyah || isSettingsOpen || isIndexOpen) return;
      const root = readerRootRef.current;
      if (isMushafShortcutBlocked(e, root)) return;
      const target = e.target instanceof Element ? e.target : null;
      if (scrollEnlargedMushaf(e, root)) return;
      if (
        pageMagnification > 100 &&
        target?.closest(".mushaf-paper") &&
        ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)
      )
        return;
      if (e.key === "Escape") {
        e.preventDefault();
        if (isFocusMode) {
          setIsFocusMode(false);
          return;
        }
        onClose();
        return;
      }
      if (e.key === "ArrowLeft" || e.key === "PageDown") {
        e.preventDefault();
        paginate(1);
      } else if (e.key === "ArrowRight" || e.key === "PageUp") {
        e.preventDefault();
        paginate(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        setPageTuple((prev) => (prev[0] === 0 ? prev : [0, 0]));
      } else if (e.key === "End") {
        e.preventDefault();
        setPageTuple((prev) => (prev[0] === pageCount - 1 ? prev : [pageCount - 1, 0]));
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        setIsFocusMode((prev) => !prev);
      } else if (e.key === " " || e.code === "Space") {
        // Safe to claim here in a way it is not in the counting reader: the
        // Mushaf spread does not scroll, so Space has no default to displace.
        // It only does anything when there is a recitation to start.
        const audio = surahAudioRef.current;
        if (!audio?.available) return;
        // A focused button already answers Space by activating itself; taking
        // it here as well would start the recitation and stop it again in the
        // same keystroke.
        if (target?.closest("button, [role='button']")) return;
        e.preventDefault();
        audio.onToggle();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeAyah,
    isSettingsOpen,
    isIndexOpen,
    pageMagnification,
    isFocusMode,
    onClose,
    paginate,
    pageCount,
    setPageTuple,
  ]);

  /**
   * One gesture, shared with the reader.
   *
   * This view had its own: a 1:1 unbounded translation that let a page be
   * dragged clean off the screen, no axis lock so a drifting vertical scroll
   * engaged it, and a 160ms settle that ran at the same time as the page-turn
   * spring — two curves on one property, which is what made the swipe feel
   * unnatural. Moving between the reader and the Mushaf now feels like one app
   * because it is one implementation.
   */
  const { dragStyle, pointerProps } = useSwipeGestures({
    direction: "rtl",
    onNext: () => paginate(1),
    onPrev: () => paginate(-1),
    onSwipeUp: mushafSettings?.colorGestures === false ? undefined : handleThemeSwipe,
    onSwipeDown: mushafSettings?.colorGestures === false ? undefined : () => handleThemeSwipe(-1),
    reduceMotion: shouldReduceMotion(reducedMotion),
    animateCommittedTurn: true,
  });

  const handleAyahAction = useCallback((verseKey: string, pageNum: number, action: "details" | "share" = "details") => {
    const requestId = ++ayahRequestId.current;
    const sourceText = tajweedAyahs.current[verseKey];
    if (sourceText) {
      setActiveAyah({ verseKey, text: sourceText, pageNumber: pageNum, action });
      return;
    }
    setActiveAyah({ verseKey, text: null, pageNumber: pageNum, action });
    void loadCanonicalAyahText(verseKey, pageNum)
      .then((text) => {
        if (ayahRequestId.current === requestId) setActiveAyah({ verseKey, text, pageNumber: pageNum, action });
      })
      .catch((error) => {
        reportError(error, "mushaf-immersive-ayah-text");
        if (ayahRequestId.current === requestId) setActiveAyah(null);
      });
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch((reason) => reportError(reason, "surah-exit-fullscreen"));
      return;
    }
    void document.documentElement.requestFullscreen?.().catch((reason) => reportError(reason, "surah-fullscreen"));
  }, []);

  useEffect(() => {
    // The browser owns this state — Escape and the F11 key both change it
    // without going through the button.
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const lines = useMemo(() => toMushafLines(pageData, rightTajweed), [pageData, rightTajweed]);
  const facingLines = useMemo(
    () => (hasSpread && leftResolved ? toMushafLines(leftResolved.data, leftTajweed) : []),
    [hasSpread, leftResolved, leftTajweed],
  );
  const visibleTajweedWords = useMemo(
    () => [...(rightTajweed?.studyWords ?? []), ...(leftTajweed?.studyWords ?? [])],
    [rightTajweed?.studyWords, leftTajweed?.studyWords],
  );
  const studyPages = useMemo(
    () =>
      hasSpread && leftResolved && leftNumber !== null
        ? [
            { page: displayPage, lines },
            { page: leftResolved.page, lines: facingLines },
          ]
        : [{ page: displayPage, lines }],
    [hasSpread, leftResolved, leftNumber, displayPage, lines, facingLines],
  );
  const toolbarSide = mushafSettings?.toolbarSide ?? "right";
  const tajweedSession = useMushafTajweedSession({
    tajweedEnabled,
    prefs: tajweedPrefs,
    setPrefs: updateTajweedPrefs,
    visiblePageWords: visibleTajweedWords,
    studyPages,
    pageKey: `${displayPage}:${hasSpread ? leftResolved?.page : ""}`,
    audioController: audioController ?? null,
    playbackTiming: playback.timing,
    language,
    direction,
    theme: resolvedTheme,
    toolbarSide,
    panelInset: shell.rail ? mushafRailSpace(shell.railCompact) : 0,
  });

  const { surahName, shortSurahName, juzNumber } = useMemo(() => {
    const juz = getJuzNumberForPage(displayPage);
    const pageSurah = getSurahNumberForPage(displayPage);
    if (!pageData || pageData.length === 0) {
      return {
        surahName: customPages ? getSurahDisplayName(pageSurah, language) : title,
        shortSurahName: getSurahShortName(pageSurah, language),
        juzNumber: juz,
      };
    }
    const canonicalSurah = String(pageSurah);
    const hasCanonicalSurah = pageData.some((v) => v.k.startsWith(`${canonicalSurah}:`));
    const [firstSurah] = (pageData[0]?.k || "1:1").split(":");
    const surah = hasCanonicalSurah ? canonicalSurah : firstSurah || "1";
    return {
      surahName: getSurahDisplayName(surah, language),
      shortSurahName: getSurahShortName(surah, language),
      juzNumber: juz,
    };
  }, [customPages, displayPage, language, pageData, title]);

  const atStart = hasSpread ? rightNumber <= pageNumbers[0]! : pageIndex <= 0;
  const atEnd = hasSpread ? leftNumber >= pageNumbers[pageNumbers.length - 1]! : pageIndex >= pageCount - 1;

  /**
   * The Mushaf's own toolbar, standing beside the paper.
   *
   * The same component the Khatmah reader uses, so the buttons, their order and
   * their behaviour are the Mushaf's rather than this view's own invention. The
   * difference is the span: previous and next stop at the ends of the surah
   * rather than at the ends of the Mushaf, and the page shown as "last" is the
   * surah's last, not 604.
   */
  const openStudy = () => {
    closeIndex();
    setIsSettingsOpen(false);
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
      side={toolbarSide}
      compact={shell.railCompact}
      navigationInHeader
      externalPlayback
      consolidatedOptions
      onOpenStudy={openStudy}
      studyOpen={study.mode !== null}
      surahName={surahName}
      juzNumber={juzNumber}
      pageNumber={displayPage}
      lastPage={pageNumbers[pageNumbers.length - 1] ?? displayPage}
      atFirstPage={atStart}
      atLastPage={atEnd}
      showWordMeanings={showWordMeanings}
      isLoadingWordMeanings={false}
      isPageBookmarked={bookmarkedPages.includes(displayPage)}
      isFullscreen={isFullscreen}
      onBack={onClose}
      onOpenIndex={() => {
        setIndexTab("surahs");
        setIsIndexOpen(true);
      }}
      onPrevious={() => paginate(-1)}
      onNext={() => paginate(1)}
      onToggleWordMeanings={() => setShowWordMeanings((value) => !value)}
      onTogglePageBookmark={() => onTogglePageBookmark?.(displayPage)}
      onToggleFullscreen={toggleFullscreen}
      onOpenSettings={() => setIsSettingsOpen(true)}
      onOpenBenefit={onOpenBenefit}
      surahAudio={surahAudio}
      /* Only where the rail itself is shown: that gate is a landscape screen
         with room for it, which is also where a keyboard is likely to exist.
         A phone has no keys for this list to describe. */
      onComplete={onComplete}
    />
  );

  const isPageBookmarked = bookmarkedPages.includes(displayPage);

  const isRtl = direction === "rtl";
  const MobileBackIcon = isRtl ? ArrowRight : ArrowLeft;

  const inlineIndex = isPhone;
  const mobileBack =
    !shell.rail && !isFocusMode ? (
      <MushafChromeButton
        appearance="icon"
        onClick={() => {
          if (inlineIndex && (isIndexOpen || isSettingsOpen)) {
            closeIndex();
            setIsSettingsOpen(false);
          } else onClose();
        }}
        data-testid="mushaf-immersive-close"
        aria-label={t(language, "common.back")}
      >
        <MobileBackIcon size={20} aria-hidden="true" />
      </MushafChromeButton>
    ) : undefined;

  const mobileMore =
    !shell.rail && !isFocusMode ? (
      <MushafChromeButton
        appearance="icon"
        onClick={() => {
          closeIndex();
          setIsSettingsOpen((value) => !value);
        }}
        aria-expanded={isSettingsOpen}
        data-testid="mushaf-immersive-more"
        aria-label={readerOptionsText(language, "title")}
      >
        <SlidersHorizontal size={20} aria-hidden="true" />
      </MushafChromeButton>
    ) : undefined;

  const indexPanel = (
    <MushafNavigationModal
      quickShortcuts={mushafSettings?.quickShortcuts}
      onSaveQuickShortcuts={mushafSettings?.onSaveQuickShortcuts}
      theme={resolvedTheme}
      isOpen={isIndexOpen}
      inline={inlineIndex}
      onClose={closeIndex}
      currentPage={displayPage}
      initialJumpPage={jumpPage}
      onSelectPage={(page) => {
        const index = pageNumbers.indexOf(page);
        if (index >= 0) {
          setPageTuple([index, 0]);
        } else {
          const surahIdx = SURAHS.findIndex(
            (s, idx) => page >= s.startPage && (idx === SURAHS.length - 1 || page < SURAHS[idx + 1]!.startPage),
          );
          const surahMeta = surahIdx >= 0 ? SURAHS[surahIdx]! : undefined;
          const startP = surahMeta ? surahMeta.startPage : page;
          const nextPlacement = surahMeta && surahMeta.number < 114 ? SURAH_PLACEMENTS[surahMeta.number + 1] : null;
          const endP = nextPlacement
            ? Math.max(startP, nextPlacement.line > 1 ? nextPlacement.page : nextPlacement.page - 1)
            : 604;
          const nextPages: number[] = [];
          for (let p = startP; p <= endP; p++) nextPages.push(p);
          setCustomPages(nextPages);
          const nextIdx = Math.max(0, nextPages.indexOf(page));
          setPageTuple([nextIdx, 0]);
        }
        setIsIndexOpen(false);
      }}
      language={language}
      direction={direction}
      bookmarks={[...bookmarkedPages]}
      verseBookmarks={[...verseBookmarks]}
      onSelectVerseBookmark={(bookmark) => {
        const index = pageNumbers.indexOf(bookmark.page);
        if (index < 0) return;
        playback.pauseFollowing();
        setPageTuple([index, 0]);
        setSelectedVerseKey(bookmark.verseKey);
        setIsIndexOpen(false);
      }}
      initialTab={indexTab}
      // The span is the whole difference from the Mushaf's own index.
      pageRange={{ first: pageNumbers[0]!, last: pageNumbers[pageNumbers.length - 1]! }}
    />
  );
  const mobileTopLeft = isRtl ? mobileMore : mobileBack;
  const mobileTopRight = isRtl ? mobileBack : mobileMore;

  const mobileBottomCenter =
    !shell.rail && !isFocusMode ? (
      <MushafChromeButton
        dir={direction}
        onClick={() => {
          setIndexTab("jump");
          setIsIndexOpen(!(inlineIndex && isIndexOpen && indexTab === "jump"));
        }}
        data-testid="mushaf-furniture-page-btn"
        aria-expanded={isIndexOpen && indexTab === "jump"}
        aria-label={t(language, "mushaf.pagePosition", { position: formatNumerals(displayPage, language) })}
      >
        <bdi className="tabular-nums">{formatNumerals(displayPage, language)}</bdi>
        <ChevronDown className="mushaf-control-chevron" size={14} aria-hidden="true" />
      </MushafChromeButton>
    ) : undefined;

  const mobileTopCenter =
    !shell.rail && !isFocusMode ? (
      <MushafChromeButton
        dir={direction}
        onClick={() => {
          setIndexTab("surahs");
          setIsIndexOpen(!(inlineIndex && isIndexOpen && indexTab === "surahs"));
        }}
        data-testid="mushaf-furniture-surah-btn"
        aria-expanded={isIndexOpen && indexTab === "surahs"}
        aria-label={t(language, "mushaf.indexTitle")}
        title={t(language, "mushaf.indexTitle")}
      >
        <MushafLocationLabel language={language} surahName={shortSurahName} juzNumber={juzNumber} />
      </MushafChromeButton>
    ) : undefined;

  const mobileBottomRight =
    !shell.rail && !isFocusMode ? (
      <MushafChromeButton
        dir={direction}
        role="switch"
        aria-checked={showWordMeanings}
        onClick={() => startTransition(() => setShowWordMeanings((v) => !v))}
        data-testid="mushaf-immersive-word-meanings"
        aria-label={t(language, "mushaf.difficultWordsInvite")}
        title={t(language, "mushaf.difficultWordsInvite")}
      >
        <Translate size={20} aria-hidden="true" />
        <span className="mushaf-control-label">{t(language, "mushaf.railMeanings")}</span>
      </MushafChromeButton>
    ) : undefined;

  const mobileComplete =
    !shell.rail && !isFocusMode && atEnd && onComplete ? (
      <MushafChromeButton
        appearance={isPhone ? "icon" : "pill"}
        className="mushaf-complete-action"
        onClick={onComplete}
        data-testid="mushaf-immersive-return"
        aria-label={t(language, "reader.immersiveComplete")}
      >
        <CheckCircle2 size={20} aria-hidden="true" />
        {!isPhone && <span>{t(language, "reader.immersiveComplete")}</span>}
      </MushafChromeButton>
    ) : undefined;

  const mobileBookmark =
    !shell.rail && !isFocusMode ? (
      <MushafChromeButton
        appearance="icon"
        aria-pressed={isPageBookmarked}
        onClick={() => onTogglePageBookmark?.(displayPage)}
        data-testid="mushaf-immersive-bookmark"
        aria-label={t(language, "mushaf.bookmarkCurrentPage")}
        title={t(language, "mushaf.bookmarkCurrentPage")}
      >
        <Bookmark size={20} className={isPageBookmarked ? "fill-current" : undefined} aria-hidden="true" />
      </MushafChromeButton>
    ) : undefined;

  const progressBar = (
    <div
      className="pointer-events-none w-full h-1 overflow-hidden bg-foreground/10"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={pageCount}
      aria-valuenow={pageIndex + 1}
      aria-label={t(language, "reader.immersiveProgress")}
      aria-valuetext={`${readerOptionsText(language, "readingPosition")} · ${formatNumerals(pageIndex + 1, language)} / ${formatNumerals(pageCount, language)}`}
      data-testid="mushaf-immersive-progress"
    >
      <div
        className="progress-fill-transform h-full bg-primary"
        style={{
          ...progressFillStyle((pageIndex + 1) / pageCount),
          transition: reducedMotion ? "none" : "transform var(--motion-duration-standard) var(--motion-ease-standard)",
        }}
      />
    </div>
  );

  const pairedStudy = studyWide && shell.spreadRoom && !readingZoomActive && pageMagnification === 100;
  const studyProps: MushafStudyPanelProps | null =
    study.mode && pageData
      ? {
          mode: study.mode,
          sizes: study.sizes,
          theme: resolvedTheme,
          pageBounds: [pageNumbers[0]!, pageNumbers[pageNumbers.length - 1]!],
          onSize: study.setSize,
          language,
          pageNumber: displayPage,
          verses: pageData,
          activeKey: study.activeKey,
          linked: study.linked,
          follow: study.following,
          onLinked: study.setLinked,
          onMode: (mode) => study.open(mode),
          onSelect: (key, page) => {
            playback.pauseFollowing();
            study.toggleSelection(key, page);
          },
          onNavigate: (key, page) => {
            playback.pauseFollowing();
            if (pageNumbers.includes(page)) study.navigate(key, page);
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
    (study.manualSelection.page === displayPage || (hasSpread && study.manualSelection.page === leftNumber))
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
      isBookmarked={verseBookmarks.some((bookmark) => bookmark.verseKey === selectedAyah?.key)}
      onBookmark={
        onToggleVerseBookmark && selectedAyah
          ? () => onToggleVerseBookmark(selectedAyah.key, selectedAyah.page)
          : undefined
      }
    />
  );

  return (
    /**
     * A mode of the reader, not a dialog over it.
     *
     * This was a modal covering the screen, which is why it had a header and a
     * footer of its own duplicating the reader's, why leaving it read as a
     * dismissal rather than a switch, and why its state died with it. It is now
     * the reader's body while the surah is being read as pages, so there is one
     * screen with two ways of rendering what is on it.
     */
    <section
      ref={readerRootRef}
      data-testid="mushaf-immersive"
      data-mushaf-reader
      tabIndex={-1}
      dir={direction}
      aria-label={t(language, "reader.immersiveTitle")}
      className="relative flex min-h-0 flex-1 flex-col bg-background text-foreground outline-none select-none"
    >
      <div
        data-testid="mushaf-immersive-track"
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
        {...(pageMagnification === 100 ? pointerProps : {})}
        onPointerDown={(event) => {
          if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) return;
          if (pageMagnification === 100 && !(event.target instanceof Element && event.target.closest(".mushaf-study")))
            pointerProps.onPointerDown?.(event);
        }}
        /* The surface itself never scrolls: the paper inside it does when a
           short screen makes it taller than the viewport. Leaving the browser
           a vertical axis to claim here is what let a drag move the page. */
        style={{
          touchAction: pageMagnification > 100 ? "pan-x pan-y pinch-zoom" : "pan-y pinch-zoom",
          overscrollBehavior: "none",
        }}
      >
        {/* The page turn animates the paper, not the chrome.
            This wrapped the whole viewer in AnimatePresence, so every turn
            mounted a second copy of the rail and slid it with the page — two
            rails on screen mid-turn. MushafPageViewer already animates its own
            paper from `pageTransitionDirection`, which is what the Mushaf uses
            and what leaves the tools standing still. */}
        <div className="relative h-full w-full">
          {!pageData && (
            <div className="pointer-events-none absolute inset-0 z-10">
              <MushafLoadingPlaceholder language={language} spread={hasSpread} />
            </div>
          )}
          <MushafPageViewer
            fullscreen={{ active: isFullscreen, onToggle: toggleFullscreen }}
            zoomToolsContent={toolRail}
            themeNotice={
              themeHud ? (
                <MushafThemeNotice theme={themeHud.theme} open={themeHud.open} language={language} />
              ) : undefined
            }
            desktopHeader={
              shell.rail && !isFocusMode ? (
                <MushafDesktopHeader
                  language={language}
                  direction={direction}
                  toolbarSide={toolbarSide}
                  surahName={shortSurahName}
                  juzNumber={juzNumber}
                  isFullscreen={isFullscreen}
                  onBack={onClose}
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
              shell.rail && !isFocusMode ? (
                <MushafDesktopFooter
                  language={language}
                  direction={direction}
                  selectionActions={!studyProps && selectedAyah ? selectionActions("compact") : undefined}
                  firstPage={displayPage}
                  secondPage={hasSpread && leftResolved ? leftResolved.page : undefined}
                  onJump={(page) => {
                    setJumpPage(page);
                    setIndexTab("jump");
                    setIsIndexOpen(true);
                  }}
                />
              ) : undefined
            }

            lines={lines}
            pageTurnBounds={{
              first: pageNumbers[0] ?? displayPage,
              last: pageNumbers[pageNumbers.length - 1] ?? displayPage,
            }}
            language={language}
            pageNumber={displayPage}
            pageTransitionDirection={slideDir === 0 ? undefined : slideDir > 0 ? "forward" : "backward"}
            hapticFeedback={hapticFeedback}
            surahName={surahName}
            juzNumber={juzNumber}
            direction={direction}
            theme={resolvedTheme}
            isBookmarked={isPageBookmarked}
            useQcfGlyphs={spreadQcf}
            showWordMeanings={wordMeaningsReady}
            highlightedVerseKey={
              tajweedEnabled && !tajweedPrefs.followRecitation
                ? selectedVerseKey
                : (selectedVerseKey ?? playback.cue.verseKey)
            }
            selectedVerseKey={study.mode ? (study.linked ? study.activeKey : null) : selectedAyah?.key}
            selectionActions={!studyProps && selectedAyah ? selectionActions("compact") : undefined}
            facingContent={
              studyProps && pairedStudy && !isFocusMode ? (
                <MushafStudyPanel
                  {...studyProps}
                  selectionMenu={selectedAyah ? selectionActions("menu-items") : undefined}
                />
              ) : undefined
            }
            highlightedWord={tajweedEnabled && !tajweedPrefs.followRecitation ? undefined : playback.cue.word}
            {...(shell.rail && !isFocusMode ? { railContent: toolRail, railSide: toolbarSide } : {})}
            railCompact={shell.railCompact}
            readingSettingsOpen={isSettingsOpen}
            onReadingSettings={() => {
              closeIndex();
              setIsSettingsOpen(true);
            }}
            railPlayback={(compact) => (
              <MushafRecitationButton language={language} audio={surahAudio} compact={compact} />
            )}
            topLeftControl={mobileTopLeft}
            topRightControl={mobileTopRight}
            topCenterControl={mobileTopCenter}
            phoneBookmark={isPhone ? mobileBookmark : undefined}
            inlineIndex={inlineIndex ? indexPanel : undefined}
            inlineIndexOpen={inlineIndex && isIndexOpen}
            bottomLeftControl={isPhone ? undefined : (mobileComplete ?? mobileBookmark)}
            zoomReplacesFocus={isPhone && !isFocusMode}
            bottomCenterControl={
              isFocusMode ? (
                <MushafFocusExit language={language} onExit={() => setIsFocusMode(false)} />
              ) : isPhone ? (
                mobileBottomCenter
              ) : !shell.rail ? (
                <div className="mushaf-compact-focus">{mobileBottomCenter}</div>
              ) : undefined
            }
            studyControl={!shell.rail ? studyControl : undefined}
            bottomRightControl={
              isPhone ? (
                <>
                  {mobileComplete}
                  {mobileBottomRight}
                </>
              ) : (
                mobileBottomRight
              )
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
            onReadingZoomOpen={() => {
              setReadingZoomActive(true);
              setIsSettingsOpen(false);
              playback.pauseFollowing();
            }}
            onReadingZoomChange={setReadingZoomActive}
            onEdgeTap={(edge) => {
              if (edge === "left") paginate(1);
              else paginate(-1);
            }}
            progressBar={progressBar}
            progressCaption={readerOptionsText(language, "readingPosition")}
            paperRef={paperRef}
            verticalGestures={pageMagnification === 100 && mushafSettings?.colorGestures !== false}
            magnification={pageMagnification}
            onMagnificationChange={setPageMagnification}
            showFloatingPageIndicator={!isFocusMode}
            focusMode={isFocusMode}
            reduceMotion={reducedMotion}
            textScale={textScale}
            tajweed={tajweedSession.viewerConfig}
            facingPage={
              hasSpread && leftResolved && leftNumber !== null
                ? {
                    pageNumber: leftResolved.page,
                    lines: facingLines,
                    useQcfGlyphs: spreadQcf,
                  }
                : undefined
            }
            onAyahContext={handleAyahAction}
            onAyahAction={(key, page) => {
              playback.pauseFollowing();
              study.toggleSelection(key, page);
            }}
            paperStyle={dragStyle}
          />
        </div>
      </div>

      {studyProps && (
        <MushafStudySheet
          {...studyProps}
          selectionMenu={selectedAyah ? selectionActions("menu-items") : undefined}
          open={!pairedStudy && !readingZoomActive && !isFocusMode}
        />
      )}

      {!inlineIndex && indexPanel}

      <MushafReaderOptions
        enlarged={readingZoomActive}
        onOpenBookmarks={() => {
          setIndexTab("bookmarks");
          setIsIndexOpen(true);
        }}
        onEnterFocusMode={() => setIsFocusMode(true)}
        onReadExternally={onReadExternally}
        onOpenBenefit={onOpenBenefit}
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
        open={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        language={language}
        direction={direction}
        theme={mushafSettings?.theme ?? "follow-app"}
        colorGestures={mushafSettings?.colorGestures}
        onSelectColorGestures={mushafSettings?.onSelectColorGestures}
        appTheme={mushafSettings?.appTheme ?? "midnight"}
        onSelectTheme={mushafSettings?.onSelectTheme}
        mushafLayout={mushafSettings?.layout ?? "auto"}
        onSelectLayout={mushafSettings?.onSelectLayout}
        autoSpreadRoom={shell.spreadRoom}
        magnification={pageMagnification}
        onSelectMagnification={setPageMagnification}
        textScale={textScale}
        onSelectTextScale={mushafSettings?.onSelectTextScale}
        textScaleApplies={shell.pageAspect >= PAPER_ASPECT}
        toolbarSide={toolbarSide}
        onSelectToolbarSide={mushafSettings?.onSelectToolbarSide}
        showToolbarSide={shell.rail}
        showKeyboardHelp={shell.rail}
        presentation={shell.rail ? "side-panel" : "sheet"}
        panelInset={shell.rail ? mushafRailSpace(shell.railCompact) : 0}
        pageNumber={displayPage}
        surahName={surahName}
      />

      <MushafTajweedGuide {...tajweedSession.guideProps} />

      <AyahInteractionSheet
        sourceWords={
          activeAyah
            ? (rightTajweed?.ayahWords[activeAyah.verseKey] ?? leftTajweed?.ayahWords[activeAyah.verseKey])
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
          study.open(mode, key, page);
        }}
        language={language}
        isBookmarked={verseBookmarks.some((bookmark) => bookmark.verseKey === activeAyah?.verseKey)}
        onBookmark={
          onToggleVerseBookmark && activeAyah
            ? () => onToggleVerseBookmark(activeAyah.verseKey, activeAyah.pageNumber)
            : undefined
        }
      />
    </section>
  );
}
