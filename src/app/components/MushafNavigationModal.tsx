import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { topOverlay, useOverlayBack } from "../hooks/useOverlayBack";
import { useOverlayOrigin } from "../hooks/useOverlayOrigin";
import { useToolbarPanel } from "../hooks/useToolbarPanel";
import { useOverlayPresence } from "../hooks/useOverlayPresence";
import "./overlay-surfaces.css";
import * as Dialog from "@radix-ui/react-dialog";
import { FIELD_LABEL_CLASS } from "./FormField";
import type { AppLanguage, MushafPageTheme, QuranVerseBookmark } from "../types";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import {
  SURAHS,
  JUZS,
  searchSurahs,
  getJuzNumberForPage,
  getSurahNumberForPage,
  getSurahDisplayName,
} from "../content/surahInfo";
import { X, Search, Bookmark } from "./icons";
import { MushafJuzIndex } from "./MushafJuzIndex";
import {
  MushafQuickDestinations,
  MushafShortcutEditor,
  MushafAyahLookup,
  type MushafDestination,
} from "./MushafQuickDestinations";
import { normalizeMushafNumerals as normalizeIndexNumerals, normalizeMushafShortcuts } from "../mushafDestinations";
import { resolveMushafAyahPage } from "../content/mushafAyahDestination";
import { TabList, tabPanelProps, type TabDefinition } from "./Tabs";
import { prefetchMushafPage } from "../content/qcfMushaf";
import "./mushaf-navigation-modal.css";

// Reuse identical presentation without shipping repeated class strings.
const PAGE_TAG_CLASS =
  "shrink-0 rounded-full border border-border/60 bg-muted/60 px-2.5 py-1 text-xs font-semibold tabular-nums text-muted-foreground";
const BOOKMARK_ROW_CLASS =
  "mushaf-index-bookmark group flex min-h-12 flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-card px-3 py-2 text-start transition-colors hover:border-border hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring";
const BOOKMARK_ICON_CLASS = "flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground";

type NavigationTab = "surahs" | "juzs" | "jump" | "bookmarks";

export function MushafNavigationModal({
  isOpen,
  onClose,
  currentPage,
  onSelectPage,
  selectedSurah,
  onSelectSurah,
  language,
  direction,
  bookmarks: allBookmarks = [],
  verseBookmarks: allVerseBookmarks = [],
  onSelectVerseBookmark,
  initialTab = "surahs",
  initialJumpPage,
  pageRange,
  inline = false,
  theme,
  quickShortcuts,
  onSaveQuickShortcuts,
}: {
  isOpen: boolean;
  inline?: boolean;
  /** The reader's already-resolved palette also owns the portalled index. */
  theme?: MushafPageTheme;
  quickShortcuts?: readonly string[];
  onSaveQuickShortcuts?: (ids: string[]) => void;
  onClose: () => void;
  currentPage: number;
  onSelectPage: (page: number) => void;
  selectedSurah?: number;
  onSelectSurah?: (surah: number) => void;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  bookmarks?: number[];
  verseBookmarks?: QuranVerseBookmark[];
  onSelectVerseBookmark?: (bookmark: QuranVerseBookmark) => void;
  /** Which tab an opening lands on, so "Bookmarks" opens bookmarks. */
  initialTab?: NavigationTab;
  /** A footer page identity can seed a jump without moving the reading position. */
  initialJumpPage?: number;
  /**
   * Optional page span for the current surah context.
   */
  pageRange?: { first: number; last: number };
}) {
  const [editingShortcuts, setEditingShortcuts] = useState(false);
  const [localShortcuts, setLocalShortcuts] = useState(() => normalizeMushafShortcuts(quickShortcuts));
  const savedShortcuts = useMemo(
    () => normalizeMushafShortcuts(quickShortcuts ?? localShortcuts),
    [quickShortcuts, localShortcuts],
  );
  const [shortcutDraft, setShortcutDraft] = useState(savedShortcuts);
  const [quickPreview, setQuickPreview] = useState<MushafDestination>();
  const [shortcutNotice, setShortcutNotice] = useState("");
  const [ayahBusy, setAyahBusy] = useState(false);
  const [ayahError, setAyahError] = useState("");
  const ayahRequest = useRef<AbortController | null>(null);
  const cancelCustomization = useCallback(() => {
    setEditingShortcuts(false);
    setShortcutNotice(t(language, "mushafDestinations.cancelled"));
    requestAnimationFrame(() =>
      tabContentRef.current?.querySelector<HTMLButtonElement>(".mushaf-destination-heading button")?.focus(),
    );
  }, [language]);
  const dismissIndex = useCallback(() => {
    if (editingShortcuts) cancelCustomization();
    else onClose();
  }, [editingShortcuts, cancelCustomization, onClose]);
  const backDismiss = useOverlayBack(isOpen, dismissIndex);
  const dismissIndexRef = useRef(dismissIndex);
  useEffect(() => {
    dismissIndexRef.current = dismissIndex;
  }, [dismissIndex]);
  const source = useOverlayOrigin(isOpen);
  const [activeTab, setActiveTab] = useState<NavigationTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const [inputPage, setInputPage] = useState(formatNumerals(currentPage, language));
  const currentJuz = getJuzNumberForPage(currentPage);
  const [previewJuz, setPreviewJuz] = useState(currentJuz);
  const [pageError, setPageError] = useState(false);
  const tabScroll = useRef<Partial<Record<NavigationTab, number>>>({});
  const visitedTabs = useRef(new Set<NavigationTab>());
  const lastSearch = useRef(searchQuery);

  useEffect(() => {
    if (isOpen) {
      setInputPage(formatNumerals(initialJumpPage ?? currentPage, language));
      setPageError(false);
    }
  }, [currentPage, initialJumpPage, isOpen, language]);

  // The caller names the tab when it opens the sheet; reopening from the same
  // entry point must land there again, not on whatever was left showing.
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setEditingShortcuts(false);
      setQuickPreview(undefined);
      setShortcutNotice("");
      setAyahBusy(false);
      setAyahError("");
      setPreviewJuz(getJuzNumberForPage(currentPage));
      tabScroll.current = {};
      visitedTabs.current.clear();
    }
  }, [initialTab, isOpen, currentPage]);

  useEffect(() => {
    return () => {
      ayahRequest.current?.abort();
    };
  }, [isOpen, activeTab, editingShortcuts]);

  useEffect(() => {
    if (editingShortcuts) tabContentRef.current?.querySelector<HTMLElement>("input[type=search]")?.focus();
  }, [editingShortcuts]);

  const filteredSurahs = useMemo(() => {
    return searchSurahs(normalizeIndexNumerals(searchQuery), language);
  }, [searchQuery, language]);

  useEffect(() => {
    if (!isOpen) return;
    for (let i = 0; i < Math.min(8, filteredSurahs.length); i++) {
      const page = filteredSurahs[i]?.startPage;
      if (page) prefetchMushafPage(page);
    }
  }, [isOpen, filteredSurahs]);

  const tabContentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const scrollToEdge = (event: KeyboardEvent) => {
      const panel = tabContentRef.current;
      if (!panel || event.target !== panel || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "Home" && event.key !== "End") return;
      // Native WebKit End can stop partway through a nested scroll region.
      event.preventDefault();
      panel.scrollTop = event.key === "Home" ? 0 : panel.scrollHeight;
    };
    document.addEventListener("keydown", scrollToEdge);
    return () => document.removeEventListener("keydown", scrollToEdge);
  }, [isOpen]);
  const inlineIndexRef = useRef<HTMLElement>(null);
  const dialogIndexRef = useRef<HTMLDivElement>(null);
  const [chromeRecovery, setChromeRecovery] = useState(false);
  useLayoutEffect(() => {
    if (!isOpen) return;
    const root = inline ? inlineIndexRef.current : dialogIndexRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const chrome = [
      ...root.querySelectorAll<HTMLElement>(
        ".mushaf-index-header, .mushaf-index-controls, .mushaf-index-results, .mushaf-index-footer",
      ),
    ];
    const currentTarget =
      root.querySelector<HTMLElement>('[aria-current="page"], [data-current-quarter="true"]') ??
      root.querySelector<HTMLElement>(
        '.mushaf-index-choice[aria-current="true"], .mushaf-index-surah[aria-current="true"]',
      );
    const measure = () => {
      if (!root.clientHeight) return;
      const required = chrome.reduce((height, element) => height + element.getBoundingClientRect().height, 0);
      // Only when chrome plus one usable target cannot fit: one whole-frame
      // recovery scrollport replaces the body scroller, never a footer scroller.
      const targetHeight = Math.max(44, currentTarget?.getBoundingClientRect().height ?? 0);
      setChromeRecovery(required + targetHeight > root.clientHeight);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    chrome.forEach((element) => observer.observe(element));
    if (currentTarget) observer.observe(currentTarget);
    measure();
    return () => observer.disconnect();
  }, [isOpen, inline, activeTab, editingShortcuts, previewJuz]);
  const replaced = useToolbarPanel(inline && isOpen, inlineIndexRef, onClose);
  const retained = useOverlayPresence(inline && isOpen);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) return;
    // WebKit pointer activation does not necessarily focus a button. Remember
    // the physical opener as well as the keyboard focus captured on opening.
    const rememberOpener = (event: PointerEvent) => {
      if (event.target instanceof Element) {
        returnFocusRef.current = event.target.closest<HTMLElement>('button, [role="button"]');
      }
    };
    const useKeyboardFocus = () => {
      returnFocusRef.current = null;
    };
    document.addEventListener("pointerdown", rememberOpener, true);
    document.addEventListener("keydown", useKeyboardFocus, true);
    return () => {
      document.removeEventListener("pointerdown", rememberOpener, true);
      document.removeEventListener("keydown", useKeyboardFocus, true);
    };
  }, [isOpen]);

  const revealIndexTarget = useCallback((target: HTMLElement) => {
    const container = tabContentRef.current;
    if (!container) return;
    const scrollport = container.closest<HTMLElement>("[data-index-recovery]") ?? container;
    const bounds = scrollport.getBoundingClientRect();
    const current = target.getBoundingClientRect();
    const top = bounds.top + scrollport.clientTop;
    const bottom = top + scrollport.clientHeight;
    // Leave one pixel for fractional scroll rounding and the panel border.
    if (current.top < top + 1) scrollport.scrollTop += current.top - top - 1;
    else if (current.bottom > bottom - 1) scrollport.scrollTop += current.bottom - bottom + 1;
  }, []);

  const revealCurrent = useCallback(() => {
    const target = tabContentRef.current?.querySelector<HTMLElement>(
      activeTab === "juzs" ? '.mushaf-juz-choice[aria-current="true"]' : '[aria-current="true"], [aria-current="page"]',
    );
    if (target) revealIndexTarget(target);
  }, [activeTab, revealIndexTarget]);

  // Opening the quick pages can trigger a switch to whole-index scrolling
  // when enlarged buttons exceed the space above the footer.
  useLayoutEffect(() => {
    if (!isOpen || activeTab !== "jump" || !chromeRecovery) return;
    const currentPageButton = tabContentRef.current?.querySelector<HTMLElement>('details[open] [aria-current="page"]');
    if (currentPageButton) revealIndexTarget(currentPageButton);
  }, [isOpen, activeTab, chromeRecovery, revealIndexTarget]);

  const showReadingPosition = () => {
    if (activeTab === "juzs") setPreviewJuz(currentJuz);
    if (activeTab === "surahs") setSearchQuery("");
    requestAnimationFrame(revealCurrent);
  };

  const changeTab = (next: NavigationTab) => {
    setEditingShortcuts(false);
    setAyahBusy(false);
    setAyahError("");
    tabScroll.current[activeTab] = tabContentRef.current?.scrollTop ?? 0;
    setActiveTab(next);
  };

  useEffect(() => {
    if (!isOpen) return;
    const frame = requestAnimationFrame(() => {
      if (activeTab === "jump") {
        const panel = tabContentRef.current;
        const scrollport = panel?.closest<HTMLElement>("[data-index-recovery]") ?? panel;
        if (scrollport) scrollport.scrollTop = 0;
      } else if (visitedTabs.current.has(activeTab)) {
        if (tabContentRef.current) tabContentRef.current.scrollTop = tabScroll.current[activeTab] ?? 0;
      } else {
        // A new panel must not inherit a clamped offset from the previous tab.
        // Start at its beginning, then reveal the current location if needed.
        if (tabContentRef.current) tabContentRef.current.scrollTop = 0;
        revealCurrent();
        visitedTabs.current.add(activeTab);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, activeTab, revealCurrent]);

  useEffect(() => {
    if (!isOpen || activeTab !== "surahs" || lastSearch.current === searchQuery) return;
    lastSearch.current = searchQuery;
    const frame = requestAnimationFrame(() => {
      if (searchQuery.trim()) {
        if (tabContentRef.current) tabContentRef.current.scrollTop = 0;
      } else revealCurrent();
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, activeTab, searchQuery, revealCurrent]);

  const handleJump = (page: number) => {
    if (!Number.isInteger(page) || page < 1 || page > 604) return;
    onSelectPage(page);
    onClose();
  };

  const isArabic = language === "ar";
  const firstPage = pageRange?.first ?? 1;
  const lastPage = pageRange?.last ?? 604;
  const inRange = (page: number) => page >= firstPage && page <= lastPage;

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = normalizeIndexNumerals(inputPage).trim();
    const num = /^\d+$/.test(value) ? Number(value) : NaN;
    if (!Number.isSafeInteger(num) || !inRange(num)) {
      setPageError(true);
      return;
    }
    setPageError(false);
    handleJump(num);
  };

  const quickPages = useMemo(() => {
    const start = pageRange ? pageRange.first : 1;
    const end = pageRange ? pageRange.last : 604;
    const span = end - start + 1;
    // Scale step dynamically: for the full 604-page Mushaf (or spans > 120 pages),
    // use multiples of 15 plus the exact current page, so position is visible
    // without replacing the familiar shortcuts.
    // Smaller spans scale down (5, 2, 1) so the user gets meaningful jump targets.
    const step = span > 120 ? 15 : span > 40 ? 5 : span > 15 ? 2 : 1;
    const list: number[] = [];
    if (start % step !== 0) list.push(start);
    const firstMultiple = Math.ceil(start / step) * step;
    for (let p = firstMultiple; p <= end; p += step) list.push(p);
    if (end % step !== 0 && !list.includes(end)) list.push(end);
    if (currentPage >= start && currentPage <= end && !list.includes(currentPage)) list.push(currentPage);
    return list.sort((a, b) => a - b);
  }, [currentPage, pageRange]);

  const bookmarks = pageRange ? allBookmarks.filter(inRange) : allBookmarks;
  const verseBookmarks = pageRange ? allVerseBookmarks.filter((b) => inRange(b.page)) : allVerseBookmarks;

  const readingSurah = selectedSurah ?? getSurahNumberForPage(currentPage);
  const readingContext = `${getSurahDisplayName(readingSurah, language)} · ${t(language, "common.juz")} ${formatNumerals(currentJuz, language)} · ${t(language, "mushaf.pageShort", { page: formatNumerals(currentPage, language) })}`;

  const tabs: ReadonlyArray<TabDefinition<NavigationTab>> = [
    { value: "surahs", label: <span>{t(language, "mushaf.tabSurahs")}</span> },
    { value: "juzs", label: <span>{t(language, "mushaf.tabJuzs")}</span> },
    { value: "jump", label: <span>{t(language, "mushaf.tabJump")}</span> },
    { value: "bookmarks", label: <span>{t(language, "mushaf.tabBookmarks")}</span> },
  ];

  const titleId = useId();
  useEffect(() => {
    if (!inline || !isOpen) return;
    const opener =
      returnFocusRef.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    inlineIndexRef.current?.focus({ preventScroll: true });
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (topOverlay() !== inlineIndexRef.current) return;
      event.preventDefault();
      event.stopPropagation();
      dismissIndexRef.current();
    };
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      // A toolbar replacement has already focused its successor in layout.
      // Passive index cleanup must not pull focus back into the bottom bar.
      if (!topOverlay()?.matches("[data-toolbar-panel]") && opener?.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [inline, isOpen, onClose]);

  const Title = inline ? "h2" : Dialog.Title;
  const content = (
    <>
      {/* Header */}
      <div className="mushaf-index-header flex shrink-0 items-center justify-between gap-2 border-b border-border/40 py-2.5 sm:py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Title
            {...(inline ? { id: titleId } : {})}
            aria-label={t(language, "mushaf.indexTitle")}
            className="break-words text-base font-extrabold leading-snug text-foreground sm:text-lg"
          >
            <span className="mushaf-index-title-full">{t(language, "mushaf.indexTitle")}</span>
            <span className="mushaf-index-title-compact">{t(language, "mushaf.indexCompactTitle")}</span>
          </Title>
        </div>
        {!inline && (
          <Dialog.Description className="sr-only">{t(language, "mushaf.indexDescription")}</Dialog.Description>
        )}
        <button
          type="button"
          className="ui-icon-button flex h-[48px] w-[48px] min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-full bg-muted/80 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring cursor-pointer"
          aria-label={t(language, "common.close")}
          data-testid="modal-close-button"
          onClick={onClose}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="mushaf-index-controls shrink-0">
        <TabList
          value={activeTab}
          onChange={changeTab}
          tabs={tabs}
          direction={direction}
          idPrefix="mushaf-index"
          aria-label={t(language, "mushaf.indexTitle")}
          className="mushaf-index-tabs choice-pill--tonal grid grid-cols-[repeat(auto-fit,minmax(min(100%,3rem),1fr))] gap-1"
          itemClassName={(selected) =>
            `flex min-h-11 min-w-0 items-center justify-center whitespace-normal wrap-anywhere [&_span]:min-w-0 px-2 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring sm:text-sm ${
              selected
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`
          }
        />

        {/* Search stays aligned and outside the scrolling results. */}
        {activeTab === "surahs" && (
          <div className="mt-2">
            <label htmlFor="surah-search" className="sr-only">
              {t(language, "mushaf.searchSurahs")}
            </label>
            <div className="relative flex items-center">
              <span className="pointer-events-none absolute start-3 text-muted-foreground">
                <Search size={14} aria-hidden="true" />
              </span>
              <input
                ref={searchRef}
                id="surah-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(language, "mushaf.searchSurahs")}
                className="h-11 min-h-11 w-full rounded-xl border border-border bg-input-background ps-9 pe-11 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    searchRef.current?.focus();
                  }}
                  aria-label={t(language, "common.clear")}
                  className="absolute flex size-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                  style={{ insetInlineEnd: 0 }}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {activeTab === "surahs" && (
        <p className="mushaf-index-results text-xs text-muted-foreground" role="status">
          {t(language, "mushaf.surahResults", { count: formatNumerals(filteredSurahs.length, language) })}
        </p>
      )}
      {/* Tab Content */}
      <div
        ref={tabContentRef}
        {...tabPanelProps("mushaf-index", activeTab)}
        onFocus={({ target }) => {
          if (target.matches(".mushaf-quarter:focus-visible")) revealIndexTarget(target);
        }}
        className="mushaf-index-panel min-h-0 flex-1 overflow-y-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        {/* Surahs Tab - 2 Columns Grid */}
        {activeTab === "surahs" && (
          <div className="mushaf-index-surahs grid gap-2">
            {filteredSurahs.length === 0 && (
              <p className="mushaf-index-empty text-sm text-muted-foreground">{t(language, "mushaf.noSurahResults")}</p>
            )}
            {filteredSurahs.map((surah) => {
              const isCurrent =
                selectedSurah !== undefined
                  ? surah.number === selectedSurah
                  : currentPage >= surah.startPage &&
                    (surah.number === 114 || currentPage < (SURAHS[surah.number]?.startPage ?? 605));
              return (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => {
                    onSelectSurah?.(surah.number);
                    handleJump(surah.startPage);
                  }}
                  onMouseEnter={() => prefetchMushafPage(surah.startPage)}
                  onPointerDown={() => prefetchMushafPage(surah.startPage)}
                  aria-current={isCurrent ? "true" : undefined}
                  className={`mushaf-index-surah group flex min-h-11 min-w-0 flex-wrap items-center gap-2 rounded-xl border px-3 py-2 text-start transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring cursor-pointer ${
                    isCurrent
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border/60 bg-card hover:border-border hover:bg-muted/50 text-foreground"
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums font-sans ${
                        isCurrent ? "bg-primary/10 text-foreground" : "bg-muted text-foreground"
                      }`}
                    >
                      {formatNumerals(surah.number, language)}
                    </span>
                    <span className="arabic-ui min-w-0 break-words text-sm font-bold leading-tight">
                      {isArabic ? surah.nameArabic : surah.nameEnglish}
                    </span>
                  </div>

                  {isCurrent && (
                    <Bookmark size={15} aria-label={t(language, "mushaf.readingPosition")} className="shrink-0" />
                  )}
                  <span className="mushaf-index-surah-page shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
                    {t(language, "mushaf.pageShort", { page: formatNumerals(surah.startPage, language) })}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {activeTab === "juzs" && (
          <MushafJuzIndex
            language={language}
            currentPage={currentPage}
            currentJuz={currentJuz}
            previewJuz={previewJuz}
            onPreview={setPreviewJuz}
            onNavigate={handleJump}
            onPrepare={prefetchMushafPage}
          />
        )}

        {/* Jump to Page Tab */}
        {activeTab === "jump" && editingShortcuts && (
          <MushafShortcutEditor language={language} value={shortcutDraft} onChange={setShortcutDraft} />
        )}
        {activeTab === "jump" && !editingShortcuts && (
          <div className="flex flex-col gap-4 py-1 sm:gap-5">
            <MushafQuickDestinations
              language={language}
              currentPage={currentPage}
              selectedId={quickPreview?.id}
              shortcuts={savedShortcuts}
              onPreview={(destination) => {
                ayahRequest.current?.abort();
                setAyahBusy(false);
                setQuickPreview(destination);
              }}
              onBookmarks={() => changeTab("bookmarks")}
              onCustomize={() => {
                ayahRequest.current?.abort();
                setAyahBusy(false);
                setAyahError("");
                setShortcutDraft([...savedShortcuts]);
                setEditingShortcuts(true);
                setShortcutNotice("");
                if (tabContentRef.current) tabContentRef.current.scrollTop = 0;
              }}
            />
            <form onSubmit={handleInputSubmit} className="flex flex-col gap-2">
              <label htmlFor="page-jump-input" className={FIELD_LABEL_CLASS}>
                {pageRange
                  ? t(language, "mushaf.enterPageNumberInRange", {
                      first: formatNumerals(firstPage, language),
                      last: formatNumerals(lastPage, language),
                    })
                  : t(language, "mushaf.enterPageNumber")}
              </label>
              <div className="flex gap-2">
                <input
                  id="page-jump-input"
                  type="text"
                  autoComplete="off"
                  aria-invalid={pageError || undefined}
                  aria-describedby={pageError ? "mushaf-page-error" : undefined}
                  value={inputPage}
                  onChange={(e) => {
                    setInputPage(e.target.value);
                    setPageError(false);
                    ayahRequest.current?.abort();
                    setAyahBusy(false);
                    const normalized = normalizeIndexNumerals(e.target.value).trim();
                    const page = /^\d+$/.test(normalized) ? Number(normalized) : NaN;
                    setQuickPreview(
                      Number.isSafeInteger(page) && inRange(page)
                        ? { id: `page:${page}`, page, label: t(language, "mushafDestinations.exactPage") }
                        : undefined,
                    );
                  }}
                  inputMode="numeric"
                  onWheel={(event) => event.currentTarget.blur()}
                  className="min-h-11 flex-1 rounded-xl border border-border bg-input-background px-4 py-2.5 text-center text-base font-bold tabular-nums text-foreground focus:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                />
                <button
                  type="submit"
                  className="mushaf-index-action"
                  aria-label={t(language, "mushafDestinations.goPage")}
                >
                  {t(language, "mushaf.jumpButton")}
                </button>
              </div>
              {pageError && (
                <p id="mushaf-page-error" role="alert" className="text-sm text-destructive">
                  {t(language, "mushaf.invalidPage", {
                    first: formatNumerals(firstPage, language),
                    last: formatNumerals(lastPage, language),
                  })}
                </p>
              )}
            </form>

            <MushafAyahLookup
              language={language}
              busy={ayahBusy}
              error={ayahError}
              onEdit={() => {
                ayahRequest.current?.abort();
                setAyahBusy(false);
                setAyahError("");
                setQuickPreview(undefined);
              }}
              onLookup={async (surah, ayah) => {
                ayahRequest.current?.abort();
                const request = new AbortController();
                ayahRequest.current = request;
                setAyahBusy(true);
                setAyahError("");
                setQuickPreview(undefined);
                try {
                  const page = await resolveMushafAyahPage(surah, ayah, request.signal);
                  if (request.signal.aborted) return;
                  setQuickPreview({
                    id: `ayah:${surah}:${ayah}`,
                    page,
                    surah,
                    label: `${getSurahDisplayName(surah, language)} · ${t(language, "reader.ayahLabel", { ayah: formatNumerals(ayah, language) })}`,
                  });
                } catch {
                  if (!request.signal.aborted) setAyahError(t(language, "mushafDestinations.unavailable"));
                } finally {
                  if (!request.signal.aborted) setAyahBusy(false);
                }
              }}
            />

            {/* Direct Page Selection Grid */}
            <details
              className="group"
              data-testid="mushaf-quick-pages"
              onToggle={(event) => {
                if (event.currentTarget.open) requestAnimationFrame(revealCurrent);
              }}
            >
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold focus-visible:ring-[3px] focus-visible:ring-ring">
                {t(language, "mushafDestinations.browsePages")}
              </summary>
              <div className="mushaf-quick-page-grid grid gap-1.5 sm:gap-2">
                {quickPages.map((p) => {
                  const isCurrentPage = p === currentPage;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleJump(p)}
                      onMouseEnter={() => prefetchMushafPage(p)}
                      onPointerDown={() => prefetchMushafPage(p)}
                      aria-current={isCurrentPage ? "page" : undefined}
                      className={`flex min-h-11 items-center justify-center rounded-xl border px-1.5 py-2 text-xs font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring sm:text-sm ${
                        isCurrentPage
                          ? "border-primary bg-primary text-primary-foreground "
                          : "border-border/70 bg-muted/40 text-foreground hover:border-border hover:bg-muted"
                      }`}
                    >
                      {formatNumerals(p, language)}
                    </button>
                  );
                })}
              </div>
            </details>
          </div>
        )}

        {/* Bookmarks Tab */}
        {activeTab === "bookmarks" && (
          <div className="flex flex-col gap-1.5">
            {bookmarks.length === 0 && verseBookmarks.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-center text-muted-foreground">
                <Bookmark size={36} className="opacity-40" />
                <p className="text-sm font-medium">{t(language, "mushaf.noBookmarks")}</p>
              </div>
            ) : (
              <>
                {bookmarks.map((page) => {
                  const juzNum = getJuzNumberForPage(page);
                  return (
                    <button key={page} type="button" onClick={() => handleJump(page)} className={BOOKMARK_ROW_CLASS}>
                      <div className="flex min-w-0 items-center gap-3">
                        <span className={BOOKMARK_ICON_CLASS}>
                          <Bookmark size={16} />
                        </span>
                        <span className="min-w-0 break-words text-base font-bold text-foreground">
                          <span className="block text-xs font-medium text-muted-foreground">
                            {getSurahDisplayName(getSurahNumberForPage(page), language)}
                          </span>
                          <span>{t(language, "mushaf.pageLabel", { page: formatNumerals(page, language) })}</span>
                        </span>
                      </div>
                      <span className={PAGE_TAG_CLASS}>
                        {t(language, "common.juz")} {formatNumerals(juzNum, language)}
                      </span>
                    </button>
                  );
                })}
                {verseBookmarks.map((bookmark) => {
                  const [surah, ayah] = bookmark.verseKey.split(":");
                  const surahName = getSurahDisplayName(surah || "", language);
                  return (
                    <button
                      key={`verse-${bookmark.verseKey}`}
                      type="button"
                      onClick={() => {
                        onSelectVerseBookmark?.(bookmark);
                        handleJump(bookmark.page);
                      }}
                      className={BOOKMARK_ROW_CLASS}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className={BOOKMARK_ICON_CLASS}>
                          <Bookmark size={16} className="fill-current" />
                        </span>
                        <span className="min-w-0 break-words text-base font-bold text-foreground">
                          {surahName} -{" "}
                          {t(language, "reader.ayahLabel", { ayah: formatNumerals(ayah || "", language) })}
                        </span>
                      </div>
                      <span className={PAGE_TAG_CLASS}>
                        {t(language, "mushaf.pageLabel", {
                          page: formatNumerals(bookmark.page, language),
                        })}
                      </span>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        )}
      </div>
      <footer
        className="mushaf-index-footer"
        data-tab={activeTab}
        data-editing-shortcuts={editingShortcuts || undefined}
      >
        {activeTab === "jump" ? (
          <>
            <div className="mushaf-index-destination-preview">
              <p className="text-sm font-semibold" role="status">
                {editingShortcuts
                  ? t(language, "mushafDestinations.selectedCount", {
                      count: formatNumerals(shortcutDraft.length, language),
                      max: formatNumerals(6, language),
                    })
                  : quickPreview
                    ? t(language, "mushafDestinations.previewPage", {
                        name: quickPreview.label,
                        page: formatNumerals(quickPreview.page, language),
                      })
                    : t(language, "mushafDestinations.choose")}
              </p>
              <p className="text-xs text-muted-foreground">
                {editingShortcuts ? "" : t(language, "mushafDestinations.previewHint")}
              </p>
            </div>
            <div className="mushaf-index-footer-actions">
              {editingShortcuts ? (
                <>
                  <button type="button" className="mushaf-index-action" onClick={cancelCustomization}>
                    {t(language, "mushafDestinations.cancel")}
                  </button>
                  <button
                    type="button"
                    className="mushaf-index-action mushaf-index-primary"
                    onClick={() => {
                      const next = normalizeMushafShortcuts(shortcutDraft);
                      setLocalShortcuts(next);
                      onSaveQuickShortcuts?.(next);
                      setEditingShortcuts(false);
                      setQuickPreview(undefined);
                      setShortcutNotice(t(language, "mushafDestinations.saved"));
                      requestAnimationFrame(() =>
                        tabContentRef.current
                          ?.querySelector<HTMLButtonElement>(".mushaf-destination-heading button")
                          ?.focus(),
                      );
                    }}
                  >
                    {t(language, "mushafDestinations.save")}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="mushaf-index-action mushaf-index-primary"
                  disabled={!quickPreview || ayahBusy}
                  onClick={() => {
                    if (!quickPreview) return;
                    if (quickPreview.surah) onSelectSurah?.(quickPreview.surah);
                    handleJump(quickPreview.page);
                  }}
                >
                  {t(language, "mushafDestinations.go")}
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="mushaf-index-reading text-xs text-muted-foreground">
              <Bookmark size={16} aria-hidden="true" />
              <span>
                <span className="font-semibold">{t(language, "mushaf.readingPosition")}</span>
                <br />
                {readingContext}
              </span>
              {activeTab === "juzs" && (
                <button type="button" className="mushaf-index-action" onClick={showReadingPosition}>
                  {t(language, "mushaf.revealReadingPosition")}
                </button>
              )}
            </div>
            {activeTab === "juzs" ? (
              <button
                type="button"
                className="mushaf-index-action mushaf-index-primary"
                aria-label={t(language, "mushaf.goToJuz", { number: formatNumerals(previewJuz, language) })}
                onClick={() => handleJump(JUZS[previewJuz - 1]!.startPage)}
                onMouseEnter={() => prefetchMushafPage(JUZS[previewJuz - 1]!.startPage)}
                onPointerDown={() => prefetchMushafPage(JUZS[previewJuz - 1]!.startPage)}
              >
                <span className="mushaf-index-title-full">
                  {t(language, "mushaf.goToJuz", { number: formatNumerals(previewJuz, language) })}
                </span>
                <span className="mushaf-index-title-compact">
                  {t(language, "mushaf.goToJuzCompact", { number: formatNumerals(previewJuz, language) })}
                </span>
              </button>
            ) : activeTab === "surahs" ? (
              <button type="button" className="mushaf-index-action" onClick={showReadingPosition}>
                {t(language, "mushaf.revealReadingPosition")}
              </button>
            ) : null}
          </>
        )}
      </footer>
      <p className="sr-only" role="status">
        {shortcutNotice}
      </p>
    </>
  );
  if (inline) {
    return isOpen || (retained && !replaced.current) ? (
      <section
        ref={inlineIndexRef}
        tabIndex={-1}
        aria-labelledby={titleId}
        data-mushaf-inline-index
        data-mushaf-index-theme={theme ?? "app"}
        data-index-tab={activeTab}
        data-index-recovery={chromeRecovery || undefined}
        data-overlay-surface="panel"
        data-state={isOpen ? "open" : "closed"}
        {...(!isOpen ? { inert: "" } : {})}
        aria-hidden={!isOpen || undefined}
        data-overlay-origin={source.origin}
        data-back-dismiss={backDismiss}
        data-testid="mushaf-index-inline"
        dir={direction}
        className={`mushaf-index-inline flex min-h-0 min-w-0 flex-1 flex-col${theme ? ` theme-${theme}` : ""}`}
      >
        {content}
      </section>
    ) : null;
  }

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay data-overlay-scrim="" className="fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content
          ref={dialogIndexRef}
          data-overlay-surface="modal"
          data-testid="mushaf-index-modal"
          data-mushaf-index-theme={theme ?? "app"}
          data-index-tab={activeTab}
          data-index-recovery={chromeRecovery || undefined}
          data-back-dismiss={backDismiss}
          dir={direction}
          data-dropdown-surface
          onEscapeKeyDown={(event) => {
            if (editingShortcuts) {
              event.preventDefault();
              cancelCustomization();
            }
          }}
          onOpenAutoFocus={(event) => {
            if (
              !returnFocusRef.current?.isConnected &&
              document.activeElement instanceof HTMLElement &&
              document.activeElement !== document.body
            ) {
              returnFocusRef.current = document.activeElement;
            }
            if (!source.touch && initialTab === "surahs" && searchRef.current) {
              event.preventDefault();
              searchRef.current.focus();
            }
          }}
          onCloseAutoFocus={(event) => {
            const opener = returnFocusRef.current;
            if (opener?.isConnected) {
              event.preventDefault();
              opener.focus({ preventScroll: true });
            }
          }}
          className={`mushaf-index-dialog fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-overlay${theme ? ` theme-${theme}` : ""}`}
        >
          {content}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
