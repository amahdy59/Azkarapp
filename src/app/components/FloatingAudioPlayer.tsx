import { AudioPlaybackSettingsRow } from "./AudioPlaybackSettingsRow";
import { AudioPlayButton, AudioSeekIcon } from "./AudioTransportControls";
import { PLAYBACK_RATES } from "../audio/playbackRates";
import { AudioTimeline } from "./AudioTimeline";
import { AudioTrackNotice } from "./AudioTrackNotice";
import { ListeningTimingDetails } from "./ListeningTimingDetails";
import { ListeningResumeButton } from "./ListeningResumeButton";
import { ListeningQueueContent } from "./ListeningQueueContent";
import { AccessibleCombobox } from "./AccessibleCombobox";
import { TabList, tabPanelProps } from "./Tabs";
import { AudioControlLock } from "./AudioControlLock";
import { Lock } from "./icons";
import { AudioOptionToggle } from "./AudioOptionToggle";
import {
  AudioWordEmphasisControl,
  DEFAULT_AUDIO_WORD_EMPHASIS,
  type AudioWordEmphasis,
} from "./AudioWordEmphasisControl";
import { ListeningReadingPreferences } from "./ListeningReadingPreferences";
import { AudioOptionsSurface } from "./AudioOptionsSurface";
import { Modal } from "./ResponsiveSheet";
import "./floating-audio-player.css";
import { createPortal, flushSync } from "react-dom";
import { MushafMagnificationControl } from "./MushafMagnificationControl";
import { shouldReduceMotion } from "../motionPreferences";
import { getScrollViewport } from "./scrollViewport";
import {
  lazy,
  Suspense,
  useCallback,
  useId,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import {
  ChevronDown,
  ChevronUp,
  Headphones,
  Clock,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Maximize,
  Minimize,
  X,
} from "./icons";
import type { AppLanguage, TextSizeOption, MushafPageTheme, MushafTextScale } from "../types";
import { getReadingFontSizeRem } from "../screens/readingTypography";
import type { AudioController } from "../audio/AudioProvider";
import { formatNumerals } from "../formatting";
import { getAudioVoiceName, getAudioVoices } from "../audio/audioVoices";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { usePopoverOutsideDismiss } from "../hooks/usePopoverOutsideDismiss";
import * as Popover from "@radix-ui/react-popover";
import { AudioVolumeControl } from "./AudioVolumeControl";
import { getAudioWaveform, loadAudioWaveform } from "../audio/audioWaveform";
import { motion, useReducedMotion } from "motion/react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { t } from "../i18n";
import { ReadingTextTransition } from "./ReadingTextTransition";
import { AudioPlayerSurface } from "./AudioPlayerSurface";
import { ListeningWordText } from "./ListeningWordText";
import { useListeningTimingState } from "../hooks/useReviewedListeningTiming";
import { useListeningWordCue } from "../hooks/useListeningWordCue";
import { useListeningTextFollowing } from "../hooks/useListeningTextFollowing";
import { MUSHAF_EXCERPTS } from "../content/mushafExcerpts";
import { QURAN_TEXT_STYLE, getQuranReadingSize } from "../quranTypography";

const AUDIO_ICON_ACTION =
  "audio-chrome-btn audio-chrome-icon flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-fast active:scale-95 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring";

const AUDIO_CHROME_ACTION =
  "audio-chrome-btn flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-fast active:scale-95 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring";

const AUDIO_OPTION_GROUP = "audio-options-list flex flex-col";

const ACTION_FOCUS = "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring";

const QuranListeningReader = lazy(() => import("./QuranListeningReader"));
const MushafExcerpt = lazy(() => import("./MushafExcerpt"));

const LARGE_SEEK_SECONDS = 30;

function getErrorMessage(code: string | undefined, language: AppLanguage) {
  if (code === "playback-blocked") return t(language, "audioPlayer.errorBlocked");
  if (code === "offline-not-cached") return t(language, "audioPlayer.errorOffline");
  if (code === "decode") return t(language, "audioPlayer.errorDecode");
  return t(language, "audioPlayer.errorUnavailable");
}

/** Distinct track/ten-second glyphs retain native names and full-size targets. */
function TransportButton({
  label,
  ariaLabel,
  onClick,
  disabled,
  children,
}: {
  label: string;
  ariaLabel?: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  const accessibleName = ariaLabel || label;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={accessibleName}
      title={accessibleName}
      className={`audio-transport-chip flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-fast active:scale-95 ${ACTION_FOCUS} disabled:opacity-30`}
    >
      {children}
    </button>
  );
}

export function FloatingAudioPlayer({
  controller,
  language,
  direction = language === "ar" ? "rtl" : "ltr",
  overReadingSurface = false,
  preferCompactReading = false,
  dockedInReader = false,
  dockSlots,
  counterHostRef,
  onClose,
  textSize = "medium",
  mushafTheme = "light",
  mushafTextScale = "medium",
  expanded,
  onExpandedChange,
}: {
  controller: AudioController;
  language: AppLanguage;
  textSize?: TextSizeOption;
  mushafTheme?: MushafPageTheme;
  mushafTextScale?: MushafTextScale;
  direction?: "ltr" | "rtl";
  /** Visit-local presentation can outlive responsive reader host remounts. */
  expanded?: boolean;
  onExpandedChange?: (value: boolean) => void;
  /**
   * The player is covering something being read — today, the Mushaf.
   *
   * The expanded player takes a large share of a 375px screen, which on the
   * one flow it exists to serve — listening to a surah while reading along —
   * hides the pages. It opens compact there instead; the expand control is
   * still one tap away, and a reader who expands it is left alone.
   */
  overReadingSurface?: boolean;
  /** The main Mushaf owns synchronized reading on desktop as well as mobile. */
  preferCompactReading?: boolean;
  /**
   * Docked inside the Reader's Zikr area. Takes up the exact space of the Zikr card
   * without covering desktop side navigation or progress menus.
   */
  dockedInReader?: boolean;
  dockSlots?: {
    benefit?: ReactNode;
    counter?: ReactNode;
  };
  /** A Reader-owned manual tally may occupy this host when the floating dock covers it. */
  counterHostRef?: (host: HTMLDivElement | null) => void;
  onClose?: () => void;
}) {
  const { state, currentEntry, currentSegment } = controller;
  /* A tablet or desktop has room for the player beside the page. */
  const hasRoomBesideReading = useMediaQuery("(min-width: 768px)");
  const coversReading = overReadingSurface && (preferCompactReading || !hasRoomBesideReading);
  const [locallyMinimized, setLocallyMinimized] = useState(true);
  const isMinimized = expanded === undefined ? locallyMinimized : !expanded;
  const setIsMinimized = useCallback(
    (value: boolean) => {
      setLocallyMinimized(value);
      onExpandedChange?.(!value);
    },
    [onExpandedChange],
  );
  const [wideSeekSlot, setWideSeekSlot] = useState<HTMLDivElement | null>(null);
  const [wideSeek, setWideSeek] = useState(false);
  useLayoutEffect(() => {
    if (!wideSeekSlot) return;
    const measure = () => setWideSeek(wideSeekSlot.clientWidth > 0);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(wideSeekSlot);
    return () => observer.disconnect();
  }, [wideSeekSlot]);
  const [referenceDockEl, setReferenceDockEl] = useState<HTMLDivElement | null>(null);
  const [settingsDensity, setSettingsDensity] = useState<"full" | "icon" | "hidden">("full");
  const settingsDensityRef = useRef(settingsDensity);
  settingsDensityRef.current = settingsDensity;
  const dockFullWidthRef = useRef(0);
  const dockIconWidthRef = useRef(0);
  const dockMeasureKeyRef = useRef("");
  const settingsCanRepeat =
    Boolean(currentEntry?.supportedModes.includes("repeat-prescribed-count")) ||
    Boolean(currentEntry && currentEntry.repetitions > 1);
  const settingsMeasureKey = `${language}:${settingsCanRepeat}:${controller.sleepDeadline ?? ""}:${Boolean(controller.surahNavigation)}:${Boolean(controller.setSleepTimer)}`;
  useLayoutEffect(() => {
    if (!referenceDockEl) return;
    const root = document.documentElement;
    const getScaleKey = () => `${settingsMeasureKey}|${getComputedStyle(root).fontSize}`;
    if (dockMeasureKeyRef.current !== getScaleKey()) {
      dockMeasureKeyRef.current = getScaleKey();
      dockFullWidthRef.current = 0;
      dockIconWidthRef.current = 0;
      if (settingsDensityRef.current !== "full") {
        setSettingsDensity("full");
        return;
      }
    }
    const transport = referenceDockEl.querySelector<HTMLElement>(".audio-reference-transport");
    const lower = referenceDockEl.querySelector<HTMLElement>(".audio-reference-lower");
    const settings = referenceDockEl.querySelector<HTMLElement>(".audio-reference-settings");
    if (!transport || !lower || !settings) return;
    let active = true;
    const measure = () => {
      if (!active || !referenceDockEl.clientWidth || !lower.getClientRects().length) return;
      const dockStyle = getComputedStyle(referenceDockEl);
      const innerWidth =
        referenceDockEl.clientWidth -
        (Number.parseFloat(dockStyle.paddingLeft) || 0) -
        (Number.parseFloat(dockStyle.paddingRight) || 0);
      const transportWidth = Math.ceil(transport.getBoundingClientRect().width);
      const columnGap = Number.parseFloat(dockStyle.columnGap) || 0;
      const sideBudget = Math.floor(
        Math.min((innerWidth - transportWidth - 2 * columnGap) / 2, lower.getBoundingClientRect().width || innerWidth),
      );
      if (sideBudget <= 0) return;
      const settingsStyle = getComputedStyle(settings);
      const rowGap = Number.parseFloat(settingsStyle.columnGap || settingsStyle.gap) || 0;
      const visibleChildren = Array.from(settings.children).filter(
        (child): child is HTMLElement => child instanceof HTMLElement && child.getClientRects().length > 0,
      );
      const childrenWidth =
        visibleChildren.reduce((sum, child) => sum + child.getBoundingClientRect().width, 0) +
        Math.max(0, visibleChildren.length - 1) * rowGap;
      const needed = Math.ceil(Math.max(settings.scrollWidth, childrenWidth));
      const current = settingsDensityRef.current;
      if (current === "full") {
        dockFullWidthRef.current = needed;
        if (needed > sideBudget) setSettingsDensity("icon");
      } else if (current === "icon") {
        dockIconWidthRef.current = needed;
        if (dockFullWidthRef.current > 0 && sideBudget >= dockFullWidthRef.current + 4) {
          setSettingsDensity("full");
        } else if (needed > sideBudget) {
          setSettingsDensity("hidden");
        }
      } else if (dockFullWidthRef.current > 0 && sideBudget >= dockFullWidthRef.current + 4) {
        setSettingsDensity("full");
      } else if (dockIconWidthRef.current > 0 && sideBudget >= dockIconWidthRef.current + 4) {
        setSettingsDensity("icon");
      }
    };
    const handleEnvironmentChange = () => {
      if (!active) return;
      const nextKey = getScaleKey();
      if (dockMeasureKeyRef.current !== nextKey) {
        dockMeasureKeyRef.current = nextKey;
        dockFullWidthRef.current = 0;
        dockIconWidthRef.current = 0;
        if (settingsDensityRef.current !== "full") {
          setSettingsDensity("full");
          return;
        }
      }
      measure();
    };
    measure();
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    resizeObserver?.observe(referenceDockEl);
    resizeObserver?.observe(transport);
    resizeObserver?.observe(settings);
    const mutationObserver =
      typeof MutationObserver === "undefined" ? null : new MutationObserver(handleEnvironmentChange);
    mutationObserver?.observe(root, { attributes: true, attributeFilter: ["style", "class"] });
    document.fonts?.addEventListener("loadingdone", handleEnvironmentChange);
    void document.fonts?.ready.then(handleEnvironmentChange);
    return () => {
      active = false;
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      document.fonts?.removeEventListener("loadingdone", handleEnvironmentChange);
    };
  }, [referenceDockEl, settingsDensity, settingsMeasureKey]);
  const [menuTab, setMenuTab] = useState<"tracks" | "options">("options");
  const [controlsLocked, setControlsLocked] = useState(false);
  const lockingControls = useRef(false);
  const lockReturnRef = useRef<HTMLElement | null>(null);
  const [focusMode, setFocusMode] = useState(false);
  const focusModeRef = useRef(focusMode);
  focusModeRef.current = focusMode;
  const focusEntryRef = useRef<HTMLButtonElement>(null);
  const focusExitRef = useRef<HTMLButtonElement>(null);
  const enteringFocus = useRef(false);
  const focusOpenedFromOptions = useRef(false);
  const previousFocusMode = useRef(false);
  const focusReturnPending = useRef(false);
  const [readingDockHidden, setReadingDockHidden] = useState(false);
  useEffect(() => {
    if (controller.surahNavigation?.errorIndex != null) setReadingDockHidden(false);
  }, [controller.surahNavigation?.errorIndex]);
  const showDockRef = useRef<HTMLButtonElement>(null);
  const hideDockRef = useRef<HTMLButtonElement>(null);
  const readingOverlay = preferCompactReading && overReadingSurface && !dockedInReader;
  useEffect(() => setReadingDockHidden(false), [currentEntry?.entryId, readingOverlay]);
  const [readingViewHost, setReadingViewHost] = useState<HTMLDivElement | null>(null);
  const [audioOptionsHost, setAudioOptionsHost] = useState<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (!focusMode && previousFocusMode.current) focusReturnPending.current = true;
    previousFocusMode.current = focusMode;
    if (!focusMode && !focusReturnPending.current) return;
    let frame = 0;
    let restored = false;
    const queueFocus = () => {
      if (restored) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const target = focusMode
          ? focusExitRef.current
          : focusOpenedFromOptions.current
            ? optionsTrigger.current
            : focusEntryRef.current;
        if (target?.isConnected && target.getClientRects().length) {
          target.focus({ preventScroll: true });
          if (document.activeElement === target) {
            restored = true;
            focusReturnPending.current = false;
            observer?.disconnect();
          }
        }
      });
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(queueFocus);
    if (audioOptionsHost) observer?.observe(audioOptionsHost);
    if (focusExitRef.current) observer?.observe(focusExitRef.current);
    queueFocus();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
    // The header portal remounts after leaving Focus. Keep restoration pending
    // until its host and trigger have both committed.
  }, [focusMode, audioOptionsHost]);
  const [listeningRecoveryHost, setListeningRecoveryHost] = useState<HTMLDivElement | null>(null);
  const [timingStatusHost, setTimingStatusHost] = useState<HTMLDivElement | null>(null);
  const [quranPreferencesHost, setQuranPreferencesHost] = useState<HTMLDivElement | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [listeningChromeHidden, setListeningChromeHidden] = useState(false);
  const [listeningStage, setListeningStage] = useState<HTMLDivElement | null>(null);
  const listeningTop = useRef<HTMLDivElement>(null);
  const listeningBottom = useRef<HTMLDivElement>(null);
  const hasListeningOverlayRoom = useMediaQuery("(min-height: 420px)");
  const useListeningOverlays = Boolean(
    currentEntry?.contentKind === "quran" &&
    currentEntry.quranRange &&
    currentEntry.mushafPages?.length &&
    !focusMode &&
    !dockedInReader &&
    !isMinimized &&
    hasListeningOverlayRoom,
  );
  const canHideListeningChrome = useListeningOverlays && state.status === "playing" && !optionsOpen && !controlsLocked;
  const hideListeningChrome = canHideListeningChrome && listeningChromeHidden;
  useEffect(() => {
    if (!canHideListeningChrome) setListeningChromeHidden(false);
  }, [canHideListeningChrome, currentEntry?.entryId]);
  useLayoutEffect(() => {
    const stage = listeningStage;
    const top = listeningTop.current;
    const bottom = listeningBottom.current;
    if (!useListeningOverlays || !stage || !top || !bottom) return;
    const measure = () => {
      stage.style.setProperty("--listening-overlay-top", `${top.offsetHeight}px`);
      stage.style.setProperty("--listening-overlay-bottom", `${bottom.offsetHeight}px`);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(top);
    observer.observe(bottom);
    return () => observer.disconnect();
  }, [listeningStage, useListeningOverlays]);
  const optionsOpenRef = useRef(optionsOpen);
  optionsOpenRef.current = optionsOpen;
  const [compactOptionsOpen, setCompactOptionsOpen] = useState(false);
  const compactOptionsCloseRef = useRef<HTMLButtonElement>(null);
  const optionsTrigger = useRef<HTMLButtonElement | null>(null);
  const setOptionsTrigger = useCallback((node: HTMLButtonElement | null) => {
    if (!node && optionsTrigger.current === document.activeElement) focusReturnPending.current = true;
    optionsTrigger.current = node;
    if (node && !focusModeRef.current && focusReturnPending.current) {
      requestAnimationFrame(() => {
        if (
          node.isConnected &&
          !focusModeRef.current &&
          !optionsOpenRef.current &&
          focusReturnPending.current &&
          (document.activeElement === document.body || !document.activeElement?.isConnected)
        ) {
          node.focus({ preventScroll: true });
          focusReturnPending.current = document.activeElement !== node;
        }
      });
    }
  }, []);
  const queueReturnTarget = useRef<HTMLButtonElement | null>(null);
  const optionsContent = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!optionsOpen) return;
    const frame = requestAnimationFrame(() => {
      const panel = optionsContent.current;
      if (panel && !panel.contains(document.activeElement)) {
        panel.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [optionsOpen]);
  const optionsFocus = usePopoverOutsideDismiss(
    optionsOpen,
    () => {
      setOptionsOpen(false);
      setVoiceMenuOpen(false);
      setSpeedMenuOpen(false);
    },
    optionsTrigger,
    optionsContent,
    "[data-audio-options-child]",
  );
  const compactRootRef = useRef<HTMLElement>(null);
  const expandButtonRef = useRef<HTMLButtonElement>(null);
  const reserveClearanceRef = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    const main = document.getElementById("main-content");
    if (!main) return;
    const clear = () => {
      main.style.removeProperty("--floating-audio-clearance");
      main.style.removeProperty("--mushaf-audio-clearance");
    };
    if (dockedInReader || !currentEntry?.entryId) clear();
    return clear;
  }, [dockedInReader, currentEntry?.entryId]);
  useLayoutEffect(() => {
    const main = document.getElementById("main-content");
    const dock = compactRootRef.current;
    if (!main || !dock || !isMinimized || dockedInReader || !currentEntry?.entryId) return;
    const reserve = () => {
      const dockBounds = dock.getBoundingClientRect();
      const clearance = Math.max(0, Math.ceil(main.getBoundingClientRect().bottom - dockBounds.top) + 8);
      main.style.setProperty("--floating-audio-clearance", `${clearance}px`);
      if (preferCompactReading && window.innerWidth >= 768) {
        // Overlay the reading canvas without refitting/shrinking its canonical pages.
        main.style.setProperty("--mushaf-audio-clearance", "0px");
      } else {
        main.style.removeProperty("--mushaf-audio-clearance");
      }
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && main.contains(focused) && !dock.contains(focused)) {
        // A fixed Mushaf page cannot scroll its playback button out from under the dock.
        if (readingOverlay && focused.matches(".mushaf-play-action") && expandButtonRef.current) {
          const bounds = focused.getBoundingClientRect();
          const x = bounds.left + bounds.width / 2;
          const y = bounds.top + bounds.height / 2;
          if (x > dockBounds.left && x < dockBounds.right && y > dockBounds.top && y < dockBounds.bottom) {
            expandButtonRef.current.focus({ preventScroll: true });
            return;
          }
        }
        const scroll = getScrollViewport(focused);
        const bottom = Math.min(main.getBoundingClientRect().bottom, scroll.getBoundingClientRect().bottom) - clearance;
        const covered = focused.getBoundingClientRect().bottom - bottom;
        if (covered > 0) scroll.scrollTop += covered + 8;
      }
    };
    reserveClearanceRef.current = reserve;
    reserve();
    // Container layout can settle after the compact shell has mounted.
    const frame = requestAnimationFrame(reserve);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(reserve);
    observer?.observe(dock);
    observer?.observe(main);
    window.addEventListener("resize", reserve);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      reserveClearanceRef.current = null;
      window.removeEventListener("resize", reserve);
      // Keep the compact footprint while the expanded overlay covers the page.
      // Removing and restoring inherited calc() padding leaves stale layout in WebKit.
    };
  }, [isMinimized, readingDockHidden, readingOverlay, preferCompactReading, dockedInReader, currentEntry?.entryId]);
  const collapseButtonRef = useRef<HTMLButtonElement>(null);
  const readingTextRef = useRef<HTMLDivElement | null>(null);
  const [readingTextNode, setReadingTextNode] = useState<HTMLDivElement | null>(null);
  const bindReadingText = useCallback((node: HTMLDivElement | null) => {
    readingTextRef.current = node;
    setReadingTextNode(node);
  }, []);
  const wasExpandedRef = useRef(false);
  const systemReducedMotion = useReducedMotion();
  const motionReduced = shouldReduceMotion(Boolean(systemReducedMotion));
  const shellTransition = {
    duration: motionReduced ? 0 : 0.2,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  useEffect(() => {
    if (!isMinimized) {
      wasExpandedRef.current = true;
      collapseButtonRef.current?.focus();
    } else if (wasExpandedRef.current) {
      expandButtonRef.current?.focus();
      wasExpandedRef.current = false;
    }
  }, [isMinimized]);
  const trackMetaTransition = {
    duration: motionReduced ? 0 : 0.16,
    ease: [0.22, 1, 0.36, 1] as const,
  };
  const wasCoveringReading = useRef(coversReading);
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [pageMagnification, setPageMagnification] = useState(100);
  const [arabicVisibility, setArabicVisibility] = useState<"auto" | "show" | "hide">("auto");
  const [showListeningWords, setShowListeningWords] = useState(true);
  const [wordEmphasis, setWordEmphasis] = useState<AudioWordEmphasis>(DEFAULT_AUDIO_WORD_EMPHASIS);
  useLayoutEffect(() => {
    // The current listening choice also applies to the ordinary Mushaf after
    // collapse, without persisting presentation state or changing word geometry.
    const main = document.getElementById("main-content");
    if (!main) return;
    const previous = main.getAttribute("data-audio-word-emphasis");
    main.setAttribute("data-audio-word-emphasis", wordEmphasis);
    return () => {
      if (previous === null) main.removeAttribute("data-audio-word-emphasis");
      else main.setAttribute("data-audio-word-emphasis", previous);
    };
  }, [wordEmphasis]);
  const compactOptionsRef = useRef<HTMLButtonElement>(null);
  const arabicTextId = useId();
  const compactDescriptionId = useId();
  const audioOptionsId = useId();
  const controllerRef = useRef(controller);
  controllerRef.current = controller;
  const timingRef = useRef({ currentTime: state.currentTime, duration: state.duration });
  timingRef.current = { currentTime: state.currentTime, duration: state.duration };

  useEffect(() => {
    if (readingTextRef.current) readingTextRef.current.scrollTop = 0;
  }, [currentEntry?.entryId]);

  useEffect(() => {
    // Only on the way in: opening the Mushaf while a surah plays should fold
    // the player away, but closing it must not reopen what the reader folded.
    if (coversReading && !wasCoveringReading.current) setIsMinimized(true);
    wasCoveringReading.current = coversReading;
  }, [coversReading, setIsMinimized]);

  useEffect(() => {
    // Recovery actions must never be hidden behind the compact player.
    if (state.status === "error") {
      setCompactOptionsOpen(false);
      setIsMinimized(false);
      setFocusMode(false);
    }
  }, [state.status, setIsMinimized]);

  const jumpSeconds = useCallback((delta: number) => {
    const { duration } = timingRef.current;
    const currentTime = controllerRef.current.getPlaybackTime?.() ?? timingRef.current.currentTime;
    controllerRef.current.seek(Math.max(0, Math.min(currentTime + delta, duration || 0)));
  }, []);

  const handleTimelineKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      if (event.key === "PageUp" || event.key === "PageDown") {
        event.preventDefault();
        event.stopPropagation();
        jumpSeconds(event.key === "PageUp" ? LARGE_SEEK_SECONDS : -LARGE_SEEK_SECONDS);
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        event.stopPropagation();
        const isForward = event.key === (direction === "rtl" ? "ArrowLeft" : "ArrowRight");
        jumpSeconds(isForward ? 5 : -5);
        return;
      }
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        event.stopPropagation();
        jumpSeconds(event.key === "ArrowUp" ? 5 : -5);
        return;
      }
      if (event.key === "Home") {
        event.preventDefault();
        event.stopPropagation();
        controllerRef.current.seek(0);
        return;
      }
      if (event.key === "End") {
        event.preventDefault();
        event.stopPropagation();
        controllerRef.current.seek(timingRef.current.duration || 0);
      }
    },
    [jumpSeconds, direction],
  );

  useEffect(() => {
    const handleWindowKeyDown = (e: globalThis.KeyboardEvent) => {
      if (!isMinimized || document.querySelector("[role=dialog], [role=menu], [role=listbox]")) return;

      const activeElement = document.activeElement as HTMLElement | null;
      if (activeElement?.closest("button, a[href], input, textarea, select, [contenteditable='true'], [role='button']"))
        return;

      if (e.key === " ") {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (state.status === "playing") controllerRef.current.pause();
        else controllerRef.current.play();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        e.stopImmediatePropagation();
        jumpSeconds(direction === "rtl" ? 5 : -5);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        e.stopImmediatePropagation();
        jumpSeconds(direction === "rtl" ? -5 : 5);
      }
    };
    window.addEventListener("keydown", handleWindowKeyDown, true);
    return () => window.removeEventListener("keydown", handleWindowKeyDown, true);
  }, [isMinimized, jumpSeconds, state.status, direction]);

  const currentVoiceId = state.currentVoiceId ?? currentEntry?.defaultVoiceId;
  const zikrArabicText = currentEntry
    ? currentEntry.arabicText?.trim()
      ? currentEntry.arabicText
      : currentEntry.titleArabic
    : "";
  const isEnglishMode = language === "en" || currentVoiceId === "english-george";
  const englishFirst =
    (language === "en" || currentVoiceId === "english-george") && Boolean(currentEntry?.translation?.trim());
  const spokenLanguage = currentVoiceId === "english-george" ? "en" : "ar";
  const spokenText = spokenLanguage === "en" ? (currentEntry?.translation ?? "") : zikrArabicText;
  const {
    timing: listeningTiming,
    loading: listeningTimingLoading,
    retry: retryListeningTiming,
  } = useListeningTimingState(
    currentEntry?.contentKind === "quran" ? null : currentSegment,
    spokenText,
    spokenLanguage,
  );
  const showArabic =
    arabicVisibility === "show" || (arabicVisibility === "auto" && spokenLanguage === "ar" && Boolean(listeningTiming));
  const liveListeningCue = useListeningWordCue(
    listeningTiming,
    state.currentTime,
    state.status === "playing",
    controller.getPlaybackTime,
  );
  const listeningCue = showListeningWords ? liveListeningCue : null;
  const [followListeningText, setFollowListeningText] = useListeningTextFollowing(
    readingTextRef,
    listeningCue,
    `${currentSegment?.variantId ?? ""}:${currentSegment?.sha256 ?? ""}`,
    !isMinimized && Boolean(readingTextNode),
  );

  const [, setWaveformRevision] = useState(0);
  useEffect(() => {
    let active = true;
    void loadAudioWaveform(currentSegment).then((value) => {
      if (active && value) setWaveformRevision((revision) => revision + 1);
    });
    return () => {
      active = false;
    };
  }, [currentSegment]);

  if (!state.plan || !currentEntry) return null;

  const hasExcerpt = Boolean(MUSHAF_EXCERPTS[currentEntry.canonicalKey]);
  const ArabicTextTag = hasExcerpt ? "div" : "p";

  const isPlaying = state.status === "playing";
  const navigation = controller.surahNavigation;
  const trackIndex = navigation?.index ?? state.entryIndex;
  const totalTracks = navigation?.tracks.length ?? state.plan.entries.length;
  const queuePosition = `${formatNumerals(trackIndex + 1, language)} / ${formatNumerals(totalTracks, language)}`;
  const embeddedRepetitions = currentEntry.embeddedRepetitions ?? 1;
  const currentRepetition =
    embeddedRepetitions > 1
      ? Math.min(currentEntry.prescribedRepetitions, (state.repetitionIndex + 1) * embeddedRepetitions)
      : state.repetitionIndex + 1;
  const totalRepetitions = embeddedRepetitions > 1 ? currentEntry.prescribedRepetitions : currentEntry.repetitions;
  const repetitionProgress =
    currentEntry.repetitions > 1 && totalRepetitions > 1
      ? `${formatNumerals(currentRepetition, language)} / ${formatNumerals(totalRepetitions, language)}`
      : null;
  const title = language === "ar" ? currentEntry.titleArabic : currentEntry.titleEnglish;
  const activeVoiceId = state.currentVoiceId ?? currentEntry.defaultVoiceId;
  const displayedVoiceId = activeVoiceId;
  const reciterDisplayName =
    (displayedVoiceId === "english-george" ? t(language, "audioPlayer.englishVoiceShort") : null) ??
    getAudioVoiceName(displayedVoiceId, language) ??
    currentEntry.segmentsByVoice[displayedVoiceId]?.[0]?.voiceName ??
    currentSegment?.voiceName ??
    displayedVoiceId;
  const mainVoices = currentEntry.contentKind === "quran" ? [] : getAudioVoices(language);
  const mainVoiceIds = new Set(mainVoices.map((voice) => voice.id));
  const extraVoiceIds = Array.from(new Set([activeVoiceId, ...currentEntry.availableVoiceIds])).filter(
    (id) => Boolean(id) && !mainVoiceIds.has(id),
  );
  const reciterOptions = [
    ...mainVoices.map((voice) => ({
      id: voice.id,
      label: language === "ar" ? voice.nameArabic : voice.nameEnglish,
      disabled: !currentEntry.availableVoiceIds.includes(voice.id),
    })),
    ...extraVoiceIds.map((id) => ({
      id,
      label:
        getAudioVoiceName(id, language) ??
        currentEntry.segmentsByVoice[id]?.[0]?.voiceName ??
        (id === activeVoiceId ? currentSegment?.voiceName : undefined) ??
        id,
      disabled: false,
    })),
  ].filter((option) => !option.disabled);

  const desktopVolume = hasRoomBesideReading && (
    <div className="audio-desktop-volume" data-testid="audio-desktop-volume">
      <AudioVolumeControl controller={controller} language={language} />
    </div>
  );

  const liveMessage =
    state.status === "error"
      ? ""
      : state.announcement === "sleep-timer-ended"
        ? t(language, "listening.sleepEnded")
        : state.announcement === "entry-completed"
          ? t(
              language,
              currentEntry.contentKind === "quran" ? "audioPlayer.recordingCompleted" : "audioPlayer.entryCompleted",
            )
          : state.announcement === "queue-completed"
            ? t(language, "audioPlayer.queueCompleted")
            : state.announcement === "repetition-completed"
              ? t(language, "audioPlayer.repetitionCompleted")
              : state.announcement === "track-changed"
                ? `${t(language, "audioPlayer.trackChanged")}: ${title} · ${reciterDisplayName}`
                : "";

  const repeatEnabled = currentEntry.playbackMode === "repeat-prescribed-count" || currentEntry.repetitions > 1;
  const canRepeat = currentEntry.supportedModes.includes("repeat-prescribed-count");
  const positionChip = totalTracks > 1 ? `${t(language, "audioPlayer.track")} ${queuePosition}` : null;
  const repeatLabel = t(language, "audioPlayer.repeatPrescribed", {
    count: formatNumerals(currentEntry.prescribedRepetitions, language),
  });

  const activeSettings = [
    state.playbackRate !== 1 ? `${formatNumerals(state.playbackRate, language)}×` : null,
    repeatEnabled && repetitionProgress ? `${t(language, "audioPlayer.repetitionChip")} ${repetitionProgress}` : null,
    controller.sleepDeadline
      ? t(language, "listening.sleepAt", {
          time: new Intl.DateTimeFormat(language, {
            hour: "numeric",
            minute: "2-digit",
          }).format(controller.sleepDeadline),
        })
      : null,
  ].filter(Boolean);
  const renderActiveSettings = () =>
    activeSettings.length ? (
      <p className="audio-active-settings" data-testid="audio-active-settings">
        {activeSettings.join(" · ")}
      </p>
    ) : null;

  const recovery = state.status === "error" && (
    <div className="mt-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-3" role="alert">
      <p className="text-label font-semibold text-destructive">{getErrorMessage(state.error?.code, language)}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={controller.retry}
          className={`min-h-11 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground ${ACTION_FOCUS}`}
        >
          {t(language, "audioPlayer.retry")}
        </button>
        <button
          type="button"
          onClick={controller.skip}
          className={`min-h-11 rounded-xl border border-border px-4 text-xs font-bold text-foreground ${ACTION_FOCUS}`}
        >
          {t(language, "audioPlayer.skip")}
        </button>
        <button
          type="button"
          onClick={controller.stop}
          className={`min-h-11 rounded-xl border border-destructive/40 px-4 text-xs font-bold text-destructive ${ACTION_FOCUS}`}
        >
          {t(language, "audioPlayer.stop")}
        </button>
      </div>
    </div>
  );
  const canonicalListening = Boolean(
    currentEntry.contentKind === "quran" && currentEntry.quranRange && currentEntry.mushafPages?.length,
  );
  const renderTransport = (compact: boolean) => {
    const showTracks = compact ? totalTracks > 1 : true;
    const playLabel = t(language, isPlaying ? "audioPlayer.pause" : "audioPlayer.play");
    const canSeek = Number.isFinite(state.duration) && state.duration > 0;
    return (
      <div
        className={compact ? "audio-compact-transport" : "audio-expanded-transport"}
        data-tracks={totalTracks > 1 ? "multiple" : "single"}
        dir={direction}
      >
        {showTracks && (
          <TransportButton
            label={t(language, "audioPlayer.previousShort")}
            ariaLabel={t(language, navigation ? "audioPlayer.previousSurah" : "audioPlayer.previous")}
            onClick={controller.previous}
            disabled={trackIndex === 0 || navigation?.pendingIndex != null}
          >
            {/* data-rtl-flip mirrors the directional arrow in RTL context */}
            <SkipBack size={20} aria-hidden="true" data-rtl-flip />
          </TransportButton>
        )}

        {!compact && (
          <TransportButton
            label={t(language, "audioPlayer.back10Short")}
            ariaLabel={t(language, "audioPlayer.jumpBack10")}
            onClick={() => jumpSeconds(-10)}
            disabled={!canSeek}
          >
            <AudioSeekIcon language={language} />
          </TransportButton>
        )}

        <AudioPlayButton
          state={isPlaying ? "pause" : "play"}
          compact={compact}
          label={playLabel}
          onClick={isPlaying ? controller.pause : controller.play}
        />

        {!compact && (
          <TransportButton
            label={t(language, "audioPlayer.forward10Short")}
            ariaLabel={t(language, "audioPlayer.jumpForward10")}
            onClick={() => jumpSeconds(10)}
            disabled={!canSeek}
          >
            <AudioSeekIcon language={language} forward />
          </TransportButton>
        )}

        {showTracks && (
          <TransportButton
            label={t(language, "audioPlayer.nextShort")}
            ariaLabel={t(language, navigation ? "audioPlayer.nextSurah" : "audioPlayer.next")}
            onClick={controller.next}
            disabled={trackIndex === totalTracks - 1 || navigation?.pendingIndex != null}
          >
            {/* data-rtl-flip mirrors the directional arrow in RTL context */}
            <SkipForward size={20} aria-hidden="true" data-rtl-flip />
          </TransportButton>
        )}
      </div>
    );
  };
  const renderCompact = () => (
    <motion.section
      ref={compactRootRef}
      initial={motionReduced ? false : { opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={shellTransition}
      onAnimationComplete={() => reserveClearanceRef.current?.()}
      role="region"
      aria-label={t(language, "audioPlayer.region")}
      aria-describedby={compactDescriptionId}
      dir={direction}
      data-variant="compact"
      data-material-surface={dockedInReader || counterHostRef ? undefined : ""}
      data-reading-overlay={readingOverlay ? "true" : undefined}
      data-player-hidden={readingOverlay && readingDockHidden ? "true" : undefined}
      style={{ insetInlineStart: readingOverlay && readingDockHidden ? "auto" : undefined }}
      onClick={(event) => {
        event.stopPropagation();
      }}
      onTouchStart={(event) => event.stopPropagation()}
      onTouchMove={(event) => event.stopPropagation()}
      onTouchEnd={(event) => event.stopPropagation()}
      className={
        dockedInReader
          ? "floating-audio-player floating-audio-player--compact floating-audio-player--docked w-full"
          : `floating-audio-player floating-audio-player--compact fixed z-40 rounded-2xl border border-border bg-card shadow-sm overflow-hidden ${overReadingSurface ? "floating-audio-player--reading" : ""}`
      }
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>
      {counterHostRef && <div ref={counterHostRef} className="reader-floating-counter-host" />}
      {readingOverlay && readingDockHidden ? (
        <button
          type="button"
          ref={showDockRef}
          className={`flex min-h-11 items-center gap-2 rounded-full bg-card px-4 text-sm font-semibold text-foreground ${ACTION_FOCUS}`}
          aria-expanded={false}
          aria-label={t(language, "audioPlayer.showPlayer")}
          onClick={() => {
            setReadingDockHidden(false);
            requestAnimationFrame(() => hideDockRef.current?.focus());
          }}
        >
          <Headphones size={18} aria-hidden="true" />
          <span>{t(language, "audioPlayer.showPlayer")}</span>
          <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          <span className="text-muted-foreground">
            {t(
              language,
              state.status === "loading"
                ? "audioPlayer.loading"
                : state.status === "buffering"
                  ? "audioPlayer.buffering"
                  : isPlaying
                    ? "audioPlayer.playing"
                    : "audioPlayer.paused",
            )}
          </span>
        </button>
      ) : (
        <div
          data-player-form="collapsed"
          className={`audio-compact-card relative w-full ${dockedInReader ? "mx-auto rounded-2xl border border-border bg-card shadow-sm overflow-hidden" : ""}`}
        >
          <div className="audio-compact-layout">
            <div className="audio-compact-row">
              <div className="audio-compact-header">
                <button
                  type="button"
                  onClick={() => {
                    controller.stop();
                    onClose?.();
                  }}
                  aria-label={t(language, "audioPlayer.stop")}
                  title={t(language, "audioPlayer.stop")}
                  className={`audio-compact-stop ${AUDIO_ICON_ACTION}`}
                >
                  <X size={20} aria-hidden="true" />
                </button>
                <div className="audio-compact-context flex min-w-0 items-center text-start">
                  <motion.span
                    key={currentEntry.entryId}
                    initial={motionReduced ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={trackMetaTransition}
                    className="audio-compact-names min-w-0"
                  >
                    <span
                      data-testid="audio-compact-title"
                      title={title}
                      className="audio-track-title block text-label font-bold text-foreground"
                    >
                      {title}
                    </span>
                    <span className="audio-compact-meta flex min-w-0 flex-wrap items-center gap-x-2 text-xs font-semibold text-muted-foreground">
                      <span className="audio-compact-voice" title={reciterDisplayName}>
                        {reciterDisplayName}
                      </span>
                    </span>
                  </motion.span>
                </div>
                <div className="audio-compact-actions">
                  {readingOverlay && (
                    <button
                      type="button"
                      ref={hideDockRef}
                      className={`audio-compact-hide audio-named-action ${AUDIO_CHROME_ACTION}`}
                      aria-label={t(language, "audioPlayer.hidePlayer")}
                      title={t(language, "audioPlayer.hideKeepsPlaying")}
                      onClick={() => {
                        setReadingDockHidden(true);
                        requestAnimationFrame(() => showDockRef.current?.focus());
                      }}
                    >
                      <EyeOff size={18} aria-hidden="true" />
                      <span>{t(language, "audioPlayer.hideShort")}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    ref={compactOptionsRef}
                    data-testid="compact-audio-options"
                    aria-label={t(language, "audioPlayer.options")}
                    title={t(language, "audioPlayer.options")}
                    aria-haspopup="dialog"
                    aria-expanded={compactOptionsOpen}
                    onClick={(event) => {
                      event.currentTarget.focus({ preventScroll: true });
                      setMenuTab("options");
                      setCompactOptionsOpen(true);
                    }}
                    className={`audio-compact-options audio-named-action ${AUDIO_CHROME_ACTION}`}
                  >
                    <SlidersHorizontal size={18} aria-hidden="true" />
                    <span>{t(language, "audioPlayer.optionsShort")}</span>
                  </button>
                  <button
                    type="button"
                    ref={expandButtonRef}
                    data-testid="reader-audio-expand"
                    onClick={() => setIsMinimized(false)}
                    aria-label={`${t(language, "audioPlayer.expand")}: ${title} · ${reciterDisplayName}`}
                    title={t(language, "audioPlayer.expand")}
                    aria-expanded={false}
                    className={`audio-compact-expand audio-named-action ${AUDIO_CHROME_ACTION}`}
                  >
                    <ChevronUp size={18} aria-hidden="true" />
                    <span>{t(language, "audioPlayer.openShort")}</span>
                  </button>
                </div>
              </div>
              {renderTransport(true)}
              {desktopVolume}
            </div>
            <span id={compactDescriptionId} className="sr-only">
              {title} · {reciterDisplayName} · {positionChip}
            </span>
            <AudioTimeline
              compact={true}
              language={language}
              direction={direction}
              duration={state.duration}
              currentTime={state.currentTime}
              seek={controller.seek}
              onKeyDown={handleTimelineKeyDown}
            />
            {renderActiveSettings()}
            <AudioTrackNotice controller={controller} language={language} />
            {recovery}
          </div>
        </div>
      )}
    </motion.section>
  );

  const listeningDesk = canonicalListening && state.plan.entries.length === 1 && !focusMode;
  const wordEmphasisControl = (
    <AudioWordEmphasisControl language={language} value={wordEmphasis} onChange={setWordEmphasis} />
  );
  const readingSizeControl =
    currentEntry.contentKind === "quran" ? (
      <MushafMagnificationControl
        reading
        language={language}
        value={pageMagnification}
        onChange={setPageMagnification}
      />
    ) : null;
  const renderFocusToggle = (inFooter = false) => (
    <button
      type="button"
      ref={inFooter ? focusExitRef : focusEntryRef}
      data-card-action
      data-testid="audio-focus-toggle"
      aria-pressed={focusMode}
      aria-label={t(language, focusMode ? "reader.exitFocus" : "reader.enterFocus")}
      title={t(language, focusMode ? "reader.exitFocus" : "reader.enterFocus")}
      onClick={() => {
        if (!focusMode) {
          focusOpenedFromOptions.current = optionsOpen;
          enteringFocus.current = optionsOpen;
        }
        setOptionsOpen(false);
        setFocusMode(!focusMode);
      }}
      className={`audio-focus-toggle surface-control-finish flex min-h-11 items-center justify-center gap-2 rounded-full border border-border-control bg-card px-3 text-sm font-semibold text-foreground ${ACTION_FOCUS}`}
    >
      {focusMode ? (
        <Minimize size={20} className="control-cue" aria-hidden="true" />
      ) : (
        <Maximize size={20} className="control-cue" aria-hidden="true" />
      )}
      <span className="audio-context-label">
        {t(language, focusMode ? "reader.exitFocusShort" : "reader.focusShort")}
      </span>
    </button>
  );
  const lockToggle = (
    <button
      type="button"
      data-card-action
      data-testid="audio-lock-controls"
      aria-label={t(language, "audioPlayer.lockControls")}
      title={t(language, "audioPlayer.lockControls")}
      onClick={(event) => {
        lockReturnRef.current = optionsOpen ? optionsTrigger.current : event.currentTarget;
        lockingControls.current = true;
        setOptionsOpen(false);
        setControlsLocked(true);
      }}
      className={`audio-lock-toggle surface-control-finish inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-border-control bg-card px-3 text-sm font-semibold text-foreground ${ACTION_FOCUS}`}
    >
      <Lock size={18} className="control-cue" aria-hidden="true" />
      <span className="audio-context-label">{t(language, "audioPlayer.lockShort")}</span>
    </button>
  );
  const closeCompactOptions = () => {
    setSpeedMenuOpen(false);
    setCompactOptionsOpen(false);
  };

  const renderAudioOptionsBody = (compact: boolean) => {
    const close = compact ? closeCompactOptions : () => setOptionsOpen(false);
    return (
      <div
        className="audio-options-context contents"
        data-reader-category={canonicalListening ? undefined : state.plan?.context.category}
      >
        <div className="audio-options-heading flex shrink-0 items-center justify-between border-b border-border/60">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <SlidersHorizontal size={15} aria-hidden="true" />
            </div>
            <span className="line-clamp-2 [overflow-wrap:anywhere] text-sm font-bold text-foreground">{title}</span>
            <span className="text-xs text-muted-foreground">{reciterDisplayName}</span>
          </div>
          <button
            type="button"
            ref={compact ? compactOptionsCloseRef : undefined}
            aria-label={t(language, "common.close")}
            title={t(language, "common.close")}
            onClick={close}
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring transition-colors duration-fast active:scale-95 cursor-pointer"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <TabList
          value={menuTab}
          onChange={setMenuTab}
          direction={direction}
          idPrefix={audioOptionsId}
          aria-label={t(language, "audioPlayer.options")}
          className="audio-menu-tabs"
          itemClassName={(selected) =>
            `min-h-11 flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${selected ? "bg-muted text-foreground" : "text-muted-foreground"}`
          }
          tabs={[
            { value: "tracks", label: t(language, "listening.queueShort") },
            { value: "options", label: t(language, "audioPlayer.playbackTab") },
          ]}
        />
        <div
          {...tabPanelProps(audioOptionsId, "tracks")}
          hidden={menuTab !== "tracks"}
          className="audio-menu-track-panel"
        >
          <ListeningQueueContent
            controller={controller}
            language={language}
            onSelect={close}
            active={menuTab === "tracks"}
          />
        </div>
        <div
          {...tabPanelProps(audioOptionsId, "options")}
          hidden={menuTab !== "options"}
          className="audio-options-scroll"
        >
          {!compact && !hasRoomBesideReading && (
            <div className="audio-reading-view-slot audio-reading-view-menu" ref={setReadingViewHost} />
          )}
          <AudioOptionToggle
            label={t(language, "listening.autoContinue")}
            checked={controller.autoAdvance}
            onChange={() => controller.setAutoAdvance(!controller.autoAdvance)}
            switchRole
          />
          {(canRepeat || repetitionProgress) && (
            <div>
              <AudioOptionToggle
                label={repeatLabel}
                checked={repeatEnabled}
                onChange={() => controller.setPlaybackMode(repeatEnabled ? "play-once" : "repeat-prescribed-count")}
              />
              {repetitionProgress && (
                <p data-testid="audio-repetition-progress" className="text-xs text-muted-foreground">
                  {repetitionProgress}
                </p>
              )}
            </div>
          )}

          <div className="audio-options-section">
            <div className={AUDIO_OPTION_GROUP}>
              <div className="audio-reciter-field audio-option-field">
                <AccessibleCombobox
                  id="audio-reciter-select"
                  className="audio-reciter-picker"
                  label={t(language, "audioPlayer.voice")}
                  options={reciterOptions}
                  value={displayedVoiceId}
                  onChange={(value) => controller.setVoice(String(value))}
                  searchPlaceholder={t(language, "audioPlayer.searchReciter")}
                  direction={direction}
                  language={language}
                />
                {language === "en" && (
                  <span className="text-micro text-muted-foreground px-1">
                    {t(
                      language,
                      currentVoiceId === "english-george"
                        ? "audioPlayer.englishRecording"
                        : "audioPlayer.arabicRecording",
                    )}
                  </span>
                )}
              </div>

              <div className="audio-options-pair">
                <div className="audio-options-row audio-expanded-speed flex min-h-11 items-center justify-between gap-2 py-1.5">
                  <span className="text-sm font-medium text-foreground">{t(language, "audioPlayer.speedShort")}</span>
                  <Select
                    open={speedMenuOpen}
                    onOpenChange={setSpeedMenuOpen}
                    value={String(state.playbackRate)}
                    onValueChange={(value) => controller.setPlaybackRate(Number(value))}
                    dir={direction}
                  >
                    <SelectTrigger
                      size="sm"
                      aria-label={`${t(language, "audioPlayer.speedShort")}: ${formatNumerals(state.playbackRate, language)}×`}
                      className={`audio-speed-select w-auto min-h-11 gap-2 rounded-xl border border-border bg-card px-3 text-xs font-bold text-foreground shadow-2xs hover:bg-muted ${ACTION_FOCUS}`}
                    >
                      <SelectValue>
                        <bdi dir="ltr">{formatNumerals(state.playbackRate, language)}×</bdi>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent
                      data-audio-options-child=""
                      className="audio-option-list"
                      onEscapeKeyDown={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setSpeedMenuOpen(false);
                      }}
                    >
                      {PLAYBACK_RATES.map((rate) => (
                        <SelectItem key={rate} value={String(rate)}>
                          <span dir="ltr">{formatNumerals(rate, language)}×</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <AudioVolumeControl controller={controller} language={language} labelled />
              </div>
            </div>
          </div>
          {controller.setSleepTimer && (
            <div className="audio-sleep-setting audio-option-field">
              <label id="audio-sleep-label" className="text-sm font-semibold">
                <Clock size={16} className="audio-option-icon" aria-hidden="true" />
                {t(language, "listening.sleep")}
              </label>
              <Select
                value={controller.sleepDeadline ? "active" : "off"}
                onValueChange={(value) => {
                  if (value !== "active") controller.setSleepTimer?.(value === "off" ? null : Number(value));
                }}
                dir={direction}
              >
                <SelectTrigger aria-labelledby="audio-sleep-label" className="w-full min-h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent data-audio-options-child="" className="audio-option-list">
                  {controller.sleepDeadline && (
                    <SelectItem value="active">
                      {t(language, "listening.sleepAt", {
                        time: new Intl.DateTimeFormat(language, {
                          hour: "numeric",
                          minute: "2-digit",
                        }).format(controller.sleepDeadline),
                      })}
                    </SelectItem>
                  )}
                  <SelectItem value="off">{t(language, "listening.sleepOff")}</SelectItem>
                  {[15, 30, 60].map((minutes) => (
                    <SelectItem key={minutes} value={String(minutes)}>
                      {t(language, "listening.minutes", { minutes: formatNumerals(minutes, language) })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {!compact && (
            <details className="audio-options-section audio-reading-options">
              <summary
                className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-xl text-sm font-semibold ${ACTION_FOCUS}`}
              >
                {t(language, "mushaf.readingSettings")}
                <ChevronDown size={16} aria-hidden="true" />
              </summary>
              {currentEntry.quranRange && currentEntry.mushafPages?.length ? (
                <div ref={setQuranPreferencesHost} className="audio-quran-preferences" />
              ) : null}

              {!canonicalListening && (
                <ListeningReadingPreferences
                  language={language}
                  tracking={
                    listeningTiming ? (
                      <>
                        <AudioOptionToggle
                          label={t(language, "quranListening.followText")}
                          hint={t(language, "audioPlayer.followTextHint")}
                          checked={followListeningText}
                          onChange={() => setFollowListeningText((value) => !value)}
                        />
                        <AudioOptionToggle
                          label={t(language, "quranListening.words")}
                          hint={t(language, "audioPlayer.highlightWordsHint")}
                          checked={showListeningWords}
                          onChange={() => setShowListeningWords((value) => !value)}
                        />
                      </>
                    ) : null
                  }
                  emphasis={wordEmphasisControl}
                  size={readingSizeControl}
                  details={
                    <ListeningTimingDetails
                      language={language}
                      available={Boolean(listeningTiming)}
                      loading={listeningTimingLoading}
                      estimated={listeningTiming?.reviewStatus === "owner-preview"}
                      onRetry={retryListeningTiming}
                    />
                  }
                />
              )}
              <div className={AUDIO_OPTION_GROUP}>
                {englishFirst && (
                  <button
                    type="button"
                    aria-expanded={showArabic}
                    aria-controls={arabicTextId}
                    onClick={() => setArabicVisibility(showArabic ? "hide" : "show")}
                    className={`audio-options-row flex min-h-11 items-center justify-between gap-3 px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted/70 ${ACTION_FOCUS} transition-colors cursor-pointer`}
                  >
                    <span>{t(language, showArabic ? "audioPlayer.hideArabic" : "audioPlayer.showArabic")}</span>
                    {showArabic ? (
                      <ChevronUp size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                    ) : (
                      <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                    )}
                  </button>
                )}
              </div>
            </details>
          )}

          {!compact && optionsOpen && (
            <div className="audio-menu-secondary-actions">
              {renderFocusToggle()}
              {lockToggle}
            </div>
          )}
          <details className="audio-options-help text-sm text-foreground">
            <summary
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-xl font-semibold ${ACTION_FOCUS}`}
            >
              {t(language, "audioPlayer.playbackHelp")}
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            {controller.setSleepTimer && (
              <p className="audio-sleep-note text-xs text-muted-foreground">{t(language, "listening.sleepHelp")}</p>
            )}
            <h3 className="pt-3 font-semibold">{t(language, "audioPlayer.pinningHelp")}</h3>
            <p className="text-muted-foreground">{t(language, "audioPlayer.pinningHint")}</p>
            <a
              className="flex min-h-11 items-center underline"
              href="https://support.google.com/android/answer/9455138"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t(language, "audioPlayer.androidPinning")}
            </a>
            <a
              className="flex min-h-11 items-center underline"
              href="https://support.apple.com/guide/iphone/iph7fad0d10/ios"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t(language, "audioPlayer.guidedAccess")}
            </a>
          </details>
        </div>
      </div>
    );
  };

  if (isMinimized) {
    return (
      <>
        {dockedInReader && dockSlots?.counter && (
          <div className="reader-temporary-counter" dir={direction} data-testid="reader-temporary-counter">
            {dockSlots.counter}
          </div>
        )}
        {renderCompact()}
        <Modal
          open={compactOptionsOpen}
          onClose={closeCompactOptions}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            compactOptionsCloseRef.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            compactOptionsRef.current?.focus({ preventScroll: true });
          }}
          title={t(language, "audioPlayer.options")}
          direction={direction}
          language={language}
          testId="compact-audio-options-modal"
          maxWidthClassName="max-w-md"
          className="audio-options-menu audio-compact-options-modal"
          protectedSurface
          showCloseButton={false}
        >
          {compactOptionsOpen && renderAudioOptionsBody(true)}
        </Modal>
      </>
    );
  }

  const expandedTimeline = (
    <>
      {hasRoomBesideReading && <div className="audio-reading-view-slot" ref={setReadingViewHost} />}
      <AudioTimeline
        compact={false}
        language={language}
        direction={direction}
        duration={state.duration}
        currentTime={state.currentTime}
        seek={controller.seek}
        onKeyDown={handleTimelineKeyDown}
        peaks={getAudioWaveform(currentSegment)}
      />
    </>
  );

  return (
    <AudioPlayerSurface
      readingTheme={canonicalListening ? mushafTheme : undefined}
      category={state.plan.context.category}
      fullScreen={focusMode}
      dockedInReader={dockedInReader}
      onCollapse={() => (focusMode ? setFocusMode(false) : setIsMinimized(true))}
    >
      <motion.section
        initial={motionReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={shellTransition}
        role="region"
        aria-label={t(language, "audioPlayer.region")}
        dir={direction}
        data-variant="expanded"
        data-word-emphasis={wordEmphasis}
        data-listening-focus={focusMode || undefined}
        data-listening-desk={listeningDesk || undefined}
        data-canonical-listening={canonicalListening || undefined}
        onKeyDown={(event) => {
          event.stopPropagation();
          const viewport = readingTextRef.current;
          if (
            viewport &&
            event.target === viewport &&
            !event.altKey &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.shiftKey &&
            ["Home", "End"].includes(event.key)
          ) {
            event.preventDefault();
            // Pausing follow can reveal footer recovery controls and shrink
            // this viewport. Scroll against its committed size, not the old one.
            flushSync(() => setFollowListeningText(false));
            viewport.scrollTo({ top: event.key === "Home" ? 0 : viewport.scrollHeight, behavior: "instant" });
          }
        }}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        className={`floating-audio-player--expanded flex h-full min-h-0 flex-col ${dockedInReader ? "floating-audio-player--docked" : ""}`}
      >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveMessage}
        </div>

        {controlsLocked && (
          <AudioControlLock
            language={language}
            returnFocusRef={lockReturnRef}
            onUnlock={() => {
              lockingControls.current = false;
              setControlsLocked(false);
            }}
          />
        )}
        <motion.div
          initial={motionReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shellTransition}
          className="audio-expanded-layout"
        >
          <div
            ref={setListeningStage}
            className="audio-expanded-stage"
            data-listening-overlays={useListeningOverlays || undefined}
            data-listening-chrome-hidden={hideListeningChrome || undefined}
          >
            {/* Metadata stays still while the complete reviewed text scrolls independently. */}
            <div className="audio-expanded-reading relative flex min-h-0 flex-col overflow-hidden">
              <div className="flex min-h-0 flex-1 flex-col items-center">
                {!focusMode && (
                  <div
                    ref={listeningTop}
                    className="audio-listening-overlay-top"
                    {...(hideListeningChrome ? { inert: "" } : {})}
                    aria-hidden={hideListeningChrome || undefined}
                  >
                    {/* Minimize and close retain the same logical edges in both player sizes. */}
                    <div
                      className="audio-expanded-header audio-reading-header relative grid shrink-0 items-center"
                      data-audio-reference-header=""
                    >
                      <div className="audio-reading-start-actions">
                        <button
                          type="button"
                          onClick={() => {
                            controller.stop();
                            onClose?.();
                          }}
                          aria-label={t(language, "audioPlayer.stop")}
                          title={t(language, "audioPlayer.stop")}
                          className={`audio-header-stop ${AUDIO_CHROME_ACTION}`}
                        >
                          <X size={20} aria-hidden="true" />
                        </button>
                        <>
                          {renderFocusToggle()}
                          {lockToggle}
                          <AudioVolumeControl controller={controller} language={language} />
                        </>
                      </div>
                      <div className="audio-expanded-identity" data-testid="audio-expanded-identity">
                        <div className="audio-expanded-options">
                          <span className="audio-header-names">
                            <span className="audio-track-title audio-desk-title" title={title}>
                              {title}
                            </span>
                            <span className="audio-header-reciter" title={reciterDisplayName}>
                              {reciterDisplayName}
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="audio-expanded-end-actions">
                        <div className="audio-expanded-options-slot" ref={setAudioOptionsHost} />
                        <button
                          ref={collapseButtonRef}
                          data-audio-initial-focus
                          type="button"
                          onClick={() => setIsMinimized(true)}
                          aria-label={t(language, "audioPlayer.collapse")}
                          title={t(language, "audioPlayer.collapse")}
                          className={`audio-named-action audio-minimize ${AUDIO_CHROME_ACTION}`}
                        >
                          <ChevronDown size={20} aria-hidden="true" />
                          <span>{t(language, "audioPlayer.minimizeShort")}</span>
                        </button>
                      </div>
                    </div>
                    <div className="audio-narrow-seek">{!wideSeek && expandedTimeline}</div>
                  </div>
                )}
                {/* A native toggle provides keyboard access alongside the blank-space pointer shortcut. */}
                {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
                <div
                  ref={bindReadingText}
                  // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Native text region must be keyboard-scrollable.
                  tabIndex={0}
                  role="region"
                  aria-label={t(language, "audioPlayer.nowPlaying")}
                  onClick={(event) => {
                    if (canHideListeningChrome && event.target === event.currentTarget)
                      setListeningChromeHidden((hidden) => !hidden);
                  }}
                  className="audio-expanded-text mt-2 flex min-h-0 w-full flex-1 flex-col items-center overflow-y-auto overscroll-contain px-4 py-1 sm:px-8 select-text focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring"
                  style={{
                    scrollbarGutter: "stable both-edges",
                    paddingBlockStart: canonicalListening && !useListeningOverlays ? 0 : undefined,
                  }}
                >
                  {canonicalListening ? (
                    <Suspense fallback={<p role="status">{t(language, "quranListening.loading")}</p>}>
                      <QuranListeningReader
                        key={currentEntry.entryId}
                        readingViewHost={readingViewHost}
                        recoveryHost={listeningRecoveryHost}
                        statusHost={timingStatusHost}
                        preferencesHost={quranPreferencesHost}
                        wordEmphasisControl={wordEmphasisControl}
                        readingSizeControl={readingSizeControl}
                        entry={currentEntry}
                        chromeHidden={hideListeningChrome}
                        segment={controller.currentSegment}
                        currentTime={state.currentTime}
                        playing={state.status === "playing"}
                        readTime={state.status === "loading" ? undefined : controller.getPlaybackTime}
                        theme={mushafTheme}
                        textScale={mushafTextScale}
                        magnification={pageMagnification}
                        language={language}
                        textSize={textSize}
                      />
                    </Suspense>
                  ) : (
                    <ReadingTextTransition
                      entryId={currentEntry.entryId}
                      index={state.entryIndex}
                      direction={direction}
                      reduceMotion={Boolean(motionReduced)}
                      className={`w-full max-w-2xl shrink-0 py-2 text-center`}
                    >
                      <div className="flex w-full flex-col items-center justify-center">
                        {englishFirst && (
                          <>
                            <p
                              data-testid="audio-player-zikr-text"
                              className="w-full text-center text-lg sm:text-xl leading-relaxed text-foreground"
                              dir="ltr"
                              lang="en"
                            >
                              <ListeningWordText
                                text={currentEntry.translation ?? ""}
                                cue={spokenLanguage === "en" ? listeningCue : null}
                              />
                            </p>
                          </>
                        )}
                        {language === "en" && !englishFirst && (
                          <p className="mb-2 text-sm leading-relaxed text-muted-foreground" lang="en" dir="ltr">
                            {t(language, "audioPlayer.translationUnavailable")}
                          </p>
                        )}

                        <ArabicTextTag
                          id={arabicTextId}
                          hidden={englishFirst && !showArabic}
                          data-testid={englishFirst ? "audio-player-arabic-text" : "audio-player-zikr-text"}
                          className={`zikr-text text-center font-medium ${
                            currentEntry.quranText || currentEntry.contentKind === "quran"
                              ? "leading-[1.7]"
                              : "leading-relaxed"
                          } text-foreground ${hasExcerpt ? "w-full" : ""} ${englishFirst ? "mt-2 w-full border-t border-border pt-3" : ""}`}
                          style={{
                            fontFamily:
                              currentEntry.quranText || currentEntry.contentKind === "quran"
                                ? "var(--font-mushaf)"
                                : undefined,
                            ...(currentEntry.quranText || currentEntry.contentKind === "quran" ? QURAN_TEXT_STYLE : {}),
                            fontSize:
                              currentEntry.quranText || currentEntry.contentKind === "quran"
                                ? getQuranReadingSize(textSize)
                                : getReadingFontSizeRem({
                                    textSize,
                                    arabicLength: zikrArabicText.length,
                                    longSurah: false,
                                  }),
                          }}
                          dir="rtl"
                          lang="ar"
                        >
                          {hasExcerpt ? (
                            <Suspense
                              fallback={
                                <ListeningWordText
                                  text={zikrArabicText}
                                  quranLanguage={
                                    currentEntry.quranText || currentEntry.contentKind === "quran"
                                      ? language
                                      : undefined
                                  }
                                  cue={spokenLanguage === "ar" ? listeningCue : null}
                                />
                              }
                            >
                              <MushafExcerpt
                                canonicalKey={currentEntry.canonicalKey}
                                transcript={zikrArabicText}
                                language={language}
                                cue={spokenLanguage === "ar" ? listeningCue : null}
                                textSize={textSize}
                                theme={mushafTheme}
                                fallback={
                                  <ListeningWordText
                                    text={zikrArabicText}
                                    quranLanguage={
                                      currentEntry.quranText || currentEntry.contentKind === "quran"
                                        ? language
                                        : undefined
                                    }
                                    cue={spokenLanguage === "ar" ? listeningCue : null}
                                  />
                                }
                              />
                            </Suspense>
                          ) : (
                            <ListeningWordText
                              text={zikrArabicText}
                              quranLanguage={
                                currentEntry.quranText || currentEntry.contentKind === "quran" ? language : undefined
                              }
                              cue={spokenLanguage === "ar" ? listeningCue : null}
                            />
                          )}
                        </ArabicTextTag>
                        {!englishFirst && isEnglishMode && currentEntry.translation && (
                          <p
                            className="mt-3 border-t border-border/40 pt-2 text-center text-sm sm:text-base leading-relaxed text-muted-foreground max-w-2xl"
                            dir="ltr"
                            lang="en"
                          >
                            <ListeningWordText
                              text={currentEntry.translation}
                              cue={spokenLanguage === "en" ? listeningCue : null}
                            />
                          </p>
                        )}
                      </div>
                    </ReadingTextTransition>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Transport Controller Area: docked at the bottom where the counter normally sits */}
            {canHideListeningChrome && (
              <button
                type="button"
                data-testid="audio-listening-chrome-toggle"
                className={`audio-listening-chrome-toggle ${AUDIO_CHROME_ACTION}`}
                onClick={() => setListeningChromeHidden(!hideListeningChrome)}
                aria-label={t(
                  language,
                  hideListeningChrome ? "audioPlayer.showListeningControls" : "audioPlayer.hideListeningControls",
                )}
                title={t(
                  language,
                  hideListeningChrome ? "audioPlayer.showListeningControls" : "audioPlayer.hideListeningControls",
                )}
              >
                {hideListeningChrome ? <Eye size={20} aria-hidden="true" /> : <EyeOff size={20} aria-hidden="true" />}
              </button>
            )}
            <div
              ref={listeningBottom}
              className="audio-expanded-controls mx-auto w-full max-w-5xl shrink-0 pt-1"
              {...(hideListeningChrome ? { inert: "" } : {})}
              aria-hidden={hideListeningChrome || undefined}
            >
              <div className="sr-only" ref={setTimingStatusHost} />
              <AudioTrackNotice controller={controller} language={language} />
              {recovery}
              {renderActiveSettings()}
              {!canonicalListening && listeningTiming && !followListeningText && (
                <div className="audio-word-recovery">
                  <span className="text-sm text-muted-foreground">{t(language, "quranListening.followingPaused")}</span>
                  <ListeningResumeButton
                    language={language}
                    word
                    onResume={() => {
                      setFollowListeningText(true);
                      readingTextRef.current?.focus({ preventScroll: true });
                    }}
                  />
                </div>
              )}
              {focusMode && (
                <div className="audio-focus-actions audio-desk-recovery">
                  <div className="audio-listening-recovery-host" ref={setListeningRecoveryHost} />
                  {renderFocusToggle(true)}
                  {lockToggle}
                </div>
              )}
              {canonicalListening && !focusMode && (
                <div className="audio-focus-actions audio-reading-recovery">
                  <div className="audio-listening-recovery-host" ref={setListeningRecoveryHost} />
                </div>
              )}
              <div
                ref={setReferenceDockEl}
                className="audio-reference-dock"
                data-player-form="expanded"
                data-settings-density={settingsDensity}
                data-testid="audio-reference-dock"
              >
                <div className="audio-wide-seek" ref={setWideSeekSlot}>
                  {wideSeek && expandedTimeline}
                </div>
                <div className="audio-reference-transport">{renderTransport(false)}</div>
                <div className="audio-reference-lower">
                  <div>
                    <AudioPlaybackSettingsRow
                      controller={controller}
                      language={language}
                      direction={direction}
                      repeatEnabled={repeatEnabled}
                      canRepeat={canRepeat || Boolean(repetitionProgress)}
                      repeatLabel={repeatLabel}
                      onOpenQueue={(trigger) => {
                        queueReturnTarget.current = trigger;
                        setMenuTab("tracks");
                        setOptionsOpen(true);
                      }}
                      queueOpen={optionsOpen && menuTab === "tracks"}
                    />
                  </div>
                </div>
              </div>
              {audioOptionsHost &&
                createPortal(
                  <div className="audio-expanded-options audio-options-portal flex items-center" dir={direction}>
                    <Popover.Root open={optionsOpen} onOpenChange={setOptionsOpen}>
                      <Popover.Trigger asChild>
                        <button
                          type="button"
                          aria-label={t(language, "audioPlayer.options")}
                          title={t(language, "audioPlayer.options")}
                          data-card-action
                          ref={setOptionsTrigger}
                          onClick={(event) => {
                            queueReturnTarget.current = null;
                            event.currentTarget.focus({ preventScroll: true });
                          }}
                          aria-controls={optionsOpen ? audioOptionsId : undefined}
                          aria-haspopup="dialog"
                          className={`audio-options-trigger audio-header-trigger audio-named-action audio-chrome-btn ${ACTION_FOCUS}`}
                        >
                          <span className="audio-header-chevron" data-audio-menu-anchor="" aria-hidden="true">
                            <SlidersHorizontal size={18} className="control-cue" />
                          </span>
                          <span>{t(language, "audioPlayer.optionsShort")}</span>
                        </button>
                      </Popover.Trigger>
                      <Popover.Anchor virtualRef={queueReturnTarget.current ? queueReturnTarget : optionsTrigger} />
                      <AudioOptionsSurface
                        id={audioOptionsId}
                        docked={false}
                        panelRef={optionsContent}
                        data-overlay-surface="contextual"
                        onOpenAutoFocus={(event) => {
                          event.preventDefault();
                          optionsContent.current
                            ?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
                            ?.focus({ preventScroll: true });
                        }}
                        onCloseAutoFocus={(event) => {
                          if (lockingControls.current) event.preventDefault();
                          else if (enteringFocus.current) {
                            enteringFocus.current = false;
                            event.preventDefault();
                            (focusModeRef.current ? focusExitRef.current : optionsTrigger.current)?.focus({
                              preventScroll: true,
                            });
                          } else if (queueReturnTarget.current?.isConnected) {
                            event.preventDefault();
                            queueReturnTarget.current.focus({ preventScroll: true });
                            queueReturnTarget.current = null;
                          } else {
                            optionsFocus(event);
                            if (!event.defaultPrevented) {
                              event.preventDefault();
                              // The header lives in a separate portal. Restore its current
                              // trigger after the closing focus scope has been removed.
                              requestAnimationFrame(() => {
                                if (
                                  !focusModeRef.current &&
                                  !optionsOpenRef.current &&
                                  (document.activeElement === document.body || !document.activeElement?.isConnected)
                                )
                                  optionsTrigger.current?.focus({ preventScroll: true });
                              });
                            }
                          }
                        }}
                        side={queueReturnTarget.current ? "top" : "bottom"}
                        collisionPadding={8}
                        sideOffset={8}
                        dir={direction}
                        aria-label={t(language, "audioPlayer.options")}
                        onEscapeKeyDown={(event) => {
                          event.stopPropagation();
                          // A nested select owns this Escape; keep options open
                          // until its focus has returned to the select trigger.
                          if (voiceMenuOpen || speedMenuOpen) event.preventDefault();
                        }}
                        onInteractOutside={(event) => {
                          if (
                            event.detail.originalEvent.target instanceof Element &&
                            event.detail.originalEvent.target.closest("[data-audio-options-child]")
                          )
                            event.preventDefault();
                        }}
                        data-dropdown-surface=""
                        className="audio-options-menu audio-unified-menu z-[110] flex flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-overlay"
                      >
                        {renderAudioOptionsBody(false)}
                      </AudioOptionsSurface>
                    </Popover.Root>
                  </div>,
                  audioOptionsHost,
                )}
            </div>
          </div>
        </motion.div>
      </motion.section>
    </AudioPlayerSurface>
  );
}
