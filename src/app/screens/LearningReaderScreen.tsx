/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- The named reading scroll region must be keyboard reachable. */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowPrevious, ChevronDown, ChevronNext, ChevronPrevious, Download, Undo, X } from "../components/icons";
import { ScreenContainer } from "../components/ScreenContainer";
import { progressFillStyle } from "../components/progressFillStyle";
import { Button } from "../components/ui/button";
import { Modal, SheetHeader } from "../components/ResponsiveSheet";
import { LearningReaderHeader } from "../components/LearningReaderHeader";
import { LearningReaderOptionsContent } from "../components/LearningReaderOptionsContent";
import { LearningPassageCounterSheet } from "../components/LearningPassageCounterSheet";
import { LearningPageScrubberModal } from "../components/LearningPageScrubberModal";
import { useSwipeGestures } from "../hooks/useSwipeGestures";
import { LearningContent } from "../components/LearningContent";
import { LearningEndnotes } from "../components/LearningEndnotes";
import { planLearningEndnotes } from "../learning/readingEndnotes";
import { UmrahReaderGuide, UmrahReaderDiagram, UmrahReaderReferences } from "../components/UmrahReaderGuide";
import { LearningSourceNotes } from "../components/LearningSourceNotes";
import { learningSourceNotes } from "../learning/sourceNotes";
import { applyLearningReadingCorrections } from "../learning/readingCorrections";
import { loadLearningEditorialData, type LearningEditorialData } from "../learning/editorialData";
import { LearningContents } from "../components/LearningContents";
import { LearningContentsToggle } from "../components/LearningContentsToggle";
import { learningEditions, resolveLearningResource } from "../learning/catalogue";
import { learningEditionId, type LearningLanguage } from "../learning/types";
import { fetchLearningAsset, loadLearningPack } from "../learning/learningAssets";
import { cancelLearningDownload, startLearningDownload } from "../learning/learningDownloads";
import {
  readLearningState,
  updateLearningReaderPreferences,
  updateLearningState,
  type LearningPassageBookmark,
  type LearningReaderPreferences,
} from "../learning/learningState";
import {
  useLearningOffline,
  useLearningPdf,
  useLearningReaderPreferences,
  useLearningState,
} from "../hooks/useLearningLibrary";
import { useLearningPanelPalette } from "../hooks/useLearningPanelPalette";
import { useLearningFlowPosition } from "../hooks/useLearningFlowPosition";
import { learningT } from "../i18n/learning";
import { formatNumerals } from "../formatting";
import { shouldReduceMotion } from "../motionPreferences";
import {
  findLearningReadingTarget,
  adjacentLearningReading,
  learningNumberedContinuations,
  learningRepeatedItemLabels,
  type LearningReadingTarget,
} from "../learning/readingNavigation";
import { learningTargetPage } from "../learning/learningTargetPage";
import { findReadingPageIndex, planLearningPages } from "../learning/readingPages";
import type { LearningPassageActionItem } from "../learning/readingPassages";
import { routeToHash } from "../routing";
import type { AppLanguage, TextSizeOption, ThemeMode } from "../types";
import type { LearningNode, LearningPack, LearningResource, LearningResourceId, PdfEdition } from "../learning/types";
import "./learn.css";

const emptyBookmarks: string[] = [];
const emptyPassageBookmarks: LearningPassageBookmark[] = [];

interface LearningReaderProps {
  language: AppLanguage;
  direction: "ltr" | "rtl";
  resourceId: LearningResourceId;
  contentLanguage: LearningLanguage;
  onLanguageChange: (language: LearningLanguage, unitId?: string) => void;
  unitId?: string;
  textSize: TextSizeOption;
  onTextSizeChange: (size: TextSizeOption) => void;
  reduceMotion?: boolean;
  themeMode?: ThemeMode;
  onOpenMasbaha?: () => void;
  onUnitChange: (id: string) => void;
  onBack: () => void;
}

/** Resolve availability before mounting any reading, cache, PDF or persistence hooks. */
export function LearningReaderScreen(props: LearningReaderProps) {
  const resource = useMemo(
    () => resolveLearningResource("ar", props.resourceId, props.contentLanguage),
    [props.resourceId, props.contentLanguage],
  );
  if (!resource)
    return (
      <ScreenContainer dir={props.direction} screenName={learningT(props.language, "unavailableTitle")}>
        <div className="mx-auto w-full max-w-2xl space-y-4 overflow-y-auto px-page py-6">
          <h1 className="text-title font-bold">{learningT(props.language, "unavailableTitle")}</h1>
          <p role="status" className="leading-relaxed">
            {learningT(props.language, "unavailable")}
          </p>
          <Button onClick={props.onBack}>
            <ArrowPrevious aria-hidden="true" />
            {learningT(props.language, "back")}
          </Button>
        </div>
      </ScreenContainer>
    );
  return <AvailableLearningReader {...props} resource={resource} />;
}

interface ReaderToast {
  message: string;
  undo?: () => void;
}

function AvailableLearningReader({
  language,
  direction,
  resourceId,
  contentLanguage,
  onLanguageChange,
  unitId,
  textSize,
  onTextSizeChange,
  reduceMotion = false,
  themeMode = "midnight",
  onOpenMasbaha,
  onUnitChange,
  onBack,
  resource,
}: LearningReaderProps & { resource: LearningResource }) {
  const optsId = useId();
  const resources = useMemo(() => [resource], [resource]);
  const identity = learningEditionId(resource);
  const editions = useMemo(
    () => learningEditions(language).filter((edition) => edition.id === resourceId),
    [resourceId, language],
  );
  const state = useLearningState();
  const prefs = useLearningReaderPreferences();
  const { statuses, job, refresh } = useLearningOffline(resources);

  const preferredPdfTheme: PdfEdition =
    prefs.readerTheme === "dark" ? "dark" : prefs.readerTheme === "navy" ? "navy" : "light";
  const pdf = useLearningPdf(resource, preferredPdfTheme);

  const [loadedPack, setPack] = useState<LearningPack | null>(null);
  const [editorial, setEditorial] = useState<LearningEditorialData | null>(null);
  const pack = loadedPack?.language === resource.language ? loadedPack : null;
  const continuations = useMemo(() => (pack ? learningNumberedContinuations(pack) : new Set<string>()), [pack]);
  const rawEndnotes = useMemo(() => (pack ? planLearningEndnotes(pack) : undefined), [pack]);
  const pagePlan = useMemo(() => (pack ? planLearningPages(pack, rawEndnotes) : undefined), [pack, rawEndnotes]);
  const endnotes = pagePlan?.endnotes ?? rawEndnotes;
  const repeatedItemLabels = useMemo(() => (pack ? learningRepeatedItemLabels(pack) : undefined), [pack]);

  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [panel, setPanel] = useState<"contents" | "options" | null>(null);
  // Retain the outgoing sheet's contents throughout its closing animation.
  const [panelContent, setPanelContent] = useState<"contents" | "options">("contents");
  const readingMode = prefs.readingMode;
  const continuous = readingMode === "continuous";
  const contentsOpener = useRef<HTMLButtonElement>(null);
  const [notice, setNotice] = useState<
    "bookmarked" | "bookmarkRemoved" | "sessionOnly" | "sectionUnavailable" | "languageUnavailable" | null
  >(null);
  const [toast, setToast] = useState<ReaderToast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [images, setImages] = useState<Record<string, string>>({});
  const [imageError, setImageError] = useState(false);
  const [imageAttempt, setImageAttempt] = useState(0);
  const [chromeCollapsed, setChromeCollapsed] = useState(false);
  const [scrubberOpen, setScrubberOpen] = useState(false);
  const [counterPassage, setCounterPassage] = useState<LearningPassageActionItem | null>(null);
  const [turnDirection, setTurnDirection] = useState<"forward" | "backward" | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [matchCount, setMatchCount] = useState(0);
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);
  const [resumeBannerPage, setResumeBannerPage] = useState<number | null>(null);
  const resumeInitializedFor = useRef<string | null>(null);

  const scroll = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const panelPalette = useLearningPanelPalette(canvas, panel !== null, `${prefs.readerTheme}:${themeMode}`);
  const lastScrollTop = useRef(0);
  const bottomRevealTop = useRef<number | null>(null);
  const userScrollIntent = useRef(false);
  const endnoteReturn = useRef<HTMLElement | null>(null);
  const panelSavedScroll = useRef<{ top: number; page?: string; mode: boolean; unit?: string } | null>(null);

  const showToast = useCallback((next: ReaderToast) => {
    clearTimeout(toastTimer.current);
    setToast(next);
    toastTimer.current = setTimeout(() => setToast(null), 4200);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showEndnote = (number: number) => {
    const region = scroll.current;
    const target = region?.querySelector<HTMLElement>(`#learning-endnote-${number}`);
    if (!region || !target) return;
    endnoteReturn.current = region.querySelector<HTMLElement>(`[data-endnote="${number}"]`);
    region.scrollTop += target.getBoundingClientRect().top - region.getBoundingClientRect().top - 12;
    target.focus({ preventScroll: true });
  };

  const focusReading = useRef(false);
  const [readingTarget, setReadingTarget] = useState<{
    identity: string;
    unitId: string;
    target: LearningReadingTarget;
    element?: HTMLElement;
  } | null>(null);
  const handledReadingTarget = useRef<typeof readingTarget>(null);

  const [pageSelection, setPageSelection] = useState<{ identity: string; unitId: string; index: number } | null>(null);
  const unit = pack?.units.find((item) => item.id === unitId);
  const readingReady = Boolean(unit);
  const activePackSha256 = pack?.previousEdition ? undefined : resource.pack.sha256;
  const activePageIndex = useMemo(() => {
    if (!pagePlan) return 0;
    const activeUnitId = unit?.id ?? unitId;
    if (pageSelection?.identity === identity && pageSelection.unitId === activeUnitId)
      return Math.min(pageSelection.index, pagePlan.pages.length - 1);
    const savedPos = readLearningState()[identity]?.position;
    if (
      activeUnitId &&
      savedPos?.unitId === activeUnitId &&
      savedPos.readingPage &&
      activePackSha256 &&
      savedPos.packSha256 === activePackSha256
    ) {
      const targetReadingPage = savedPos.readingPage;
      const savedIdx = pagePlan.pages.findIndex(
        (page) => page.id === targetReadingPage && page.unitIds.includes(activeUnitId),
      );
      if (savedIdx >= 0) return savedIdx;
    }
    return findReadingPageIndex(pagePlan, activeUnitId);
  }, [pagePlan, unit?.id, unitId, identity, pageSelection, activePackSha256]);
  const activePage = pagePlan?.pages[activePageIndex];
  const imageUnit = continuous ? undefined : (activePage?.unitIds.join(",") ?? unit?.id);
  const bookmarks = state[identity]?.bookmarks || emptyBookmarks;
  const passageBookmarks = state[identity]?.passageBookmarks || emptyPassageBookmarks;
  const savedPassageIds = useMemo(() => new Set(passageBookmarks.map((item) => item.id)), [passageBookmarks]);
  const storageFailure = useCallback(() => setNotice("sessionOnly"), []);
  const flowPresentation = useMemo(
    () => ({
      key: activePage?.id ?? "",
      readingPage: activePage?.id,
      packSha256: activePackSha256,
      skipInitialScroll: Boolean(
        readingTarget && readingTarget.identity === identity && readingTarget.unitId === (unit?.id ?? unitId),
      ),
      ready: readingReady,
    }),
    [activePage?.id, activePackSha256, readingTarget, identity, unit?.id, unitId, readingReady],
  );
  const visibleUnitId = useLearningFlowPosition(
    resource,
    unit?.id,
    scroll,
    storageFailure,
    onUnitChange,
    continuous,
    flowPresentation,
  );
  const visibleUnit = pack?.units.find((item) => item.id === visibleUnitId) || unit;
  const visiblePageIndex = useMemo(() => {
    if (!pagePlan) return 0;
    return continuous && visibleUnit ? findReadingPageIndex(pagePlan, visibleUnit.id) : activePageIndex;
  }, [continuous, pagePlan, visibleUnit, activePageIndex]);
  const activePageUnitIds = useMemo(
    () => (continuous && visibleUnit ? [visibleUnit.id] : (activePage?.unitIds ?? (unit ? [unit.id] : []))),
    [continuous, visibleUnit, activePage, unit],
  );
  const isBookmarked = activePageUnitIds.some((id) => bookmarks.includes(id));

  // Show resume hint once when opening from a saved non-initial reading position (A7).
  useEffect(() => {
    if (!pack || !pagePlan || !unit) return;
    if (resumeInitializedFor.current === identity) return;
    resumeInitializedFor.current = identity;
    const saved = readLearningState()[identity]?.position?.unitId;
    if (saved && saved === unit.id && findReadingPageIndex(pagePlan, saved) > 0 && unit.sourcePage > 1) {
      setResumeBannerPage(unit.sourcePage);
    } else {
      setResumeBannerPage(null);
    }
  }, [pack, pagePlan, unit, identity]);

  useEffect(() => {
    if (resource.language !== contentLanguage) {
      setNotice("languageUnavailable");
      onLanguageChange(resource.language, readLearningState()[identity]?.position?.unitId);
    }
  }, [resource.language, contentLanguage, identity, onLanguageChange]);

  useEffect(() => {
    const request = new AbortController();
    setPack(null);
    setError(false);
    void Promise.all([
      loadLearningPack(resource, request.signal),
      resource.language === "ar" ? loadLearningEditorialData() : Promise.resolve(null),
    ])
      .then(([loaded, data]) => {
        if (request.signal.aborted) return;
        setEditorial(data);
        setPack(applyLearningReadingCorrections(loaded, resource, data));
        void refresh();
      })
      .catch(() => {
        if (!request.signal.aborted) setError(true);
      });
    return () => request.abort();
  }, [resource, attempt, refresh]);

  useEffect(() => {
    if (!pack || unit) return;
    if (unitId) setNotice("sectionUnavailable");
    const saved = readLearningState()[identity]?.position?.unitId;
    const target = [unitId, saved, pack.contents[0]?.unitId, pack.units[0]?.id].find((id) =>
      pack.units.some((item) => item.id === id),
    );
    if (target) onUnitChange(target);
  }, [pack, unit, unitId, identity, onUnitChange]);

  useEffect(() => {
    if (!pack) return;
    const region = scroll.current;
    if (!region) return;
    const paths = new Set<string>();
    const inspect = (node: LearningNode) => {
      if (typeof node !== "string") {
        if (node.asset) paths.add(node.asset);
        node.children.forEach(inspect);
      }
    };
    const request = new AbortController();
    const urls: string[] = [];
    setImages({});
    setImageError(false);
    const load = (id: string) => {
      paths.clear();
      const targetUnits =
        pagePlan && !continuous ? (pagePlan.pages[findReadingPageIndex(pagePlan, id)]?.unitIds ?? [id]) : [id];
      for (const uid of targetUnits) pack.units.find((item) => item.id === uid)?.nodes.forEach(inspect);
      for (const asset of resource.images.filter((item) => paths.has(item.path))) {
        if (requested.has(asset.path)) continue;
        requested.add(asset.path);
        void (async () => {
          const bytes = await fetchLearningAsset(asset, request.signal, true, identity);
          request.signal.throwIfAborted();
          const url = URL.createObjectURL(new Blob([bytes], { type: asset.mime }));
          urls.push(url);
          setImages((previous) => ({ ...previous, [asset.path]: url }));
        })().catch(() => {
          if (!request.signal.aborted) setImageError(true);
        });
      }
    };
    const requested = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          load((entry.target as HTMLElement).dataset.learningUnit!);
        }
      },
      { root: region, rootMargin: "100% 0px" },
    );
    region.querySelectorAll("[data-learning-unit]").forEach((fragment) => observer.observe(fragment));
    return () => {
      request.abort();
      observer.disconnect();
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [pack, pagePlan, resource, identity, imageAttempt, readingReady, continuous, imageUnit]);

  useEffect(() => {
    const region = scroll.current;
    if (
      !region ||
      !readingReady ||
      !readingTarget ||
      readingTarget.identity !== identity ||
      handledReadingTarget.current === readingTarget
    )
      return;
    let cancelled = false;
    let frame: number | undefined;
    let marked: HTMLElement | undefined;
    void Promise.resolve(document.fonts?.ready).then(() => {
      if (cancelled) return;
      const alignNode = (node: HTMLElement, offset: number, remaining: number) => {
        if (cancelled || !node.isConnected) return;
        const delta = node.getBoundingClientRect().top - region.getBoundingClientRect().top - offset;
        if (Math.abs(delta) > 1 || remaining === 3) region.scrollTop += delta;
        if (continuous && remaining > 0) {
          frame = requestAnimationFrame(() => {
            if (cancelled || !node.isConnected) return;
            const drift = node.getBoundingClientRect().top - region.getBoundingClientRect().top - offset;
            if (Math.abs(drift) > 2) alignNode(node, offset, remaining - 1);
          });
        }
      };
      frame = requestAnimationFrame(() => {
        handledReadingTarget.current = readingTarget;
        if (readingTarget.element?.isConnected) {
          alignNode(readingTarget.element, 12, 3);
          return;
        }
        if (readingTarget.target.kind === "page") {
          const fragment =
            region.querySelector<HTMLElement>(`[data-learning-unit="${readingTarget.unitId}"]`) ??
            region.querySelector<HTMLElement>(`[data-learning-unit]`);
          if (fragment) alignNode(fragment, 12, 3);
          return;
        }
        const article =
          region.querySelector<HTMLElement>(`[data-learning-unit="${readingTarget.unitId}"]`) ??
          region.querySelector<HTMLElement>(`[data-learning-unit]`);
        if (!article) return;
        marked = [...region.querySelectorAll<HTMLElement>("[data-learning-unit]")]
          .map((fragment) => findLearningReadingTarget(fragment, readingTarget.target))
          .find((target) => target !== undefined);
        if (!marked) {
          alignNode(article, 12, 3);
          return;
        }
        marked.setAttribute("data-reading-target", "");
        alignNode(marked, 16, 3);
      });
    });
    return () => {
      cancelled = true;
      if (frame !== undefined) cancelAnimationFrame(frame);
      marked?.removeAttribute("data-reading-target");
    };
  }, [readingReady, readingTarget, identity, activePage?.id, continuous]);

  // Recount highlighted search matches in view for C5 match navigation.
  useEffect(() => {
    const region = scroll.current;
    if (!region || searchQuery.trim().length < 2) {
      setMatchCount(0);
      setActiveMatchIndex(0);
      return;
    }
    const matches = [...region.querySelectorAll<HTMLElement>('mark[data-search-match="true"]')];
    setMatchCount(matches.length);
    setActiveMatchIndex(0);
  }, [searchQuery, activePage?.id, continuous, pack]);

  const stepSearchMatch = (delta: -1 | 1) => {
    const region = scroll.current;
    if (!region) return;
    const matches = [...region.querySelectorAll<HTMLElement>('mark[data-search-match="true"]')];
    if (!matches.length) return;
    const nextIdx = (activeMatchIndex + delta + matches.length) % matches.length;
    setActiveMatchIndex(nextIdx);
    const node = matches[nextIdx]!;
    region.querySelectorAll('[data-active-match="true"]').forEach((el) => el.removeAttribute("data-active-match"));
    node.setAttribute("data-active-match", "true");
    region.scrollTop += node.getBoundingClientRect().top - region.getBoundingClientRect().top - 48;
  };

  const go = useCallback(
    (id: string, target?: LearningReadingTarget, element?: HTMLElement) => {
      setNotice(null);
      setChromeCollapsed(false);
      setResumeBannerPage(null);
      panelSavedScroll.current = null;
      if (pagePlan) setPageSelection({ identity, unitId: id, index: learningTargetPage(pagePlan, id, target) });
      setReadingTarget({ identity, unitId: id, target: target || { kind: "passage" }, element });
      const closingPanel = panel !== null;
      focusReading.current = closingPanel;
      onUnitChange(id);
      setPanel(null);
      requestAnimationFrame(() => {
        if (!closingPanel) scroll.current?.focus({ preventScroll: true });
      });
    },
    [identity, onUnitChange, panel, pagePlan],
  );

  const goPageIndex = useCallback(
    (targetIndex: number) => {
      if (!pagePlan) return;
      const clamped = Math.max(0, Math.min(pagePlan.pages.length - 1, targetIndex));
      const target = pagePlan.pages[clamped];
      if (!target) return;
      const preferredUnit =
        target.unitIds.find((uid) => findReadingPageIndex(pagePlan, uid) === clamped) ?? target.unitId;
      setTurnDirection(clamped > activePageIndex ? "forward" : clamped < activePageIndex ? "backward" : null);
      go(preferredUnit, { kind: "page" });
      setPageSelection({ identity, unitId: preferredUnit, index: clamped });
    },
    [pagePlan, activePageIndex, go, identity],
  );

  const adjacentReading = useCallback(
    (dir: -1 | 1) => {
      const region = scroll.current;
      if (!region || !pack || !pagePlan) return;
      if (!continuous) {
        const nextPageIdx = activePageIndex + dir;
        if (nextPageIdx >= 0 && nextPageIdx < pagePlan.pages.length) goPageIndex(nextPageIdx);
        return;
      }
      const target = adjacentLearningReading(region, dir);
      const targetUnit = target?.closest<HTMLElement>("[data-learning-unit]")?.dataset.learningUnit;
      if (target && targetUnit) go(targetUnit, { kind: "passage" }, target);
      else {
        const currentIdx = visibleUnit ? pack.units.indexOf(visibleUnit) : 0;
        const next = pack.units[currentIdx + dir];
        if (next) go(next.id);
      }
    },
    [pack, pagePlan, continuous, activePageIndex, goPageIndex, go, visibleUnit],
  );

  const bookDirection: "rtl" | "ltr" = resource.language === "ar" ? "rtl" : "ltr";
  const swipe = useSwipeGestures({
    direction: bookDirection,
    onNext: () => {
      if (!continuous) adjacentReading(1);
    },
    onPrev: () => {
      if (!continuous) adjacentReading(-1);
    },
    reduceMotion: shouldReduceMotion(reduceMotion) || continuous,
  });

  // Reset vertical scroll collapse cleanly when switching pages/modes.
  useEffect(() => {
    lastScrollTop.current = 0;
    bottomRevealTop.current = null;
    userScrollIntent.current = false;
    setChromeCollapsed(false);
  }, [activePage?.id, continuous]);

  const handleScroll = useCallback(() => {
    const region = scroll.current;
    if (!region || panel !== null || scrubberOpen || counterPassage !== null) return;
    const currentTop = region.scrollTop;
    const delta = currentTop - lastScrollTop.current;
    if (!userScrollIntent.current) {
      lastScrollTop.current = currentTop;
      return;
    }
    const atBottom = currentTop + region.clientHeight >= region.scrollHeight - 48;
    // Opening the bars shrinks the viewport. Keep them visible through the
    // newly exposed scroll range until the reader scrolls back up the page.
    if (bottomRevealTop.current !== null && currentTop < bottomRevealTop.current - 48) {
      bottomRevealTop.current = null;
    }
    if (currentTop > 72 && delta > 12 && !atBottom && bottomRevealTop.current === null) {
      const active = document.activeElement;
      const inChrome = Boolean(active?.closest(".learn-reader-header,.learn-reader-footer"));
      if (!inChrome && !chromeCollapsed) {
        userScrollIntent.current = false;
        setChromeCollapsed(true);
      }
    } else if (currentTop <= 36 || delta < -12 || atBottom) {
      if (chromeCollapsed) {
        if (atBottom) bottomRevealTop.current = currentTop;
        userScrollIntent.current = false;
        setChromeCollapsed(false);
      }
    }
    lastScrollTop.current = currentTop;
  }, [panel, scrubberOpen, counterPassage, chromeCollapsed]);

  // C1: Direction-aware keyboard navigation in paged mode.
  const handleReaderKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (continuous || panel !== null || scrubberOpen || counterPassage !== null) return;
      const target = event.target as HTMLElement | null;
      if (target && /^(?:INPUT|TEXTAREA|SELECT|OPTION)$/i.test(target.tagName)) return;
      if (target?.isContentEditable || target?.closest("a,button,[role='slider']")) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (["ArrowDown", "ArrowUp", " "].includes(event.key)) userScrollIntent.current = true;
      if (event.key === "Home" || event.key === "End") {
        userScrollIntent.current = false;
        setChromeCollapsed(false);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        adjacentReading(bookDirection === "rtl" ? 1 : -1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        adjacentReading(bookDirection === "rtl" ? -1 : 1);
      } else if (event.key === "PageDown") {
        event.preventDefault();
        adjacentReading(1);
      } else if (event.key === "PageUp") {
        event.preventDefault();
        adjacentReading(-1);
      }
    },
    [continuous, panel, scrubberOpen, counterPassage, adjacentReading, bookDirection],
  );

  const returnFromEndnote = (id: string) => {
    const target = endnoteReturn.current;
    const region = scroll.current;
    if (!target?.isConnected || !region) {
      go(id);
      return;
    }
    region.scrollTop += target.getBoundingClientRect().top - region.getBoundingClientRect().top - 24;
    target.focus({ preventScroll: true });
    endnoteReturn.current = null;
  };

  const linkFor = (id: string) =>
    routeToHash({
      view: "learning_reader",
      learningResourceId: resourceId,
      learningUnitId: id,
      learningLanguage: resource.language,
    })!;

  const openPanel = (name: "contents" | "options", opener: HTMLButtonElement) => {
    panelSavedScroll.current = scroll.current
      ? { top: scroll.current.scrollTop, page: activePage?.id, mode: continuous, unit: unit?.id ?? unitId }
      : null;
    opener.focus({ preventScroll: true });
    setChromeCollapsed(false);
    setPanelContent(name);
    setPanel(name);
  };

  const bookmark = () => {
    if (!visibleUnit) return;
    const targetIds = activePageUnitIds.length ? activePageUnitIds : [visibleUnit.id];
    const previousBookmarks = readLearningState()[identity]?.bookmarks || [];
    const nextBookmarks = isBookmarked
      ? previousBookmarks.filter((id) => !targetIds.includes(id))
      : Array.from(new Set([...previousBookmarks, targetIds[0]!]));
    const saved = updateLearningState(identity, (previous) => ({ ...previous, bookmarks: nextBookmarks }));
    setNotice(saved ? (isBookmarked ? "bookmarkRemoved" : "bookmarked") : "sessionOnly");
    if (saved) {
      showToast({
        message: learningT(language, isBookmarked ? "bookmarkToastRemoved" : "bookmarkToastAdded"),
        undo: () => {
          updateLearningState(identity, (previous) => ({ ...previous, bookmarks: previousBookmarks }));
          setToast(null);
        },
      });
    }
  };

  const handleBookmarkPassage = useCallback(
    (passage: LearningPassageActionItem) => {
      const current = readLearningState()[identity];
      const prevPassages = current?.passageBookmarks || [];
      const prevUnits = current?.bookmarks || [];
      const exists = prevPassages.some((item) => item.id === passage.id);
      const nextPassages = exists
        ? prevPassages.filter((item) => item.id !== passage.id)
        : [
            ...prevPassages,
            {
              id: passage.id,
              unitId: passage.unitId,
              sourcePage: passage.sourcePage,
              title: passage.title,
              preview: passage.preview,
              createdAt: Date.now(),
            },
          ];
      const nextUnits = exists ? prevUnits : Array.from(new Set([...prevUnits, passage.unitId]));
      const ok = updateLearningState(identity, (previous) => ({
        ...previous,
        bookmarks: nextUnits,
        passageBookmarks: nextPassages,
      }));
      if (!ok) {
        setNotice("sessionOnly");
        return;
      }
      showToast({
        message: learningT(language, exists ? "bookmarkToastRemoved" : "bookmarkToastAdded"),
        undo: () => {
          updateLearningState(identity, (previous) => ({
            ...previous,
            bookmarks: prevUnits,
            passageBookmarks: prevPassages,
          }));
          setToast(null);
        },
      });
    },
    [identity, language, showToast],
  );

  const handleRemovePassageBookmark = useCallback(
    (passageId: string) => {
      const current = readLearningState()[identity];
      const prevPassages = current?.passageBookmarks || [];
      const nextPassages = prevPassages.filter((item) => item.id !== passageId);
      updateLearningState(identity, (previous) => ({ ...previous, passageBookmarks: nextPassages }));
      showToast({
        message: learningT(language, "bookmarkToastRemoved"),
        undo: () => {
          updateLearningState(identity, (previous) => ({ ...previous, passageBookmarks: prevPassages }));
          setToast(null);
        },
      });
    },
    [identity, language, showToast],
  );

  const handleCopyPassage = useCallback(
    async (passage: LearningPassageActionItem) => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(passage.copyText);
        }
        showToast({ message: learningT(language, "copiedPassage") });
      } catch {
        setNotice("sessionOnly");
      }
    },
    [language, showToast],
  );

  const handleSharePassage = useCallback(
    async (passage: LearningPassageActionItem) => {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
          await navigator.share({ title: passage.title, text: passage.copyText });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") return;
        }
      }
      await handleCopyPassage(passage);
    },
    [handleCopyPassage],
  );

  const updatePrefs = (patch: Partial<LearningReaderPreferences>) => {
    setReadingTarget(null);
    if (!updateLearningReaderPreferences(() => patch)) setNotice("sessionOnly");
  };

  const bookmarkFeedback = notice === "bookmarked" || notice === "bookmarkRemoved";
  const panelTitle = learningT(language, panelContent === "contents" ? "contents" : "options");
  const changeLanguage = (nextLanguage: LearningLanguage) => {
    const next = editions.find((edition) => edition.language === nextLanguage)!;
    const saved = updateLearningState(resourceId, (previous) => ({ ...previous, contentLanguage: nextLanguage }));
    if (!saved) setNotice("sessionOnly");
    onLanguageChange(nextLanguage, state[learningEditionId(next)]?.position?.unitId || unit?.id);
  };

  const selectedHeading =
    readingTarget?.identity === identity && readingTarget.unitId === unitId && readingTarget.target.kind === "heading"
      ? readingTarget.target.text
      : undefined;

  const totalLogicalPages = pagePlan?.pages.length || 1;
  const activeSourcePage = activePage?.sourcePage ?? visibleUnit?.sourcePage ?? unit?.sourcePage ?? 1;
  const activeEndSourcePage = activePage?.endSourcePage ?? activeSourcePage;
  const sourcePageLabel =
    !continuous && activeEndSourcePage > activeSourcePage
      ? learningT(language, "sourcePageRange", {
          from: formatNumerals(activeSourcePage, language),
          to: formatNumerals(activeEndSourcePage, language),
        })
      : learningT(language, "sourcePageShort", {
          page: formatNumerals(visibleUnit?.sourcePage || activeSourcePage, language),
        });
  const readerProgressPct = Math.max(0, Math.min(100, Math.round(((visiblePageIndex + 1) / totalLogicalPages) * 100)));

  // Collect deduplicated editorial source notes across the active page's coalesced units (A5).
  const activeNotes = useMemo(() => {
    if (!pack || !activePageUnitIds.length) return [];
    const seen = new Set<string>();
    const combined = [];
    for (const uid of activePageUnitIds) {
      for (const item of learningSourceNotes(resource, uid, Boolean(pack.previousEdition), editorial)) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          combined.push(item);
        }
      }
    }
    return combined;
  }, [pack, activePageUnitIds, resource, editorial]);

  const activeEndnotes = useMemo(
    () => (endnotes?.notes ? endnotes.notes.filter((note) => activePageUnitIds.includes(note.unitId)) : []),
    [endnotes, activePageUnitIds],
  );

  const readerScale = prefs.readerTextStep > 0 ? 0.9 + prefs.readerTextStep * 0.1 : undefined;
  const readingStyle = readerScale
    ? ({ "--learn-reader-scale": String(readerScale) } as React.CSSProperties)
    : undefined;

  return (
    <ScreenContainer
      dir={direction}
      className="learning-reader"
      screenName={resource.title}
      data-reader-theme={prefs.readerTheme === "app" ? undefined : prefs.readerTheme}
      data-line-spacing={prefs.lineSpacing}
      data-chrome-collapsed={chromeCollapsed || undefined}
      onKeyDown={handleReaderKeyDown}
    >
      <div className="learn-skip-links">
        <a
          href="#learning-reading-scroll"
          className="learn-skip-link"
          onClick={(event) => {
            event.preventDefault();
            scroll.current?.focus({ preventScroll: false });
          }}
        >
          {learningT(language, "skipToReading")}
        </a>
        {pack && (
          <button
            type="button"
            aria-haspopup="dialog"
            className="learn-skip-link"
            onClick={(event) => {
              event.preventDefault();
              setChromeCollapsed(false);
              setPanelContent("contents");
              setPanel("contents");
            }}
          >
            {learningT(language, "skipToContents")}
          </button>
        )}
      </div>

      <LearningReaderHeader
        language={language}
        bookLanguage={resource.language}
        title={resource.title}
        ready={Boolean(pack)}
        bookmarked={isBookmarked}
        chromeCollapsed={chromeCollapsed}
        onBack={onBack}
        onBookmark={bookmark}
        onOptions={(opener) => openPanel("options", opener)}
      />

      <div className="learn-reading-layout">
        <div className="learn-reading-main" ref={canvas}>
          {unit && resource.id === "dalil-al-mutamir-full" && (
            <div className="learn-reading-context">
              <UmrahReaderGuide
                page={activeSourcePage}
                language={resource.language}
                linkFor={linkFor}
                onNavigate={go}
              />
            </div>
          )}
          {chromeCollapsed && (
            <div className="learn-chrome-restore-bar">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setChromeCollapsed(false)}
                aria-label={learningT(language, "scrollFocusShowControls")}
              >
                <ChevronDown size={16} aria-hidden="true" />
                <span>{learningT(language, "scrollFocusShowControls")}</span>
              </Button>
            </div>
          )}

          {!pack && (
            <div className="space-y-4 overflow-y-auto p-6" role={error ? "alert" : "status"}>
              <p>{learningT(language, error ? "loadError" : "loading")}</p>
              {error && (
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => setAttempt((value) => value + 1)}>{learningT(language, "retry")}</Button>
                  <Button variant="outline" onClick={(event) => openPanel("options", event.currentTarget)}>
                    <Download aria-hidden="true" />
                    {learningT(language, "pdf")}
                  </Button>
                </div>
              )}
            </div>
          )}

          {unit && (
            <section
              id="learning-reading-scroll"
              ref={scroll}
              tabIndex={0}
              aria-label={resource.title}
              className="learn-reading-scroll"
              data-testid="learning-reading-scroll"
              onScroll={handleScroll}
              onWheel={() => {
                userScrollIntent.current = true;
              }}
              onTouchStart={swipe.onTouchStart}
              onTouchMove={(event) => {
                userScrollIntent.current = true;
                swipe.onTouchMove(event);
              }}
              onTouchEnd={swipe.onTouchEnd}
              {...swipe.pointerProps}
              onPointerUp={(event) => {
                swipe.pointerProps.onPointerUp(event);
                if (chromeCollapsed && !(event.target as HTMLElement)?.closest("a,button,summary")) {
                  setChromeCollapsed(false);
                }
              }}
            >
              <div
                className="learn-reading-measure"
                style={{ ...readingStyle, ...(continuous ? {} : swipe.dragStyle) }}
              >
                {resumeBannerPage && (
                  <aside className="learn-resume-banner" role="note">
                    <span>
                      {learningT(language, "continueBanner", { page: formatNumerals(resumeBannerPage, language) })}
                    </span>
                    <div className="learn-resume-banner-actions">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setResumeBannerPage(null);
                          if (pack) go(pack.units[0]!.id, { kind: "page" });
                        }}
                      >
                        {learningT(language, "startFromBeginning")}
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={learningT(language, "dismissNotice")}
                        onClick={() => setResumeBannerPage(null)}
                      >
                        <X size={16} aria-hidden="true" />
                      </Button>
                    </div>
                  </aside>
                )}

                {pack?.previousEdition && (
                  <p role="status" className="learn-draft-notice text-sm">
                    {learningT(language, "previousEdition")}
                  </p>
                )}
                {notice && !bookmarkFeedback && (
                  <p className="learn-draft-notice text-sm">{learningT(language, notice)}</p>
                )}
                {imageError && (
                  <div className="mb-3 text-sm" role="status">
                    <p>{learningT(language, "imageError")}</p>
                    <Button variant="outline" onClick={() => setImageAttempt((value) => value + 1)}>
                      {learningT(language, "retry")}
                    </Button>
                  </div>
                )}

                {!continuous && activePage ? (
                  <article
                    key={activePage.id}
                    className="learn-paged-book learn-paged-sheet"
                    data-testid="learning-content"
                    data-book={resource.id}
                    data-book-page={activePage.isCover ? "cover" : undefined}
                    data-text-size={textSize}
                    data-reading-mode="paged"
                    data-reading-page={activePage.id}
                    data-turn-dir={!shouldReduceMotion(reduceMotion) ? turnDirection || undefined : undefined}
                    lang={resource.language}
                    dir={resource.language === "ar" ? "rtl" : "ltr"}
                  >
                    {activePage.segments.map((segment, segmentIndex) => (
                      <div
                        key={segment.originUnitId}
                        className="learn-prose"
                        data-learning-unit={segment.originUnitId}
                        data-source-units={segment.unitIds.join(",")}
                        data-book={resource.id}
                        data-book-page={segment.sourcePage === 1 ? "cover" : undefined}
                        data-text-size={textSize}
                        lang={resource.language}
                        dir={resource.language === "ar" ? "rtl" : "ltr"}
                      >
                        <h2 className="learn-page-boundary" dir={direction}>
                          <span>
                            {segment.unitIds.length > 1
                              ? learningT(language, "sourcePageRange", {
                                  from: formatNumerals(activePage.sourcePage, language),
                                  to: formatNumerals(activePage.endSourcePage, language),
                                })
                              : learningT(language, "pageShort", {
                                  page: formatNumerals(segment.sourcePage, language),
                                })}
                          </span>{" "}
                        </h2>
                        <LearningContent
                          nodes={segment.nodes}
                          images={images}
                          linkFor={linkFor}
                          onNavigate={go}
                          coverBookId={segment.sourcePage === 1 ? resource.id : undefined}
                          includeStyles={segmentIndex === 0}
                          endnotes={endnotes}
                          language={language}
                          bookLanguage={resource.language}
                          onEndnote={showEndnote}
                          unitId={segment.originUnitId}
                          sourcePage={segment.sourcePage}
                          bookTitle={resource.title}
                          searchQuery={searchQuery}
                          savedPassageIds={savedPassageIds}
                          onCopyPassage={handleCopyPassage}
                          onSharePassage={handleSharePassage}
                          onBookmarkPassage={handleBookmarkPassage}
                          onCountPassage={setCounterPassage}
                        />
                        {resource.id === "dalil-al-mutamir-full" &&
                          Array.from(new Set(segment.unitIds.map((id) => Number(id.slice(2))))).map((srcPage) => (
                            <UmrahReaderDiagram key={srcPage} page={srcPage} language={resource.language} />
                          ))}
                      </div>
                    ))}
                  </article>
                ) : (
                  <article
                    className="learn-continuous-book"
                    data-reading-mode="continuous"
                    lang={resource.language}
                    dir={resource.language === "ar" ? "rtl" : "ltr"}
                  >
                    {pack?.units.map((fragment, fragmentIndex) => (
                      <div
                        key={fragment.id}
                        className="learn-prose learn-continuous-unit"
                        data-learning-unit={fragment.id}
                        data-source-continuation={continuations.has(fragment.id) || undefined}
                        data-book={resource.id}
                        data-book-page={fragment.sourcePage === 1 ? "cover" : undefined}
                        data-text-size={textSize}
                        lang={resource.language}
                        dir={resource.language === "ar" ? "rtl" : "ltr"}
                        data-testid={fragment.id === unit.id ? "learning-content" : undefined}
                      >
                        {fragmentIndex > 0 && (
                          <h2 className="learn-page-boundary" dir={direction}>
                            <span>
                              {learningT(language, "pageShort", {
                                page: formatNumerals(fragment.sourcePage, language),
                              })}
                            </span>
                          </h2>
                        )}
                        <LearningContent
                          nodes={fragment.nodes}
                          images={images}
                          linkFor={linkFor}
                          onNavigate={go}
                          coverBookId={fragment.sourcePage === 1 ? resource.id : undefined}
                          includeStyles={fragmentIndex === 0}
                          endnotes={endnotes}
                          language={language}
                          bookLanguage={resource.language}
                          onEndnote={showEndnote}
                          repeatedItemLabels={repeatedItemLabels}
                          unitId={fragment.id}
                          sourcePage={fragment.sourcePage}
                          bookTitle={resource.title}
                          searchQuery={searchQuery}
                          savedPassageIds={savedPassageIds}
                          onCopyPassage={handleCopyPassage}
                          onSharePassage={handleSharePassage}
                          onBookmarkPassage={handleBookmarkPassage}
                          onCountPassage={setCounterPassage}
                        />
                        {resource.id === "dalil-al-mutamir-full" && (
                          <UmrahReaderDiagram page={fragment.sourcePage} language={resource.language} />
                        )}
                      </div>
                    ))}
                  </article>
                )}

                {endnotes && (
                  <LearningEndnotes
                    notes={
                      continuous
                        ? endnotes.notes
                        : endnotes.notes.filter((note) => activePageUnitIds.includes(note.unitId))
                    }
                    language={language}
                    linkFor={linkFor}
                    onNavigate={go}
                    onReturn={returnFromEndnote}
                  />
                )}

                {pack && pagePlan && (continuous || activePageIndex === pagePlan.pages.length - 1) && (
                  <section className="learn-completion-card" aria-label={learningT(language, "bookCompletedTitle")}>
                    <h2>{learningT(language, "bookCompletedTitle")}</h2>
                    <p>
                      {learningT(language, "bookCompletedSummary", {
                        sections: formatNumerals(pagePlan.pages.length, language),
                      })}
                    </p>
                    <div className="learn-completion-actions">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={(event) => {
                          openPanel("contents", event.currentTarget);
                        }}
                      >
                        {learningT(language, "returnToContents")}
                      </Button>
                      <Button type="button" onClick={onBack}>
                        {learningT(language, "backToLibrary")}
                      </Button>
                    </div>
                  </section>
                )}
              </div>
            </section>
          )}

          {toast && (
            <div className="learn-reader-toast" role="status" aria-live="polite">
              <span>{toast.message}</span>
              {toast.undo && (
                <Button type="button" size="sm" variant="ghost" onClick={toast.undo}>
                  <Undo size={15} aria-hidden="true" />
                  <span>{learningT(language, "undo")}</span>
                </Button>
              )}
            </div>
          )}

          {unit && pack && pagePlan && (
            <footer className="learn-reader-footer" data-chrome-collapsed={chromeCollapsed || undefined}>
              <LearningContentsToggle
                language={language}
                ready={Boolean(pack)}
                expanded={panel === "contents"}
                buttonRef={contentsOpener}
                onToggle={(opener) => openPanel("contents", opener)}
              />
              <nav aria-label={learningT(language, "title")} className="learn-reader-navigation">
                <Button
                  variant="outline"
                  className="learn-turn learn-turn-previous"
                  aria-label={learningT(language, continuous ? "previous" : "previousPage")}
                  disabled={activePageIndex === 0 && !continuous}
                  onClick={() => adjacentReading(-1)}
                >
                  <ChevronPrevious aria-hidden="true" />
                  <span className="learn-action-label">{learningT(language, "previousShort")}</span>
                </Button>
                <div className="learn-reader-dock-center">
                  <div className="learn-reader-location">
                    <button
                      type="button"
                      className="learn-reader-position text-sm text-muted-foreground"
                      aria-haspopup="dialog"
                      aria-label={`${sourcePageLabel} · ${learningT(language, "position", {
                        current: formatNumerals(visiblePageIndex + 1, language),
                        total: formatNumerals(totalLogicalPages, language),
                      })}`}
                      onClick={() => setScrubberOpen(true)}
                    >
                      {sourcePageLabel}
                    </button>
                    <div className="learn-source-notes-slot">
                      <LearningSourceNotes key={activePageUnitIds.join(",")} notes={activeNotes} language={language}>
                        {resource.id === "dalil-al-mutamir-full" ? (
                          <UmrahReaderReferences
                            page={visibleUnit?.sourcePage || activeSourcePage}
                            language={resource.language}
                          />
                        ) : undefined}
                        {activeEndnotes.length > 0 ? (
                          <details className="learn-editorial-notes-group">
                            <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">
                              {learningT(language, "editionVerificationNotes", {
                                count: formatNumerals(activeEndnotes.length, language),
                              })}
                            </summary>
                            <div
                              className="learn-prose space-y-3"
                              lang={resource.language}
                              dir={resource.language === "ar" ? "rtl" : "ltr"}
                            >
                              {activeEndnotes.map((note) => (
                                <LearningContent
                                  key={note.number}
                                  nodes={[note.node]}
                                  images={images}
                                  linkFor={linkFor}
                                  onNavigate={go}
                                  includeStyles={false}
                                />
                              ))}
                            </div>
                          </details>
                        ) : undefined}
                      </LearningSourceNotes>
                    </div>
                  </div>
                  <div
                    className="learn-reader-progress-track"
                    role="progressbar"
                    aria-valuemin={1}
                    aria-valuemax={totalLogicalPages}
                    aria-valuenow={visiblePageIndex + 1}
                    aria-label={learningT(language, "readingProgressPct", {
                      pct: formatNumerals(readerProgressPct, language),
                    })}
                  >
                    <div
                      className="learn-reader-progress-fill progress-fill-transform"
                      style={progressFillStyle(readerProgressPct / 100)}
                    />
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="learn-turn learn-turn-next"
                  aria-label={learningT(language, continuous ? "next" : "nextPage")}
                  disabled={activePageIndex >= pagePlan.pages.length - 1 && !continuous}
                  onClick={() => adjacentReading(1)}
                >
                  <span className="learn-action-label">{learningT(language, "nextShort")}</span>
                  <ChevronNext aria-hidden="true" />
                </Button>
              </nav>
            </footer>
          )}
        </div>
      </div>

      {/* Live region announcing page/section turns and reader status for assistive technology (E1). */}
      <p role="status" aria-live="polite" className="sr-only">
        {notice
          ? learningT(language, notice)
          : pack && pagePlan && activePage
            ? learningT(language, "readingPositionStatus", {
                current: formatNumerals(visiblePageIndex + 1, language),
                total: formatNumerals(totalLogicalPages, language),
                title: activePage.title,
              })
            : ""}
      </p>

      <Modal
        open={panel !== null}
        onClose={() => {
          setPanel(null);
          const saved = panelSavedScroll.current;
          const sameView =
            saved &&
            saved.top > 0 &&
            saved.page === activePage?.id &&
            saved.mode === continuous &&
            saved.unit === (unit?.id ?? unitId);
          if (sameView && !focusReading.current) {
            requestAnimationFrame(() => {
              if (scroll.current && scroll.current.scrollTop === 0) {
                scroll.current.scrollTop = saved.top;
              }
              panelSavedScroll.current = null;
            });
          } else {
            panelSavedScroll.current = null;
          }
        }}
        protectedSurface
        title={panelTitle}
        className={`learn-reader-panel learn-reader-theme-${prefs.readerTheme}`}
        overlayClassName="learn-reader-scrim"
        style={panelPalette}
        language={language}
        direction={direction}
        showCloseButton={false}
        onCloseAutoFocus={(event) => {
          if (focusReading.current) {
            event.preventDefault();
            scroll.current?.focus({ preventScroll: true });
            focusReading.current = false;
            return;
          }
          const saved = panelSavedScroll.current;
          if (
            saved &&
            saved.top > 0 &&
            saved.page === activePage?.id &&
            saved.mode === continuous &&
            saved.unit === (unit?.id ?? unitId) &&
            scroll.current &&
            scroll.current.scrollTop === 0
          ) {
            scroll.current.scrollTop = saved.top;
          }
        }}
      >
        <SheetHeader
          className="learn-sheet-header"
          title={panelTitle}
          language={language}
          direction={direction}
          onClose={() => setPanel(null)}
        />
        {panelContent === "contents" && pack && (
          <LearningContents
            language={language}
            direction={direction}
            pack={pack}
            unitId={visibleUnit?.id}
            selectedHeading={selectedHeading}
            bookmarks={bookmarks}
            passageBookmarks={passageBookmarks}
            onRemovePassageBookmark={handleRemovePassageBookmark}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            matchCount={matchCount}
            activeMatchIndex={activeMatchIndex}
            onStepMatch={stepSearchMatch}
            linkFor={linkFor}
            onNavigate={go}
          />
        )}
        {panelContent === "options" && (
          <LearningReaderOptionsContent
            idPrefix={optsId}
            language={language}
            direction={direction}
            resource={resource}
            editions={editions}
            pack={pack}
            textSize={textSize}
            onTextSizeChange={onTextSizeChange}
            prefs={prefs}
            onUpdatePrefs={updatePrefs}
            onChangeLanguage={changeLanguage}
            offlineStatus={statuses[identity]}
            downloadJob={job}
            onSaveOffline={() => void startLearningDownload(resource)}
            onCancelDownload={cancelLearningDownload}
            pdf={pdf}
            onGoToCover={() => {
              if (pack) go(pack.units[0]!.id, { kind: "page" });
            }}
          />
        )}
      </Modal>

      {pack && pagePlan && (
        <LearningPageScrubberModal
          open={scrubberOpen}
          onClose={() => setScrubberOpen(false)}
          language={language}
          direction={direction}
          pack={pack}
          pages={pagePlan.pages}
          currentIndex={visiblePageIndex}
          onSelectPageIndex={goPageIndex}
          onNavigateUnit={go}
        />
      )}

      <LearningPassageCounterSheet
        open={counterPassage !== null}
        passage={counterPassage}
        language={language}
        direction={direction}
        bookLanguage={resource.language}
        onClose={() => setCounterPassage(null)}
        onOpenMasbaha={onOpenMasbaha}
      />
    </ScreenContainer>
  );
}
