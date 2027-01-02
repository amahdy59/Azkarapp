import { MushafToolbarMoveHandle } from "./MushafToolbarMoveHandle";
import { EnlargedQuran } from "./EnlargedQuran";
import {
  MUSHAF_FLOATING_RAIL_INSET,
  MUSHAF_RAIL_MARGIN,
  MUSHAF_RAIL_WIDTH,
  mushafRailSpace,
} from "./mushafRailMetrics";
import { isQcfFontReady, loadQcfFont, retainQcfFonts } from "../content/qcfMushaf";
import { useAyahActivation } from "../hooks/useAyahActivation";
import { useAyahHover } from "../hooks/useAyahHover";
import "./mushaf-ayah-interaction.css";
import { studyText } from "../i18n/mushafStudy";
import "../../styles/theme/wordPopover.css";
import { QURAN_TEXT_STYLE, getQuranReadingSize } from "../quranTypography";
import { AyahMarker } from "./AyahMarker";
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type MutableRefObject,
  type CSSProperties,
} from "react";
import "./mushaf-magnification.css";
import type { AppLanguage, MushafPageTheme, MushafTextScale, TajweedRuleGroupId, TextSizeOption } from "../types";
import type { MushafTajweedViewerConfig } from "../hooks/useMushafTajweedSession";
import { isNamedTajweedGroup } from "../content/tajweedRuleGuide";
import { tajweedMuteColorMatrix } from "../content/tajweedPagePresentation";
import type { ResolvedWordStudy } from "../hooks/useTajweedWordStudy";
import { tajweedGuideText } from "../i18n/tajweedGuide";
import { getQuranWordMeaningEntry, type QuranWordMeaning } from "../content/quranWordMeanings";
import { t } from "../i18n";
import { readerOptionsText } from "../i18n/mushafReaderOptions";
import { ChevronLeft, ChevronRight } from "./icons";
import {
  Bookmark,
  PanelLeft,
  PanelRight,
  PanelRightClose,
  PanelRightOpen,
  PanelLeftClose,
  PanelLeftOpen,
  PictureInPicture2,
} from "./mushafToolbarIcons";
import { MushafChromeButton, MushafPageTurns, MushafReadingSettingsButton } from "./MushafReadingChrome";
import { alignMushafHeader } from "./mushafHeaderGeometry";
import { MushafStudyHeaderContext } from "./mushafStudyHeaderContext";
import { formatNumerals } from "../formatting";
import { getJuzNumberForPage, getSurahDisplayName, getSurahNumberForPage } from "../content/surahInfo";
import { QuranWordPopover, type TajweedWordPopoverData } from "./QuranWordPopover";
import { shouldReduceMotion, vibrateIfEnabled } from "../motionPreferences";
import { MushafSurahHeaderArt } from "./MushafSurahHeaderArt";
import { MushafBismillahArt } from "./MushafBismillahArt";
import { SURAH_PLACEMENTS } from "../content/mushafSurahPlacements";
import { QuranReadingZoom } from "./QuranReadingZoom";
import { MushafZoomTools } from "./MushafZoomTools";
import { readingWordsFromMushaf } from "./quranReadingPortions";
import "./mushaf-tajweed.css";

export interface MushafWordToken {
  verseKey: string;
  position: number;
  isEnd: number;
  text: string;
  qcfCode?: string;
  /** Optional source-matched V4 presentation; never inferred from V2 glyphs. */
  qcfFont?: string;
  qcfInkHeight?: number;
  qcfPalette?: string;
  qcfFilter?: string;
  qcfGroups?: number[];
  /** Required when an excerpt spans multiple page-specific fonts. */
  pageNumber?: number;
}

/** The reference page carries exactly fifteen lines (DEC-089). Rendering all
 *  fifteen slots on every page — filled or not — is what keeps the geometry
 *  identical from page to page, so a turn never reflows the canvas. */
export const MUSHAF_LINES_PER_PAGE = 15;

/**
 * The two opening pages — Al-Fatihah and the start of Al-Baqarah — maintain
 * the 2:3 page aspect ratio, while their line spacing, 15-line grid geometry,
 * and Basmalah sizing remain consistent with the rest of the Mushaf.
 */
const OPENING_PAGES = new Set([1, 2]);

/**
 * The chrome follows the page's measure, but never shrinks below a comfortable
 * toolbar width — a 300px page on a tall narrow window should not squeeze four
 * controls into 300px when the screen has room.
 */
const CHROME_MEASURE = "min(100%, max(var(--mushaf-measure, 100%), 22rem))";

export { AyahMarker } from "./AyahMarker";

/**
 * A Surah title is presentation around the Quran, never Quran data. This
 * curved outline stays inside the line slot it receives, so decoration cannot
 * change the canonical fifteen-line geometry.
 */
function MushafSurahHeader({
  surahNumber,
  language,
  compact = false,
  hideArtwork = false,
}: {
  surahNumber: number | string;
  language: AppLanguage;
  compact?: boolean;
  hideArtwork?: boolean;
}) {
  const title = getSurahDisplayName(surahNumber, language);

  return (
    <div
      className="relative flex h-full w-full min-w-0 items-center justify-center select-none"
      dir="rtl"
      data-testid="mushaf-surah-heading"
      data-mushaf-surah-number={surahNumber}
      data-variant="pill"
    >
      {!hideArtwork && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
          <MushafSurahHeaderArt className="h-full w-full max-w-full" />
        </div>
      )}
      <h2
        className="arabic-ui relative z-10 shrink-0 whitespace-nowrap text-center font-bold leading-none text-foreground"
        style={{
          fontSize: compact ? "clamp(11px, min(3.8cqi, 2cqh), 15px)" : "clamp(13px, min(4.2cqi, 2.5cqh), 17px)",
        }}
        data-testid="mushaf-surah-title"
      >
        {title}
      </h2>
    </div>
  );
}

/**
 * Nineteen surahs begin on the second line of their page, leaving exactly one
 * slot where the heading and the basmalah both belong. The old inference put
 * the basmalah there and silently dropped the name — and on At-Tawbah's page,
 * which takes no basmalah, left the slot blank. Both belong on the page, so
 * both go in the one slot.
 */
function SurahOpeningBand({
  surahNumber,
  language,
  withBismillah,
  hideArtwork = false,
}: {
  surahNumber: number | string;
  language: AppLanguage;
  withBismillah: boolean;
  hideArtwork?: boolean;
}) {
  return (
    <div
      className={`grid h-full w-full min-w-0 items-center select-none ${withBismillah ? "grid-rows-2" : "grid-rows-1"}`}
      dir="rtl"
    >
      <div className="h-full min-h-0 w-full">
        <MushafSurahHeader
          surahNumber={surahNumber}
          language={language}
          compact={withBismillah}
          hideArtwork={hideArtwork}
        />
      </div>
      {withBismillah && (
        <div className="flex h-full min-h-0 items-center justify-center">
          <MushafBismillahArt className="h-full max-h-[85%] max-w-[65%] w-auto object-contain select-none" />
        </div>
      )}
    </div>
  );
}

function BismillahLine() {
  return (
    <div className="flex h-full w-full items-center justify-center select-none" dir="rtl">
      <MushafBismillahArt className="h-full max-h-[75%] max-w-[65%] w-auto object-contain select-none" />
    </div>
  );
}

type LineDetail =
  | { type: "surah-header"; surah: number }
  | { type: "surah-opening"; surah: number; withBismillah: boolean }
  | { type: "bismillah" }
  | { type: "empty" }
  | { type: "text"; words: MushafWordToken[] };

type PlaybackWord = { verseKey: string; position: number; arrivalMs?: number };

function lineHighlight(words: MushafWordToken[], active?: PlaybackWord | null) {
  if (!active) return null;
  const index = words.findIndex((w) => w.verseKey === active.verseKey && w.position === active.position && !w.isEnd);
  if (index < 0) return null;
  return index === 0 && active.arrivalMs ? { ...active, arrivalMs: 0 } : active;
}

interface ActiveWord {
  verseKey: string;
  wordPosition: number;
  wordText: string;
  meaning?: QuranWordMeaning;
  tajweedGroups?: number[];
  anchor: HTMLElement;
}

const MushafTextLine = memo(function MushafTextLine({
  words,
  language,
  theme: _theme,
  useQcfGlyphs,
  showWordMeanings,
  meanings,
  activeWord,
  highlightedVerseKey,
  selectedVerseKey,
  readOnly = false,
  highlightedWord,
  justifyCenter = false,
  tajweedWeightFilter,
  tajweedMuteFilter,
  v2EndFont,
  v2EndStroke,
  baselineOffsetEm = 0,
  tajweedInteractive = false,
  tajweedFocusedRules,
  tajweedActiveOccurrenceKey,
  tajweedStudyMap,
  onActiveWordChange,
  onAyahAction,
  onAyahContext,
}: {
  words: MushafWordToken[];
  language: AppLanguage;
  theme: MushafPageTheme;
  useQcfGlyphs: boolean;
  showWordMeanings: boolean;
  meanings: ReadonlyMap<string, QuranWordMeaning>;
  /** The open word *on this line*, or null. Passing the page-wide value here
   *  re-rendered all fifteen lines every time a popover opened. */
  activeWord: ActiveWord | null;
  highlightedVerseKey?: string | null;
  selectedVerseKey?: string | null;
  readOnly?: boolean;
  highlightedWord?: PlaybackWord | null;
  justifyCenter?: boolean;
  tajweedWeightFilter?: string;
  tajweedMuteFilter?: string;
  v2EndFont?: string;
  v2EndStroke?: string;
  baselineOffsetEm?: number;
  tajweedInteractive?: boolean;
  tajweedFocusedRules?: readonly TajweedRuleGroupId[];
  tajweedActiveOccurrenceKey?: string | null;
  tajweedStudyMap?: ReadonlyMap<string, ResolvedWordStudy>;
  onActiveWordChange: (word: ActiveWord | null) => void;
  onAyahAction?: (verseKey: string) => void;
  onAyahContext?: (verseKey: string) => void;
}) {
  const activation = useAyahActivation(readOnly ? undefined : onAyahAction, readOnly ? undefined : onAyahContext);
  return (
    // The slot deliberately does not clip: the fitter already guarantees the
    // line fits the page width, and Arabic diacritics reach into the space
    // between lines exactly as they do in print.
    <div
      data-mushaf-line=""
      {...activation}
      className={`flex h-full w-full min-w-0 items-center justify-center ${readOnly ? "relative" : ""}`}
    >
      {/* QCF glyph advances preserve printed spacing; the canvas never stretches word gaps. */}
      <div
        data-mushaf-line-content=""
        style={
          {
            ...(!justifyCenter && { maxWidth: "var(--mushaf-measure, 100%)" }),
            ...(baselineOffsetEm ? { position: "relative", top: `${baselineOffsetEm.toFixed(4)}em` } : undefined),
            "--cue-arrival": (highlightedWord?.arrivalMs ?? 0) + "ms",
          } as CSSProperties
        }
        className={`flex shrink-0 flex-nowrap items-baseline whitespace-nowrap ${
          justifyCenter
            ? `w-auto justify-center ${useQcfGlyphs ? "gap-x-1 min-[360px]:gap-x-1.5" : "gap-x-1.5 min-[360px]:gap-x-2"}`
            : `w-full justify-center ${useQcfGlyphs ? "gap-x-0" : "gap-x-[0.16em]"}`
        }`}
      >
        {words.map((w, wIdx) => {
          const key = `${w.verseKey}:${w.position}:${wIdx}`;
          const meaning = meanings.get(`${w.verseKey}:${w.position}`);

          const endStyle: CSSProperties | undefined =
            useQcfGlyphs && w.qcfCode && v2EndFont && (w.pageNumber === undefined || isQcfFontReady(w.pageNumber))
              ? {
                  fontFamily: `"${w.pageNumber ? `qcf-v2-page-${w.pageNumber}` : v2EndFont}", var(--font-mushaf)`,
                  fontPalette: "normal",
                  WebkitTextStrokeWidth: v2EndStroke ?? "0px",
                  WebkitTextStrokeColor: "currentColor",
                }
              : undefined;

          if (w.isEnd && readOnly) {
            return (
              <span
                key={key}
                aria-hidden="true"
                data-current-ayah-marker={highlightedVerseKey === w.verseKey ? "true" : undefined}
                style={endStyle}
              >
                {useQcfGlyphs && w.qcfCode ? (
                  w.qcfCode
                ) : (
                  <AyahMarker number={w.verseKey.split(":")[1] || w.text} language={language} theme={_theme} />
                )}
              </span>
            );
          }
          if (w.isEnd) {
            return (
              <button
                key={key}
                type="button"
                data-ayah-key={w.verseKey}
                data-ayah-selectable={onAyahAction ? "true" : undefined}
                data-study-selected={selectedVerseKey === w.verseKey ? "true" : undefined}
                className="inline-block shrink-0 select-none rounded-full border-0 bg-transparent p-0 [font:inherit] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                aria-current={highlightedVerseKey === w.verseKey ? "true" : undefined}
                aria-pressed={onAyahAction ? selectedVerseKey === w.verseKey : undefined}
                data-current-ayah-marker={highlightedVerseKey === w.verseKey ? "true" : undefined}
                style={{ lineHeight: "inherit", verticalAlign: "baseline", ...endStyle }}
                aria-label={studyText(language, "select", {
                  reference: formatNumerals(w.verseKey, language),
                })}
                title={studyText(language, showWordMeanings ? "meaningHint" : "selectionHint")}
                onClick={(event) => {
                  event.stopPropagation();
                  event.currentTarget.focus({ preventScroll: true });
                  onAyahAction?.(w.verseKey);
                }}
              >
                {useQcfGlyphs && w.qcfCode ? (
                  w.qcfCode
                ) : (
                  <AyahMarker number={w.verseKey.split(":")[1] || w.text} language={language} theme={_theme} />
                )}
              </button>
            );
          }

          const wordKey = `${w.verseKey}:${w.position}`;
          const isTajweedToken = Boolean(w.qcfFont);
          const studyEntry = tajweedStudyMap?.get(wordKey);
          const hasNamedGroups = Boolean(w.qcfGroups?.some(isNamedTajweedGroup));
          const hasTajweed = Boolean(!readOnly && tajweedInteractive && (hasNamedGroups || studyEntry));
          const hasMeaning = Boolean(!readOnly && showWordMeanings && meaning);
          const isFocusedOccurrence = Boolean(
            tajweedFocusedRules?.length &&
            w.qcfGroups?.some((g) => tajweedFocusedRules.includes(g as TajweedRuleGroupId)),
          );
          const isMutedByFocus = Boolean(tajweedFocusedRules?.length && !isFocusedOccurrence && tajweedMuteFilter);
          const wordFilter = isMutedByFocus
            ? [tajweedWeightFilter, tajweedMuteFilter].filter(Boolean).join(" ") || undefined
            : [tajweedWeightFilter, w.qcfFilter].filter(Boolean).join(" ") || undefined;
          const wordContent =
            useQcfGlyphs && w.qcfCode ? (
              <>
                <span aria-hidden="true" className="select-none" style={{ filter: wordFilter }}>
                  {w.qcfCode}
                </span>
                <span className="sr-only">{w.text}</span>
              </>
            ) : (
              <span className="select-text">{w.text}</span>
            );
          const isSteppedOccurrence = tajweedActiveOccurrenceKey === wordKey;
          const isTajweedAyahActive = Boolean(
            (activeWord && activeWord.verseKey === w.verseKey) ||
            (tajweedActiveOccurrenceKey && tajweedActiveOccurrenceKey.startsWith(`${w.verseKey}:`)),
          );

          const tajweedWordAttrs = {
            "data-study-selected": selectedVerseKey === w.verseKey ? "true" : undefined,
            "data-tajweed-ayah-active": isTajweedAyahActive ? "true" : undefined,
            "data-tajweed-occurrence": isFocusedOccurrence ? "true" : undefined,
            "data-tajweed-occurrence-active": isSteppedOccurrence ? "true" : undefined,
          };

          if (hasMeaning || hasTajweed) {
            const isOpen = activeWord?.verseKey === w.verseKey && activeWord?.wordPosition === w.position;
            const isSpoken = highlightedWord?.verseKey === w.verseKey && highlightedWord.position === w.position;
            const nextPayload: ActiveWord = {
              verseKey: w.verseKey,
              wordPosition: w.position,
              wordText: w.text,
              meaning: hasMeaning ? meaning : undefined,
              tajweedGroups: w.qcfGroups,
              anchor: null as unknown as HTMLElement,
            };
            const meaningTintStyle =
              hasMeaning && !isTajweedToken && !isOpen && !isSpoken
                ? {
                    color: "color-mix(in srgb, var(--primary) 60%, var(--foreground))",
                    backgroundColor: "color-mix(in srgb, var(--primary) 10%, transparent)",
                    borderRadius: "0.15em",
                  }
                : undefined;
            const textDecorationStyle =
              hasMeaning && !isTajweedToken
                ? {
                    textDecorationColor: "color-mix(in srgb, var(--primary) 60%, transparent)",
                    textDecorationStyle: (isOpen ? "solid" : "dotted") as "solid" | "dotted",
                  }
                : undefined;
            return (
              <span
                key={key}
                data-word-key={wordKey}
                data-ayah-key={w.verseKey}
                data-ayah-selectable={!readOnly && onAyahAction ? "true" : undefined}
                {...tajweedWordAttrs}
                role="button"
                tabIndex={0}
                data-word-active={isOpen ? "true" : undefined}
                aria-pressed={isOpen}
                data-playback-word={isSpoken ? "true" : undefined}
                data-playback-verse={highlightedVerseKey === w.verseKey ? w.verseKey : undefined}
                onClick={(event) => {
                  event.stopPropagation();
                  onActiveWordChange(isOpen ? null : { ...nextPayload, anchor: event.currentTarget });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    onActiveWordChange(isOpen ? null : { ...nextPayload, anchor: e.currentTarget });
                  }
                }}
                className={`relative inline shrink-0 cursor-pointer appearance-none rounded-sm border-0 p-0 transition-colors [font:inherit] hover:bg-primary/10 focus:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                  hasMeaning && !isTajweedToken ? "underline underline-offset-4 " : ""
                }${isOpen && !isTajweedToken ? "bg-primary/15 text-foreground" : ""}`}
                style={{
                  lineHeight: "inherit",
                  verticalAlign: "baseline",
                  ...meaningTintStyle,
                  ...textDecorationStyle,
                }}
                aria-label={
                  hasMeaning && !hasTajweed
                    ? t(language, "mushaf.wordMeaning", { word: w.text })
                    : `${tajweedGuideText(language, "popoverHeaderLabel")}: ${w.text}`
                }
              >
                {wordContent}
              </span>
            );
          }

          const isWordHighlighted = highlightedWord?.verseKey === w.verseKey && highlightedWord.position === w.position;
          const isVerseActive = highlightedVerseKey === w.verseKey;

          return (
            <span
              key={key}
              data-word-key={wordKey}
              data-ayah-key={w.verseKey}
              data-ayah-selectable={!readOnly && onAyahAction ? "true" : undefined}
              {...tajweedWordAttrs}
              data-playback-verse={isVerseActive ? w.verseKey : undefined}
              data-listening-verse={readOnly ? w.verseKey : undefined}
              data-playback-word={isWordHighlighted ? "true" : undefined}
              data-listening-word={isWordHighlighted ? "" : undefined}
              className="shrink-0 rounded-sm"
              aria-hidden={!showWordMeanings}
            >
              {wordContent}
            </span>
          );
        })}
      </div>
    </div>
  );
});

/**
 * The width this line would occupy at its natural word spacing.

/**
 * Sizes the page to the paper.
 *
 * A printed Mushaf line runs margin to margin. QCF v2 is cut so that every full
 * line on a given page has the same natural width, so the honest way to fill the
 * measure is to scale the *type* until the longest line lands on the margin —
 * not to leave the type small and let `space-between` blow the word gaps open,
 * which is what a fixed `cqi` size produced.
 *
 * Then, per line: anything still overrunning is scaled down rather than clipped
 * (the defect that cut the first lines off page 599), and anything far short of
 * the measure is centred rather than spread.
 *
 * Two measure/write passes per page turn or resize, never interleaved.
 */
/**
 * How much of a line slot the line box may claim.
 *
 * QCF v2 is cut for exactly this fifteen-line page, so its box is close to its
 * ink and it can use nearly the whole slot. The Unicode fallback is set in
 * Amiri Quran, whose marks paint well outside the box `offsetHeight` reports —
 * scaling it to the same rule stacked one line's kasrahs into the next line's
 * ink.
 */
/**
 * How much of a line slot the line box may claim; the rest is leading.
 *
 * Nudged down from 0.94 to 0.88 for QCF — a small, deliberate increase in the
 * air between lines, which readers found tight.
 */
/**
 * CRITICAL RULE: The 15-line page is a facsimile and its geometry is data, not styling.
 * This non-negotiable rule prevents 'just nudging' leading or line counts, which breaks the Mushaf layout.
 * SLOT_INK_ALLOWANCE adjusts the ink-to-slot ratio (internal letter scaling) without altering the 15-line geometry.
 */
const SLOT_INK_ALLOWANCE = { "qcf-v2": 0.9, fallback: 0.72 } as const;

/**
 * The reader's type-size choice, as a multiplier on the ink allowance above.
 *
 * It scales the letters inside the fifteen slots. It cannot add, remove, or
 * re-break a line, because those are page data — so "larger text" here means
 * exactly what it means in print: the same page, set heavier.
 */
const TEXT_SCALE_FACTOR: Record<MushafTextScale, number> = { small: 0.9, medium: 1, large: 1.08 };

/** Past this the descenders of one line reach the marks of the next. */
const MAX_INK_ALLOWANCE = 0.94;

export function resolveInkAllowance(useQcfGlyphs: boolean, textScale: MushafTextScale) {
  const base = useQcfGlyphs ? SLOT_INK_ALLOWANCE["qcf-v2"] : SLOT_INK_ALLOWANCE.fallback;
  return Math.min(base * TEXT_SCALE_FACTOR[textScale], MAX_INK_ALLOWANCE);
}

type LineFitterOptions = {
  baselineKey: string;
  isTajweed: boolean;
  inkHeightEm?: number;
  isV2Ready: () => boolean;
};

function computeV4BaselineOffsetEm(v2Family: string, v4Family: string, sampleCode?: string): number {
  if (typeof document === "undefined" || !sampleCode) return 0;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return 0;
  ctx.direction = "rtl";
  ctx.font = `100px "${v2Family}"`;
  const m2 = ctx.measureText(sampleCode);
  ctx.font = `100px "${v4Family}"`;
  const m4 = ctx.measureText(sampleCode);
  const delta =
    (m2.fontBoundingBoxAscent - m2.fontBoundingBoxDescent - (m4.fontBoundingBoxAscent - m4.fontBoundingBoxDescent)) /
    200;
  return Number.isFinite(delta) && Math.abs(delta) < 0.5 ? delta : 0;
}

function useLineFitter(dependencyKey: string, inkAllowance: number, options?: LineFitterOptions, minimumFit = 0.6) {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const v2FitRef = useRef<
    Map<string, { scale: number; measure: number; viewport: string; available: number; slotHeight: number }>
  >(new Map());
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let frame = 0;
    let containmentFrame = 0;
    let cancelled = false;
    let fittedScale = "1";
    let fittedMeasure = 0;
    let fittedViewport = "";

    const fit = () => {
      // A reader panel temporarily hides the paper. Preserve its last real
      // fitted measures until it is visible again, including in WebKit.
      if (!canvas.clientWidth || !canvas.clientHeight) return;
      const column = canvas.firstElementChild as HTMLElement | null;
      const contents = Array.from(canvas.querySelectorAll<HTMLElement>("[data-mushaf-line-content]"));
      const first = contents[0];
      if (!column || !first) return;

      /* The two halves of a spread share one parent, so writing the measure
         there gave both pages whichever fitter happened to run last. Each page
         owns its own measure: the vars are set on its canvas and inherited by
         its column. */
      const page = canvas;
      const magnification = Number.parseFloat(getComputedStyle(canvas).getPropertyValue("--mushaf-magnification")) || 1;
      // Native scrollbar space changes clientWidth during enlargement. It
      // must not be mistaken for a new reading viewport and refit the ink.
      const viewport = `${window.innerWidth}:${window.innerHeight}`;
      if (magnification > 1 && fittedMeasure > 0 && viewport === fittedViewport) {
        page.style.setProperty("--mushaf-fit", fittedScale);
        page.style.setProperty("--mushaf-measure", `${Math.round(fittedMeasure * magnification)}px`);
        return;
      }

      // Measure natural type, never an earlier fitted page. Reduce Motion
      // must keep layout transitions at zero so these synchronous reads are
      // current after both font and viewport changes.
      page.style.setProperty("--mushaf-measure", "100%");
      page.style.setProperty("--mushaf-fit", "1");
      for (const content of contents) {
        content.style.transform = "";
        content.style.justifyContent = "";
      }
      const available = first.clientWidth;
      const slotHeight = first.parentElement?.getBoundingClientRect().height ?? 0;
      if (available <= 0 || slotHeight <= 0) return;

      // Single read pass: measure natural width of all lines in one loop without style mutation in between
      const lineCount = contents.length;
      const naturalWidths = new Float64Array(lineCount);
      let widest = 0;

      for (let i = 0; i < lineCount; i++) {
        const content = contents[i]!;
        const childCount = content.children.length;
        const gap = Number.parseFloat(getComputedStyle(content).columnGap) || 0;
        let natural = gap * Math.max(0, childCount - 1);
        const children = content.children;
        for (let j = 0; j < childCount; j++) {
          // Fractional advances matter across a whole Arabic line; rounding
          // every word can accumulate several pixels of overflow in Chromium.
          natural += (children[j] as HTMLElement).getBoundingClientRect().width;
        }
        if (content.scrollWidth > content.clientWidth) {
          natural = Math.max(natural, content.scrollWidth);
        }
        naturalWidths[i] = natural;
        if (childCount >= 5 && natural > widest) {
          widest = natural;
        }
      }

      // Keep fractional height just as we keep fractional word advances.
      // Integer DOM heights bias opening-page fitting differently by engine.
      const lineHeight = first.getBoundingClientRect().height;
      if (!widest) widest = Math.max(...naturalWidths);
      // Mobile Chromium may defer inherited container-unit font updates during
      // a resize. Normalize by the font actually used for these measurements,
      // rather than assuming that the requested fit has already been applied.
      // Opening pages own a narrower size container. Normalize against the
      // container that actually supplies their font units, not the outer paper.
      const typeContainer = canvas.querySelector<HTMLElement>(".mushaf-opening") ?? canvas;
      const canvasStyle = getComputedStyle(typeContainer);
      const contentWidth =
        typeContainer.clientWidth - parseFloat(canvasStyle.paddingLeft) - parseFloat(canvasStyle.paddingRight);
      const contentHeight =
        typeContainer.clientHeight - parseFloat(canvasStyle.paddingTop) - parseFloat(canvasStyle.paddingBottom);
      const naturalFontSize =
        (canvas.dataset.mushafRendering === "qcf-v2"
          ? Math.min(contentWidth * 0.046, contentHeight * 0.046)
          : Math.min(contentWidth * 0.036, contentHeight * 0.041)) / magnification;
      const renderedFontSize = Number.parseFloat(getComputedStyle(first).fontSize);
      const effectiveFit = naturalFontSize > 0 ? renderedFontSize / naturalFontSize : magnification;
      const baseWidest = effectiveFit > 0 ? widest / effectiveFit : widest;
      const rawBaseLineHeight = effectiveFit > 0 ? lineHeight / effectiveFit : lineHeight;
      const baseSlotHeight = slotHeight / magnification;
      const baseAvailable = available / magnification;
      const opts = optionsRef.current;
      const v2Baseline = opts?.isTajweed ? v2FitRef.current.get(opts.baselineKey) : undefined;
      const reuseV2Baseline =
        v2Baseline !== undefined &&
        v2Baseline.viewport === viewport &&
        Math.abs(v2Baseline.available - baseAvailable) <= 1 &&
        Math.abs(v2Baseline.slotHeight - baseSlotHeight) <= 1;

      let measure: number;
      let scale: number;
      if (reuseV2Baseline) {
        measure = v2Baseline.measure;
        scale = v2Baseline.scale;
      } else {
        // QCF v4 reports a ~2.59em font box even when inked glyphs span ~1.65-2.13em;
        // clamp with signed inkHeightEm so turning pages in Tajweed mode stays at v2 scale.
        const baseLineHeight =
          opts?.isTajweed && opts.inkHeightEm && opts.inkHeightEm > 0 && naturalFontSize > 0
            ? Math.min(rawBaseLineHeight, opts.inkHeightEm * naturalFontSize)
            : rawBaseLineHeight;
        const verticalScale = baseLineHeight > 0 ? (baseSlotHeight * inkAllowance) / baseLineHeight : 1;
        measure = Math.min(baseWidest * verticalScale, baseAvailable);
        scale = Math.min(Math.max(baseWidest > 0 ? measure / baseWidest : 1, minimumFit), 2.4);
        if (opts && !opts.isTajweed && opts.isV2Ready()) {
          v2FitRef.current.set(opts.baselineKey, {
            scale,
            measure,
            viewport,
            available: baseAvailable,
            slotHeight: baseSlotHeight,
          });
        }
      }

      // Single write pass: apply calculated scale and transforms
      page.style.setProperty("--mushaf-measure", `${Math.round(measure * magnification)}px`);
      page.style.setProperty("--mushaf-fit", scale.toFixed(6));
      fittedScale = scale.toFixed(6);
      fittedMeasure = measure;
      fittedViewport = viewport;

      for (let i = 0; i < lineCount; i++) {
        const content = contents[i]!;
        const nat = effectiveFit > 0 ? naturalWidths[i]! / effectiveFit : naturalWidths[i]!;
        const scaledNat = nat * scale;
        const fill = measure > 0 ? scaledNat / measure : 1;

        content.style.transform = fill > 1 ? `scale(${(1 / fill).toFixed(4)})` : "";
        // QCF carries the printed line's spacing in its glyph advances. Flex
        // justification must never distribute spare page width between words.
        content.style.justifyContent = "center";
      }

      // Font fitting changes hinting and em-based gaps. Measure the resulting
      // advances once more, then contain any residual overrun without reflow.
      cancelAnimationFrame(containmentFrame);
      containmentFrame = requestAnimationFrame(() => {
        const corrections = contents.map((content) => {
          const parent = content.parentElement!.getBoundingClientRect();
          const boxes = Array.from(content.children, (child) => child.getBoundingClientRect());
          if (!boxes.length) return null;
          const left = Math.min(...boxes.map((box) => box.left));
          const right = Math.max(...boxes.map((box) => box.right));
          if (left >= parent.left && right <= parent.right) return null;
          const width = right - left;
          const factor = Math.min(1, parent.width / width);
          const contentBox = content.getBoundingClientRect();
          const origin = contentBox.left + contentBox.width / 2;
          const center = origin + ((left + right) / 2 - origin) * factor;
          const shift = parent.left + parent.width / 2 - center;
          const current = content.style.transform ? Number(content.style.transform.match(/scale\(([^)]+)\)/)?.[1]) : 1;
          return `translateX(${shift.toFixed(5)}px) scale(${(current * factor).toFixed(5)})`;
        });
        contents.forEach((content, index) => {
          const correction = corrections[index];
          if (correction) content.style.transform = correction;
        });
      });
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };

    fit();
    const observer = new ResizeObserver(schedule);
    observer.observe(canvas);

    void document.fonts?.ready?.then?.(() => {
      if (!cancelled) schedule();
    });
    // A swap can begin after the initial ready promise has resolved.
    document.fonts?.addEventListener("loadingdone", schedule);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(containmentFrame);
      observer.disconnect();
      document.fonts?.removeEventListener("loadingdone", schedule);
    };
  }, [dependencyKey, inkAllowance, minimumFit]);

  return canvasRef;
}

/** Which of the fifteen slots carry words, and which carry a heading or the
 *  basmalah. Shared by both pages of a spread. */
function useLineDetails(lines: MushafWordToken[][], pageNumber: number, onlySurah?: number) {
  return useMemo<LineDetail[]>(() => {
    const slots: LineDetail[] = Array.from({ length: MUSHAF_LINES_PER_PAGE }, () => ({ type: "empty" }));

    // 1. Fill word tokens
    for (let l = 0; l < lines.length && l < MUSHAF_LINES_PER_PAGE; l++) {
      const lineWords = lines[l];
      if (lineWords && lineWords.length > 0) {
        slots[l] = { type: "text", words: lineWords };
      }
    }

    // 2. Surah placements from canonical map
    for (const [sStr, pl] of Object.entries(SURAH_PLACEMENTS)) {
      const surahNum = Number(sStr);
      if (onlySurah !== undefined && surahNum !== onlySurah) continue;
      if (pl.page === pageNumber) {
        const headerIdx = pl.line - 1;
        if (headerIdx >= 0 && headerIdx < MUSHAF_LINES_PER_PAGE && slots[headerIdx]?.type === "empty") {
          slots[headerIdx] = pl.openingBand
            ? { type: "surah-opening", surah: surahNum, withBismillah: surahNum !== 9 }
            : { type: "surah-header", surah: surahNum };
        }
        if (pl.bismillahLine) {
          const bismillahIdx = pl.bismillahLine - 1;
          if (bismillahIdx >= 0 && bismillahIdx < MUSHAF_LINES_PER_PAGE && slots[bismillahIdx]?.type === "empty") {
            slots[bismillahIdx] = { type: "bismillah" };
          }
        }
      }
    }

    // 3. If previous page had Surah header at line 15, page starts with Bismillah on line 1 (unless Surah 9)
    for (const [sStr, pl] of Object.entries(SURAH_PLACEMENTS)) {
      const surahNum = Number(sStr);
      if (onlySurah !== undefined && surahNum !== onlySurah) continue;
      if (pl.page === pageNumber - 1 && pl.line === 15 && surahNum !== 9) {
        if (slots[0]?.type === "empty") {
          slots[0] = { type: "bismillah" };
        }
      }
    }

    return slots;
  }, [lines, pageNumber, onlySurah]);
}

/**
 * The printed page's own header and footer.
 *
 * A bound Mushaf names every page on the page itself — surah at the head, juz
 * at the outer corner, the number at the foot — and that is what makes a
 * two-page spread legible: the chrome can only ever name one of the two pages,
 * while the paper names both. The bands sit outside the fifteen line slots, so
 * the canonical geometry is untouched; only the height the slots divide changes.
 */
function PageFurnitureHead({
  surahNumber,
  juzNumber,
  language,
  onSurahClick,
  onJuzClick,
}: {
  surahNumber: number | null;
  juzNumber: number;
  language: AppLanguage;
  onSurahClick?: () => void;
  onJuzClick?: () => void;
}) {
  return (
    <div
      className="mushaf-page-furniture grid shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1"
      dir="rtl"
    >
      {onJuzClick ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onJuzClick();
          }}
          data-testid="mushaf-furniture-juz-btn"
          className="mushaf-page-furniture__juz group flex h-11 min-w-0 max-w-full cursor-pointer items-center justify-self-start rounded-full px-1 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring"
        >
          <span className="mushaf-furniture-pill arabic-ui">
            {t(language, "mushaf.juzLabel", { juz: formatNumerals(juzNumber, language) })}
          </span>
        </button>
      ) : (
        <span className="mushaf-furniture-pill arabic-ui justify-self-start" aria-hidden="true">
          {t(language, "mushaf.juzLabel", { juz: formatNumerals(juzNumber, language) })}
        </span>
      )}
      {surahNumber !== null &&
        (onSurahClick ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSurahClick();
            }}
            data-testid="mushaf-furniture-surah-btn"
            className="mushaf-page-furniture__cartouche group flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-1 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            <span className="mushaf-furniture-pill arabic-ui">{getSurahDisplayName(surahNumber, language)}</span>
          </button>
        ) : (
          <span className="mushaf-furniture-pill arabic-ui" aria-hidden="true">
            {getSurahDisplayName(surahNumber, language)}
          </span>
        ))}
      {/* Balances the juz label so the cartouche stays optically centred. */}
      <span className="mushaf-page-furniture__juz invisible min-w-0 shrink truncate" aria-hidden="true">
        {t(language, "mushaf.juzLabel", { juz: formatNumerals(juzNumber, language) })}
      </span>
    </div>
  );
}

function PageFurnitureFoot({
  pageNumber,
  language,
  onPageClick,
  floating = false,
}: {
  pageNumber: number;
  language: AppLanguage;
  onPageClick?: () => void;
  floating?: boolean;
}) {
  const [highlighted, setHighlighted] = useState(false);
  const initialMount = useRef(true);

  useEffect(() => {
    if (initialMount.current) {
      initialMount.current = false;
      return;
    }
    setHighlighted(true);
    const timer = window.setTimeout(() => setHighlighted(false), 700);
    return () => window.clearTimeout(timer);
  }, [pageNumber]);

  const pillClassName = `mushaf-furniture-pill min-w-[2.75rem] tabular-nums ${
    highlighted
      ? "border-primary/50 bg-card text-primary font-black"
      : "border-border/80 bg-card/90 text-foreground group-hover:bg-muted group-active:bg-muted"
  }`;

  if (floating) {
    return onPageClick ? (
      <MushafChromeButton
        dir={language === "ar" ? "rtl" : "ltr"}
        onClick={(e) => {
          e.stopPropagation();
          onPageClick();
        }}
        data-testid="mushaf-furniture-page-btn"
        data-page-highlighted={highlighted}
        aria-label={t(language, "mushaf.pagePosition", { position: formatNumerals(pageNumber, language) })}
      >
        <bdi className="tabular-nums">{formatNumerals(pageNumber, language)}</bdi>
      </MushafChromeButton>
    ) : (
      <span className="flex h-11 min-w-11 items-center justify-center px-1" aria-hidden="true">
        <span className={pillClassName}>{formatNumerals(pageNumber, language)}</span>
      </span>
    );
  }

  return (
    <div className="mushaf-page-furniture mushaf-page-furniture--foot flex shrink-0 items-end justify-center" dir="rtl">
      {onPageClick ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPageClick();
          }}
          data-testid="mushaf-furniture-page-btn"
          aria-label={t(language, "mushaf.pagePosition", { position: formatNumerals(pageNumber, language) })}
          className="mushaf-page-furniture__folio group cursor-pointer rounded-full transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <span className={pillClassName}>{formatNumerals(pageNumber, language)}</span>
        </button>
      ) : (
        <span className="mushaf-page-furniture__folio" aria-hidden="true">
          <span className={pillClassName}>{formatNumerals(pageNumber, language)}</span>
        </span>
      )}
    </div>
  );
}

/**
 * One printed page: its glosses, its fifteen slots, its own fitter.
 *
 * Lifted out of the viewer so a wide screen can hold two side by side.
 * Everything here is per-page and must not be shared — the measure and the type
 * size are derived from this page's own longest line, and an open gloss belongs
 * to the page it was tapped on.
 */
function MushafPageCanvas({
  lines,
  language,
  pageNumber,
  direction,
  theme,
  useQcfGlyphs,
  showWordMeanings,
  inkStroke,
  spreadSide,
  textScale,
  showPageIdentity,
  isFloatingLayout = false,
  focusMode = false,
  onAyahAction,
  onAyahContext,
  highlightedVerseKey,
  selectedVerseKey,
  readOnly = false,
  highlightedWord,
  onSurahClick,
  onJuzClick,
  onPageClick,
  onlySurah,
  tajweed,
}: {
  lines: MushafWordToken[][];
  language: AppLanguage;
  pageNumber: number;
  direction: "ltr" | "rtl";
  theme: MushafPageTheme;
  useQcfGlyphs: boolean;
  showWordMeanings: boolean;
  inkStroke: string;
  spreadSide?: "right" | "left";
  textScale: MushafTextScale;
  magnification?: number;
  /**
   * Whether the page names itself.
   *
   * Where the chrome already carries the surah forty pixels above the paper —
   * a phone, a portrait tablet — a second copy inside the frame buys nothing
   * and costs a tenth of the reading height. In a spread, in a rail layout, or
   * with the chrome hidden, the page is the only thing that can say where it is.
   */
  showPageIdentity: boolean;
  isFloatingLayout?: boolean;
  focusMode?: boolean;
  onAyahAction?: (verseKey: string, pageNumber: number) => void;
  onAyahContext?: (verseKey: string, pageNumber: number) => void;
  highlightedVerseKey?: string | null;
  selectedVerseKey?: string | null;
  readOnly?: boolean;
  highlightedWord?: PlaybackWord | null;
  onSurahClick?: () => void;
  onJuzClick?: () => void;
  onPageClick?: () => void;
  onlySurah?: number;
  tajweed?: MushafTajweedViewerConfig;
}) {
  const isFloating = isFloatingLayout ?? false;
  const sourceWord = lines.flat().find((word) => word.qcfFont);
  const pageFont = sourceWord?.qcfFont ?? `qcf-v2-page-${pageNumber}`;
  const [v2Ready, setV2Ready] = useState(() => !useQcfGlyphs || isQcfFontReady(pageNumber));
  useEffect(() => {
    if (!useQcfGlyphs) {
      setV2Ready(false);
      return;
    }
    if (isQcfFontReady(pageNumber)) {
      setV2Ready(true);
      return;
    }
    setV2Ready(false);
    let active = true;
    void loadQcfFont(pageNumber)
      .then((loaded) => {
        if (active && loaded) setV2Ready(true);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [pageNumber, useQcfGlyphs]);
  const v2EndFont = sourceWord && useQcfGlyphs && v2Ready ? `qcf-v2-page-${pageNumber}` : undefined;
  const v2EndStroke = v2EndFont ? inkStroke : undefined;
  const sampleGlyph = sourceWord?.qcfCode;
  const baselineOffsetEm = useMemo(
    () => (v2EndFont && sampleGlyph ? computeV4BaselineOffsetEm(v2EndFont, pageFont, sampleGlyph) : 0),
    [v2EndFont, pageFont, sampleGlyph],
  );
  const svgFilterToken = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const tajweedWeightId = `tajweed-weight-${svgFilterToken}`;
  const tajweedMuteId = `tajweed-mute-${svgFilterToken}`;
  const tajweedWeightFilter = sourceWord ? `url(#${tajweedWeightId})` : undefined;
  const tajweedMuteFilter = sourceWord ? `url(#${tajweedMuteId})` : undefined;
  const tajweedWeightOffset =
    theme === "light" ? { x: 0.4, y: 0.25 } : theme === "oled" ? { x: 0.28, y: 0.18 } : { x: 0.35, y: 0.2 };
  const showPageFurnitureHead = !focusMode && showPageIdentity && (Boolean(spreadSide) || !isFloating);
  const showPageFurnitureFoot = !focusMode && showPageIdentity && (Boolean(spreadSide) || !isFloating);
  const [activeWord, setActiveWord] = useState<ActiveWord | null>(null);
  const tajweedInteractive = tajweed?.interactive ?? false;
  const tajweedFocusedRules = tajweed?.focusedRules;

  useEffect(() => {
    if (!showWordMeanings && !tajweedInteractive) setActiveWord(null);
  }, [showWordMeanings, tajweedInteractive]);

  useEffect(() => {
    setActiveWord(null);
  }, [pageNumber]);

  // One lookup per word per page, rather than one per word per render.
  const meanings = useMemo(() => {
    const found = new Map<string, QuranWordMeaning>();
    if (!showWordMeanings) return found;
    for (const words of lines) {
      for (const word of words) {
        if (word.isEnd) continue;
        const meaning = getQuranWordMeaningEntry(word.verseKey, word.text, word.position);
        if (meaning) found.set(`${word.verseKey}:${word.position}`, meaning);
      }
    }
    return found;
  }, [lines, showWordMeanings]);

  const lineDetails = useLineDetails(lines, pageNumber, onlySurah);
  const isOpening = OPENING_PAGES.has(pageNumber);
  let listeningGeometry: CSSProperties | undefined;
  if (onlySurah !== undefined) {
    const firstLine = lineDetails.findIndex((line) => line.type !== "empty");
    const lastLine = lineDetails.findLastIndex((line) => line.type !== "empty");
    listeningGeometry = { flex: "none", blockSize: "var(--mushaf-listening-height)" };
    if (!isOpening && firstLine >= 0) {
      // Shorten the outside of the passage while keeping the ink in its
      // original slots at the full page's fitted size.
      listeningGeometry.marginBlockStart = `calc(var(--mushaf-listening-slot) * -${firstLine})`;
      listeningGeometry.marginBlockEnd = `calc(var(--mushaf-listening-slot) * -${MUSHAF_LINES_PER_PAGE - 1 - lastLine})`;
    }
  }
  useLayoutEffect(() => retainQcfFonts([pageNumber]), [pageNumber]);
  const canvasRef = useLineFitter(
    // Retain the normal-page fit across enlargement. Restarting the fitter
    // measures its previously fitted frame and cancels part of the zoom.
    `${pageNumber}:${useQcfGlyphs}:${pageFont}:${lines.length}:${textScale}`,
    resolveInkAllowance(useQcfGlyphs, textScale),
    {
      baselineKey: `${pageNumber}:${textScale}:${useQcfGlyphs}:${spreadSide ?? "single"}`,
      isTajweed: Boolean(sourceWord),
      inkHeightEm: sourceWord?.qcfInkHeight,
      isV2Ready: () =>
        !useQcfGlyphs ||
        typeof document.fonts === "undefined" ||
        isQcfFontReady(pageNumber) ||
        Array.from(document.fonts).some(
          (face) => face.family.replace(/^"|"$/g, "") === pageFont && face.status === "loaded",
        ),
    },
  );

  /* Each page names itself, so a spread is not two anonymous columns under one
     chrome label. Taken from the page's own first verse. */
  const pageSurahNumber = useMemo(() => {
    for (const line of lines) {
      const first = line?.[0];
      if (!first) continue;
      const surah = Number(first.verseKey.split(":")[0]);
      return Number.isFinite(surah) ? surah : null;
    }
    return getSurahNumberForPage(pageNumber);
  }, [lines, pageNumber]);
  const pageJuzNumber = useMemo(() => getJuzNumberForPage(pageNumber), [pageNumber]);
  const handleActiveWordChange = useCallback((word: ActiveWord | null) => setActiveWord(word), []);

  // Keep line handlers stable when the host updates its playback clock.
  const handlers = useRef({ onAyahAction, onAyahContext });
  useLayoutEffect(() => {
    handlers.current = { onAyahAction, onAyahContext };
  }, [onAyahAction, onAyahContext]);
  const handleAyahAction = useCallback((key: string) => handlers.current.onAyahAction?.(key, pageNumber), [pageNumber]);
  const handleAyahContext = useCallback(
    (key: string) => handlers.current.onAyahContext?.(key, pageNumber),
    [pageNumber],
  );
  const activeWordKey = activeWord ? `${activeWord.verseKey}:${activeWord.wordPosition}` : null;
  const resolvedPopoverMeaning = activeWord
    ? (activeWord.meaning ?? (activeWordKey ? meanings.get(activeWordKey) : undefined))
    : undefined;
  const popoverMeanings = useMemo(
    () => (resolvedPopoverMeaning ? [resolvedPopoverMeaning] : null),
    [resolvedPopoverMeaning],
  );
  const popoverTajweed = useMemo<TajweedWordPopoverData | null>(() => {
    if (!activeWord || !tajweed?.interactive || !activeWordKey) return null;
    const study = tajweed.studyMap.get(activeWordKey);
    const groups = activeWord.tajweedGroups ?? [];
    if (!study && !groups.some(isNamedTajweedGroup)) return null;
    const ayahWords =
      study?.ayahWords ??
      lines
        .flat()
        .filter((w) => !w.isEnd && w.verseKey === activeWord.verseKey)
        .map((w) => ({ position: w.position, text: w.text }));
    return {
      verseKey: activeWord.verseKey,
      position: activeWord.wordPosition,
      wordText: activeWord.wordText,
      theme,
      groups,
      studyChapter: study?.chapter,
      studyRow: study?.row,
      ayahWords,
      showExplanations: tajweed.showExplanations,
      explanationLanguage: tajweed.explanationLanguage,
      focusedRules: tajweed.focusedRules,
      onHighlightSimilar: tajweed.onHighlightSimilar,
      canPlayAudio: tajweed.canPlayWordAudio(activeWord.verseKey, activeWord.wordPosition),
      onPlayAudio: tajweed.onPlayWordAudio,
    };
  }, [activeWord, activeWordKey, lines, tajweed, theme]);

  return (
    <div
      ref={canvasRef}
      className={`relative ${spreadSide ? "mushaf-spread__page" : "flex-1"} mushaf-page-canvas min-h-0 min-w-0 px-1 sm:px-5 ${
        isFloating ? "" : "py-1 sm:py-2"
      }`}
      style={{ containerType: "size", ...listeningGeometry }}
      data-mushaf-rendering={useQcfGlyphs ? "qcf-v2" : "unicode-fallback"}
      data-mushaf-page={pageNumber}
      data-qcf-edition={sourceWord ? "v4-tajweed" : undefined}
      data-tajweed-highlight={sourceWord ? (tajweed?.highlightStyle ?? "word") : undefined}
      data-tajweed-focused={sourceWord && tajweedFocusedRules?.length ? tajweedFocusedRules.join("-") : undefined}
      tabIndex={readOnly ? undefined : -1}
      role={readOnly ? undefined : "group"}
      aria-label={
        readOnly ? undefined : t(language, "mushaf.pageLabel", { page: formatNumerals(pageNumber, language) })
      }
    >
      {sourceWord && (
        <svg aria-hidden="true" focusable="false" width="0" height="0" className="pointer-events-none absolute">
          <defs>
            <filter id={tajweedWeightId} x="-15%" y="-25%" width="130%" height="150%" colorInterpolationFilters="sRGB">
              <feOffset in="SourceGraphic" dx={tajweedWeightOffset.x} dy="0" result="r" />
              <feOffset in="SourceGraphic" dx={-tajweedWeightOffset.x} dy="0" result="l" />
              <feOffset in="SourceGraphic" dx="0" dy={tajweedWeightOffset.y} result="d" />
              <feMerge>
                <feMergeNode in="r" />
                <feMergeNode in="l" />
                <feMergeNode in="d" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id={tajweedMuteId} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values={tajweedMuteColorMatrix(theme)} />
            </filter>
          </defs>
        </svg>
      )}
      {isOpening ? (
        <div
          className={`mushaf-opening relative flex h-full w-full items-center justify-center ${
            isFloating ? "p-1.5 sm:p-3" : "p-2 sm:p-4"
          }`}
        >
          <div
            className="mushaf-opening__content relative z-10 flex h-full w-full flex-col justify-between p-3 sm:p-4"
            style={{ maxWidth: "min(100%, calc(100cqh * 2 / 3))" }}
            data-testid="mushaf-opening-content"
          >
            {showPageFurnitureHead && (
              <PageFurnitureHead
                surahNumber={pageSurahNumber}
                juzNumber={pageJuzNumber}
                language={language}
                onSurahClick={onSurahClick}
                onJuzClick={onJuzClick}
              />
            )}
            <div
              data-mushaf-column=""
              className="grid h-[60%] min-h-0 w-full self-center my-auto"
              style={{
                gridTemplateRows: "repeat(8, minmax(0, 1fr))",
                fontFamily: useQcfGlyphs ? `${pageFont}, var(--font-mushaf)` : "var(--font-mushaf)",
                fontPalette: sourceWord?.qcfPalette,
                fontSize: useQcfGlyphs
                  ? "calc(min(4.6cqi, 4.6cqh) * var(--mushaf-fit, 1))"
                  : "calc(min(3.6cqi, 4.1cqh) * var(--mushaf-fit, 1))",
                fontWeight: 400,
                fontSynthesis: "none",
                WebkitTextStrokeWidth: useQcfGlyphs && !sourceWord ? inkStroke : "0px",
                WebkitTextStrokeColor: "currentColor",
              }}
            >
              {lineDetails.slice(0, 8).map((line, lineIdx) => (
                <div key={lineIdx} className="flex min-h-0 w-full items-center justify-center">
                  {line.type === "surah-header" ? (
                    <MushafSurahHeader surahNumber={line.surah} language={language} hideArtwork={false} />
                  ) : line.type === "surah-opening" ? (
                    <SurahOpeningBand
                      surahNumber={line.surah}
                      language={language}
                      withBismillah={line.withBismillah}
                      hideArtwork={false}
                    />
                  ) : line.type === "bismillah" ? (
                    <BismillahLine />
                  ) : line.type === "text" ? (
                    <MushafTextLine
                      words={line.words}
                      language={language}
                      theme={theme}
                      useQcfGlyphs={useQcfGlyphs}
                      showWordMeanings={showWordMeanings}
                      meanings={meanings}
                      activeWord={
                        activeWord &&
                        line.words.some(
                          (w) => w.verseKey === activeWord.verseKey && w.position === activeWord.wordPosition,
                        )
                          ? activeWord
                          : null
                      }
                      highlightedVerseKey={highlightedVerseKey}
                      selectedVerseKey={selectedVerseKey}
                      readOnly={readOnly}
                      highlightedWord={lineHighlight(line.words, highlightedWord)}
                      tajweedWeightFilter={tajweedWeightFilter}
                      tajweedMuteFilter={tajweedMuteFilter}
                      v2EndFont={v2EndFont}
                      v2EndStroke={v2EndStroke}
                      baselineOffsetEm={baselineOffsetEm}
                      tajweedInteractive={tajweedInteractive}
                      tajweedFocusedRules={tajweedFocusedRules}
                      tajweedActiveOccurrenceKey={tajweed?.activeOccurrenceKey}
                      tajweedStudyMap={tajweed?.studyMap}
                      onActiveWordChange={handleActiveWordChange}
                      onAyahAction={handleAyahAction}
                      onAyahContext={onAyahContext ? handleAyahContext : undefined}
                    />
                  ) : (
                    <div className="h-full" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>
            {showPageFurnitureFoot && (
              <PageFurnitureFoot pageNumber={pageNumber} language={language} onPageClick={onPageClick} />
            )}
          </div>
        </div>
      ) : (
        <div className="mushaf-page-frame relative z-10 mx-auto flex h-full w-full flex-col">
          {showPageFurnitureHead && (
            <PageFurnitureHead
              surahNumber={pageSurahNumber}
              juzNumber={pageJuzNumber}
              language={language}
              onSurahClick={onSurahClick}
              onJuzClick={onJuzClick}
            />
          )}
          {/* The fifteen slots, and nothing else: a stable hook for the
              geometry assertions that guard DEC-089. */}
          <div
            data-mushaf-column=""
            className="flex min-h-0 w-full flex-1 flex-col"
            style={{
              fontFamily: useQcfGlyphs ? `${pageFont}, var(--font-mushaf)` : "var(--font-mushaf)",
              fontPalette: sourceWord?.qcfPalette,
              fontSize: useQcfGlyphs
                ? "calc(min(4.6cqi, 4.6cqh) * var(--mushaf-fit, 1))"
                : "calc(min(3.6cqi, 4.1cqh) * var(--mushaf-fit, 1))",
              fontWeight: 400,
              fontSynthesis: "none",
              WebkitTextStrokeWidth: useQcfGlyphs && !sourceWord ? inkStroke : "0px",
              WebkitTextStrokeColor: "currentColor",
            }}
          >
            {lineDetails.map((line, lineIdx) => (
              <div key={lineIdx} className="min-h-0 w-full flex-1">
                {line.type === "surah-header" ? (
                  <MushafSurahHeader surahNumber={line.surah} language={language} hideArtwork={false} />
                ) : line.type === "surah-opening" ? (
                  <SurahOpeningBand
                    surahNumber={line.surah}
                    language={language}
                    withBismillah={line.withBismillah}
                    hideArtwork={false}
                  />
                ) : line.type === "bismillah" ? (
                  <BismillahLine />
                ) : line.type === "text" ? (
                  <MushafTextLine
                    words={line.words}
                    language={language}
                    theme={theme}
                    useQcfGlyphs={useQcfGlyphs}
                    showWordMeanings={showWordMeanings}
                    meanings={meanings}
                    activeWord={
                      activeWord &&
                      line.words.some(
                        (w) => w.verseKey === activeWord.verseKey && w.position === activeWord.wordPosition,
                      )
                        ? activeWord
                        : null
                    }
                    highlightedVerseKey={highlightedVerseKey}
                    selectedVerseKey={selectedVerseKey}
                    readOnly={readOnly}
                    highlightedWord={lineHighlight(line.words, highlightedWord)}
                    tajweedWeightFilter={tajweedWeightFilter}
                    tajweedMuteFilter={tajweedMuteFilter}
                    v2EndFont={v2EndFont}
                    v2EndStroke={v2EndStroke}
                    baselineOffsetEm={baselineOffsetEm}
                    tajweedInteractive={tajweedInteractive}
                    tajweedFocusedRules={tajweedFocusedRules}
                    tajweedActiveOccurrenceKey={tajweed?.activeOccurrenceKey}
                    tajweedStudyMap={tajweed?.studyMap}
                    onActiveWordChange={handleActiveWordChange}
                    onAyahAction={handleAyahAction}
                    onAyahContext={onAyahContext ? handleAyahContext : undefined}
                  />
                ) : (
                  <div className="h-full" aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
          {showPageFurnitureFoot && (
            <PageFurnitureFoot pageNumber={pageNumber} language={language} onPageClick={onPageClick} />
          )}
        </div>
      )}
      <QuranWordPopover
        meanings={popoverMeanings}
        tajweed={popoverTajweed}
        anchorEl={activeWord?.anchor ?? null}
        language={language}
        direction={direction}
        onClose={() => setActiveWord(null)}
      />
    </div>
  );
}

function ScreenReaderVerses({
  lines,
  language,
  pageNumber,
  highlightedVerseKey,
}: {
  lines: MushafWordToken[][];
  language: AppLanguage;
  pageNumber: number;
  highlightedVerseKey?: string | null;
}) {
  const verses = useMemo(() => {
    const verseMap = new Map<string, string[]>();
    for (const line of lines) {
      if (!line) continue;
      for (const w of line) {
        if (w.isEnd) continue; // the end marker is just a glyph
        const textArr = verseMap.get(w.verseKey) || [];
        textArr.push(w.text);
        verseMap.set(w.verseKey, textArr);
      }
    }
    return Array.from(verseMap.entries()).map(([key, words]) => ({
      key,
      text: words.join(" "),
    }));
  }, [lines]);

  return (
    <section aria-label={t(language, "mushaf.pageRegion", { page: formatNumerals(pageNumber, language) })}>
      {verses.map(({ key, text }) => {
        const [surah, ayah] = key.split(":");
        const surahName = getSurahDisplayName(Number(surah), language);
        return (
          <p key={key} aria-current={highlightedVerseKey === key ? "true" : undefined}>
            {surahName}, {t(language, "reader.ayahLabel", { ayah: formatNumerals(Number(ayah), language) })}:{" "}
            <span lang="ar" dir="rtl">
              {text}
            </span>
          </p>
        );
      })}
    </section>
  );
}

export function MushafPageViewer({
  lines,
  language,
  pageNumber,
  surahName,
  juzNumber,
  direction,
  theme = "light",
  isBookmarked = false,
  paperStyle,
  magnification: requestedMagnification = 100,
  onMagnificationChange,
  useQcfGlyphs = false,
  showWordMeanings = false,
  headerContent,
  footerContent,
  selectionActions,
  railContent,
  zoomToolsContent,
  railCompact = false,
  railPlayback,
  onReadingSettings,
  fullscreen,
  desktopHeader,
  desktopFooter,
  pageTurnBounds = { first: 1, last: 604 },
  railSide = "right",
  progressBar,
  progressCaption,
  readingProgress,
  railProgress,
  paperRef,
  verticalGestures = false,
  showFloatingPageIndicator = true,
  focusMode = false,
  pageTransitionDirection,
  reduceMotion = false,
  hapticFeedback = false,
  textScale = "medium",
  facingPage,
  facingContent,
  onAyahAction,
  onAyahContext,
  highlightedVerseKey,
  selectedVerseKey,
  highlightedWord,
  onSurahClick,
  onJuzClick,
  onPageClick,
  topLeftControl,
  phoneBookmark,
  studyControl,
  readingSettingsOpen,
  inlineIndex,
  inlineIndexOpen = false,
  phoneControls = Boolean(inlineIndex),
  topRightControl,
  topCenterControl,
  themeNotice,
  bottomLeftControl,
  bottomCenterControl,
  bottomRightControl,
  onEdgeTap,
  onCenterTap,
  onPrevious,
  onNext,
  onReadingZoomOpen,
  onReadingZoomChange,
  zoomReplacesFocus = false,
  tajweed,
}: {
  lines: MushafWordToken[][];
  language: AppLanguage;
  pageNumber: number;
  /** The left-hand page of a spread, when the screen has room for one. */
  facingPage?: { pageNumber: number; lines: MushafWordToken[][]; useQcfGlyphs: boolean };
  facingContent?: ReactNode;
  surahName: string;
  juzNumber: number;
  direction: "ltr" | "rtl";
  theme?: MushafPageTheme;
  isBookmarked?: boolean;
  useQcfGlyphs?: boolean;
  showWordMeanings?: boolean;
  headerContent?: ReactNode;
  footerContent?: ReactNode;
  selectionActions?: ReactNode;
  /**
   * A vertical tool rail beside the paper, used where the screen is wider than
   * it is tall. It replaces the two horizontal bars rather than joining them:
   * on a landscape screen height is the scarce dimension and width is not.
   */
  railContent?: ReactNode;
  zoomToolsContent?: ReactNode;
  railCompact?: boolean;
  railPlayback?: (compact: boolean) => ReactNode;
  onReadingSettings?: () => void;
  fullscreen?: { active: boolean; onToggle: () => void };
  desktopHeader?: ReactNode;
  desktopFooter?: ReactNode;
  pageTurnBounds?: { first: number; last: number };
  railSide?: "right" | "left";
  /** Always visible, whatever the chrome is doing. */
  progressBar?: ReactNode;
  progressCaption?: string;
  readingProgress?: ReactNode;
  railProgress?: ReactNode;
  /** The paper itself. A page turn drags this, never the chrome around it. */
  paperRef?: MutableRefObject<HTMLDivElement | null>;
  /** Vertical shortcuts yield to native scrolling when the paper overflows. */
  verticalGestures?: boolean;
  showFloatingPageIndicator?: boolean;
  focusMode?: boolean;
  /**
   * Applied to the paper, for a caller that moves it under the thumb.
   *
   * It belongs here rather than on a wrapper because a wrapper would also hold
   * the header, the footer and the rail — and dragging those is what makes the
   * whole screen appear to slide rather than the page.
   */
  paperStyle?: CSSProperties;
  magnification?: number;
  onMagnificationChange?: (value: number) => void;
  pageTransitionDirection?: "forward" | "backward";
  reduceMotion?: boolean;
  hapticFeedback?: boolean;
  /** Reading type size within the fixed fifteen-line geometry. */
  textScale?: MushafTextScale;
  onAyahAction?: (verseKey: string, pageNumber: number) => void;
  onAyahContext?: (verseKey: string, pageNumber: number) => void;
  highlightedVerseKey?: string | null;
  selectedVerseKey?: string | null;
  highlightedWord?: PlaybackWord | null;
  onSurahClick?: () => void;
  onJuzClick?: () => void;
  onPageClick?: () => void;
  topLeftControl?: ReactNode;
  phoneBookmark?: ReactNode;
  /** Direct resource access stays beside the independent difficult-word toggle. */
  studyControl?: ReactNode;
  readingSettingsOpen?: boolean;
  inlineIndex?: ReactNode;
  inlineIndexOpen?: boolean;
  phoneControls?: boolean;
  topRightControl?: ReactNode;
  topCenterControl?: ReactNode;
  themeNotice?: ReactNode;
  bottomLeftControl?: ReactNode;
  bottomCenterControl?: ReactNode;
  bottomRightControl?: ReactNode;
  onEdgeTap?: (edge: "left" | "right") => void;
  onCenterTap?: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  onReadingZoomOpen?: () => void;
  onReadingZoomChange?: (open: boolean) => void;
  zoomReplacesFocus?: boolean;
  tajweed?: MushafTajweedViewerConfig;
}) {
  const magnification = onMagnificationChange ? 100 : requestedMagnification;
  const ayahHover = useAyahHover(String(pageNumber));
  const formattedJuz = `${t(language, "common.juz")} ${formatNumerals(juzNumber, language)}`;
  const activeOccKey = tajweed?.activeOccurrenceKey;
  useEffect(() => {
    if (!activeOccKey) return;
    const paper = paperRef?.current;
    if (!paper || paper.scrollHeight <= paper.clientHeight + 1) return;
    paper.querySelector<HTMLElement>(`[data-word-key="${CSS.escape(activeOccKey)}"]`)?.scrollIntoView({
      block: "nearest",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [activeOccKey, paperRef, reduceMotion]);
  const meaningFrameRef = useRef<HTMLDivElement>(null);
  const [studyHeaderTarget, setStudyHeaderTarget] = useState<HTMLDivElement | null>(null);
  const hasDesktopFooter = Boolean(desktopFooter);
  const hasFacingContent = Boolean(facingContent);
  // Start with the existing icon rail where height/width is scarce. Explicit
  // expansion remains under reader control, including after a viewport resize.
  const [railCollapsed, setRailCollapsed] = useState(
    () => railCompact || (typeof window !== "undefined" && window.innerHeight <= 740),
  );
  const [railDocked, setRailDocked] = useState(true);
  const [readingZoomActive, setReadingZoomActive] = useState(false);
  const handleReadingZoomChange = useCallback(
    (open: boolean) => {
      setReadingZoomActive(open);
      onReadingZoomChange?.(open);
    },
    [onReadingZoomChange],
  );
  const railControlsId = useId();
  const railWidth = railCompact ? MUSHAF_RAIL_WIDTH.compact : MUSHAF_RAIL_WIDTH.regular;
  const floatingRailInset = !railDocked || railCollapsed ? MUSHAF_FLOATING_RAIL_INSET : 0;

  useLayoutEffect(() => {
    const meaningFrame = meaningFrameRef.current;
    const paper = meaningFrame?.closest(".mushaf-paper");
    const arabicFrame = paper?.querySelector<HTMLElement>("[data-mushaf-page] .mushaf-page-frame");
    if (!meaningFrame || !arabicFrame || meaningFrame.querySelector(".mushaf-study")) return;
    const align = () => {
      const width = arabicFrame.getBoundingClientRect().width;
      if (width > 0) meaningFrame.style.maxWidth = `${width}px`;
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(arabicFrame, { box: "border-box" });
    return () => observer.disconnect();
  }, [facingContent, facingPage, pageNumber]);

  useLayoutEffect(() => {
    const paper = paperRef?.current;
    if (!paper) return;
    const updateHeight = () => {
      if (paper.clientHeight > 0) paper.style.setProperty("--mushaf-page-height", `${paper.clientHeight}px`);
      // Reuse the existing resize boundary to align footer identities with
      // the actual source canvases, including height-bound desktop pages.
      const page = paper.querySelector<HTMLElement>("[data-mushaf-page]");
      const footer = paper.parentElement?.querySelector<HTMLElement>(".mushaf-desktop-footer");
      const pageBox = page?.getBoundingClientRect();
      if (footer && pageBox?.width) {
        const frameBox = pageBox;
        const study = paper.querySelector(".mushaf-study");
        const contentLeft = study
          ? study.getBoundingClientRect().left
          : paper.getBoundingClientRect().left + (parseFloat(getComputedStyle(paper).paddingLeft) || 0);
        const footerLeft = footer.getBoundingClientRect().left;
        footer.style.setProperty("--mushaf-fitted-page-width", `${pageBox.width}px`);
        footer.style.setProperty("--mushaf-footer-content-left", `${Math.max(0, contentLeft - footerLeft)}px`);
        footer.style.setProperty("--mushaf-source-page-center", `${frameBox.left + frameBox.width / 2 - footerLeft}px`);
      }
      alignMushafHeader(paper);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(paper);
    for (const page of paper.querySelectorAll(
      "[data-mushaf-page], [data-mushaf-page] .mushaf-page-frame, [data-mushaf-meaning] .mushaf-page-frame",
    ))
      observer.observe(page);
    const header = paper.parentElement?.querySelector(".mushaf-desktop-header");
    if (header) {
      observer.observe(header);
      for (const node of header.querySelectorAll("button, .mushaf-header-actions, .mushaf-location-group")) {
        observer.observe(node);
      }
    }
    let active = true;
    void document.fonts?.ready.then(() => {
      if (active) updateHeight();
    });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [
    paperRef,
    pageNumber,
    facingPage?.pageNumber,
    hasDesktopFooter,
    hasFacingContent,
    railCollapsed,
    railDocked,
    railSide,
  ]);

  useLayoutEffect(() => {
    const paper = paperRef?.current;
    if (!verticalGestures || !paper) return;
    let active = true;
    const updateGesturePolicy = () => {
      if (!active) return;
      // Keep native scrolling for short viewports; only a fitting page owns
      // vertical shortcuts. Pinch zoom stays available in either case.
      paper.style.touchAction = paper.scrollHeight > paper.clientHeight + 1 ? "pan-y pinch-zoom" : "pinch-zoom";
    };
    updateGesturePolicy();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(updateGesturePolicy);
    observer?.observe(paper);
    for (const child of paper.children) observer?.observe(child);
    window.addEventListener("resize", updateGesturePolicy);
    void document.fonts?.ready.then(updateGesturePolicy);
    return () => {
      active = false;
      observer?.disconnect();
      window.removeEventListener("resize", updateGesturePolicy);
      paper.style.removeProperty("touch-action");
    };
  }, [verticalGestures, paperRef, pageNumber, facingPage?.pageNumber, lines, textScale]);

  useLayoutEffect(() => {
    const paper = paperRef?.current;
    if (!paper || readingZoomActive || !pageTransitionDirection || typeof paper.animate !== "function") {
      return;
    }
    if (shouldReduceMotion(reduceMotion)) {
      // Keep the reading surface and its controls at full contrast throughout
      // a reduced-motion page change, including late font/layout updates.
      return;
    }
    const travel = pageTransitionDirection === "forward" ? "-28px" : "28px";
    const animation = paper.animate(
      [
        { opacity: 0.8, transform: `translateX(${travel})` },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
    );
    return () => animation.cancel();
  }, [facingPage?.pageNumber, pageNumber, pageTransitionDirection, paperRef, reduceMotion, readingZoomActive]);

  useEffect(() => {
    if (pageTransitionDirection) vibrateIfEnabled(hapticFeedback, 10);
  }, [hapticFeedback, pageNumber, pageTransitionDirection]);

  const paperTap = useRef<{ id: number; x: number; y: number; startedAt: number; moved: boolean } | null>(null);
  const handlePaperPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const start = paperTap.current;
      paperTap.current = null;
      if (
        e.defaultPrevented ||
        !start ||
        start.id !== e.pointerId ||
        start.moved ||
        Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8 ||
        performance.now() - start.startedAt > 400
      )
        return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const target = e.target as HTMLElement;
      if (
        target.closest(
          'button, [role="button"], a, input, select, textarea, [data-interactive="true"], [data-ayah-key]',
        )
      ) {
        return;
      }
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const ratio = clickX / rect.width;
      if (ratio < 0.22) {
        onEdgeTap?.("left");
      } else if (ratio > 0.78) {
        onEdgeTap?.("right");
      } else {
        onCenterTap?.();
      }
    },
    [onCenterTap, onEdgeTap],
  );

  // Theme styling classes. `--mushaf-ink-stroke` gives the glyphs a hairline of
  // extra weight for legibility: QCF v2 is a single-weight face, so synthetic
  // bold would smear the counters instead of thickening the stem.
  /**
   * Reading surfaces, not UI surfaces.
   *
   * The night themes used to run near-white ink on near-black paper — 17.6:1,
   * four times the 4.5:1 that AA asks for. That much contrast is what makes
   * glyphs bloom and smear on a dark ground over a long sitting. These sit
   * around 12:1: comfortably past AA, warm rather than blue, and calm enough to
   * read a juz by. OLED keeps its pure black on purpose — it is the
   * high-contrast choice, and it says so on the tin.
   */
  const themeClasses = theme === "oled" ? "bg-black text-white" : "bg-background text-foreground";

  const inkStroke = { midnight: "0.016em", dark: "0.016em", oled: "0.012em", light: "0.021em" }[theme];

  const chromeBgClass =
    theme === "oled" ? "bg-black border-white/30 text-white" : "bg-card border-border text-card-foreground";

  const useRail = Boolean(railContent);
  /* A spread needs each half to name itself; so does any layout where the
     chrome is not carrying the surah above the paper. */
  const showPageIdentity = !facingContent && !desktopHeader && (Boolean(facingPage) || useRail || !headerContent);
  const isFloatingLayout = !useRail && !headerContent;
  const showBottomCenter =
    bottomCenterControl || (isFloatingLayout && !facingPage && showPageIdentity && showFloatingPageIndicator);
  const hasBottomBand =
    (!useRail || focusMode) &&
    (bottomLeftControl || bottomRightControl || showBottomCenter || (!useRail && !focusMode));
  const progressContext = progressBar ? (
    <div
      className="mushaf-reading-progress-context"
      data-testid="mushaf-reading-progress-context"
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      {progressBar}
      <span className="mushaf-reading-progress-caption" aria-hidden="true">
        {progressCaption ?? readerOptionsText(language, "readingProgress")}
      </span>
    </div>
  ) : null;
  const zoomWords = useMemo(
    () => readingWordsFromMushaf(lines.flat(), pageNumber, useQcfGlyphs),
    [lines, pageNumber, useQcfGlyphs],
  );

  return (
    <QuranReadingZoom
      inline
      requestedScale={onMagnificationChange ? requestedMagnification : 100}
      onResetScale={onMagnificationChange ? () => onMagnificationChange(100) : undefined}
      disabled={focusMode}
      words={zoomWords}
      language={language}
      pageNumber={pageNumber}
      surahName={surahName}
      juzNumber={juzNumber}
      fullscreen={fullscreen}
      playback={railPlayback?.(true)}
      tools={(_onReturn, scale, onScale) => (
        <MushafZoomTools language={language}>
          <div className="mushaf-zoom-presets" role="group" aria-label={t(language, "quranZoom.size")}>
            <span>{t(language, "quranZoom.size")}</span>
            <div>
              {[125, 150, 175, 200, 225, 250].map((value) => (
                <MushafChromeButton key={value} aria-pressed={scale === value} onClick={() => onScale(value)}>
                  <bdi dir="ltr">{formatNumerals(value, language)}%</bdi>
                </MushafChromeButton>
              ))}
            </div>
          </div>
          {zoomToolsContent}
          {onReadingSettings && (
            <MushafReadingSettingsButton
              language={language}
              compact={false}
              onOpen={onReadingSettings}
              expanded={readingSettingsOpen}
            />
          )}
        </MushafZoomTools>
      )}
      title={`${surahName} · ${t(language, "mushaf.pageLabel", { page: formatNumerals(pageNumber, language) })}`}
      gestureSelector=".mushaf-paper"
      onOpen={() => {
        handleReadingZoomChange(true);
        onReadingZoomOpen?.();
      }}
      onOpenChange={handleReadingZoomChange}
      pageNavigation={
        onNext || onPrevious || onEdgeTap ? (
          <MushafPageTurns
            enlarged
            language={language}
            atFirstPage={pageNumber <= pageTurnBounds.first}
            atLastPage={pageNumber >= pageTurnBounds.last}
            onPrevious={onPrevious ?? (() => onEdgeTap?.("right"))}
            onNext={onNext ?? (() => onEdgeTap?.("left"))}
          />
        ) : undefined
      }
      onPreviousPage={pageNumber > pageTurnBounds.first ? (onPrevious ?? (() => onEdgeTap?.("right"))) : undefined}
      onNextPage={pageNumber < pageTurnBounds.last ? (onNext ?? (() => onEdgeTap?.("left"))) : undefined}
    >
      {(zoomTrigger, enlarged, zoomHeader) => (
        <article
          {...ayahHover}
          className={`mushaf-reader-viewer glass-reading relative flex h-full min-h-0 w-full transition-colors duration-200 ${useRail ? (railSide === "left" ? "flex-row-reverse" : "") : "flex-col"} ${themeClasses} ${theme === "oled" ? "theme-oled" : `theme-${theme}`}`}
          style={
            {
              "--foreground": "var(--mushaf-ink)",
              "--mushaf-rail-space": `${mushafRailSpace(railCompact) + MUSHAF_FLOATING_RAIL_INSET * 2}px`,
              "--mushaf-rail-width": `${railWidth}px`,
              "--mushaf-floating-inset": `${floatingRailInset}px`,
              backgroundColor: "var(--mushaf-paper)",
              color: "var(--mushaf-ink)",
              backgroundImage: "var(--paper-grain, none)",
              isolation: "isolate",
              backdropFilter: "none",
            } as CSSProperties
          }
          data-mushaf-chrome-mode={useRail ? "rail" : headerContent ? "bars" : "clean"}
          data-desktop-chrome={Boolean(desktopHeader && useRail && !enlarged)}
          data-reading-enlarged={Boolean(enlarged)}
          data-rail-side={railSide}
          data-rail-docked={railDocked}
          data-focus-mode={focusMode}
          data-phone-controls={phoneControls}
          data-toolbar-panel-frame=""
          data-reader-presentation={Boolean(desktopHeader || topCenterControl)}
          data-theme={theme === "oled" ? undefined : theme}
          dir="rtl"
          aria-label={
            facingPage
              ? t(language, "mushaf.spreadLabel", {
                  first: formatNumerals(pageNumber, language),
                  second: formatNumerals(facingPage.pageNumber, language),
                })
              : t(language, "mushaf.pageLabel", { page: formatNumerals(pageNumber, language) })
          }
        >
          <h1 className="sr-only">
            {surahName} · {formattedJuz}
          </h1>

          {!enlarged && desktopHeader && useRail && (
            <div className="mushaf-desktop-top" data-theme-notice={Boolean(themeNotice)}>
              {desktopHeader}
              {hasFacingContent && <div className="mushaf-study-header-slot" ref={setStudyHeaderTarget} />}
              {themeNotice && <div className="mushaf-title-notice">{themeNotice}</div>}
            </div>
          )}
          {/* Live region announcing page changes to assistive technology */}
          <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {facingPage
              ? t(language, "mushaf.spreadLabel", {
                  first: formatNumerals(pageNumber, language),
                  second: formatNumerals(facingPage.pageNumber, language),
                })
              : `${surahName} · ${formattedJuz} · ${t(language, "mushaf.pageLabel", { page: formatNumerals(pageNumber, language) })}`}
          </div>
          {!enlarged && !useRail && (
            <nav className="sr-only mushaf-accessible-page-turns" aria-label={t(language, "mushaf.pageNavigation")}>
              <button
                type="button"
                onClick={onPrevious ?? (() => onEdgeTap?.("right"))}
                disabled={pageNumber <= pageTurnBounds.first}
                aria-label={t(language, "common.previous")}
              >
                {t(language, "common.previous")}
              </button>
              <button
                type="button"
                onClick={onNext ?? (() => onEdgeTap?.("left"))}
                disabled={(facingPage?.pageNumber ?? pageNumber) >= pageTurnBounds.last}
                aria-label={t(language, "common.next")}
              >
                {t(language, "common.next")}
              </button>
            </nav>
          )}
          {!enlarged && isBookmarked && !topCenterControl && !(inlineIndex && focusMode) && (
            <div
              className={`pointer-events-none absolute end-4 z-20 flex items-center justify-center text-primary drop-shadow-md ${
                headerContent && !useRail ? "top-14" : "top-2"
              }`}
              role="img"
              aria-label={t(language, "mushaf.bookmarkSaved")}
            >
              <Bookmark size={26} className="fill-primary text-primary" />
            </div>
          )}

          {zoomHeader}
          {!enlarged && (topLeftControl || topRightControl || topCenterControl) && (
            <div
              dir="ltr"
              className="mushaf-control-band mushaf-control-band--top"
              data-overlay-edge="top"
              data-phone-bookmark={Boolean(phoneBookmark)}
            >
              {topLeftControl && (
                <div
                  data-testid="mushaf-corner-top-left"
                  className="col-start-1 row-start-1 flex min-w-0 justify-center gap-1.5"
                >
                  {topLeftControl}
                  {phoneBookmark}
                </div>
              )}

              {topCenterControl && (
                <div
                  data-testid="mushaf-control-top-center"
                  className="relative col-start-2 row-start-1 flex min-w-0 justify-center gap-1.5"
                  data-theme-notice={Boolean(themeNotice)}
                  dir="ltr"
                >
                  {isBookmarked && !phoneBookmark && (
                    <span
                      className="inline-flex h-8 items-center justify-center gap-1 rounded-full border border-primary/50 bg-card/90 px-2 text-primary shadow-xs backdrop-blur-md"
                      role="img"
                      aria-label={t(language, "mushaf.bookmarkSaved")}
                      title={t(language, "mushaf.bookmarkSaved")}
                    >
                      <Bookmark size={15} className="fill-primary text-primary" aria-hidden="true" />
                    </span>
                  )}
                  <span className="mushaf-title-control flex min-w-0 items-center justify-center">
                    {topCenterControl}
                  </span>
                  {!useRail && readingProgress && <div className="mushaf-mobile-daily-progress">{readingProgress}</div>}
                  {themeNotice && <div className="mushaf-title-notice">{themeNotice}</div>}
                </div>
              )}

              {topRightControl && (
                <div
                  data-testid="mushaf-corner-top-right"
                  className="col-start-3 row-start-1 flex min-w-0 justify-center gap-1.5"
                >
                  {topRightControl}
                </div>
              )}
            </div>
          )}

          {/* On a landscape screen the tools stand beside the paper, because there
          height is the scarce dimension and the two horizontal bars spent 112px
          of it. Elsewhere the chrome keeps the physical Mushaf header/footer
          band, its content held to the page's own measure so Previous and Next
          sit under the paper they turn. */}
          {enlarged ? null : useRail ? (
            <div
              data-mushaf-chrome="rail"
              dir={language === "ar" ? "rtl" : "ltr"}
              data-rail-collapsed={railCollapsed}
              data-rail-docked={railDocked}
              className={`relative flex shrink-0 flex-col ${chromeBgClass}`}
              style={{
                backgroundColor: "var(--mushaf-paper)",
                backgroundImage: "var(--paper-grain, none)",
                color: "var(--mushaf-ink)",
                backdropFilter: "none",
                inlineSize:
                  (railCollapsed ? 60 : railDocked ? mushafRailSpace(railCompact) : railWidth) + floatingRailInset * 2,
                margin: railDocked && !railCollapsed ? "12px 0" : MUSHAF_RAIL_MARGIN,
                maxBlockSize:
                  railDocked && !railCollapsed ? "calc(100% - 24px)" : `calc(100% - ${MUSHAF_RAIL_MARGIN * 2}px)`,
              }}
            >
              {!railDocked && !railCollapsed && <MushafToolbarMoveHandle language={language} />}
              {!railCollapsed && <div className="mushaf-rail-title">{t(language, "mushaf.toolbar")}</div>}
              <div className="mushaf-rail-presentation-controls">
                <MushafChromeButton
                  appearance="icon"
                  className="mushaf-utility-action"
                  data-testid="mushaf-tools-toggle"
                  aria-label={t(language, railCollapsed ? "reader.showTools" : "reader.hideTools")}
                  title={t(language, railCollapsed ? "reader.showTools" : "reader.hideTools")}
                  tooltip={t(language, railCollapsed ? "reader.showTools" : "reader.hideTools")}
                  tooltipSide="top"
                  tooltipDirection={language === "ar" ? "rtl" : "ltr"}
                  aria-expanded={!railCollapsed}
                  aria-controls={railControlsId}
                  onClick={(event) => {
                    event.currentTarget.focus({ preventScroll: true });
                    setRailCollapsed((collapsed) => !collapsed);
                  }}
                >
                  {railSide === "right" ? (
                    railCollapsed ? (
                      <PanelRightOpen />
                    ) : (
                      <PanelRightClose />
                    )
                  ) : railCollapsed ? (
                    <PanelLeftOpen />
                  ) : (
                    <PanelLeftClose />
                  )}
                </MushafChromeButton>
                <MushafChromeButton
                  appearance="icon"
                  className="mushaf-dock-action mushaf-utility-action"
                  data-testid="mushaf-tools-dock"
                  aria-label={t(language, railDocked ? "mushaf.floatTools" : "mushaf.dockTools")}
                  title={t(language, railDocked ? "mushaf.floatTools" : "mushaf.dockTools")}
                  tooltip={t(language, railDocked ? "mushaf.floatTools" : "mushaf.dockTools")}
                  tooltipSide="top"
                  tooltipDirection={language === "ar" ? "rtl" : "ltr"}
                  aria-pressed={railDocked}
                  onClick={(event) => {
                    event.currentTarget.focus({ preventScroll: true });
                    setRailDocked((docked) => !docked);
                  }}
                >
                  {railDocked ? <PictureInPicture2 /> : railSide === "right" ? <PanelRight /> : <PanelLeft />}
                </MushafChromeButton>
              </div>
              {railPlayback && <div className="mushaf-rail-playback">{railPlayback(railCollapsed)}</div>}
              <div id={railControlsId} className="mushaf-rail-content flex min-h-0 flex-1 flex-col items-center">
                {railContent}
              </div>
              {onReadingSettings && (
                <div className="mushaf-rail-settings">
                  <span className="mushaf-rail-band-label" aria-hidden="true">
                    {t(language, "mushaf.groupDisplay")}
                  </span>
                  <MushafReadingSettingsButton
                    language={language}
                    compact={railCollapsed}
                    onOpen={onReadingSettings}
                    expanded={readingSettingsOpen}
                  />
                </div>
              )}
              <div className="mushaf-rail-enlarge flex shrink-0 justify-center" data-prevent-count="true">
                {zoomTrigger}
              </div>
              {railProgress && <div className="mushaf-rail-progress">{railProgress}</div>}
            </div>
          ) : headerContent ? (
            <div
              data-mushaf-chrome="header"
              /* The screen runs to the physical edges, so the inset lives on the bar
             rather than outside the paper. */
              className={`relative flex h-14 shrink-0 items-center border-b px-2 sm:px-3 ${chromeBgClass}`}
              style={{ height: "3.5rem" }}
            >
              <div className="mx-auto flex w-full items-center" style={{ maxWidth: CHROME_MEASURE }}>
                {headerContent}
              </div>
            </div>
          ) : null}

          {/* One page, or two facing pages when the screen has room for both at a
          readable size. Ordered as the Mushaf is bound: the lower page number
          on the right, the reader moving leftwards. */}
          {/* Below MIN_PAPER_HEIGHT the paper stops being squeezed into the
          viewport and starts scrolling inside it. Fifteen lines is page data,
          so a 278px-tall landscape phone can only honour it by shrinking the
          type to 9px — which is not reading. The paper keeps a legible floor
          and the window moves over it instead, exactly as a held page does. */}
          <div
            key={`${pageNumber}:${facingPage?.pageNumber ?? "single"}`}
            ref={paperRef}
            style={
              {
                ...paperStyle,
                display: inlineIndexOpen ? "none" : undefined,
                "--mushaf-magnification": Math.max(1, Math.min(2, magnification / 100)),
              } as CSSProperties
            }
            data-magnified={magnification > 100}
            data-inline-zoom={Boolean(enlarged)}
            data-theme-notice={Boolean(themeNotice && !topCenterControl && !desktopHeader)}
            role={magnification > 100 ? "region" : undefined}
            aria-label={magnification > 100 ? t(language, "mushaf.magnification") : undefined}
            tabIndex={magnification > 100 ? 0 : undefined}
            className={`mushaf-paper flex min-h-0 min-w-0 flex-1 ${facingPage || facingContent ? "mushaf-spread" : ""}`}
            data-page-transition={pageTransitionDirection}
            dir="rtl"
            // WebKit can start dragging the text selection on a reverse swipe,
            // stealing pointer-up from the page. Keep native selection/copy, but
            // let the reader's gestures own movement instead of HTML drag/drop.
            onDragStart={(event) => event.preventDefault()}
            onPointerDown={(event) => {
              if (enlarged) return;
              // React portals bubble through their owner; an options menu is
              // outside the paper and must never become a page-turn gesture.
              if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) return;
              if (event.target instanceof Element && event.target.closest("[data-mushaf-meaning]")) {
                paperTap.current = null;
                return;
              }
              paperTap.current = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                startedAt: performance.now(),
                moved: false,
              };
            }}
            onPointerMove={(event) => {
              const start = paperTap.current;
              if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) start.moved = true;
            }}
            onPointerCancel={() => {
              paperTap.current = null;
            }}
            onPointerUp={magnification > 100 || enlarged ? undefined : handlePaperPointerUp}
          >
            {/* Plain visual words step aside from the accessibility tree until
            study mode is enabled; ayah-marker buttons remain operable in
            either mode, while the cohesive page regions below carry the
            normal reading experience. */}
            {themeNotice && !topCenterControl && !desktopHeader && (
              <div className="mushaf-paper-notice">{themeNotice}</div>
            )}
            {enlarged}
            <div
              className="contents"
              aria-hidden={enlarged ? true : undefined}
              {...(enlarged ? { inert: "" } : {})}
              style={enlarged ? { visibility: "hidden" } : undefined}
            >
              <MushafPageCanvas
                lines={lines}
                language={language}
                pageNumber={pageNumber}
                direction={direction}
                theme={theme}
                useQcfGlyphs={useQcfGlyphs}
                showWordMeanings={showWordMeanings}
                inkStroke={inkStroke}
                spreadSide={facingPage || facingContent ? "right" : undefined}
                textScale={textScale}
                magnification={magnification}
                showPageIdentity={showPageIdentity}
                isFloatingLayout={isFloatingLayout}
                focusMode={focusMode}
                onAyahAction={onAyahAction}
                onAyahContext={onAyahContext}
                highlightedVerseKey={highlightedVerseKey}
                selectedVerseKey={selectedVerseKey}
                highlightedWord={highlightedWord}
                onSurahClick={onSurahClick}
                onJuzClick={onJuzClick}
                onPageClick={onPageClick}
                tajweed={tajweed}
              />
              {facingPage && (
                <>
                  <div className="mushaf-spread__gutter" aria-hidden="true" />
                  <MushafPageCanvas
                    lines={facingPage.lines}
                    language={language}
                    pageNumber={facingPage.pageNumber}
                    direction={direction}
                    theme={theme}
                    useQcfGlyphs={facingPage.useQcfGlyphs}
                    showWordMeanings={showWordMeanings}
                    inkStroke={inkStroke}
                    spreadSide="left"
                    textScale={textScale}
                    magnification={magnification}
                    showPageIdentity={showPageIdentity}
                    isFloatingLayout={false}
                    focusMode={focusMode}
                    onAyahAction={onAyahAction}
                    onAyahContext={onAyahContext}
                    highlightedVerseKey={highlightedVerseKey}
                    selectedVerseKey={selectedVerseKey}
                    highlightedWord={highlightedWord}
                    onSurahClick={onSurahClick}
                    onJuzClick={onJuzClick}
                    onPageClick={onPageClick}
                    tajweed={tajweed}
                  />
                </>
              )}
              {facingContent && !facingPage && (
                <>
                  <div className="mushaf-spread__gutter mushaf-meaning-gutter" aria-hidden="true" />
                  <div
                    className={`relative mushaf-spread__page mushaf-page-canvas min-h-0 min-w-0 px-1 sm:px-5 ${
                      isFloatingLayout ? "" : "py-1 sm:py-2"
                    }`}
                    style={{ containerType: "size" }}
                    data-mushaf-meaning=""
                  >
                    <div
                      ref={meaningFrameRef}
                      className="mushaf-page-frame relative z-10 mx-auto flex h-full w-full min-h-0 flex-col"
                    >
                      <MushafStudyHeaderContext.Provider value={studyHeaderTarget}>
                        {facingContent}
                      </MushafStudyHeaderContext.Provider>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* The cohesive verse text, cleanly readable for screen readers when they aren't in study mode. */}
            {!showWordMeanings && !enlarged && (
              <div className="sr-only">
                <ScreenReaderVerses
                  lines={lines}
                  language={language}
                  pageNumber={pageNumber}
                  highlightedVerseKey={highlightedVerseKey}
                />
                {facingPage && (
                  <ScreenReaderVerses lines={facingPage.lines} language={language} pageNumber={facingPage.pageNumber} />
                )}
              </div>
            )}
          </div>

          <div data-toolbar-panel-host="" />
          {inlineIndex}

          {!enlarged &&
            !inlineIndexOpen &&
            !focusMode &&
            desktopHeader &&
            useRail &&
            (onNext || onPrevious || onEdgeTap) && (
              <MushafPageTurns
                language={language}
                atFirstPage={pageNumber <= pageTurnBounds.first}
                atLastPage={(facingPage?.pageNumber ?? pageNumber) >= pageTurnBounds.last}
                onPrevious={onPrevious ?? (() => onEdgeTap?.("right"))}
                onNext={onNext ?? (() => onEdgeTap?.("left"))}
              />
            )}

          {!enlarged &&
            !inlineIndexOpen &&
            !focusMode &&
            !useRail &&
            !facingContent &&
            (onNext || onPrevious || onEdgeTap) && (
              <nav dir="rtl" className="mushaf-tablet-turns" aria-label={t(language, "mushaf.pageNavigation")}>
                <button
                  type="button"
                  data-testid="mushaf-tablet-previous"
                  aria-label={t(language, "common.previous")}
                  title={`${t(language, "common.previous")} — ${t(language, "mushaf.keyPrevious")}`}
                  aria-keyshortcuts="ArrowRight"
                  disabled={pageNumber <= pageTurnBounds.first}
                  onClick={onPrevious ?? (() => onEdgeTap?.("right"))}
                >
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-testid="mushaf-tablet-next"
                  aria-label={t(language, "common.next")}
                  title={`${t(language, "common.next")} — ${t(language, "mushaf.keyNext")}`}
                  aria-keyshortcuts="ArrowLeft"
                  disabled={pageNumber >= pageTurnBounds.last}
                  onClick={onNext ?? (() => onEdgeTap?.("left"))}
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
              </nav>
            )}
          {!enlarged && desktopFooter && useRail && (
            <div className="mushaf-desktop-bottom">
              {desktopFooter}
              {progressContext}
            </div>
          )}

          {!enlarged &&
            (!useRail || focusMode) &&
            (bottomLeftControl || bottomRightControl || showBottomCenter || (!useRail && !focusMode)) && (
              <div
                dir="ltr"
                data-overlay-edge="bottom"
                data-selection-actions={Boolean(!inlineIndexOpen && selectionActions)}
                className="mushaf-control-band mushaf-control-band--bottom"
              >
                {!enlarged && (bottomLeftControl || (!useRail && !focusMode)) && (
                  <div
                    data-testid="mushaf-corner-bottom-left"
                    className="col-start-1 row-start-1 flex min-w-0 justify-center gap-1.5"
                  >
                    {!useRail && !focusMode && zoomTrigger}
                    {!useRail && !focusMode && railPlayback && railPlayback(true)}
                    {!zoomReplacesFocus && bottomLeftControl}
                  </div>
                )}

                {(enlarged || showBottomCenter || !useRail) && (
                  <div
                    data-testid="mushaf-control-bottom-center"
                    className="col-start-2 row-start-1 flex min-w-0 justify-center gap-1.5"
                  >
                    {(!enlarged && bottomCenterControl) || (
                      <PageFurnitureFoot
                        pageNumber={pageNumber}
                        language={language}
                        onPageClick={onPageClick}
                        floating
                      />
                    )}
                  </div>
                )}

                {!enlarged && (bottomRightControl || studyControl || (!inlineIndexOpen && selectionActions)) && (
                  <div
                    data-testid="mushaf-corner-bottom-right"
                    className="mushaf-bottom-actions col-start-3 row-start-1 flex min-w-0"
                  >
                    {!inlineIndexOpen && selectionActions && (
                      <div className="mushaf-footer-selection">{selectionActions}</div>
                    )}
                    {bottomRightControl}
                    {studyControl}
                  </div>
                )}
                {!footerContent && !(desktopFooter && useRail) && progressContext}
              </div>
            )}

          {!enlarged && !useRail && footerContent && (
            <div
              data-mushaf-chrome="footer"
              className={`relative flex h-14 shrink-0 items-center border-t px-2 pb-[var(--app-safe-area-bottom)] sm:px-3 ${chromeBgClass}`}
              style={{ height: `calc(3.5rem + var(--app-safe-area-bottom))` }}
            >
              <div className="mx-auto flex w-full items-center" style={{ maxWidth: CHROME_MEASURE }}>
                {footerContent}
              </div>
              {progressContext}
            </div>
          )}
          {!enlarged &&
            !(desktopFooter && useRail) &&
            !(!useRail && footerContent) &&
            !hasBottomBand &&
            progressContext}
        </article>
      )}
    </QuranReadingZoom>
  );
}

/** Read-only listening presentation: no reader actions or progress callbacks. */
/** Canonical excerpt words flow at the shared reading size without a page fitter. */
export function MushafExcerptCanvas({
  lines,
  pageNumber,
  language,
  useQcfGlyphs,
  highlightedWord,
  textSize = "medium",
  theme = "light",
  readingScale = 1,
  highlightedVerseKey,
}: {
  lines: MushafWordToken[][];
  pageNumber: number;
  language: AppLanguage;
  useQcfGlyphs: boolean;
  highlightedWord?: PlaybackWord | null;
  textSize?: TextSizeOption;
  theme?: MushafPageTheme;
  readingScale?: number;
  highlightedVerseKey?: string | null;
}) {
  return (
    <>
      <div
        aria-hidden="true"
        dir="rtl"
        lang="ar"
        data-testid="mushaf-excerpt"
        className="w-full text-center"
        data-mushaf-rendering={useQcfGlyphs ? "qcf-v2" : "unicode-fallback"}
        style={{
          ...QURAN_TEXT_STYLE,
          fontSize: `calc(${getQuranReadingSize(textSize)} * ${readingScale})`,
          fontFamily: useQcfGlyphs ? `qcf-v2-page-${pageNumber}` : QURAN_TEXT_STYLE.fontFamily,
        }}
      >
        {lines.map((line, lineIndex) => (
          <Fragment key={lineIndex}>
            {lineIndex > 0 ? " " : ""}
            {line.map((word, index) => (
              <Fragment key={`${word.verseKey}:${word.position}:${index}`}>
                {index > 0 ? " " : ""}
                {word.isEnd ? (
                  useQcfGlyphs ? (
                    <span style={{ fontFamily: `qcf-v2-page-${word.pageNumber ?? pageNumber}` }}>{word.qcfCode}</span>
                  ) : (
                    <AyahMarker number={word.verseKey.split(":")[1]!} language={language} theme={theme} />
                  )
                ) : (
                  <span
                    data-listening-verse={word.verseKey}
                    data-playback-verse={highlightedVerseKey === word.verseKey ? "" : undefined}
                    data-playback-word={
                      highlightedWord?.verseKey === word.verseKey && highlightedWord.position === word.position
                        ? "true"
                        : undefined
                    }
                    data-listening-word={
                      highlightedWord?.verseKey === word.verseKey && highlightedWord.position === word.position
                        ? ""
                        : undefined
                    }
                    style={{
                      ...(useQcfGlyphs ? { fontFamily: `qcf-v2-page-${word.pageNumber ?? pageNumber}` } : {}),
                      ...(highlightedWord?.verseKey === word.verseKey && highlightedWord.position === word.position
                        ? {
                            textDecoration: "underline",
                            textUnderlineOffset: "0.18em",
                            backgroundColor: "color-mix(in srgb, var(--primary) 20%, transparent)",
                            color: "color-mix(in srgb, var(--primary) 60%, var(--foreground))",
                          }
                        : {}),
                    }}
                  >
                    {useQcfGlyphs ? word.qcfCode : word.text}
                  </span>
                )}
              </Fragment>
            ))}
          </Fragment>
        ))}
      </div>
      <div className="sr-only">
        <ScreenReaderVerses
          lines={lines}
          language={language}
          pageNumber={pageNumber}
          highlightedVerseKey={highlightedVerseKey}
        />
      </div>
    </>
  );
}
export function MushafListeningPage({
  lines,
  language,
  pageNumber,
  useQcfGlyphs,
  highlightedVerseKey,
  highlightedWord,
  theme = "light",
  textScale = "medium",
  magnification = 100,
  onlySurah,
  showZoomControl = true,
  following = false,
  onManualBrowse,
}: {
  lines: MushafWordToken[][];
  language: AppLanguage;
  pageNumber: number;
  useQcfGlyphs: boolean;
  theme?: MushafPageTheme;
  textScale?: MushafTextScale;
  magnification?: number;
  onlySurah?: number;
  showZoomControl?: boolean;
  following?: boolean;
  onManualBrowse?: () => void;
  highlightedVerseKey?: string | null;
  highlightedWord?: PlaybackWord | null;
}) {
  const zoomWords = useMemo(
    () =>
      readingWordsFromMushaf(
        lines.flat().filter((word) => onlySurah === undefined || Number(word.verseKey.split(":")[0]) === onlySurah),
        pageNumber,
        useQcfGlyphs,
      ),
    [lines, onlySurah, pageNumber, useQcfGlyphs],
  );
  if (magnification > 100) {
    const active = zoomWords.findIndex((word) =>
      highlightedWord
        ? word.id === `${highlightedWord.verseKey}:${highlightedWord.position}`
        : word.verseKey === highlightedVerseKey,
    );
    return (
      <div className="audio-listening-zoom">
        <EnlargedQuran
          inline
          focusOnMount={false}
          dismissable={false}
          words={zoomWords}
          language={language}
          scale={magnification}
          initialAnchor={Math.max(0, active)}
          followAnchor={following ? active : undefined}
          activeWordId={highlightedWord ? `${highlightedWord.verseKey}:${highlightedWord.position}` : undefined}
          onBrowse={onManualBrowse}
          onClose={() => undefined}
          onScale={() => undefined}
        />
      </div>
    );
  }
  const content = (
    <>
      <div
        style={
          {
            "--mushaf-magnification": Math.max(1, Math.min(2, magnification / 100)),
            width: `calc(100% * ${magnification / 100})`,
            maxWidth: "none",
            "--mushaf-listening-height": `calc(max(24rem, 100cqh - var(--listening-navigation-space, 0px) - var(--listening-translation-space, 0px) - 8px) * ${magnification / 100})`,
          } as CSSProperties
        }
        aria-hidden="true"
        data-listening-passage-paper={onlySurah !== undefined || undefined}
        className={`audio-listening-page theme-${theme} relative isolate flex w-full flex-col text-foreground`}
        dir="rtl"
        lang="ar"
      >
        <MushafPageCanvas
          lines={lines}
          language={language}
          pageNumber={pageNumber}
          direction="rtl"
          theme={theme}
          useQcfGlyphs={useQcfGlyphs}
          showWordMeanings={false}
          inkStroke={{ midnight: "0.016em", dark: "0.016em", oled: "0.012em", light: "0.021em" }[theme]}
          textScale={textScale}
          magnification={magnification}
          showPageIdentity={false}
          readOnly
          onlySurah={onlySurah}
          highlightedVerseKey={highlightedVerseKey}
          highlightedWord={highlightedWord}
        />
      </div>
      <div className="sr-only">
        <ScreenReaderVerses
          lines={lines}
          language={language}
          pageNumber={pageNumber}
          highlightedVerseKey={highlightedVerseKey}
        />
      </div>
    </>
  );
  if (!showZoomControl) return content;
  return (
    <QuranReadingZoom words={zoomWords} language={language} returnLabel={t(language, "quranZoom.returnReading")}>
      {(zoomTrigger) => (
        <>
          <div className="flex justify-center py-2">{zoomTrigger}</div>
          {content}
        </>
      )}
    </QuranReadingZoom>
  );
}
