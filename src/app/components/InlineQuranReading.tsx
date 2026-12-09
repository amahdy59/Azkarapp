import { EnlargedQuran } from "./EnlargedQuran";
import type { ReactNode } from "react";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";
import type { QuranReadingWord } from "./quranReadingPortions";
import { Minus, Plus, Minimize } from "./icons";
import { Maximize, Minimize as FullscreenExit } from "./mushafToolbarIcons";
import { MushafChromeButton } from "./MushafReadingChrome";

/** Shares the normal reader's header slot; 100% always means the printed page. */
export function InlineQuranZoomHeader({
  language,
  scale,
  onScale,
  onClose,
  pageLabel,
  surahName,
  juzNumber,
  tools,
  fullscreen,
  playback,
}: {
  language: AppLanguage;
  scale: number;
  onScale: (value: number) => void;
  onClose: () => void;
  pageLabel?: string;
  surahName?: string;
  juzNumber?: number;
  tools?: ReactNode;
  fullscreen?: { active: boolean; onToggle: () => void };
  playback?: ReactNode;
}) {
  return (
    <div className="quran-zoom-header" data-testid="quran-zoom-header" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="quran-zoom-identity">
        <MushafChromeButton
          onClick={onClose}
          className="quran-page-view"
          aria-label={t(language, "quranZoom.pageView")}
          title={t(language, "quranZoom.returnMushaf")}
        >
          <Minimize aria-hidden="true" />
          <span>{t(language, "quranZoom.pageView")}</span>
        </MushafChromeButton>
        {fullscreen && (
          <MushafChromeButton
            appearance="icon"
            onClick={fullscreen.onToggle}
            aria-label={t(language, fullscreen.active ? "mushaf.exitFullscreen" : "mushaf.enterFullscreen")}
            data-testid="mushaf-zoom-fullscreen"
          >
            {fullscreen.active ? <FullscreenExit aria-hidden="true" /> : <Maximize aria-hidden="true" />}
          </MushafChromeButton>
        )}
        {playback}
      </div>
      {(surahName || pageLabel || juzNumber !== undefined) && (
        <div className="quran-zoom-location" data-testid="quran-zoom-location">
          {surahName && <span className="arabic-ui">{surahName}</span>}
          {pageLabel && (
            <span className="quran-zoom-source" data-testid="quran-zoom-source-page">
              {pageLabel}
            </span>
          )}
          {juzNumber !== undefined && (
            <span>{t(language, "mushaf.juzLabel", { juz: formatNumerals(juzNumber, language) })}</span>
          )}
        </div>
      )}
      <div className="quran-zoom-actions">
        <div className="quran-header-size" role="group" aria-label={t(language, "quranZoom.size")} dir="ltr">
          <MushafChromeButton
            appearance="icon"
            aria-label={t(language, "quranZoom.smaller")}
            onClick={() => onScale(scale - 25)}
          >
            <Minus aria-hidden="true" />
          </MushafChromeButton>
          <output aria-live="polite" aria-atomic="true">
            {formatNumerals(scale, language)}%
          </output>
          <MushafChromeButton
            appearance="icon"
            aria-label={t(language, "quranZoom.larger")}
            disabled={scale >= 250}
            onClick={() => onScale(scale + 25)}
          >
            <Plus aria-hidden="true" />
          </MushafChromeButton>
        </div>
        {tools}
      </div>
    </div>
  );
}

/** One complete source page, with native vertical scrolling and stationary page turns. */
export function InlineQuranReading(props: {
  words: readonly QuranReadingWord[];
  language: AppLanguage;
  scale: number;
  baseFont: number;
  initialAnchor: number;
  onClose: () => void;
  pageNavigation?: ReactNode;
  onPreviousPage?: () => void;
  onNextPage?: () => void;
}) {
  return <EnlargedQuran {...props} inline continuous onScale={() => undefined} />;
}
