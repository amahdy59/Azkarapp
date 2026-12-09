import { SHARE_ARABIC_FONT, SHARE_UI_FONT, wrapShareText } from "./shareLayout";
import qrcode from "qrcode-generator";
import { PLAY_STORE_URL } from "./appShareLinks";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
import { SHARE_CARD, shareFooterBox, isolateShareReference } from "./shareCardLayout";
import { drawShareFooterBrand } from "./shareBrandSymbol";

/** Position visible ink, rather than the font's invisible leading. */
export function drawInkTop(ctx: CanvasRenderingContext2D, text: string, x: number, top: number): void {
  ctx.textBaseline = "alphabetic";
  const metrics = ctx.measureText(text);
  const size = Number(ctx.font.match(/(\d+)px/u)?.[1] ?? 30);
  const bearing =
    ctx.textAlign === "right"
      ? -(metrics.actualBoundingBoxRight ?? 0)
      : ctx.textAlign === "left"
        ? (metrics.actualBoundingBoxLeft ?? 0)
        : 0;
  ctx.fillText(text, x + bearing, top + (metrics.actualBoundingBoxAscent ?? size * 0.8));
}

export function centeredInkBaseline(ctx: CanvasRenderingContext2D, text: string, center: number): number {
  ctx.textBaseline = "alphabetic";
  const metrics = ctx.measureText(text);
  const size = Number(ctx.font.match(/(\d+)px/u)?.[1] ?? 30);
  return (
    center + ((metrics.actualBoundingBoxAscent ?? size * 0.8) - (metrics.actualBoundingBoxDescent ?? size * 0.2)) / 2
  );
}

/** Canvas bidi-isolate support varies: place logical runs with their own native direction. */
export function drawShareReference(ctx: CanvasRenderingContext2D, text: string, x: number, top: number): void {
  const logical = text.replace(/[\u2066\u2069]/gu, "");
  if (ctx.direction !== "rtl") {
    drawInkTop(ctx, logical, x, top);
    return;
  }
  const runs = [...isolateShareReference(logical).matchAll(/\u2066([^\u2069]*)\u2069|([^\u2066]+)/gu)].map((match) => {
    const text = match[1] ?? match[2]!;
    const metrics = ctx.measureText(text);
    const numbers = /^[0-9٠-٩۰-۹/:٫٬.\u2013\u2212-]+$/u.test(text) ? text.match(/[0-9٠-٩۰-۹]+|[^0-9٠-٩۰-۹]+/gu) : null;
    const width = numbers ? numbers.reduce((sum, part) => sum + ctx.measureText(part).width, 0) : metrics.width;
    return { text, direction: match[1] === undefined ? "rtl" : "ltr", metrics, numbers, width };
  });
  const width = runs.reduce((sum, run) => sum + run.width, 0);
  let cursor = ctx.textAlign === "center" ? x + width / 2 : ctx.textAlign === "left" ? x + width : x;
  const size = Number(ctx.font.match(/(\d+)px/u)?.[1] ?? 32);
  const baseline = top + Math.max(...runs.map((run) => run.metrics.actualBoundingBoxAscent ?? size * 0.8));
  ctx.save();
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  for (const run of runs) {
    ctx.direction = run.direction as CanvasDirection;
    if (run.numbers) {
      // Arabic-number bidi classes can reorder a range even in an LTR run.
      // Paint complete number groups and separators in their original order.
      ctx.textAlign = "left";
      let numberX = cursor - run.width;
      for (const part of run.numbers) {
        ctx.fillText(part, numberX + (ctx.measureText(part).actualBoundingBoxLeft ?? 0), baseline);
        numberX += ctx.measureText(part).width;
      }
      ctx.textAlign = "right";
    } else {
      const rightSpace = /\s$/u.test(run.text) ? 0 : (ctx.measureText(run.text).actualBoundingBoxRight ?? 0);
      ctx.fillText(run.text, cursor - rightSpace, baseline);
    }
    cursor -= run.width;
  }
  ctx.restore();
}

/** Text-only identity: center each wordmark's visible ink on the card axis. */
export function drawShareBrand(ctx: CanvasRenderingContext2D, top: number, foreground: string, scale = 1.75): void {
  ctx.save();
  ctx.translate(540, top);
  ctx.scale(scale, scale);
  ctx.translate(-540, -top);
  ctx.textAlign = "center";
  ctx.direction = "rtl";
  ctx.fillStyle = foreground;
  ctx.font = `700 32px ${SHARE_ARABIC_FONT}`;
  const arabicInk = ctx.measureText("وَذَكِّرْ");
  const inkCenter = (metrics: TextMetrics) =>
    540 +
    ((metrics.actualBoundingBoxLeft ?? metrics.width / 2) - (metrics.actualBoundingBoxRight ?? metrics.width / 2)) / 2;
  drawInkTop(ctx, "وَذَكِّرْ", inkCenter(arabicInk), top);
  const labelTop = top + arabicInk.actualBoundingBoxAscent + arabicInk.actualBoundingBoxDescent + 8;
  ctx.direction = "ltr";
  ctx.font = `500 18px ${SHARE_UI_FONT}`;
  drawInkTop(ctx, "wa-zaker", inkCenter(ctx.measureText("wa-zaker")), Number.isFinite(labelTop) ? labelTop : top + 42);
  ctx.restore();
}

/** A public store link, drawn locally with an intact four-module quiet zone. */
export function drawAppDownloadFooter(
  ctx: CanvasRenderingContext2D,
  footer: number,
  language: AppLanguage,
  color: string,
  surface?: string,
  border?: string,
  reading?: { url: string; label: string },
) {
  ctx.textBaseline = "alphabetic";
  const code = qrcode(0, "M");
  code.addData(PLAY_STORE_URL);
  code.make();
  const modules = code.getModuleCount();
  const unit = SHARE_CARD.qrModule;
  const size = (modules + SHARE_CARD.qrQuietModules * 2) * unit;
  const box = shareFooterBox(footer, !reading);
  const rtl = language === "ar";
  ctx.font = `600 20px ${SHARE_UI_FONT}`;
  const readingLabels = reading ? wrapShareText(reading.label, (text) => ctx.measureText(text).width, 192) : [];
  const readingLabelHeight = readingLabels.length * 26 + 6;
  const readingCode = reading ? qrcode(0, "M") : undefined;
  if (readingCode && reading) {
    readingCode.addData(reading.url);
    readingCode.make();
  }
  const readingModules = readingCode?.getModuleCount() ?? 0;
  const readingUnit = readingCode
    ? Math.max(1, Math.floor((box.height - 16 - readingLabelHeight) / (readingModules + 8)))
    : 0;
  const readingSize = readingCode ? (readingModules + 8) * readingUnit : 0;
  const readingGroupTop = readingCode ? Math.round(box.y + (box.height - (readingLabelHeight + readingSize)) / 2) : 0;
  const readingTop = readingGroupTop + readingLabelHeight;
  const x = rtl ? box.x + SHARE_CARD.footerPadding : box.x + box.width - SHARE_CARD.footerPadding - size;
  const y = Math.round(box.y + (box.height - size) / 2);
  if (surface) {
    ctx.fillStyle = surface;
    if (typeof ctx.roundRect === "function") {
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.width, box.height, 20);
      ctx.fill();
    } else ctx.fillRect(box.x, box.y, box.width, box.height);
    if (border) {
      ctx.save?.();
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      if (typeof ctx.roundRect === "function") ctx.stroke();
      else if (typeof ctx.strokeRect === "function") ctx.strokeRect(box.x, box.y, box.width, box.height);
      ctx.restore?.();
    }
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = "#000000";
  for (let row = 0; row < modules; row++)
    for (let col = 0; col < modules; col++)
      if (code.isDark(row, col)) ctx.fillRect(x + (col + 4) * unit, y + (row + 4) * unit, unit, unit);
  if (readingCode) {
    const readingX = rtl ? x + size + SHARE_CARD.footerGap : x - SHARE_CARD.footerGap - readingSize;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(readingX, readingTop, readingSize, readingSize);
    ctx.fillStyle = "#000000";
    for (let row = 0; row < readingModules; row++)
      for (let col = 0; col < readingModules; col++)
        if (readingCode.isDark(row, col))
          ctx.fillRect(
            readingX + (col + 4) * readingUnit,
            readingTop + (row + 4) * readingUnit,
            readingUnit,
            readingUnit,
          );
    ctx.font = `600 20px ${SHARE_UI_FONT}`;
    ctx.textAlign = "center";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.fillStyle = color;
    readingLabels.forEach((label, index) =>
      drawInkTop(ctx, label.trim(), readingX + readingSize / 2, readingGroupTop + index * 26),
    );
  }
  const textStart = box.x + SHARE_CARD.footerPadding;
  const textEnd = box.x + box.width - SHARE_CARD.footerPadding;
  const textX = rtl ? textEnd : textStart;
  const symbolWidth = 88;
  const textWidth =
    box.width -
    SHARE_CARD.footerPadding * 2 -
    size -
    SHARE_CARD.footerGap -
    symbolWidth -
    (readingCode ? readingSize + SHARE_CARD.footerGap : 0);
  const rows = [
    {
      text: t(language, "shareStudio.appDownloadTitle"),
      font: `600 30px ${SHARE_UI_FONT}`,
      direction: rtl ? "rtl" : "ltr",
    },
    {
      text: t(language, "shareStudio.appDownloadStore"),
      font: `400 26px ${SHARE_UI_FONT}`,
      direction: rtl ? "rtl" : "ltr",
    },
    { text: "wa-zaker.com", font: `600 28px ${SHARE_UI_FONT}`, direction: "ltr" },
  ].flatMap((row) => {
    ctx.font = row.font;
    return wrapShareText(row.text, (text) => ctx.measureText(text).width, textWidth).map((text) => {
      const metrics = ctx.measureText(text.trim());
      const size = Number(row.font.match(/(\d+)px/u)?.[1] ?? 30);
      const height = (metrics.actualBoundingBoxAscent ?? size * 0.8) + (metrics.actualBoundingBoxDescent ?? size * 0.2);
      return { ...row, text, height, width: metrics.width };
    });
  });
  const copyWidth = Math.max(...rows.map((row) => row.width));
  const qrEdge = rtl
    ? x + size + (readingCode ? readingSize + SHARE_CARD.footerGap : 0)
    : x - (readingCode ? readingSize + SHARE_CARD.footerGap : 0);
  const copyEdge = rtl ? textEnd - copyWidth : textStart + copyWidth;
  drawShareFooterBrand(ctx, (qrEdge + copyEdge) / 2, box.y + box.height / 2, color);
  const rowGap = 12;
  let textTop = box.y + (box.height - rows.reduce((sum, row) => sum + row.height, 0) - (rows.length - 1) * rowGap) / 2;
  ctx.textAlign = rtl ? "right" : "left";
  ctx.fillStyle = color;
  for (const row of rows) {
    ctx.font = row.font;
    ctx.direction = row.direction as CanvasDirection;
    // Firefox reports displaced ink bounds for a mixed Arabic/Latin canvas run.
    // Place its logical runs explicitly, as for the existing source references.
    if (row.direction === "rtl" && /[A-Za-z]/u.test(row.text)) drawShareReference(ctx, row.text.trim(), textX, textTop);
    else drawInkTop(ctx, row.text.trim(), textX, textTop);
    textTop += row.height + rowGap;
  }
}

export function drawWebsiteText(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  accent = "#b49142",
): void {
  ctx.direction = "ltr";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `600 30px ${SHARE_UI_FONT}`;
  ctx.fillStyle = accent;
  ctx.fillText("wa-zaker.com", centerX, centeredInkBaseline(ctx, "wa-zaker.com", centerY));
}
