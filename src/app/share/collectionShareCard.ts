import type { AppLanguage, ThemeMode } from "../types";
import { prepareQuranGlyphs } from "./quranGlyphs";
import { t } from "../i18n";
import { fillRoundedRect, strokeRoundedRect } from "./canvasBotanicals";
import {
  drawShareCardBackdrop,
  drawShareSectionDivider,
  loadShareCardArtwork,
  type ShareCardArtwork,
} from "./shareCardArtwork";
import { dataUrlToBlob } from "./zikrShareCard";
import { drawSharePlaque, plaqueTextTop } from "./shareCardOrnaments";
import {
  SHARE_ARABIC_FONT,
  SHARE_QURAN_FONT,
  getShareSectionFont,
  SHARE_UI_FONT,
  SHARE_DIMENSIONS,
  defaultShareAppearance,
  layoutSharePages,
  getShareItemRepetitionLabel,
  shareGeometry,
  SHARE_PILL,
  SHARE_SECTION_GAP,
  SHARE_DIVIDER_CLEARANCE,
  SHARE_COMPACT,
  formatShareNumber,
  shareDisplayDigits,
  type ShareAppearance,
  type ShareDesign,
  type ShareContentOptions,
  type ShareFormat,
  type ShareItem,
  type ShareLayoutPage,
} from "./shareLayout";
import {
  centeredInkBaseline,
  drawInkTop,
  drawShareBrand,
  drawAppDownloadFooter,
  drawShareReference,
} from "./shareCardBrand";
import { SHARE_CONTINUATION_HEIGHT } from "./shareContinuation";
import { drawShareGlossaryRow } from "./shareGlossaryTable";
import {
  SHARE_CARD,
  SHARE_PALETTES,
  isolateShareReference,
  shareFooterBox,
  shareHeaderBox,
  shareLandscapeHeight,
  waitForShareFonts,
} from "./shareCardLayout";

export { SHARE_PALETTES };

export const COLLECTION_STORY_WIDTH = 1080;
export const COLLECTION_STORY_HEIGHT = 1920;

/** Owned by one generation, never retained globally or across changed content. */
export function createCollectionSharePreparation() {
  const glyphs = new Map<string, ReturnType<typeof prepareQuranGlyphs>>();
  return {
    prepareGlyphs(text: string, canonicalKey?: string) {
      const key = JSON.stringify([canonicalKey, text]);
      if (!glyphs.has(key)) glyphs.set(key, prepareQuranGlyphs(text, canonicalKey));
      return glyphs.get(key)!;
    },
  };
}

function assertShareActive(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
}
export interface StoryCardItem extends ShareItem {
  benefitArabic?: string;
  surahNameArabic?: string;
}
export interface CollectionStoryPageInput {
  collectionTitle: string;
  collectionSubtitle?: string;
  pageNumber: number;
  totalPages: number;
  themeMode?: ThemeMode;
  language?: AppLanguage;
  items: StoryCardItem[];
  ctaText?: string;
  brandName?: string;
  appearance?: ShareAppearance;
  design?: ShareDesign;
  format?: ShareFormat;
  content?: ShareContentOptions;
  single?: boolean;
  url?: string;
  qr?: boolean;
  layout?: ShareLayoutPage;
  artwork?: ShareCardArtwork | null;
  /** Short single readings balance within the frame; long readings keep their top anchor. */
  contentAlignment?: "start" | "center" | "balanced";
}
export interface GeneratedCollectionStoryCard {
  pageNumber: number;
  totalPages: number;
  file: File;
  blob: Blob;
  /** Object URL in browsers; released by the preview owner. */
  dataUrl: string;
  altText: string;
  layout: ShareLayoutPage;
  width: number;
  height: number;
}
export function cleanBenefitText(rawText: string): string {
  return rawText.trim();
}

function createCanvas() {
  if (typeof document === "undefined") throw new Error("Share cards require a browser.");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");
  return { canvas, ctx };
}

/** Draw a measured page without shortening text or obscuring Arabic with decoration. */
export function renderCollectionStoryPage(input: CollectionStoryPageInput): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas();
  const format = input.format ?? "story";
  canvas.width = SHARE_DIMENSIONS[format].width;
  canvas.height = SHARE_DIMENSIONS[format].height;
  const language = input.language ?? "ar";
  const appearance = input.appearance ?? defaultShareAppearance(undefined, input.themeMode);
  const palette = SHARE_PALETTES[appearance];
  const geometry = shareGeometry(
    format,
    input.qr || input.content?.qr || (input.items.length === 1 && input.items[0]?.reminder),
    input.single,
    input.content?.subtitle,
  );
  const items = input.items.map((item) => ({
    ...item,
    language: item.language ?? language,
    benefit: item.benefit ?? item.benefitArabic,
    title: item.title ?? item.surahNameArabic ?? (input.single ? input.collectionTitle : undefined),
  }));
  const textLeft = (canvas.width - geometry.textWidth) / 2;
  const textRight = canvas.width - textLeft;
  const readingQr = Boolean(input.qr || input.content?.qr || (input.items.length === 1 && input.items[0]?.reminder));
  const layout =
    input.layout ?? layoutSharePages(ctx, items, format, { ...input.content, qr: readingQr }, input.single)[0];
  if (!layout || (!input.layout && layout.totalPages > 1)) throw new RangeError("Items require separate cards.");
  const totalHeight =
    layout.fragments.reduce((sum, fragment) => sum + fragment.height, 0) +
    (layout.fragments.length - 1) * SHARE_COMPACT.panelGap;
  const footerBox = shareFooterBox(geometry.footer);
  const landscapeHeight = shareLandscapeHeight(format);
  const landscapeClearBottom = footerBox.y - 32 - landscapeHeight - 24;
  const freeSpace = Math.max(0, geometry.bottom - geometry.top - totalHeight);
  const landscapeReserve =
    input.single && totalHeight <= landscapeClearBottom - geometry.top
      ? Math.max(0, geometry.bottom - landscapeClearBottom)
      : 0;
  const usableRoom = Math.max(0, freeSpace - landscapeReserve);
  const isSingleShortCard = Boolean(input.single && layout.totalPages === 1 && input.totalPages === 1);
  const centeredOffset =
    input.contentAlignment === "center"
      ? usableRoom / 2
      : isSingleShortCard && input.contentAlignment !== "start"
        ? Math.round((usableRoom * 0.44) / 8) * 8
        : !input.single && input.contentAlignment !== "start"
          ? Math.min(24, freeSpace / 2)
          : 0;
  const contentTop = geometry.top + centeredOffset;
  drawShareCardBackdrop(ctx, {
    width: canvas.width,
    height: canvas.height,
    format,
    appearance,
    design: input.design,
    palette,
    single: Boolean(input.single),
    topBoundary: geometry.top,
    footerTop: geometry.footer,
    artwork: input.artwork,
    landscapeContentBottom: input.single ? Math.max(geometry.top, contentTop + totalHeight) : undefined,
    hasPageNumber: input.totalPages > 1,
  });
  if (!input.single) strokeRoundedRect(ctx, 32, 32, canvas.width - 64, canvas.height - 64, 36, palette.border, 2);
  const header = shareHeaderBox(format);
  drawShareBrand(ctx, header.brandTop, palette.text, header.brandScale);
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.direction = language === "ar" ? "rtl" : "ltr";
  let titleSize = geometry.titleSize;
  do {
    ctx.font = `700 ${titleSize}px ${SHARE_ARABIC_FONT}`;
    if (ctx.measureText(shareDisplayDigits(input.collectionTitle, language)).width <= 940) break;
    titleSize -= 2;
  } while (titleSize > 32);
  ctx.fillStyle = palette.text;
  if (!input.single) drawInkTop(ctx, shareDisplayDigits(input.collectionTitle, language), 540, geometry.titleY);
  ctx.font = `500 32px ${SHARE_ARABIC_FONT}`;
  ctx.fillStyle = palette.secondary;
  if (!input.single && input.content?.subtitle && input.collectionSubtitle)
    drawInkTop(ctx, shareDisplayDigits(input.collectionSubtitle, language), 540, geometry.titleY + titleSize + 12);

  let y = contentTop;
  for (const fragment of layout.fragments) {
    const x = (canvas.width - geometry.width) / 2;
    if (!input.single) {
      fillRoundedRect(ctx, x, y, geometry.width, fragment.height, 28, palette.surface);
      strokeRoundedRect(ctx, x, y, geometry.width, fragment.height, 28, palette.border, 2);
    }
    if (fragment.heading) {
      ctx.font = `500 ${fragment.heading.fontSize}px ${fragment.heading.direction === "rtl" ? SHARE_ARABIC_FONT : SHARE_UI_FONT}`;
      ctx.direction = fragment.heading.direction;
      ctx.textAlign = "center";
      ctx.fillStyle = palette.accent;
      fragment.heading.lines.forEach((line, index) => {
        const display = shareDisplayDigits(line.trim(), language);
        const top = y + (input.single ? SHARE_PILL.top : SHARE_COMPACT.top) + index * fragment.heading!.lineHeight;
        let textTop = top;
        if (input.single && fragment.heading!.lines.length === 1) {
          ctx.fillStyle = drawSharePlaque(ctx, {
            text: display,
            top,
            lineHeight: fragment.heading!.lineHeight,
            appearance,
          });
          textTop = plaqueTextTop(ctx, display, top, fragment.heading!.lineHeight);
        }
        drawInkTop(ctx, display, 540, textTop);
      });
    }
    const utilityY = y + (fragment.heading?.height ?? 0);
    const repetition = getShareItemRepetitionLabel(fragment.item, language);
    ctx.font = `600 30px ${SHARE_ARABIC_FONT}`;
    if (input.single && repetition) {
      const pillWidth = ctx.measureText(repetition).width + 32;
      const pillX = language === "ar" ? x + 48 : x + geometry.width - 48 - pillWidth;
      fillRoundedRect(ctx, pillX, utilityY + SHARE_PILL.top, pillWidth, SHARE_PILL.height, 25, palette.pillSurface);
      strokeRoundedRect(ctx, pillX, utilityY + SHARE_PILL.top, pillWidth, SHARE_PILL.height, 25, palette.border, 1.5);
      ctx.fillStyle = palette.accent;
      ctx.textAlign = "center";
      ctx.direction = language === "ar" ? "rtl" : "ltr";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(
        repetition,
        language === "ar" ? x + 48 + pillWidth / 2 : x + geometry.width - 48 - pillWidth / 2,
        centeredInkBaseline(ctx, repetition, utilityY + SHARE_PILL.top + SHARE_PILL.height / 2),
      );
    }
    let sectionY = utilityY + (input.single && !fragment.item.hideRepetition ? SHARE_PILL.textTop : SHARE_COMPACT.top);
    if (fragment.attribution) {
      ctx.font = `500 ${fragment.attribution.fontSize}px ${fragment.attribution.direction === "rtl" ? SHARE_ARABIC_FONT : SHARE_UI_FONT}`;
      ctx.direction = fragment.attribution.direction;
      ctx.textAlign = input.single ? "center" : fragment.attribution.direction === "rtl" ? "right" : "left";
      ctx.fillStyle = palette.secondary;
      const attributionX = input.single ? 540 : fragment.attribution.direction === "rtl" ? textRight : textLeft;
      fragment.attribution.lines.forEach((line, index) =>
        drawInkTop(
          ctx,
          shareDisplayDigits(line.trim(), language),
          attributionX,
          sectionY + index * fragment.attribution!.lineHeight,
        ),
      );
      sectionY += fragment.attribution.height;
    }
    const continuation = (key: "continuedBefore" | "continuedAfter") => {
      ctx.font = `500 30px ${SHARE_UI_FONT}`;
      ctx.fillStyle = palette.accent;
      ctx.direction = language === "ar" ? "rtl" : "ltr";
      ctx.textAlign = "center";
      drawInkTop(ctx, t(language, `shareStudio.${key}`), 540, sectionY);
      sectionY += SHARE_CONTINUATION_HEIGHT;
    };
    if (fragment.part > 1) continuation("continuedBefore");
    const adjacentQuranSource = Boolean(
      input.single &&
      fragment.item.quranText &&
      fragment.citation &&
      fragment.sections.some((section) => section.key === "arabic"),
    );
    const sections = adjacentQuranSource
      ? fragment.sections.flatMap((section) => (section.key === "arabic" ? [section, fragment.citation!] : [section]))
      : [...fragment.sections, ...(input.single && fragment.citation ? [fragment.citation] : [])];
    sections.forEach((section, sectionIndex) => {
      if (section.key === "source" && fragment.part < fragment.parts && !adjacentQuranSource)
        continuation("continuedAfter");
      if (sectionIndex > 0) sectionY += input.single ? SHARE_SECTION_GAP : SHARE_COMPACT.sectionGap;
      if (sectionIndex > 0 && section.key !== "source" && section.key !== "translation") {
        drawShareSectionDivider(ctx, {
          xLeft: textLeft,
          xRight: textRight,
          y: sectionY - SHARE_DIVIDER_CLEARANCE,
          palette,
          single: Boolean(input.single),
          artwork: input.artwork,
        });
      }
      ctx.direction = section.direction;
      if (section.glossary) {
        ctx.direction = "rtl";
        ctx.textAlign = "right";
        ctx.fillStyle = palette.accent;
        ctx.font = `600 32px ${SHARE_ARABIC_FONT}`;
        drawInkTop(ctx, t("ar", "shareStudio.wordMeanings"), textRight, sectionY);
        ctx.font = `400 26px ${SHARE_ARABIC_FONT}`;
        drawInkTop(ctx, t("ar", "shareStudio.wordMeaningsSource"), textRight, sectionY + 56);
        sectionY += 100;
        drawShareGlossaryRow(
          ctx,
          sectionY,
          64,
          appearance,
          {
            wordLines: [t("ar", "shareStudio.glossaryWord")],
            meaningLines: [t("ar", "shareStudio.glossaryMeaning")],
            fontSize: 28,
            lineHeight: 44,
            stripe: 0,
          },
          true,
        );
        sectionY += 64;
        for (const [index, row] of section.glossary.entries()) {
          drawShareGlossaryRow(
            ctx,
            sectionY,
            row.height,
            appearance,
            row.cells,
            false,
            index === section.glossary.length - 1,
          );
          sectionY += row.height;
        }
        return;
      }
      const singleLineSource = Boolean(input.single && section.key === "source" && section.lines.length === 1);
      const centered =
        input.contentAlignment === "center" ||
        singleLineSource ||
        section.key === "translation" ||
        (section.key === "arabic" && section.direction === "ltr") ||
        (section.key === "arabic" &&
          Boolean(section.quranText) &&
          (input.single ? section.lines.length <= 6 : section.lines.length <= 2));
      ctx.textAlign = centered ? "center" : section.direction === "rtl" ? "right" : "left";
      const inset = section.quranText
        ? 8
        : section.key === "translation"
          ? (SHARE_CARD.textWidth - SHARE_CARD.translationWidth) / 2
          : 0;
      const textX = centered ? 540 : section.direction === "rtl" ? textRight - inset : textLeft + inset;
      if (section.key !== "arabic" && section.key !== "source") {
        const labelLanguage = section.key === "translation" ? "en" : language;
        ctx.font = `${section.key === "translation" ? "400 24" : "600 32"}px ${labelLanguage === "ar" ? SHARE_ARABIC_FONT : SHARE_UI_FONT}`;
        ctx.fillStyle = section.key === "translation" ? palette.secondary : palette.accent;
        ctx.direction = labelLanguage === "ar" ? "rtl" : "ltr";
        ctx.textAlign = centered ? "center" : labelLanguage === "ar" ? "right" : "left";
        drawInkTop(
          ctx,
          t(
            language,
            section.key === "translation" ? "shareStudio.englishTranslationHeading" : `shareStudio.${section.key}`,
          ),
          centered ? 540 : labelLanguage === "ar" ? textRight : textLeft + inset,
          sectionY,
        );
        ctx.direction = section.direction;
        ctx.textAlign = centered ? "center" : section.direction === "rtl" ? "right" : "left";
        sectionY += SHARE_CARD.sectionLabelHeight;
      }
      ctx.font = getShareSectionFont(section, section.fontSize);
      ctx.fillStyle = section.key === "source" ? palette.secondary : palette.text;
      if (singleLineSource) {
        const displayLine =
          section.direction === "rtl"
            ? isolateShareReference(shareDisplayDigits(section.lines[0]!.trim(), "ar"))
            : shareDisplayDigits(section.lines[0]!.trim(), "en");
        ctx.fillStyle = drawSharePlaque(ctx, {
          text: displayLine,
          top: sectionY,
          lineHeight: section.lineHeight,
          appearance,
          source: true,
        });
        drawShareReference(ctx, displayLine, 540, plaqueTextTop(ctx, displayLine, sectionY, section.lineHeight));
        sectionY += section.lineHeight;
      } else {
        for (const line of section.lines) {
          // Isolate reference numbers without changing the reviewed text payload.
          const displayLine =
            section.key === "source" && section.direction === "rtl"
              ? isolateShareReference(shareDisplayDigits(line.trim(), "ar"))
              : shareDisplayDigits(line.trim(), section.direction === "rtl" ? "ar" : "en");
          if (section.key === "source") drawShareReference(ctx, displayLine, textX, sectionY);
          else drawInkTop(ctx, displayLine, textX, sectionY);
          sectionY += section.lineHeight;
        }
      }
    });
    if (input.single && (!fragment.citation || adjacentQuranSource) && fragment.part < fragment.parts)
      continuation("continuedAfter");
    if (!input.single) {
      if (fragment.part < fragment.parts) continuation("continuedAfter");
      if (sections.length) sectionY += SHARE_COMPACT.sectionGap;
      ctx.beginPath();
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 1;
      ctx.moveTo(textLeft, sectionY - SHARE_DIVIDER_CLEARANCE);
      ctx.lineTo(textRight, sectionY - SHARE_DIVIDER_CLEARANCE);
      ctx.stroke();
      ctx.direction = language === "ar" ? "rtl" : "ltr";
      ctx.textAlign = language === "ar" ? "left" : "right";
      ctx.font = `600 30px ${SHARE_ARABIC_FONT}`;
      ctx.fillStyle = palette.accent;
      drawInkTop(ctx, repetition, language === "ar" ? textLeft : textRight, sectionY);
      const citation = fragment.citation;
      if (citation) {
        ctx.font = `400 ${citation.fontSize}px ${citation.direction === "rtl" ? SHARE_ARABIC_FONT : SHARE_UI_FONT}`;
        ctx.fillStyle = palette.secondary;
        ctx.direction = citation.direction;
        ctx.textAlign = language === "ar" ? "right" : "left";
        citation.lines.forEach((line, index) => {
          const text = shareDisplayDigits(line.trim(), citation.direction === "rtl" ? "ar" : "en");
          drawShareReference(
            ctx,
            citation.direction === "rtl" ? isolateShareReference(text) : text,
            language === "ar" ? textRight : textLeft,
            sectionY + index * citation.lineHeight,
          );
        });
      }
    }
    y += fragment.height + SHARE_COMPACT.panelGap;
  }
  ctx.direction = language === "ar" ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.font = `600 30px ${SHARE_ARABIC_FONT}`;
  ctx.fillStyle = palette.accent;
  if (input.totalPages > 1)
    drawInkTop(
      ctx,
      t(language, "shareStoryPack.pageCount", {
        current: formatShareNumber(input.pageNumber, language),
        total: formatShareNumber(input.totalPages, language),
      }),
      540,
      shareFooterBox(geometry.footer).y - 40,
    );
  const readingUrl = input.items.length === 1 && input.items[0]?.reminder ? input.items[0].readingUrl : input.url;
  if (input.pageNumber === input.totalPages)
    drawAppDownloadFooter(
      ctx,
      geometry.footer,
      language,
      palette.accent,
      palette.pillSurface,
      palette.border,
      readingQr && readingUrl
        ? {
            url: readingUrl,
            label: t(language, input.items[0]?.reminder ? "shareStudio.mushafQr" : "shareStudio.readingQr"),
          }
        : undefined,
    );
  return canvas;
}

export async function canvasToPngFile(
  canvas: HTMLCanvasElement,
  fileName: string,
): Promise<{ file: File; blob: Blob; dataUrl: string }> {
  const blob =
    typeof canvas.toBlob === "function"
      ? await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob((value) => (value ? resolve(value) : reject(new Error("PNG encoding failed."))), "image/png"),
        )
      : dataUrlToBlob(canvas.toDataURL("image/png"));
  const file = new File([blob], fileName, { type: "image/png" });
  return { file, blob, dataUrl: URL.createObjectURL(blob) };
}
export function releaseSharePages(pages: GeneratedCollectionStoryCard[]): void {
  pages.forEach((page) => {
    if (page.dataUrl.startsWith("blob:")) URL.revokeObjectURL(page.dataUrl);
  });
}

export async function generateCollectionStoryPage(
  input: CollectionStoryPageInput,
): Promise<GeneratedCollectionStoryCard> {
  const appearance = input.appearance ?? defaultShareAppearance(undefined, input.themeMode);
  const artwork = input.artwork === undefined ? await loadShareCardArtwork(appearance) : input.artwork;
  const canvas = renderCollectionStoryPage({ ...input, artwork });
  const safeName = `azkar-${input.format ?? "story"}-${String(input.pageNumber).padStart(3, "0")}-of-${input.totalPages}-${input.items[0]?.id.replace(/[^a-zA-Z0-9_-]/gu, "-") ?? "collection"}.png`;
  const encoded = await canvasToPngFile(canvas, safeName);
  const { ctx } = createCanvas();
  const layout =
    input.layout ??
    layoutSharePages(
      ctx,
      input.items,
      input.format ?? "story",
      { ...input.content, qr: input.qr || input.content?.qr },
      input.single,
    )[0];
  if (!layout) {
    URL.revokeObjectURL(encoded.dataUrl);
    throw new Error("Empty share layout.");
  }
  const language = input.language ?? "ar";
  return {
    ...encoded,
    layout,
    pageNumber: input.pageNumber,
    totalPages: input.totalPages,
    width: canvas.width,
    height: canvas.height,
    altText: `${shareDisplayDigits(input.collectionTitle, language)}. ${t(language, "shareStoryPack.pageCount", { current: formatShareNumber(input.pageNumber, language), total: formatShareNumber(input.totalPages, language) })}`,
  };
}

export async function generateAllCollectionStoryPages(
  options: Omit<CollectionStoryPageInput, "items" | "pageNumber" | "totalPages"> & {
    allItems: StoryCardItem[];
    targetPages?: number;
    signal?: AbortSignal;
    preparation?: ReturnType<typeof createCollectionSharePreparation>;
    layouts?: ShareLayoutPage[];
    onPage?: (page: GeneratedCollectionStoryCard) => void;
  },
): Promise<GeneratedCollectionStoryCard[]> {
  const pages: GeneratedCollectionStoryCard[] = [];
  try {
    if (options.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
    if (typeof document !== "undefined" && document.fonts) {
      await waitForShareFonts([
        document.fonts.load(`500 52px ${SHARE_ARABIC_FONT}`, "اللَّهُمَّ"),
        document.fonts.load(`400 64px ${SHARE_QURAN_FONT}`, "قُلْ"),
        document.fonts.load(`400 36px ${SHARE_ARABIC_FONT}`, "المصدر"),
        document.fonts.load(`600 60px ${SHARE_ARABIC_FONT}`, "أذكار"),
        document.fonts.load(`700 60px ${SHARE_ARABIC_FONT}`, "أذكار"),
        document.fonts.load(`400 48px ${SHARE_UI_FONT}`, "Meaning and source"),
        document.fonts.load(`600 30px ${SHARE_UI_FONT}`, "wa-zaker.com"),
        document.fonts.ready,
      ]);
    }
    if (options.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
    const appearance = options.appearance ?? defaultShareAppearance(undefined, options.themeMode);
    const [layouts, artwork] = await Promise.all([
      options.layouts
        ? Promise.resolve(options.layouts)
        : Promise.all(
            options.allItems.map(async (item) => ({
              ...item,
              language: item.language ?? options.language ?? "ar",
              benefit: item.benefit ?? item.benefitArabic,
              title: item.title ?? item.surahNameArabic ?? (options.single ? options.collectionTitle : undefined),
              quranRendering: item.quranText
                ? await (options.preparation?.prepareGlyphs ?? prepareQuranGlyphs)(item.arabicText, item.canonicalKey)
                : undefined,
            })),
          ).then((items) => {
            if (options.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
            const { ctx } = createCanvas();
            return layoutSharePages(
              ctx,
              items,
              options.format ?? "story",
              { ...options.content, qr: options.qr || options.content?.qr },
              options.single,
            );
          }),
      options.artwork === undefined ? loadShareCardArtwork(appearance) : Promise.resolve(options.artwork),
    ]);
    if (options.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
    for (const layout of layouts) {
      if (options.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
      const page = await generateCollectionStoryPage({
        ...options,
        artwork,
        items: layout.fragments.map((fragment) => fragment.item),
        layout,
        pageNumber: layout.pageNumber,
        totalPages: layout.totalPages,
      });
      pages.push(page);
      if (options.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
      options.onPage?.(page);
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
    return pages;
  } catch (error) {
    releaseSharePages(pages);
    throw error;
  }
}

export async function getCompatibleShareFormats(
  items: ShareItem[],
  content: ShareContentOptions,
  single: boolean,
  options: { signal?: AbortSignal; preparation?: ReturnType<typeof createCollectionSharePreparation> } = {},
): Promise<ShareFormat[]> {
  assertShareActive(options.signal);
  if (typeof document !== "undefined" && document.fonts) {
    await waitForShareFonts([
      document.fonts.load(`500 64px ${SHARE_ARABIC_FONT}`, "اللَّهُمَّ"),
      document.fonts.load(`400 64px ${SHARE_QURAN_FONT}`, "قُلْ"),
      document.fonts.load(`600 40px ${SHARE_ARABIC_FONT}`, "سورة"),
      document.fonts.load(`400 36px ${SHARE_ARABIC_FONT}`, "المصدر"),
      document.fonts.load(`400 48px ${SHARE_UI_FONT}`, "Meaning and source"),
      document.fonts.load(`600 30px ${SHARE_UI_FONT}`, "wa-zaker.com"),
      document.fonts.ready,
    ]);
  }
  assertShareActive(options.signal);
  const prepared = await Promise.all(
    items.map(async (item) => ({
      ...item,
      quranRendering: item.quranText
        ? await (options.preparation?.prepareGlyphs ?? prepareQuranGlyphs)(item.arabicText, item.canonicalKey)
        : undefined,
    })),
  );
  assertShareActive(options.signal);
  const { ctx } = createCanvas();
  return (Object.keys(SHARE_DIMENSIONS) as ShareFormat[]).filter((format) => {
    assertShareActive(options.signal);
    try {
      layoutSharePages(ctx, prepared, format, content, single);
      return true;
    } catch (error) {
      if (error instanceof RangeError) return false;
      throw error;
    }
  });
}
