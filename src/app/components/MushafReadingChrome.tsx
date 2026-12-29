import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import type { AppLanguage, MushafToolbarSide } from "../types";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import { readerOptionsText } from "../i18n/mushafReaderOptions";
import { ChevronDown, ChevronLeft, ChevronRight, ExpandCorners, Eye, Keyboard } from "./icons";
import { ArrowLeft, ArrowRight, Maximize, Minimize, SlidersHorizontal } from "./mushafToolbarIcons";
import "./mushaf-reading-chrome.css";
import "./mushaf-toolbar-approved.css";
import { ControlTooltip } from "./ControlTooltip";
import { MushafPressFeedback } from "./MushafPressFeedback";

/** Presentation only: native semantics, events and focus stay with the reader. */
export const MushafChromeButton = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<"button"> & {
    appearance?: "pill" | "icon" | "plain";
    tooltip?: string;
    tooltipSide?: "top" | "right" | "bottom" | "left";
    tooltipDirection?: "rtl" | "ltr";
  }
>(function MushafChromeButton(
  { appearance = "pill", className = "", children, type = "button", tooltip, tooltipSide, tooltipDirection, ...props },
  ref,
) {
  const helpLabel = tooltip ?? (props.title || props["aria-label"] || "");
  const renderButton = (help: ComponentPropsWithoutRef<"button"> = {}) => (
    <button
      {...props}
      ref={ref}
      type={type}
      className={`mushaf-chrome-action ${className}`}
      data-mushaf-control={appearance}
      title={helpLabel ? undefined : props.title}
      aria-describedby={[props["aria-describedby"], help["aria-describedby"]].filter(Boolean).join(" ") || undefined}
      onFocus={(event) => {
        props.onFocus?.(event);
        if (!event.defaultPrevented) help.onFocus?.(event);
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        help.onBlur?.(event);
      }}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        if (!event.defaultPrevented) help.onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        help.onPointerLeave?.(event);
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        help.onPointerDown?.(event);
      }}
      onClick={(event) => {
        props.onClick?.(event);
        help.onClick?.(event);
      }}
    >
      <span className="mushaf-furniture-pill">
        {children}
        <MushafPressFeedback />
        {(props["aria-checked"] === true || props["aria-pressed"] === true || props["aria-expanded"] === true) && (
          <span className="mushaf-selected-dot" aria-hidden="true" />
        )}
      </span>
    </button>
  );
  return (
    <ControlTooltip label={helpLabel} side={tooltipSide} direction={tooltipDirection}>
      {renderButton}
    </ControlTooltip>
  );
});

/** Physical page turns keep the same control anatomy in normal/enlarged reading. */
export function MushafPageTurns({
  language,
  onPrevious,
  onNext,
  atFirstPage,
  atLastPage,
  enlarged = false,
}: {
  language: AppLanguage;
  onPrevious: () => void;
  onNext: () => void;
  atFirstPage: boolean;
  atLastPage: boolean;
  enlarged?: boolean;
}) {
  return (
    <nav
      dir="rtl"
      className={enlarged ? "mushaf-zoom-page-turns" : "mushaf-canvas-turns"}
      aria-label={t(language, "mushaf.pageNavigation")}
    >
      <MushafChromeButton
        appearance="icon"
        data-testid={enlarged ? "mushaf-zoom-previous-page" : "mushaf-rail-previous"}
        aria-label={t(language, enlarged ? "quranZoom.previousPage" : "common.previous")}
        title={`${t(language, enlarged ? "quranZoom.previousPage" : "common.previous")} — ${t(language, "mushaf.keyPrevious")}`}
        aria-keyshortcuts="ArrowRight"
        disabled={atFirstPage}
        onClick={onPrevious}
      >
        <ChevronRight size={20} aria-hidden="true" />
      </MushafChromeButton>
      <MushafChromeButton
        appearance="icon"
        data-testid={enlarged ? "mushaf-zoom-next-page" : "mushaf-rail-next"}
        aria-label={t(language, enlarged ? "quranZoom.nextPage" : "common.next")}
        title={`${t(language, enlarged ? "quranZoom.nextPage" : "common.next")} — ${t(language, "mushaf.keyNext")}`}
        aria-keyshortcuts="ArrowLeft"
        disabled={atLastPage}
        onClick={onNext}
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </MushafChromeButton>
    </nav>
  );
}

export function MushafLocationLabel({
  language,
  surahName,
  juzNumber,
}: {
  language: AppLanguage;
  surahName: string;
  juzNumber: number;
}) {
  return (
    <>
      <span className="mushaf-location-label mushaf-location-summary">
        <span className="mushaf-location-name arabic-ui">{surahName}</span>
        <span className="mushaf-location-separator" aria-hidden="true">
          ·
        </span>
        <span className="mushaf-location-juz arabic-ui">
          {t(language, "mushaf.juzLabel", { juz: formatNumerals(juzNumber, language) })}
        </span>
      </span>
      <ChevronDown className="mushaf-control-chevron" size={14} aria-hidden="true" />
    </>
  );
}

export function MushafFocusButton({
  language,
  onEnter,
  iconOnly = false,
}: {
  language: AppLanguage;
  onEnter: () => void;
  iconOnly?: boolean;
}) {
  return (
    <MushafChromeButton
      appearance={iconOnly ? "icon" : "pill"}
      data-testid="mushaf-focus-toggle"
      aria-label={t(language, "mushaf.focusModeEnter")}
      onClick={onEnter}
    >
      {iconOnly ? <ExpandCorners size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
      {!iconOnly && t(language, "mushaf.railFocus")}
    </MushafChromeButton>
  );
}

export function MushafDesktopHeader({
  language,
  direction,
  toolbarSide,
  surahName,
  juzNumber,
  isFullscreen,
  onBack,
  onToggleFullscreen,
  onSurahs,
  onJuzs,
  readingProgress,
}: {
  language: AppLanguage;
  direction: "rtl" | "ltr";
  toolbarSide: MushafToolbarSide;
  surahName: string;
  juzNumber: number;
  isFullscreen: boolean;
  onBack: () => void;
  onToggleFullscreen: () => void;
  onSurahs: () => void;
  onJuzs: () => void;
  readingProgress?: ReactNode;
}) {
  const Back = toolbarSide === "right" ? ArrowRight : ArrowLeft;
  return (
    <div
      className="mushaf-desktop-header"
      data-daily-progress={Boolean(readingProgress)}
      dir={direction}
      data-back-at-start={(direction === "rtl") === (toolbarSide === "right")}
      data-testid="mushaf-desktop-header"
    >
      <div className="mushaf-header-actions">
        <MushafChromeButton
          appearance="icon"
          onClick={onBack}
          aria-label={t(language, "common.back")}
          data-testid="mushaf-rail-back"
        >
          <Back size={20} aria-hidden="true" />
        </MushafChromeButton>
        <MushafChromeButton
          appearance="icon"
          onClick={onToggleFullscreen}
          aria-label={t(language, isFullscreen ? "mushaf.exitFullscreen" : "mushaf.enterFullscreen")}
          data-testid="mushaf-fullscreen-toggle"
        >
          {isFullscreen ? <Minimize size={20} aria-hidden="true" /> : <Maximize size={20} aria-hidden="true" />}
        </MushafChromeButton>
      </div>
      <div className="mushaf-location-controls">
        <div className="mushaf-location-group" dir="rtl">
          <MushafChromeButton
            dir={direction}
            onClick={onSurahs}
            aria-label={t(language, "mushaf.indexTitle")}
            data-testid="mushaf-rail-index"
          >
            <span className="mushaf-location-name mushaf-location-label">{surahName}</span>
            <ChevronDown className="mushaf-control-chevron" size={14} aria-hidden="true" />
          </MushafChromeButton>
          <MushafChromeButton dir={direction} onClick={onJuzs} data-testid="mushaf-desktop-juz">
            <span className="mushaf-location-label">
              {t(language, "mushaf.juzLabel", { juz: formatNumerals(juzNumber, language) })}
            </span>
            <ChevronDown className="mushaf-control-chevron" size={14} aria-hidden="true" />
          </MushafChromeButton>
        </div>
      </div>
      {readingProgress}
    </div>
  );
}

export function MushafReadingSettingsButton({
  language,
  compact,
  onOpen,
  expanded,
}: {
  language: AppLanguage;
  compact: boolean;
  onOpen: () => void;
  expanded?: boolean;
}) {
  const label = readerOptionsText(language, "title");
  return (
    <MushafChromeButton
      appearance={compact ? "icon" : "pill"}
      data-testid="mushaf-settings-trigger"
      dir={language === "ar" ? "rtl" : "ltr"}
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      title={label}
      tooltip={compact ? label : ""}
      tooltipDirection={language === "ar" ? "rtl" : "ltr"}
      onClick={onOpen}
    >
      <SlidersHorizontal size={20} aria-hidden="true" />
      {!compact && (
        <span className="mushaf-rail-label min-w-0 text-micro font-extrabold leading-[1.6]">
          {readerOptionsText(language, "caption")}
        </span>
      )}
    </MushafChromeButton>
  );
}

export function MushafDesktopFooter({
  language,
  direction,
  firstPage,
  secondPage,
  onJump,
  selectionActions,
  readingProgress,
}: {
  language: AppLanguage;
  direction: "rtl" | "ltr";
  firstPage: number;
  secondPage?: number;
  onJump: (page: number) => void;
  selectionActions?: ReactNode;
  readingProgress?: ReactNode;
}) {
  const pages = secondPage === undefined ? [firstPage] : [firstPage, secondPage];
  return (
    <div
      className="mushaf-desktop-footer"
      dir={direction}
      data-testid="mushaf-desktop-footer"
      data-spread={pages.length === 2}
      data-selection-actions={Boolean(selectionActions)}
    >
      <div className="mushaf-page-controls" dir="rtl">
        {pages.map((page, index) => (
          <div className="mushaf-page-control-slot" key={index === 0 ? "right" : "left"}>
            <MushafChromeButton
              onClick={() => onJump(page)}
              aria-haspopup="dialog"
              aria-label={t(language, "mushaf.pagePosition", { position: formatNumerals(page, language) })}
              data-testid="mushaf-desktop-page-jump"
              data-page-number={page}
            >
              <bdi dir="ltr" className="tabular-nums">
                {formatNumerals(page, language)}
              </bdi>
              <ChevronDown className="mushaf-control-chevron" size={14} aria-hidden="true" />
            </MushafChromeButton>
          </div>
        ))}
      </div>
      <p className="mushaf-key-hint">
        <Keyboard size={17} aria-hidden="true" />
        <span>{t(language, "mushaf.pageNavigation")}</span>
        <span dir="ltr" className="mushaf-keycaps">
          <kbd title={t(language, "mushaf.keyNext")}>←</kbd>
          <kbd title={t(language, "mushaf.keyPrevious")}>→</kbd>
        </span>
      </p>
      <div className="mushaf-footer-end">
        {selectionActions && <div className="mushaf-footer-selection">{selectionActions}</div>}
        {readingProgress && <div className="mushaf-footer-goal">{readingProgress}</div>}
      </div>
    </div>
  );
}
