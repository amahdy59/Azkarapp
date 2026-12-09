import { SHARE_CARD, SHARE_PALETTES, shareHeaderBox } from "./shareCardLayout";
import type { ShareAppearance, ShareDesign, ShareFormat } from "./shareLayout";

/** Decoration only: all text, source identities and QR modules stay in their existing owners. */
export function shareGold(ctx: CanvasRenderingContext2D, top: number, height: number) {
  const gradient = ctx.createLinearGradient?.(0, top, 0, top + height);
  if (!gradient?.addColorStop) return "#D9B766";
  gradient.addColorStop(0, "#F5DFA2");
  gradient.addColorStop(0.32, "#C69A40");
  gradient.addColorStop(0.58, "#E8CB7C");
  gradient.addColorStop(1, "#C69A40");
  return gradient;
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath();
  for (let index = 0; index < 16; index++) {
    const angle = (index * Math.PI) / 8 - Math.PI / 2;
    const size = index % 2 ? radius * 0.64 : radius;
    const px = x + Math.cos(angle) * size;
    const py = y + Math.sin(angle) * size;
    if (!index) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
}

function cornerPath(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.moveTo(28, 208);
  ctx.lineTo(28, 60);
  ctx.quadraticCurveTo(28, 28, 60, 28);
  ctx.lineTo(208, 28);
  ctx.bezierCurveTo(176, 36, 155, 48, 148, 78);
  ctx.bezierCurveTo(108, 72, 80, 100, 78, 148);
  ctx.bezierCurveTo(48, 155, 36, 176, 28, 208);
  ctx.closePath();
}

/** Mirrored native paths retain their proportions at every export height. */
function classicCorners(ctx: CanvasRenderingContext2D, width: number, height: number) {
  for (const [x, y, sx, sy] of [
    [0, 0, 1, 1],
    [width, 0, -1, 1],
    [0, height, 1, -1],
    [width, height, -1, -1],
  ]) {
    ctx.save();
    ctx.translate(x!, y!);
    ctx.scale(sx!, sy!);
    cornerPath(ctx);
    ctx.clip();
    ctx.lineWidth = 1.25;
    for (let row = 0; row < 5; row++)
      for (let column = 0; column < 5; column++) star(ctx, 26 + column * 44 + (row % 2) * 22, 26 + row * 38, 27);
    ctx.restore();
    ctx.save();
    ctx.translate(x!, y!);
    ctx.scale(sx!, sy!);
    cornerPath(ctx);
    ctx.lineWidth = 1.7;
    ctx.stroke();
    ctx.restore();
  }
}

function archPath(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  peak: number,
  titleTop: number,
  begin = true,
) {
  const scale = width / 1080;
  // The arch reaches the outer reading edge above the title's protected buffer.
  const shoulderScale = Math.min(scale, (titleTop - 48 - peak) / 248);
  const y = (value: number) => peak + value * shoulderScale;
  if (begin) ctx.beginPath();
  ctx.moveTo(28, height - 64);
  ctx.lineTo(28, y(316));
  ctx.bezierCurveTo(28, y(276), 60, y(252), 88, y(248));
  ctx.bezierCurveTo(102, y(190), 142, y(166), 184, y(174));
  ctx.bezierCurveTo(222, y(108), 294, y(92), 344, y(118));
  ctx.bezierCurveTo(370, y(60), 498, y(54), 540, y(0));
  ctx.bezierCurveTo(582, y(54), 710, y(60), 736, y(118));
  ctx.bezierCurveTo(786, y(92), 858, y(108), 896, y(174));
  ctx.bezierCurveTo(938, y(166), 978, y(190), 992, y(248));
  ctx.bezierCurveTo(1020, y(252), 1052, y(276), 1052, y(316));
  ctx.lineTo(width - 28, height - 64);
  ctx.quadraticCurveTo(width - 28, height - 28, width - 64, height - 28);
  ctx.lineTo(64, height - 28);
  ctx.quadraticCurveTo(28, height - 28, 28, height - 64);
  ctx.closePath();
}

export function drawPolishedFrame(
  ctx: CanvasRenderingContext2D,
  options: {
    width: number;
    height: number;
    format: ShareFormat;
    design: ShareDesign;
    appearance: ShareAppearance;
  },
) {
  const { width, height, format, design, appearance } = options;
  const peak = Math.max(16, shareHeaderBox(format).brandTop - 32);
  const titleTop = shareHeaderBox(format).titleTop;
  ctx.save();
  ctx.strokeStyle = shareGold(ctx, 0, height);
  if (design === "classic") {
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(28, 28, width - 56, height - 56, 36);
    ctx.stroke();
    classicCorners(ctx, width, height);
  } else {
    // Pattern stays outside the opaque reading arch, never behind Quran or other ink.
    ctx.save();
    ctx.globalAlpha = appearance === "ivory" ? 0.22 : 0.25;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.rect(0, 0, width, Math.max(380, peak + 350));
    ctx.clip();
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    archPath(ctx, width, height, peak, titleTop, false);
    ctx.clip("evenodd");
    for (let row = 0; row < 8; row++)
      for (let column = 0; column < 16; column++) star(ctx, column * 76 + (row % 2) * 38, row * 64, 45);
    ctx.restore();
    archPath(ctx, width, height, peak, titleTop);
    ctx.lineWidth = design === "signature" ? 4 : 2;
    ctx.stroke();
    ctx.strokeStyle = appearance === "ivory" ? "#FFF7DF" : "#F4D58A";
    ctx.lineWidth = 0.8;
    ctx.stroke();
    if (design === "editorial") {
      ctx.strokeStyle = shareGold(ctx, 0, height);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(22, 22, width - 44, height - 44, 36);
      ctx.stroke();
    } else {
      ctx.strokeStyle = shareGold(ctx, 0, height);
      classicCorners(ctx, width, height);
    }
  }
  ctx.restore();
}

/** Center visible single-line ink vertically within its measured plaque bounds. */
export function plaqueTextTop(ctx: CanvasRenderingContext2D, text: string, top: number, lineHeight: number): number {
  const metrics = ctx.measureText(text.replace(/[\u2066\u2069]/gu, ""));
  const size = Number(ctx.font.match(/(\d+)px/u)?.[1] ?? 32);
  const inkHeight = (metrics.actualBoundingBoxAscent ?? size * 0.8) + (metrics.actualBoundingBoxDescent ?? size * 0.2);
  const height = Math.max(lineHeight - 4, inkHeight + 20);
  return top - 10 + (height - inkHeight) / 2;
}

/** Measured plaque behind one text line; never changes that line's source or font. */
export function drawSharePlaque(
  ctx: CanvasRenderingContext2D,
  options: {
    text: string;
    centerX?: number;
    top: number;
    lineHeight: number;
    appearance: ShareAppearance;
    source?: boolean;
  },
) {
  const { text, top, lineHeight, appearance, source } = options;
  const center = options.centerX ?? 540;
  const metrics = ctx.measureText(text.replace(/[\u2066\u2069]/gu, ""));
  const inkHeight = (metrics.actualBoundingBoxAscent ?? 32) + (metrics.actualBoundingBoxDescent ?? 8);
  const width = Math.min(SHARE_CARD.textWidth + 32, Math.max(source ? 280 : 440, metrics.width + 80));
  const height = Math.max(lineHeight - 4, inkHeight + 20);
  const x = center - width / 2;
  const y = top - 10;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 30, y);
  ctx.lineTo(x + width - 30, y);
  ctx.quadraticCurveTo(x + width - 12, y, x + width - 10, y + height / 2 - 12);
  ctx.lineTo(x + width, y + height / 2);
  ctx.lineTo(x + width - 10, y + height / 2 + 12);
  ctx.quadraticCurveTo(x + width - 12, y + height, x + width - 30, y + height);
  ctx.lineTo(x + 30, y + height);
  ctx.quadraticCurveTo(x + 12, y + height, x + 10, y + height / 2 + 12);
  ctx.lineTo(x, y + height / 2);
  ctx.lineTo(x + 10, y + height / 2 - 12);
  ctx.quadraticCurveTo(x + 12, y, x + 30, y);
  ctx.closePath();
  ctx.fillStyle = source
    ? appearance === "ivory"
      ? "#FBF2DE"
      : SHARE_PALETTES[appearance].pillSurface
    : appearance === "ivory"
      ? "#123A31"
      : shareGold(ctx, y, height);
  ctx.fill();
  ctx.strokeStyle = shareGold(ctx, y, height);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
  return source
    ? appearance === "ivory"
      ? "#12382F"
      : "#F1D596"
    : appearance === "ivory"
      ? "#F1D596"
      : appearance === "midnight"
        ? SHARE_PALETTES.midnight.background
        : "#12382F";
}
