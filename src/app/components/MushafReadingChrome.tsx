import { forwardRef, type ComponentPropsWithoutRef } from "react";
import type { AppLanguage, MushafToolbarSide } from "../types";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ExpandCorners,
  Eye,
  Keyboard,
  Maximize,
  Minimize,
  Search,
} from "./icons";
import "./mushaf-reading-chrome.css";

/** Presentation only: native semantics, events and focus stay with the reader. */
export const MushafChromeButton = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<"button"> & { appearance?: "pill" | "icon" | "plain" }
>(function MushafChromeButton({ appearance = "pill", className = "", children, type = "button", ...props }, ref) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={`mushaf-chrome-action ${className}`}
      data-mushaf-control={appearance}
    >
      <span className="mushaf-furniture-pill">
        {children}
        {(props["aria-checked"] === true || props["aria-pressed"] === true) && (
          <CheckCircle2 className="mushaf-selected-cue" size={12} aria-hidden="true" />
        )}
      </span>
    </button>
  );
});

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
      <span className="mushaf-location-name arabic-ui">{surahName}</span>
      <span className="mushaf-location-separator" aria-hidden="true">
        ·
      </span>
      <span className="mushaf-location-juz arabic-ui">
        {t(language, "mushaf.juzLabel", { juz: formatNumerals(juzNumber, language) })}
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
}) {
  const Back = toolbarSide === "right" ? ArrowRight : ArrowLeft;
  return (
    <div
      className="mushaf-desktop-header"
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
        <MushafChromeButton
          onClick={onSurahs}
          aria-label={t(language, "mushaf.indexTitle")}
          data-testid="mushaf-rail-index"
        >
          <span className="mushaf-location-name">{surahName}</span>
          <ChevronDown className="mushaf-control-chevron" size={14} aria-hidden="true" />
        </MushafChromeButton>
        <MushafChromeButton onClick={onJuzs} data-testid="mushaf-desktop-juz">
          {t(language, "mushaf.juzLabel", { juz: formatNumerals(juzNumber, language) })}
          <ChevronDown className="mushaf-control-chevron" size={14} aria-hidden="true" />
        </MushafChromeButton>
      </div>
      <MushafChromeButton
        appearance="icon"
        onClick={onSurahs}
        aria-label={t(language, "mushaf.searchIndex")}
        data-testid="mushaf-desktop-search"
      >
        <Search size={20} aria-hidden="true" />
      </MushafChromeButton>
    </div>
  );
}

export function MushafDesktopFooter({
  language,
  direction,
  firstPage,
  secondPage,
  onJump,
}: {
  language: AppLanguage;
  direction: "rtl" | "ltr";
  firstPage: number;
  secondPage?: number;
  onJump: () => void;
}) {
  const range =
    secondPage === undefined
      ? formatNumerals(firstPage, language)
      : `${formatNumerals(Math.min(firstPage, secondPage), language)}–${formatNumerals(Math.max(firstPage, secondPage), language)}`;
  return (
    <div className="mushaf-desktop-footer" dir={direction} data-testid="mushaf-desktop-footer">
      <MushafChromeButton
        onClick={onJump}
        aria-label={t(language, "mushaf.pagePosition", { position: range })}
        data-testid="mushaf-desktop-page-range"
      >
        <span className="mushaf-range-label">{t(language, "mushaf.pagesLabel")}</span>
        <bdi dir="ltr" className="tabular-nums">
          {range}
        </bdi>
        <ChevronDown className="mushaf-control-chevron" size={14} aria-hidden="true" />
      </MushafChromeButton>
      <p className="mushaf-key-hint">
        <Keyboard size={17} aria-hidden="true" />
        <span>{t(language, "mushaf.pageNavigation")}</span>
        <span dir="ltr" className="mushaf-keycaps">
          <kbd title={t(language, "mushaf.keyNext")}>←</kbd>
          <kbd title={t(language, "mushaf.keyPrevious")}>→</kbd>
        </span>
      </p>
    </div>
  );
}
