import type { AppLanguage, ThemeMode, RoutineMode, PrayerName, Zikr } from "../types";
import { t } from "../i18n";
import { isLongSurah } from "../content/mushafPages";
import { getLocalizedSourceReference, getLocalizedZikrBenefit } from "../content/localizedZikr";
import { buildQuranTextSegments, getQuranWordMeanings, QURAN_WORD_MEANING_SOURCE } from "../content/quranWordMeanings";
import { isQuranPassage } from "../quranTypography";
import type { QuranGlyphRendering } from "./quranGlyphs";
import { shareSentenceEnds, shareContinuationEnd, SHARE_CONTINUATION_HEIGHT } from "./shareContinuation";
import { SHARE_CARD, shareFooterBox, shareHeaderBox, shareFooterAnchor } from "./shareCardLayout";
import { measureShareGlossaryRows } from "./shareGlossaryTable";

export type ShareFormat = "story" | "square" | "portrait" | "tall";
export type ShareAppearance = "ivory" | "emerald" | "midnight";
export type ShareDesign = "classic" | "editorial" | "signature";
export function defaultShareDesign(appearance: ShareAppearance): ShareDesign {
  return appearance === "ivory" ? "editorial" : "classic";
}
export const SHARE_DIMENSIONS: Record<ShareFormat, { width: number; height: number }> = {
  story: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
  portrait: { width: 1080, height: 1350 },
  tall: { width: 1080, height: 2920 },
};
export const SHARE_ARABIC_FONT = '"IBM Plex Sans Arabic", "Noto Sans Arabic Variable", sans-serif';
export const SHARE_UI_FONT = '"Noto Sans Arabic Variable", system-ui, sans-serif';
export const SHARE_QURAN_FONT = '"Amiri Quran", "IBM Plex Sans Arabic", serif';
/** Export pixels: protect the reading text's diacritics below the badge. */
export const SHARE_PILL = { top: 24, height: 48, gap: 16, textTop: 88, bottom: 32 } as const;
/** Clear space on each side of a divider, measured from visible glyphs. */
export const SHARE_DIVIDER_CLEARANCE = 20;
export const SHARE_SECTION_GAP = SHARE_DIVIDER_CLEARANCE * 2;
export const SHARE_COMPACT = {
  top: 24,
  bottom: 24,
  sectionGap: SHARE_SECTION_GAP,
  panelGap: 24,
  metadataGap: 32,
} as const;

/** Display glyphs only: reviewed payloads, URLs and filenames stay byte-preserving. */
export function shareDisplayDigits(text: string, language: AppLanguage = "ar"): string {
  return text.replace(/[0-9٠-٩۰-۹]/gu, (digit) => {
    const code = digit.charCodeAt(0);
    const value = code >= 0x6f0 ? code - 0x6f0 : code >= 0x660 ? code - 0x660 : Number(digit);
    return language === "en" ? String(value) : String.fromCharCode(0x660 + value);
  });
}

export function formatShareNumber(value: number, language: AppLanguage = "ar"): string {
  return new Intl.NumberFormat(language === "en" ? "en-US-u-nu-latn" : "ar-EG-u-nu-arab").format(value);
}

export interface ShareSection {
  compactText?: boolean;
  key: "arabic" | "translation" | "wordMeanings" | "transliteration" | "benefit" | "source" | "reading";
  text: string;
  direction: "rtl" | "ltr";
  quranText?: boolean;
  quranRendering?: QuranGlyphRendering;
}
export interface ShareItem {
  /** Restrained type for learning cards; pagination still preserves the complete text. */
  compactText?: boolean;
  id: string;
  canonicalKey?: string;
  quranRendering?: QuranGlyphRendering;
  attribution?: string;
  arabicText: string;
  /** Custom evidence can use its reviewed English quotation as the primary text. */
  textDirection?: "rtl" | "ltr";
  quranText?: boolean;
  title?: string;
  translation?: string;
  wordMeanings?: string;
  transliteration?: string;
  benefit?: string;
  sourceReference?: string;
  repetitionCount?: number;
  /** Evidence quotations do not prescribe a devotional repetition count. */
  hideRepetition?: boolean;
  reminder?: boolean;
  readingUrl?: string;
  language?: AppLanguage;
}
export function getMushafShareUrl(page: number, baseUrl?: string): string {
  const url = new URL(baseUrl ?? new URL(import.meta.env.BASE_URL, window.location.origin).toString());
  url.hash = `/quran/${page}`;
  return url.toString();
}

/** Export policy is shared by images, accessible text and archives. Reviewed data stays untouched. */
export function toShareItem(zikr: Zikr, language: AppLanguage, baseUrl?: string): ShareItem {
  const reminder = isLongSurah(zikr);
  return {
    id: zikr.id,
    canonicalKey: zikr.canonicalKey,
    arabicText: reminder ? "" : zikr.arabicText,
    ...(isQuranPassage(zikr) ? { quranText: true } : {}),
    title: language === "ar" ? zikr.surahNameArabic : zikr.surahNameEnglish,
    translation: reminder ? undefined : zikr.translation,
    wordMeanings: !reminder && language === "ar" ? getReviewedShareWordMeanings(zikr) : undefined,
    transliteration: reminder ? undefined : zikr.transliteration,
    benefit: getLocalizedZikrBenefit(zikr, language),
    sourceReference: getLocalizedSourceReference(zikr, language),
    repetitionCount: zikr.repetitionCount,
    reminder,
    readingUrl: reminder ? getMushafShareUrl(zikr.mushafPages![0]!.page, baseUrl) : undefined,
    language,
  };
}

/** Only glossary entries actually anchored in the shared excerpt are eligible. */
function getReviewedShareWordMeanings(zikr: Zikr): string | undefined {
  const entries = buildQuranTextSegments(zikr.arabicText, getQuranWordMeanings(zikr)).flatMap(
    (segment) => segment.meanings ?? [],
  );
  const unique = [...new Map(entries.map((entry) => [entry.id, entry])).values()];
  return unique.length
    ? [
        ...unique.map((entry) => `${entry.word}: ${entry.explanationArabic}`),
        QURAN_WORD_MEANING_SOURCE.nameArabic,
      ].join("\n")
    : undefined;
}

export class ShareFitError extends RangeError {
  constructor(
    public readonly itemId: string,
    public readonly format: ShareFormat,
  ) {
    super("The complete item does not fit this image size.");
    this.name = "ShareFitError";
  }
}
export interface ShareContentOptions {
  meaning?: boolean;
  wordMeanings?: boolean;
  pronunciation?: boolean;
  benefit?: boolean;
  qr?: boolean;
  subtitle?: boolean;
  source?: boolean;
}
export interface MeasuredSection extends ShareSection {
  glossary?: ReturnType<typeof measureShareGlossaryRows>;
  displayText?: string;
  lines: string[];
  fontSize: number;
  lineHeight: number;
  height: number;
}
export interface ShareFragment {
  item: ShareItem;
  sections: MeasuredSection[];
  part: number;
  parts: number;
  height: number;
  citation?: MeasuredSection;
  heading?: Omit<MeasuredSection, "key">;
  attribution?: Omit<MeasuredSection, "key">;
  metadataWidth?: number;
  metadataHeight?: number;
}
export interface ShareLayoutPage {
  fragments: ShareFragment[];
  pageNumber: number;
  totalPages: number;
}
export interface ShareGeometry {
  top: number;
  bottom: number;
  footer: number;
  titleY: number;
  titleSize: number;
  width: number;
  textWidth: number;
}

export function shareGeometry(format: ShareFormat, _qr = false, single = false, subtitle = false): ShareGeometry {
  const height = SHARE_DIMENSIONS[format].height;
  const footer = shareFooterAnchor(format, height);
  const header = shareHeaderBox(format);
  // Keep all Story exports clear of status chrome; Tall is a chat reading format.
  return {
    top: single ? header.titleTop - SHARE_PILL.top : header.titleTop + 64 + (subtitle ? 56 : 0),
    bottom: shareFooterBox(footer).y - SHARE_CARD.footerClearance,
    footer,
    titleY: header.titleTop,
    titleSize: 40,
    width: SHARE_CARD.panelWidth,
    textWidth: SHARE_CARD.textWidth,
  };
}

export function defaultShareAppearance(category?: string, theme?: ThemeMode): ShareAppearance {
  if (category === "morning") return "ivory";
  if (category === "before_sleep") return "midnight";
  if (category === "evening") return "emerald";
  return theme === "midnight" || theme === "dark" ? "emerald" : "ivory";
}

export function getShareSections(item: ShareItem, options: ShareContentOptions = {}): ShareSection[] {
  const sections: ShareSection[] = item.reminder
    ? []
    : [
        {
          key: "arabic",
          text: item.arabicText,
          compactText: item.compactText,
          direction: item.quranText ? "rtl" : (item.textDirection ?? "rtl"),
          ...(item.quranText ? { quranText: true, quranRendering: item.quranRendering } : {}),
        },
      ];
  if (options.meaning && item.translation?.trim())
    sections.push({ key: "translation", text: item.translation, direction: "ltr" });
  if (options.wordMeanings && item.language === "ar" && item.wordMeanings?.trim())
    sections.push({ key: "wordMeanings", text: item.wordMeanings, direction: "rtl" });
  if (options.pronunciation && item.transliteration?.trim())
    sections.push({ key: "transliteration", text: item.transliteration, direction: "ltr" });
  if ((options.benefit || item.reminder) && item.benefit?.trim())
    sections.push({
      key: "benefit",
      text: item.benefit,
      direction: /[\u0600-\u06ff]/u.test(item.benefit) ? "rtl" : "ltr",
    });
  if (options.source !== false && item.sourceReference?.trim())
    sections.push({
      key: "source",
      text: item.sourceReference,
      direction: /[\u0600-\u06ff]/u.test(item.sourceReference) ? "rtl" : "ltr",
    });
  if (item.reminder)
    sections.push({
      key: "reading",
      text: t(item.language ?? "ar", "shareStudio.readMushaf"),
      direction: item.language === "en" ? "ltr" : "rtl",
    });
  return sections;
}

export function getShareRepetitionLabel(count: number, language: AppLanguage): string {
  return shareDisplayDigits(
    t(
      language,
      count === 1
        ? "shareStudio.repeatOnce"
        : count === 2
          ? "shareStudio.repeatTwice"
          : count > 10
            ? "shareStudio.repeatMany"
            : "shareStudio.repetitions",
      {
        count: formatShareNumber(count, language),
      },
    ),
    language,
  );
}

export function getShareItemRepetitionLabel(item: ShareItem, language: AppLanguage): string {
  return item.hideRepetition
    ? ""
    : item.reminder
      ? t(language, "shareStudio.reminder")
      : getShareRepetitionLabel(item.repetitionCount ?? 1, language);
}

/** Each raw run includes its whitespace; joining runs exactly reproduces the input.
 * Grapheme boundaries keep Arabic marks attached when an unusually long token wraps. */
export function wrapShareText(
  text: string,
  measure: (value: string) => number,
  maxWidth: number,
  verseEndGlyphs: readonly string[] = [],
): string[] {
  const lines: string[] = [];
  let current = "";
  const tokens: string[] = [];
  for (const token of text.match(/\s+|[^\s]+/gu) ?? []) {
    const verseEnd = /^(?:﴿[0-9٠-٩]+﴾|۝[0-9٠-٩]+)$/u.test(token) || verseEndGlyphs.includes(token);
    if (verseEnd && tokens.length >= 2 && /^\s+$/u.test(tokens.at(-1)!) && !/[\r\n]/u.test(tokens.at(-1)!)) {
      const whitespace = tokens.pop()!;
      const previous = tokens.pop()!;
      tokens.push(previous + whitespace + token);
    } else tokens.push(token);
  }
  const add = (token: string) => {
    if (current && measure((current + token).trim()) > maxWidth) {
      lines.push(current);
      current = "";
    }
    current += token;
  };
  for (const token of tokens) {
    if (/^\s+$/u.test(token)) {
      for (const piece of token.split(/(\r\n|\n|\r)/u)) {
        current += piece;
        if (/^(\r\n|\n|\r)$/u.test(piece)) {
          lines.push(current);
          current = "";
        }
      }
    } else if (measure(token) > maxWidth) {
      for (const { segment } of new Intl.Segmenter("ar", { granularity: "grapheme" }).segment(token)) add(segment);
    } else add(token);
  }
  if (current) lines.push(current);
  return lines.length ? lines : [text];
}

function mergeVerseEndTokens(text: string, verseEndGlyphs: readonly string[] = []): string[] {
  const tokens: string[] = [];
  for (const token of text.match(/\s+|[^\s]+/gu) ?? []) {
    const verseEnd = /^(?:﴿[0-9٠-٩]+﴾|۝[0-9٠-٩]+)$/u.test(token) || verseEndGlyphs.includes(token);
    if (verseEnd && tokens.length >= 2 && /^\s+$/u.test(tokens.at(-1)!) && !/[\r\n]/u.test(tokens.at(-1)!)) {
      const whitespace = tokens.pop()!;
      const previous = tokens.pop()!;
      tokens.push(previous + whitespace + token);
    } else tokens.push(token);
  }
  return tokens;
}

function balanceSingleParagraph(
  paragraph: string,
  measure: (value: string) => number,
  maxWidth: number,
  verseEndGlyphs: readonly string[] = [],
): string[] {
  const greedy = wrapShareText(paragraph, measure, maxWidth, verseEndGlyphs);
  const lineCount = greedy.length;
  if (lineCount < 2 || lineCount > 5) return greedy;
  const atoms: string[] = [];
  for (const token of mergeVerseEndTokens(paragraph, verseEndGlyphs)) {
    if (/^\s+$/u.test(token) && atoms.length > 0) atoms[atoms.length - 1] += token;
    else atoms.push(token);
  }
  if (atoms.length >= 2 && /^\s+$/u.test(atoms[0]!)) {
    atoms[1] = atoms[0]! + atoms[1]!;
    atoms.shift();
  }
  if (atoms.length <= lineCount || atoms.length > 70) return greedy;
  if (atoms.some((atom) => measure(atom.trim()) > maxWidth)) return greedy;

  const totalWidth = measure(paragraph.trim());
  const target = Math.min(maxWidth, Math.max(1, totalWidth / lineCount));
  const dp = Array.from({ length: lineCount + 1 }, () => new Array<number>(atoms.length + 1).fill(Infinity));
  const prev = Array.from({ length: lineCount + 1 }, () => new Array<number>(atoms.length + 1).fill(-1));
  dp[0]![0] = 0;

  for (let k = 1; k <= lineCount; k++) {
    for (let j = k; j <= atoms.length; j++) {
      for (let i = k - 1; i < j; i++) {
        if (!Number.isFinite(dp[k - 1]![i]!)) continue;
        const width = measure(atoms.slice(i, j).join("").trim());
        if (width > maxWidth) continue;
        const diff = width - target;
        const orphanPenalty = k === lineCount && width < target * 0.45 ? (target * 0.45 - width) ** 2 * 3 : 0;
        const cost = dp[k - 1]![i]! + diff * diff + orphanPenalty;
        if (cost < dp[k]![j]!) {
          dp[k]![j] = cost;
          prev[k]![j] = i;
        }
      }
    }
  }
  if (!Number.isFinite(dp[lineCount]![atoms.length]!)) return greedy;
  const lines: string[] = [];
  let end = atoms.length;
  for (let k = lineCount; k >= 1; k--) {
    const start = prev[k]![end]!;
    lines.unshift(atoms.slice(start, end).join(""));
    end = start;
  }
  return lines;
}

/** Balance short paragraphs across the minimal line count without altering any character. */
export function wrapBalancedShareText(
  text: string,
  measure: (value: string) => number,
  maxWidth: number,
  verseEndGlyphs: readonly string[] = [],
): string[] {
  if (!text) return [text];
  const paragraphs = text.match(/[^\r\n]*(?:\r\n|\n|\r)?/gu)?.filter(Boolean);
  if (!paragraphs?.length) return wrapShareText(text, measure, maxWidth, verseEndGlyphs);
  const result: string[] = [];
  for (const part of paragraphs) {
    const match = part.match(/(\r\n|\n|\r)$/u);
    const body = match ? part.slice(0, -match[0].length) : part;
    const newline = match?.[0] ?? "";
    const lines = body ? balanceSingleParagraph(body, measure, maxWidth, verseEndGlyphs) : [""];
    lines[lines.length - 1] += newline;
    result.push(...lines);
  }
  return result.length ? result : [text];
}

export function measureShareSection(
  ctx: CanvasRenderingContext2D,
  section: ShareSection,
  single: boolean,
  width: number,
  primary = false,
  compact = false,
): MeasuredSection {
  if (section.key === "wordMeanings" && section.text.endsWith(QURAN_WORD_MEANING_SOURCE.nameArabic)) {
    const body = section.text.slice(0, -QURAN_WORD_MEANING_SOURCE.nameArabic.length);
    const entries = body
      .trimEnd()
      .split("\n")
      .map((line) => {
        const colon = line.indexOf(": ");
        return { word: line.slice(0, colon), explanationArabic: line.slice(colon + 2) };
      });
    if (entries.map((entry) => `${entry.word}: ${entry.explanationArabic}\n`).join("") === body) {
      const glossary = measureShareGlossaryRows(ctx, entries, 34, 160, width);
      glossary[glossary.length - 1]!.text += QURAN_WORD_MEANING_SOURCE.nameArabic;
      return {
        ...section,
        glossary,
        lines: glossary.map((row) => row.text),
        fontSize: 34,
        lineHeight: 60,
        height: 164 + glossary.reduce((sum, row) => sum + row.height, 0),
      };
    }
  }
  const fontSize =
    section.key === "arabic"
      ? section.compactText
        ? 52
        : single
          ? compact
            ? 52
            : 64
          : 52
      : primary
        ? 52
        : section.key === "source"
          ? 34
          : section.direction === "ltr"
            ? section.key === "translation"
              ? 40
              : 48
            : 36;
  ctx.font = getShareSectionFont(section, fontSize);
  ctx.textBaseline = "alphabetic";
  const measureWidth = (value: string) => {
    const ink = ctx.measureText(shareDisplayDigits(value, section.direction === "rtl" ? "ar" : "en"));
    return Math.max(ink.width, (ink.actualBoundingBoxLeft ?? 0) + (ink.actualBoundingBoxRight ?? 0));
  };
  const wrapFn =
    single && !section.quranRendering && (section.key === "arabic" || section.key === "translation")
      ? wrapBalancedShareText
      : wrapShareText;
  const lines = wrapFn(
    section.quranRendering?.text ?? section.text,
    measureWidth,
    section.quranText
      ? width - 16
      : section.key === "translation"
        ? Math.min(width, SHARE_CARD.translationWidth)
        : width,
    section.quranRendering?.verseEndGlyphs,
  );
  // Keep the final reference together when it fits on the next line. The
  // joined reviewed payload stays identical, including its whitespace.
  if (section.key === "source" && lines.length > 1) {
    const previous = lines.at(-2)!;
    const boundary = Math.max(previous.lastIndexOf(";"), previous.lastIndexOf("؛")) + 1;
    const reference = previous.slice(boundary) + lines.at(-1)!;
    if (
      boundary > 0 &&
      ctx.measureText(shareDisplayDigits(reference.trim(), section.direction === "rtl" ? "ar" : "en")).width <= width
    ) {
      lines[lines.length - 2] = previous.slice(0, boundary);
      lines[lines.length - 1] = reference;
    }
  }
  const labelHeight = section.key === "arabic" || section.key === "source" ? 0 : SHARE_CARD.sectionLabelHeight;
  // drawInkTop positions actual ink at the row top. Arabic marks can extend
  // beyond nominal leading; reserve their real height before the next row.
  const inkHeight = Math.max(
    ...lines.map((line) => {
      const bounds = ctx.measureText(shareDisplayDigits(line.trim(), section.direction === "rtl" ? "ar" : "en"));
      return (bounds.actualBoundingBoxAscent ?? fontSize * 0.8) + (bounds.actualBoundingBoxDescent ?? fontSize * 0.2);
    }),
  );
  const lineHeight = Math.ceil(
    Math.max(fontSize * (section.quranText ? 1.85 : section.direction === "rtl" ? 1.65 : 1.5), inkHeight + 8),
  );
  return { ...section, lines, fontSize, lineHeight, height: lines.length * lineHeight + labelHeight };
}

export function getShareSectionFont(section: ShareSection, fontSize: number) {
  return `${section.quranText ? 400 : section.key === "arabic" ? 500 : 400} ${fontSize}px ${section.quranRendering?.fontFamily ?? (section.quranText ? SHARE_QURAN_FONT : section.direction === "rtl" ? SHARE_ARABIC_FONT : SHARE_UI_FONT)}`;
}

/** Image-only source summary: first reviewed reference, never a ranked/invented source. */
export function measureShareCitation(
  ctx: CanvasRenderingContext2D,
  section: ShareSection,
  single: boolean,
  width: number,
): MeasuredSection {
  const first = section.text
    .trim()
    .split(/[;؛\r\n]/u)[0]!
    .trim();
  let measured = measureShareSection(ctx, { ...section, text: first }, single, width);
  if (measured.lines.length > 2) {
    const reference = [...first.matchAll(/[0-9٠-٩۰-۹]+(?:[/:–−-][0-9٠-٩۰-۹]+)*/gu)].at(-1);
    if (reference?.index !== undefined) {
      const name = Array.from(
        new Intl.Segmenter("ar", { granularity: "grapheme" }).segment(first.slice(0, reference.index).trimEnd()),
        ({ segment }) => segment,
      );
      const suffix = first.slice(reference.index);
      do {
        name.pop();
        measured = measureShareSection(
          ctx,
          { ...section, text: name.join("").trimEnd() + "… " + suffix },
          single,
          width,
        );
      } while (name.length && measured.lines.length > 2);
    }
  }
  if (measured.lines.length > 2) {
    const visible = measured.lines.slice(0, 2);
    const graphemes = Array.from(
      new Intl.Segmenter("ar", { granularity: "grapheme" }).segment(visible[1]!.trimEnd()),
      ({ segment }) => segment,
    );
    while (
      graphemes.length &&
      ctx.measureText(shareDisplayDigits(graphemes.join("") + "…", section.direction === "rtl" ? "ar" : "en")).width >
        width
    )
      graphemes.pop();
    visible[1] = graphemes.join("").trimEnd() + "…";
    measured.lines = visible;
    measured.height = visible.length * measured.lineHeight;
  }
  return { ...measured, text: section.text, displayText: measured.lines.join("") };
}

/** Preserve complete content, continuing oversized readings across measured cards. */
export function layoutSharePages(
  ctx: CanvasRenderingContext2D,
  items: readonly ShareItem[],
  format: ShareFormat,
  content: ShareContentOptions = {},
  single = false,
): ShareLayoutPage[] {
  const geometry = shareGeometry(format, content.qr, single, content.subtitle);
  const capacity = geometry.bottom - geometry.top;
  const sectionGap = single ? SHARE_SECTION_GAP : SHARE_COMPACT.sectionGap;
  const fragments: ShareFragment[] = [];
  for (const item of items) {
    let heading: ShareFragment["heading"];
    if (item.title?.trim()) {
      const direction = /[\u0600-\u06ff]/u.test(item.title) ? "rtl" : "ltr";
      ctx.font = `500 36px ${direction === "rtl" ? SHARE_ARABIC_FONT : SHARE_UI_FONT}`;
      const lines = wrapBalancedShareText(
        item.title,
        (value) => ctx.measureText(shareDisplayDigits(value, item.language ?? "ar")).width,
        geometry.textWidth,
      );
      const lineHeight = single && format !== "square" ? 64 : 56;
      heading = {
        text: item.title,
        direction,
        lines,
        fontSize: 36,
        lineHeight,
        height: lines.length * lineHeight + 16,
      };
    }
    let attribution: ShareFragment["attribution"];
    if (item.attribution?.trim()) {
      const direction = /[\u0600-\u06ff]/u.test(item.attribution) ? "rtl" : "ltr";
      ctx.font = `500 36px ${direction === "rtl" ? SHARE_ARABIC_FONT : SHARE_UI_FONT}`;
      const lines = wrapBalancedShareText(
        item.attribution,
        (value) => ctx.measureText(shareDisplayDigits(value, item.language ?? "ar")).width,
        geometry.textWidth,
      );
      attribution = {
        text: item.attribution,
        direction,
        lines,
        fontSize: 36,
        lineHeight: 52,
        height: lines.length * 52 + 16,
      };
    }
    let measured = getShareSections(item, content).map((section) =>
      section.key === "source"
        ? measureShareCitation(ctx, section, single, geometry.textWidth)
        : measureShareSection(
            ctx,
            section,
            single,
            geometry.textWidth,
            Boolean(item.reminder && section.key === "benefit"),
          ),
    );
    let metadataWidth: number | undefined;
    let metadataHeight: number | undefined;
    if (!single) {
      ctx.font = `600 30px ${SHARE_ARABIC_FONT}`;
      metadataWidth = Math.ceil(ctx.measureText(getShareItemRepetitionLabel(item, item.language ?? "ar")).width);
      const citationWidth = geometry.textWidth - metadataWidth - SHARE_COMPACT.metadataGap;
      measured = measured.map((section) =>
        section.key === "source" ? measureShareCitation(ctx, section, false, citationWidth) : section,
      );
      metadataHeight = Math.max(50, measured.find((section) => section.key === "source")?.height ?? 0);
    }
    let source = measured.find((section) => section.key === "source");
    let citation = source;
    let sections = measured.filter((section) => section !== citation);
    const textTop = item.hideRepetition ? SHARE_COMPACT.top : SHARE_PILL.textTop;
    let height = single
      ? textTop +
        SHARE_PILL.bottom +
        (heading?.height ?? 0) +
        (attribution?.height ?? 0) +
        measured.reduce((sum, section) => sum + section.height, 0) +
        Math.max(0, measured.length - 1) * sectionGap
      : SHARE_COMPACT.top +
        SHARE_COMPACT.bottom +
        (heading?.height ?? 0) +
        (attribution?.height ?? 0) +
        sections.reduce((sum, section) => sum + section.height, 0) +
        Math.max(0, sections.length - 1) * sectionGap +
        (sections.length ? sectionGap : 0) +
        metadataHeight!;
    const itemCapacity = item.reminder
      ? shareGeometry(format, true, single, content.subtitle).bottom - geometry.top
      : capacity;
    if (single && !item.reminder && height > itemCapacity) {
      const compactMeasured = getShareSections(item, content).map((section) =>
        section.key === "source"
          ? measureShareCitation(ctx, section, single, geometry.textWidth)
          : measureShareSection(
              ctx,
              section,
              single,
              geometry.textWidth,
              Boolean(item.reminder && section.key === "benefit"),
              true,
            ),
      );
      const compactHeight =
        textTop +
        SHARE_PILL.bottom +
        (heading?.height ?? 0) +
        (attribution?.height ?? 0) +
        compactMeasured.reduce((sum, section) => sum + section.height, 0) +
        Math.max(0, compactMeasured.length - 1) * sectionGap;
      if (compactHeight <= itemCapacity) {
        measured = compactMeasured;
        source = measured.find((section) => section.key === "source");
        citation = source;
        sections = measured.filter((section) => section !== citation);
        height = compactHeight;
      }
    }
    if (height > itemCapacity) {
      // Page identity already appears in the shared footer; keep only the
      // original title and the explicit continued-before/after cues here.
      const partLabelHeight = 0;
      const overhead = single
        ? textTop +
          SHARE_PILL.bottom +
          (heading?.height ?? 0) +
          (attribution?.height ?? 0) +
          partLabelHeight +
          (citation ? citation.height + sectionGap : 0)
        : SHARE_COMPACT.top +
          SHARE_COMPACT.bottom +
          (heading?.height ?? 0) +
          (attribution?.height ?? 0) +
          partLabelHeight +
          sectionGap +
          metadataHeight!;
      const continuedOverhead = overhead + SHARE_CONTINUATION_HEIGHT * 2;
      const available = itemCapacity - continuedOverhead;
      const chunks: MeasuredSection[][] = [];
      let chunk: MeasuredSection[] = [];
      let used = 0;
      for (const section of sections) {
        if (section.glossary) {
          let group: NonNullable<MeasuredSection["glossary"]> = [];
          const flush = () => {
            if (!group.length) return;
            const piece = {
              ...section,
              glossary: group,
              text: group.map((row) => row.text).join(""),
              lines: group.map((row) => row.text),
              height: 164 + group.reduce((sum, row) => sum + row.height, 0),
            };
            chunk.push(piece);
            used += (chunk.length > 1 ? sectionGap : 0) + piece.height;
            group = [];
          };
          for (const row of section.glossary) {
            const nextHeight = 164 + group.reduce((sum, value) => sum + value.height, 0) + row.height;
            if (used + (chunk.length ? sectionGap : 0) + nextHeight > available) {
              flush();
              if (chunk.length) {
                chunks.push(chunk);
                chunk = [];
                used = 0;
              }
            }
            if (164 + row.height > available) throw new ShareFitError(item.id, format);
            group.push(row);
          }
          flush();
          continue;
        }
        const label = section.key === "arabic" ? 0 : SHARE_CARD.sectionLabelHeight;
        let offset = 0;
        const drawing = section.quranRendering?.text ?? section.text;
        const offsets = section.quranRendering?.sourceOffsets;
        const sentenceEnds = shareSentenceEnds(section.text, section.direction === "rtl" ? "ar" : "en");
        ctx.font = getShareSectionFont(section, section.fontSize);
        while (offset < drawing.length) {
          const remaining = wrapShareText(
            drawing.slice(offset),
            (value) => ctx.measureText(shareDisplayDigits(value, section.direction === "rtl" ? "ar" : "en")).width,
            section.key === "translation"
              ? SHARE_CARD.translationWidth
              : geometry.textWidth - (section.quranText ? 16 : 0),
            section.quranRendering?.verseEndGlyphs,
          );
          const gap = chunk.length ? sectionGap : 0;
          const count = Math.min(remaining.length, Math.floor((available - used - gap - label) / section.lineHeight));
          if (count < 1) {
            if (!chunk.length) throw new ShareFitError(item.id, format);
            chunks.push(chunk);
            chunk = [];
            used = 0;
            continue;
          }
          const limit = offset + remaining.slice(0, count).join("").length;
          const startSource = offsets?.[offset] ?? offset;
          const endSource = shareContinuationEnd(
            section.text,
            startSource,
            offsets?.[limit] ?? limit,
            sentenceEnds,
            !chunk.length,
          );
          if (endSource === startSource) {
            chunks.push(chunk);
            chunk = [];
            used = 0;
            continue;
          }
          let end = endSource;
          if (offsets) {
            end = limit;
            while (end > offset && offsets[end]! > endSource) end--;
            if (end === offset) end = limit;
          }
          const lines = wrapShareText(
            drawing.slice(offset, end),
            (value) => ctx.measureText(shareDisplayDigits(value, section.direction === "rtl" ? "ar" : "en")).width,
            section.key === "translation"
              ? SHARE_CARD.translationWidth
              : geometry.textWidth - (section.quranText ? 16 : 0),
            section.quranRendering?.verseEndGlyphs,
          );
          const text = section.text.slice(offsets?.[offset] ?? offset, offsets?.[end] ?? end);
          const piece = { ...section, text, lines, height: lines.length * section.lineHeight + label };
          chunk.push(piece);
          used += gap + piece.height;
          offset = end;
        }
      }
      if (chunk.length) chunks.push(chunk);
      chunks.forEach((sections, index) => {
        fragments.push({
          item,
          sections,
          part: index + 1,
          parts: chunks.length,
          height:
            continuedOverhead +
            sections.reduce((sum, section) => sum + section.height, 0) +
            Math.max(0, sections.length - 1) * sectionGap,
          citation,
          heading,
          attribution,
          metadataWidth,
          metadataHeight,
        });
      });
      continue;
    }
    fragments.push({
      item,
      sections,
      part: 1,
      parts: 1,
      height,
      citation,
      heading,
      attribution,
      metadataWidth,
      metadataHeight,
    });
  }
  const groups: ShareFragment[][] = [];
  let group: ShareFragment[] = [];
  let height = 0;
  for (const fragment of fragments) {
    const gap = group.length ? SHARE_COMPACT.panelGap : 0;
    const short = (part: ShareFragment) => part.height <= (capacity - 3 * SHARE_COMPACT.panelGap) / 4;
    const maxItems = short(fragment) && group.every(short) ? 4 : 3;
    if (
      group.length &&
      (single ||
        fragment.parts > 1 ||
        group.some((part) => part.parts > 1) ||
        fragment.item.reminder ||
        group.some((part) => part.item.reminder) ||
        group.length >= maxItems ||
        height + gap + fragment.height > capacity)
    ) {
      groups.push(group);
      group = [];
      height = 0;
    }
    height += (group.length ? SHARE_COMPACT.panelGap : 0) + fragment.height;
    group.push(fragment);
  }
  if (group.length) groups.push(group);
  return groups.map((fragments, index) => ({ fragments, pageNumber: index + 1, totalPages: groups.length }));
}

export function getShareText(
  items: readonly ShareItem[],
  language: AppLanguage,
  content: ShareContentOptions,
  title: string,
  url?: string,
): string {
  return [
    title,
    ...items.map((item) =>
      [
        item.title,
        getShareItemRepetitionLabel(item, language),
        ...getShareSections(item, content).map((section) =>
          section.key === "arabic"
            ? [item.attribution?.trim(), section.text].filter(Boolean).join("\n")
            : `${t(language, `shareStudio.${section.key}`)}\n${section.text}`,
        ),
        item.readingUrl,
      ]
        .filter(Boolean)
        .join("\n\n"),
    ),
    items.some((item) => item.readingUrl === url) ? undefined : url,
  ]
    .filter(Boolean)
    .join("\n\n────────\n\n");
}

export function getShareUrl(
  category: string,
  index?: number,
  baseUrl?: string,
  context?: { routineMode?: RoutineMode; prayer?: PrayerName },
): string {
  const base = baseUrl ?? new URL(import.meta.env.BASE_URL, window.location.origin).toString();
  const url = new URL(base);
  const params = new URLSearchParams();
  if (context?.routineMode) params.set("mode", context.routineMode);
  if (category === "after_prayer" && context?.prayer) params.set("prayer", context.prayer);
  url.hash = `/azkar/${encodeURIComponent(category.replace(/_/gu, "-"))}${index === undefined ? "" : `/${index + 1}`}${params.size ? `?${params}` : ""}`;
  return url.toString();
}
