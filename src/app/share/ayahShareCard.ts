import { drawInkTop, drawShareBrand, drawAppDownloadFooter, drawShareReference } from "./shareCardBrand";
import { drawShareCardBackdrop, loadShareCardArtwork, type ShareCardArtwork } from "./shareCardArtwork";
import { drawSharePlaque, plaqueTextTop } from "./shareCardOrnaments";
import {
  wrapShareText,
  wrapBalancedShareText,
  defaultShareAppearance,
  SHARE_ARABIC_FONT,
  SHARE_UI_FONT,
  SHARE_DIMENSIONS,
  shareDisplayDigits,
  shareGeometry,
  ShareFitError,
  type ShareAppearance,
  type ShareDesign,
  type ShareFormat,
} from "./shareLayout";
import {
  SHARE_CARD,
  SHARE_PALETTES,
  isolateShareReference,
  shareFooterBox,
  shareHeaderBox,
  shareLandscapeHeight,
  waitForShareFonts,
} from "./shareCardLayout";
import type { AppLanguage } from "../types";
import { t } from "../i18n";
import { SHARE_CONTINUATION_HEIGHT, shareSentenceEnds } from "./shareContinuation";
import { prepareAyahMushafRendering } from "./ayahMushafRendering";
import {
  measureShareGlossaryRows,
  drawShareGlossaryRow,
  type ShareGlossaryEntry,
  type ShareGlossaryCells,
} from "./shareGlossaryTable";

export const AYAH_MUSHAF_FONT = '"Amiri Quran", serif';
export interface AyahCardInput {
  verseKey: string;
  language?: AppLanguage;
  pageNumber?: number;
  arabicDrawing?: { text: string; fontFamily: string; verseEndGlyphs?: string[] };
  text: string;
  title: string;
  format: ShareFormat;
  appearance?: ShareAppearance;
  design?: ShareDesign;
  textScale?: number;
  fitAyah?: boolean;
  translation?: { text: string; label: string; attribution?: string };
  meanings?: { text: string; label: string; entries?: readonly ShareGlossaryEntry[]; sourceLabel?: string };
  continuation: string;
}
export interface AyahCardRow {
  text: string;
  font: string;
  direction: "rtl" | "ltr";
  height: number;
  label?: boolean;
  translation?: boolean;
  attribution?: boolean;
  glossary?: ShareGlossaryCells;
  tableHeader?: boolean;
}
export interface AyahCardPage {
  rows: AyahCardRow[];
  height: number;
  width: number;
}

function ayahUiFont(text: string, weight: 400 | 500 | 600, size: number) {
  return `${weight} ${size}px ${/[\u0600-\u06ff]/u.test(text) ? SHARE_ARABIC_FONT : SHARE_UI_FONT}`;
}

/** Include overhanging Quran marks as well as advance width when fitting a line. */
function ayahInkWidth(ctx: CanvasRenderingContext2D, text: string) {
  const ink = ctx.measureText(text);
  return Math.max(ink.width, (ink.actualBoundingBoxLeft ?? 0) + (ink.actualBoundingBoxRight ?? 0));
}

function measureAyahHeader(ctx: CanvasRenderingContext2D, input: AyahCardInput) {
  ctx.font = ayahUiFont(input.title, 500, 36);
  const lines = wrapBalancedShareText(input.title, (text) => ctx.measureText(text).width, SHARE_CARD.textWidth);
  const top = shareHeaderBox(input.format).titleTop;
  return { lines, top, bodyTop: top + lines.length * 56 + SHARE_CARD.gap };
}

function measureAyahReference(ctx: CanvasRenderingContext2D, input: AyahCardInput) {
  const text = `${input.title} · ${shareDisplayDigits(input.verseKey, input.language ?? "en")}`;
  ctx.font = ayahUiFont(text, 400, 32);
  return wrapShareText(text, (value) => ctx.measureText(value).width, SHARE_CARD.textWidth);
}

/** Fixed readable type, complete ordered text, measured marks and continued cards. */
export function layoutAyahCards(ctx: CanvasRenderingContext2D, input: AyahCardInput): AyahCardPage[] {
  const height = SHARE_DIMENSIONS[input.format].height;
  const header = measureAyahHeader(ctx, input);
  const referenceHeight = measureAyahReference(ctx, input).length * 48 + 32;
  const baseCapacity =
    shareGeometry(input.format, false, true).bottom -
    header.bodyTop -
    referenceHeight -
    (input.translation?.attribution ? 64 : 0);
  if (baseCapacity <= 0) throw new ShareFitError(input.verseKey, input.format);
  const arabicText = input.arabicDrawing?.text ?? input.text;
  const arabicFamily = input.arabicDrawing?.fontFamily ?? AYAH_MUSHAF_FONT;
  const rowHeight = (line: string, size: number, direction: "rtl" | "ltr") => {
    const metrics = ctx.measureText(line.trim());
    return Math.ceil(
      Math.max(
        size * (direction === "rtl" ? 1.55 : 1.5),
        (metrics.actualBoundingBoxAscent ?? size) +
          (metrics.actualBoundingBoxDescent ?? 0) +
          (direction === "rtl" ? 12 : 20),
      ),
    );
  };
  // Keep a complete ayah together whenever it fits at a readable export size.
  const scale = Math.min(1.125, Math.max(0.75, Number.isFinite(input.textScale) ? input.textScale! : 1));
  let arabicSize = Math.round(64 * scale);
  for (let size = arabicSize; input.fitAyah !== false && size >= 48; size -= 2) {
    ctx.font = `400 ${size}px ${arabicFamily}`;
    const lines = wrapShareText(
      arabicText,
      (value) => ayahInkWidth(ctx, value),
      SHARE_CARD.textWidth,
      input.arabicDrawing?.verseEndGlyphs,
    );
    if (lines.reduce((sum, line) => sum + rowHeight(line, size, "rtl"), 0) <= baseCapacity) {
      arabicSize = size;
      break;
    }
  }
  const englishSize = Math.max(40, Math.round(40 * scale));
  const meaningsSize = Math.max(30, Math.round(34 * scale));
  const paginate = (capacity: number): AyahCardPage[] => {
    if (capacity <= 0) throw new ShareFitError(input.verseKey, input.format);
    const pages: AyahCardPage[] = [];
    let rows: AyahCardRow[] = [],
      used = 0;
    const push = () => {
      if (input.translation?.attribution && rows.some((row) => row.translation && !row.label)) {
        const last = rows.findLastIndex((row) => row.translation);
        rows.splice(last + 1, 0, {
          text: input.translation.attribution,
          font: `400 22px ${SHARE_UI_FONT}`,
          direction: "ltr",
          height: 48,
          label: true,
          translation: true,
          attribution: true,
        });
      }
      if (rows.length) pages.push({ rows, width: 1080, height });
      rows = [];
      used = 0;
    };
    const add = (row: AyahCardRow) => {
      if (row.height > capacity) throw new ShareFitError(input.verseKey, input.format);
      if (used + row.height > capacity) push();
      rows.push(row);
      used += row.height;
    };
    for (const section of [
      {
        text: arabicText,
        font: `400 ${arabicSize}px ${arabicFamily}`,
        direction: "rtl" as const,
        size: arabicSize,
        label: undefined,
      },
      ...(input.translation
        ? [
            {
              ...input.translation,
              font: `400 ${englishSize}px ${SHARE_UI_FONT}`,
              direction: "ltr" as const,
              size: englishSize,
              translation: true,
            },
          ]
        : []),
      ...(input.meanings && !input.meanings.entries?.length
        ? [
            {
              ...input.meanings,
              font: `400 ${meaningsSize}px ${SHARE_UI_FONT}`,
              direction: "rtl" as const,
              size: meaningsSize,
            },
          ]
        : []),
    ]) {
      const translation = "translation" in section && section.translation === true;
      ctx.font = section.font;
      const fullWidth = ayahInkWidth(ctx, section.text);
      const shortWidth =
        fullWidth > 360 && fullWidth <= SHARE_CARD.translationWidth
          ? Math.ceil(fullWidth * 0.6)
          : SHARE_CARD.translationWidth;
      const sectionWidth = translation ? shortWidth : SHARE_CARD.textWidth;
      const isQcfArabic = Boolean(section.font.includes(arabicFamily) && input.arabicDrawing);
      const wrapLine = isQcfArabic ? wrapShareText : wrapBalancedShareText;
      const lines = wrapLine(
        section.text,
        (value) => ayahInkWidth(ctx, value),
        sectionWidth,
        section.font.includes(arabicFamily) ? input.arabicDrawing?.verseEndGlyphs : undefined,
      );
      const measure = (line: string) => {
        return rowHeight(line, section.size, section.direction);
      };
      ctx.font = section.label
        ? ayahUiFont(section.label, translation ? 400 : 600, translation ? 24 : 32)
        : `600 32px ${SHARE_UI_FONT}`;
      const labelRows: AyahCardRow[] = section.label
        ? wrapShareText(section.label, (value) => ctx.measureText(value).width, sectionWidth).map((text) => ({
            text,
            font: ctx.font,
            direction: section.direction,
            height: translation ? 48 : SHARE_CARD.sectionLabelHeight,
            label: true,
            translation,
          }))
        : [];
      ctx.font = section.font;
      const labelHeight = labelRows.reduce((sum, row) => sum + row.height, 0);
      if (labelHeight + measure(lines[0]!) > capacity) throw new ShareFitError(input.verseKey, input.format);
      if (labelRows.length) {
        if (used + labelHeight + measure(lines[0]!) > capacity) push();
        labelRows.forEach(add);
      }
      let sentenceStart = 0;
      for (const sentenceEnd of shareSentenceEnds(section.text, section.direction === "rtl" ? "ar" : "en")) {
        const sentenceLines = wrapLine(
          section.text.slice(sentenceStart, sentenceEnd),
          (value) => ayahInkWidth(ctx, value),
          sectionWidth,
          section.font.includes(arabicFamily) ? input.arabicDrawing?.verseEndGlyphs : undefined,
        );
        const sentenceHeight = sentenceLines.reduce((sum, line) => sum + measure(line), 0);
        if (sentenceHeight + labelHeight <= capacity && used + sentenceHeight > capacity) {
          push();
          labelRows.forEach(add);
        }
        for (const line of sentenceLines) {
          const row = {
            text: line,
            font: section.font,
            direction: section.direction,
            height: measure(line),
            translation,
          };
          if (used + row.height > capacity && labelRows.length) {
            push();
            labelRows.forEach(add);
          }
          add(row);
        }
        sentenceStart = sentenceEnd;
      }
      const gap = Math.min(translation ? 8 : 28, capacity - used);
      if (rows.length) rows[rows.length - 1]!.height += gap;
      used += gap;
    }
    if (input.meanings?.entries?.length) {
      const heading = t("ar", "shareStudio.wordMeanings");
      const source = input.meanings.sourceLabel ?? input.meanings.label;
      const labels: AyahCardRow[] = [];
      for (const [text, size] of [
        [heading, 32],
        [source, 26],
      ] as const) {
        ctx.font = ayahUiFont(text, 500, size);
        labels.push(
          ...wrapShareText(text, (line) => ctx.measureText(line).width, SHARE_CARD.textWidth).map((text) => ({
            text,
            font: ctx.font,
            direction: "rtl" as const,
            height: size === 32 ? 56 : 44,
            label: true,
          })),
        );
      }
      labels.push({
        text: "",
        font: ayahUiFont(heading, 600, 28),
        direction: "rtl",
        height: 64,
        label: true,
        tableHeader: true,
        glossary: {
          wordLines: [t("ar", "shareStudio.glossaryWord")],
          meaningLines: [t("ar", "shareStudio.glossaryMeaning")],
          fontSize: 28,
          lineHeight: 44,
          stripe: 0,
        },
      });
      const labelHeight = labels.reduce((sum, row) => sum + row.height, 0);
      const tableRows = measureShareGlossaryRows(ctx, input.meanings.entries, meaningsSize, capacity - labelHeight);
      for (const measured of tableRows) {
        const hasTable = rows.some((row) => row.glossary);
        if (used + measured.height + (hasTable ? 0 : labelHeight) > capacity) push();
        if (!rows.some((row) => row.glossary)) labels.forEach(add);
        add({
          text: "",
          font: `400 ${meaningsSize}px ${SHARE_ARABIC_FONT}`,
          direction: "rtl",
          height: measured.height,
          glossary: measured.cells,
        });
      }
    }
    push();
    return pages;
  };
  const pages = paginate(baseCapacity);
  return pages.length > 1 ? paginate(baseCapacity - SHARE_CONTINUATION_HEIGHT) : pages;
}

export function renderAyahCard(
  input: AyahCardInput,
  page: AyahCardPage,
  index: number,
  total: number,
  artwork?: ShareCardArtwork | null,
) {
  const canvas = document.createElement("canvas");
  canvas.width = page.width;
  canvas.height = page.height;
  const ctx = canvas.getContext("2d")!;
  const appearance = input.appearance ?? defaultShareAppearance();
  const palette = SHARE_PALETTES[appearance];
  const header = measureAyahHeader(ctx, input);
  const geometry = shareGeometry(input.format, false, true);
  const footerY = geometry.footer;
  const footerBox = shareFooterBox(footerY);
  const landscapeClearBottom = footerBox.y - 32 - shareLandscapeHeight(input.format) - 24;
  const arabicFamily = input.arabicDrawing?.fontFamily ?? AYAH_MUSHAF_FONT;
  const lastQuran = page.rows.findLastIndex((row) => !row.label && row.font.includes(arabicFamily));
  // Pre-measure the ink bottom so the landscape can be painted beneath the frame and text.
  const referenceLines = lastQuran >= 0 ? measureAyahReference(ctx, input) : [];
  const referencePadding = lastQuran >= 0 ? (lastQuran === page.rows.length - 1 ? 32 : 16) : 0;
  const contentHeight =
    page.rows.reduce((sum, row) => sum + row.height, 0) +
    (lastQuran >= 0 ? referenceLines.length * 48 + referencePadding : 0);
  const freeSpace = Math.max(0, geometry.bottom - header.bodyTop - contentHeight);
  const landscapeReserve =
    total === 1 && contentHeight <= landscapeClearBottom - header.bodyTop
      ? Math.max(0, geometry.bottom - landscapeClearBottom)
      : 0;
  const usableRoom = Math.max(0, freeSpace - landscapeReserve);
  const centeredOffset = total === 1 ? Math.round((usableRoom * 0.44) / 8) * 8 : 0;
  const topAnchor = total === 1 ? header.bodyTop + centeredOffset : header.bodyTop + SHARE_CONTINUATION_HEIGHT;
  const inkBottom = topAnchor + contentHeight;
  drawShareCardBackdrop(ctx, {
    width: page.width,
    height: page.height,
    format: input.format,
    appearance,
    design: input.design,
    palette,
    single: true,
    topBoundary: header.bodyTop - 70,
    footerTop: footerY,
    artwork,
    landscapeContentBottom: inkBottom,
    hasPageNumber: total > 1,
  });
  const brand = shareHeaderBox(input.format);
  drawShareBrand(ctx, brand.brandTop, palette.text, brand.brandScale);
  ctx.font = ayahUiFont(input.title, 500, 36);
  ctx.fillStyle = palette.text;
  ctx.textAlign = "center";
  ctx.direction = /[\u0600-\u06ff]/u.test(input.title) ? "rtl" : "ltr";
  header.lines.forEach((line, index) => {
    const trimmed = line.trim();
    const top = header.top + index * 56;
    let textTop = top;
    if (header.lines.length === 1) {
      ctx.fillStyle = drawSharePlaque(ctx, { text: trimmed, top, lineHeight: 64, appearance });
      textTop = plaqueTextTop(ctx, trimmed, top, 64);
    }
    drawInkTop(ctx, trimmed, 540, textTop);
  });

  let top = topAnchor;
  const continuationCue = (
    key: "continuedBefore" | "continuedAfter" | "continuedBeforeCompact" | "continuedAfterCompact",
    x: number,
  ) => {
    ctx.font = `500 28px ${SHARE_UI_FONT}`;
    ctx.direction = input.language === "ar" ? "rtl" : "ltr";
    ctx.textAlign = "center";
    ctx.fillStyle = palette.accent;
    drawInkTop(ctx, t(input.language ?? "en", `shareStudio.${key}`), x, header.bodyTop);
  };
  const middle = index > 0 && index < total - 1;
  if (index > 0) continuationCue(middle ? "continuedBeforeCompact" : "continuedBefore", middle ? 310 : 540);
  if (index < total - 1) continuationCue(middle ? "continuedAfterCompact" : "continuedAfter", middle ? 770 : 540);
  for (const [rowIndex, row] of page.rows.entries()) {
    if (row.glossary) {
      drawShareGlossaryRow(
        ctx,
        top,
        row.height,
        appearance,
        row.glossary,
        row.tableHeader,
        rowIndex === page.rows.findLastIndex((row) => row.glossary),
      );
      top += row.height;
      continue;
    }
    ctx.font = row.font;
    ctx.direction = row.direction;
    const quran = row.font.includes(arabicFamily) && !row.label;
    const direction = row.label ? (/[\u0600-\u06ff]/u.test(row.text) ? "rtl" : "ltr") : row.direction;
    ctx.direction = direction;
    const centeredTranslation =
      row.translation && page.rows.filter((value) => value.translation && !value.label).length <= 2;
    ctx.textAlign = quran || centeredTranslation ? "center" : direction === "ltr" ? "left" : "right";
    ctx.fillStyle = row.translation && row.label ? palette.secondary : row.label ? palette.accent : palette.text;
    const ink = quran ? ctx.measureText(row.text.trim()) : undefined;
    const quranCenter = 540 + ((ink?.actualBoundingBoxLeft ?? 0) - (ink?.actualBoundingBoxRight ?? 0)) / 2;
    drawInkTop(
      ctx,
      row.text.trim(),
      centeredTranslation
        ? 540
        : quran
          ? quranCenter
          : row.translation
            ? (page.width - SHARE_CARD.translationWidth) / 2
            : direction === "ltr"
              ? SHARE_CARD.inset
              : page.width - SHARE_CARD.inset,
      top + (row.attribution ? 8 : 0),
    );
    top += row.height;
    if (rowIndex === lastQuran) {
      if (rowIndex === page.rows.length - 1) top += 16;
      ctx.fillStyle = palette.secondary;
      ctx.font = ayahUiFont(`${input.title} ${input.verseKey}`, 400, 32);
      ctx.textAlign = "center";
      ctx.direction = input.language === "ar" ? "rtl" : "ltr";
      for (const line of referenceLines) {
        const trimmed = line.trim();
        let textTop = top;
        if (referenceLines.length === 1) {
          ctx.fillStyle = drawSharePlaque(ctx, { text: trimmed, top, lineHeight: 48, appearance, source: true });
          textTop = plaqueTextTop(ctx, trimmed, top, 48);
        }
        drawShareReference(ctx, isolateShareReference(trimmed), 540, textTop);
        top += 48;
      }
      top += 16;
    }
  }
  ctx.direction = /[\u0600-\u06ff]/u.test(input.continuation) ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.font = `400 24px ${SHARE_UI_FONT}`;
  ctx.fillStyle = palette.secondary;
  if (total > 1) {
    // Canvas engines differ on bidi isolates: paint label and numbers as separate runs.
    const numbers = shareDisplayDigits(`${index + 1} / ${total}`, input.language ?? "en");
    const labelWidth = ctx.measureText(input.continuation).width;
    const numberWidth = ctx.measureText(numbers).width;
    const left = 540 - (labelWidth + numberWidth + 16) / 2;
    const rtl = ctx.direction === "rtl";
    ctx.direction = "ltr";
    ctx.textAlign = "left";
    drawInkTop(ctx, numbers, rtl ? left : left + labelWidth + 16, shareFooterBox(footerY).y - 40);
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textAlign = rtl ? "right" : "left";
    drawInkTop(
      ctx,
      input.continuation,
      rtl ? left + numberWidth + 16 + labelWidth : left,
      shareFooterBox(footerY).y - 40,
    );
  }
  ctx.direction = "ltr";
  ctx.textAlign = "center";
  if (index === total - 1)
    drawAppDownloadFooter(ctx, footerY, input.language ?? "en", palette.accent, palette.pillSurface, palette.border);
  return canvas;
}

export async function generateAyahCards(input: AyahCardInput, signal?: AbortSignal) {
  const checkCancelled = () => signal?.throwIfAborted();
  checkCancelled();
  const appearance = input.appearance ?? defaultShareAppearance();
  const [arabicDrawing, artwork] = await Promise.all([
    prepareAyahMushafRendering(input.text, input.verseKey, input.pageNumber),
    loadShareCardArtwork(appearance),
  ]);
  checkCancelled();
  const drawingInput = arabicDrawing ? { ...input, arabicDrawing } : input;
  if (typeof document !== "undefined" && document.fonts)
    await waitForShareFonts([
      document.fonts.load(
        `400 64px ${arabicDrawing?.fontFamily ?? AYAH_MUSHAF_FONT}`,
        arabicDrawing?.text ?? input.text,
      ),
      document.fonts.load(`500 36px ${SHARE_ARABIC_FONT}`, "سورة"),
      document.fonts.load(`400 46px ${SHARE_UI_FONT}`, "Translation المصدر"),
      document.fonts.ready,
    ]);
  checkCancelled();
  const measure = document.createElement("canvas").getContext("2d")!;
  const pages = layoutAyahCards(measure, drawingInput);
  const result: { file: File; url: string; page: AyahCardPage; width: number; height: number }[] = [];
  try {
    for (const [index, page] of pages.entries()) {
      checkCancelled();
      const canvas = renderAyahCard(drawingInput, page, index, pages.length, artwork);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((value) => (value ? resolve(value) : reject(new Error("PNG encoding failed."))), "image/png"),
      );
      checkCancelled();
      result.push({
        file: new File([blob], `ayah-${input.verseKey.replace(":", "-")}-${input.format}-${index + 1}.png`, {
          type: "image/png",
        }),
        url: URL.createObjectURL(blob),
        page,
        width: canvas.width,
        height: canvas.height,
      });
      // Give input and cancellation a turn between full-resolution cards.
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
    return result;
  } catch (cause) {
    result.forEach((page) => URL.revokeObjectURL(page.url));
    throw cause;
  }
}
