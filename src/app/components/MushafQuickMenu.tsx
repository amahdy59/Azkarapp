import { useRef, useState, type ReactNode } from "react";
import { ResponsiveSheet, SheetHeader } from "./ResponsiveSheet";
import { ToolbarPanel } from "./ToolbarPanel";
import { ToggleTrack } from "./SettingsRow";
import { handleRadioNavigation } from "./radioNavigation";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import { studyText } from "../i18n/mushafStudy";
import type { AppLanguage, MushafLayout, MushafTheme, ThemeMode } from "../types";
import type { SurahAudioControl } from "./MushafToolRail";
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Eye,
  List,
  Pause,
  Play,
  SlidersHorizontal,
  Translate,
  X,
} from "./icons";

interface QuickMenuItem {
  id: string;
  label: string;
  detail?: string;
  icon: ReactNode;
  onSelect: () => void;
  pressed?: boolean;
  disabled?: boolean;
  /** A chevron promises another surface. Items that just act do not get one. */
  opensSurface?: boolean;
  testId?: string;
}

export interface MushafQuickMenuProps {
  open: boolean;
  onClose: () => void;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  surahName: string;
  juzNumber: number;
  pageNumber: number;
  showWordMeanings: boolean;
  isLoadingWordMeanings: boolean;
  isPageBookmarked: boolean;
  onOpenIndex: () => void;
  onOpenBookmarks: () => void;
  onToggleWordMeanings: () => void;
  onTogglePageBookmark: () => void;
  onOpenSettings: () => void;
  onEnterFocusMode?: () => void;
  onReadExternally?: () => void;
  onOpenBenefit?: () => void;
  surahAudio?: SurahAudioControl;
  playbackFollowing?: { enabled: boolean; onToggle: () => void };
  showPageTools?: boolean;
  showIndexAction?: boolean;
  readingMode?: "mushaf" | "bilingual";
  onSelectReadingMode?: (mode: "mushaf" | "bilingual") => void;
  mushafLayout?: MushafLayout;
  onSelectLayout?: (layout: MushafLayout) => void;
  showLayoutOptions?: boolean;
  showPageTranslation?: boolean;
  onTogglePageTranslation?: () => void;
  onOpenTafsir?: () => void;
  theme?: MushafTheme;
  appTheme?: ThemeMode;
  onSelectTheme?: (theme: MushafTheme) => void;
}

export function MushafQuickMenu({
  open,
  onClose,
  language,
  direction,
  surahName,
  juzNumber,
  pageNumber,
  showWordMeanings,
  isLoadingWordMeanings,
  isPageBookmarked,
  onOpenIndex,
  onOpenBookmarks,
  onToggleWordMeanings,
  onTogglePageBookmark,
  onOpenSettings,
  onEnterFocusMode,
  onReadExternally,
  onOpenBenefit,
  surahAudio,
  playbackFollowing,
  showPageTools = true,
  showIndexAction = true,
  readingMode = "mushaf",
  onSelectReadingMode,
  mushafLayout = "auto",
  onSelectLayout,
  showLayoutOptions = false,
  showPageTranslation = false,
  onTogglePageTranslation,
  onOpenTafsir,
}: MushafQuickMenuProps) {
  const focusOnClose = useRef(false);
  const settingsTrigger = useRef<HTMLButtonElement>(null);
  const [showGestureHint, setShowGestureHint] = useState(true);
  const items: QuickMenuItem[] = [
    ...(onEnterFocusMode
      ? [
          {
            id: "focus",
            label: t(language, "mushaf.focusModeEnter"),
            icon: <Eye size={19} aria-hidden="true" />,
            onSelect: onEnterFocusMode,
            testId: "mushaf-focus-enter",
          },
        ]
      : []),
    ...(onOpenBenefit
      ? [
          {
            id: "benefit",
            label: t(language, "reader.referencesButton"),
            icon: <BookOpen size={19} aria-hidden="true" />,
            onSelect: onOpenBenefit,
            opensSurface: true,
            testId: "mushaf-quick-benefit",
          },
        ]
      : []),
    ...(playbackFollowing
      ? [
          {
            id: "follow-recitation",
            label: t(language, "quranListening.follow"),
            icon: <BookOpen size={18} />,
            pressed: playbackFollowing.enabled,
            onSelect: playbackFollowing.onToggle,
            testId: "mushaf-playback-follow",
          },
        ]
      : []),
    ...(surahAudio
      ? [
          {
            id: "surah-audio",
            label:
              surahAudio.status === "playing"
                ? t(language, "mushaf.pauseRecitation")
                : t(language, !surahAudio.available ? "reader.audioUnavailable" : "mushaf.listenSurah"),
            icon:
              surahAudio.status === "playing" ? (
                <Pause size={19} aria-hidden="true" />
              ) : (
                <Play size={19} aria-hidden="true" />
              ),
            disabled: !surahAudio.available,
            onSelect: surahAudio.onToggle,
            testId: "mushaf-quick-audio",
          },
        ]
      : []),
    ...(onReadExternally
      ? [
          {
            id: "read-externally",
            label: t(language, "reader.readExternally"),
            icon: <Check size={19} aria-hidden="true" />,
            onSelect: () => {
              onClose();
              onReadExternally();
            },
            testId: "mushaf-quick-read-externally",
          },
        ]
      : []),
    ...(showIndexAction
      ? [
          {
            id: "index",
            label: t(language, "mushaf.indexTitle"),
            detail: `${surahName} · ${t(language, "mushaf.juzLabel", { juz: formatNumerals(juzNumber, language) })}`,
            icon: <List size={19} aria-hidden="true" />,
            onSelect: onOpenIndex,
            opensSurface: true,
            testId: "mushaf-quick-index",
          },
        ]
      : []),
    {
      id: "bookmarks",
      label: t(language, "mushaf.tabBookmarks"),
      icon: <BookmarkCheck size={19} aria-hidden="true" />,
      onSelect: onOpenBookmarks,
      opensSurface: true,
      testId: "mushaf-quick-bookmarks",
    },
    ...(showPageTools
      ? [
          {
            id: "page-bookmark",
            label: t(language, "mushaf.bookmarkCurrentPage"),
            detail: t(language, "mushaf.pageLabel", { page: formatNumerals(pageNumber, language) }),
            icon: <Bookmark size={19} aria-hidden="true" className={isPageBookmarked ? "fill-current" : undefined} />,
            onSelect: onTogglePageBookmark,
            pressed: isPageBookmarked,
            testId: "mushaf-quick-page-bookmark",
          },
          {
            id: "word-meanings",
            label: t(language, "mushaf.difficultWordsInvite"),
            icon: <BookOpen size={19} aria-hidden="true" />,
            onSelect: onToggleWordMeanings,
            pressed: showWordMeanings,
            disabled: isLoadingWordMeanings,
            testId: "mushaf-quick-word-meanings",
          },
        ]
      : []),
  ];

  const Chevron = direction === "rtl" ? ChevronLeft : ChevronRight;

  return (
    <ResponsiveSheet
      readerPanel={ToolbarPanel}
      open={open}
      onClose={onClose}
      onCloseAutoFocus={(event) => {
        if (!focusOnClose.current) return;
        const exit = document.querySelector<HTMLElement>('[data-testid="mushaf-focus-exit"]');
        if (exit) {
          event.preventDefault();
          exit.focus({ preventScroll: true });
        }
        focusOnClose.current = false;
      }}
      title={t(language, "mushaf.readingViewOptions")}
      direction={direction}
      testId="mushaf-quick-menu"
      dialogClassName="mushaf-protected-overlay"
      maxWidthClassName="max-w-sm"
      showCloseButton={false}
      drawerClassName="mushaf-protected-overlay pb-safe"
    >
      <div className="flex flex-col h-full overflow-hidden text-start" dir={direction}>
        <SheetHeader
          title={t(language, "mushaf.readingViewOptions")}
          subtitle={`${surahName} · ${t(language, "mushaf.pageLabel", { page: formatNumerals(pageNumber, language) })}`}
          icon={<SlidersHorizontal size={20} aria-hidden="true" />}
          onClose={onClose}
          language={language}
          direction={direction}
        />
        <div className="flex flex-col gap-4 p-4 overflow-y-auto min-h-0 flex-1">
          <p className="text-xs leading-relaxed text-muted-foreground">{t(language, "mushaf.appliesImmediately")}</p>
          {/* Section 1: Reading Mode (Mushaf Page vs Bilingual Stream) */}
          {onSelectReadingMode && (
            <section aria-labelledby="quick-reading-mode-heading" className="flex flex-col gap-2">
              <h3
                id="quick-reading-mode-heading"
                className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                {t(language, "mushaf.readingModeTitle")}
              </h3>
              <div
                role="radiogroup"
                aria-labelledby="quick-reading-mode-heading"
                dir={direction}
                className="grid grid-cols-2 gap-2 rounded-xl border border-border/60 bg-muted/40 p-1"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={readingMode === "mushaf"}
                  tabIndex={readingMode === "mushaf" ? 0 : -1}
                  onKeyDown={handleRadioNavigation}
                  data-testid="quick-mode-mushaf"
                  onClick={() => {
                    onClose();
                    onSelectReadingMode("mushaf");
                  }}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                    readingMode === "mushaf"
                      ? "bg-card text-foreground shadow-xs ring-1 ring-border/80"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <BookOpen size={16} aria-hidden="true" />
                  <span>{t(language, "mushaf.modeMushaf")}</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={readingMode === "bilingual"}
                  tabIndex={readingMode === "bilingual" ? 0 : -1}
                  onKeyDown={handleRadioNavigation}
                  data-testid="quick-mode-bilingual"
                  onClick={() => {
                    onClose();
                    onSelectReadingMode("bilingual");
                  }}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                    readingMode === "bilingual"
                      ? "bg-card text-foreground shadow-xs ring-1 ring-border/80"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <FileText size={16} aria-hidden="true" />
                  <span>{t(language, "mushaf.modeBilingual")}</span>
                </button>
              </div>
            </section>
          )}

          {/* Section 2: Page Layout (Desktop Single vs Two Pages vs Auto) */}
          {readingMode !== "bilingual" && showLayoutOptions && onSelectLayout && (
            <section aria-labelledby="quick-layout-heading" className="flex flex-col gap-2">
              <h3
                id="quick-layout-heading"
                className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                {t(language, "mushaf.viewModeTitle")}
              </h3>
              <div
                role="radiogroup"
                aria-labelledby="quick-layout-heading"
                dir={direction}
                className="grid grid-cols-2 gap-2 rounded-xl border border-border/60 bg-muted/40 p-1"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={mushafLayout === "single"}
                  tabIndex={mushafLayout === "single" || mushafLayout === "auto" ? 0 : -1}
                  onKeyDown={handleRadioNavigation}
                  data-testid="quick-layout-single"
                  onClick={() => onSelectLayout("single")}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                    mushafLayout === "single"
                      ? "bg-card text-foreground shadow-xs ring-1 ring-border/80"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{t(language, "mushaf.layoutSingle")}</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={mushafLayout === "spread"}
                  tabIndex={mushafLayout === "spread" ? 0 : -1}
                  onKeyDown={handleRadioNavigation}
                  data-testid="quick-layout-spread"
                  onClick={() => onSelectLayout("spread")}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                    mushafLayout === "spread"
                      ? "bg-card text-foreground shadow-xs ring-1 ring-border/80"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{t(language, "mushaf.layoutSpread")}</span>
                </button>
              </div>
            </section>
          )}

          {/* Section 3: English Translation Toggle (Side-by-Side Paired View on Desktop) */}
          {readingMode !== "bilingual" && onTogglePageTranslation && (
            <div className="flex flex-col gap-1 rounded-xl border border-border/60 bg-muted/20 p-1">
              <button
                type="button"
                role="switch"
                aria-checked={showPageTranslation}
                data-testid="quick-page-translation-switch"
                onClick={onTogglePageTranslation}
                className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                  showPageTranslation ? "bg-primary/10 text-primary" : ""
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                      showPageTranslation ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Translate size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-sm font-bold leading-tight">
                      {t(language, "mushaf.pairedTranslation")}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {t(language, "mushaf.pairedTranslationDesc")}
                    </span>
                  </div>
                </div>
                <ToggleTrack checked={showPageTranslation} />
              </button>
            </div>
          )}

          {onOpenTafsir && (
            <button
              type="button"
              data-testid="quick-open-tafsir"
              className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-start hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring"
              onClick={onOpenTafsir}
            >
              <BookOpen size={20} aria-hidden="true" />
              {studyText(language, "openTafsir")}
            </button>
          )}
          {/* Section 4: Primary Actions & Bookmarks */}
          <div className="flex flex-col gap-1">
            {items.map((item) => {
              const isToggle = item.pressed !== undefined;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.disabled}
                  data-testid={item.testId}
                  {...(isToggle ? { role: "switch" as const, "aria-checked": item.pressed } : {})}
                  onClick={() => {
                    focusOnClose.current = item.id === "focus";
                    item.onSelect();
                    if (!isToggle) onClose();
                  }}
                  className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 py-2 text-start transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-50 ${
                    item.pressed ? "bg-primary/10 text-primary" : ""
                  }`}
                >
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                      item.pressed ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-sm font-bold leading-tight">{item.label}</span>
                    {item.detail && (
                      <span className="mt-0.5 block break-words text-xs font-medium text-muted-foreground">
                        {item.detail}
                      </span>
                    )}
                  </span>
                  {isToggle && <ToggleTrack checked={Boolean(item.pressed)} />}
                  {item.opensSurface && <Chevron size={16} className="shrink-0 opacity-40" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {/* Appearance has one owner in Reading settings. */}
          <div className="pt-2 border-t border-border/40">
            <button
              type="button"
              ref={settingsTrigger}
              data-testid="mushaf-quick-settings"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <SlidersHorizontal size={18} aria-hidden="true" />
                </span>
                <span className="text-sm font-bold">{t(language, "mushaf.readingSettings")}</span>
              </div>
              <Chevron size={16} className="shrink-0 opacity-40" aria-hidden="true" />
            </button>
          </div>
          {showGestureHint && (
            <div className="flex items-start gap-2 border-t border-border/40 pt-2" data-testid="mushaf-gesture-hint">
              <p className="flex-1 py-2 text-xs leading-relaxed text-muted-foreground">
                {t(language, "mushaf.ayahActionsHint")}
              </p>
              <button
                type="button"
                aria-label={t(language, "mushaf.dismissGestureHint")}
                className="flex size-11 shrink-0 items-center justify-center rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring"
                onClick={() => {
                  setShowGestureHint(false);
                  settingsTrigger.current?.focus({ preventScroll: true });
                }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </ResponsiveSheet>
  );
}
