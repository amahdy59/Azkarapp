import { SHARE_ARABIC_FONT } from "./shareLayout";

/** Exact symbol paths from public/azkar-icon.svg, without its app-tile background. */
export const SHARE_BRAND_SYMBOL_PATHS = [
  "M182 138A142 142 0 1 0 357 353A147 147 0 0 1 182 138Z",
  "M374 138L379 155L394 146L385 161L402 166L385 171L394 186L379 177L374 194L369 177L354 186L363 171L346 166L363 161L354 146L369 155Z",
] as const;

export function drawShareBrandSymbol(ctx: CanvasRenderingContext2D, centerX: number, centerY: number, color: string) {
  if (typeof Path2D === "undefined") return;
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(0.22, 0.22);
  ctx.translate(-238, -280);
  ctx.fillStyle = color;
  for (const path of SHARE_BRAND_SYMBOL_PATHS) ctx.fill(new Path2D(path));
  ctx.restore();
}

/** Center the native app name beneath the symbol as one compact footer identity. */
export function drawShareFooterBrand(ctx: CanvasRenderingContext2D, centerX: number, centerY: number, color: string) {
  drawShareBrandSymbol(ctx, centerX, centerY - 21, color);
  ctx.save();
  ctx.font = `700 26px ${SHARE_ARABIC_FONT}`;
  ctx.fillStyle = color;
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const text = "وَذَكِّرْ";
  const ink = ctx.measureText(text);
  const x =
    centerX + ((ink.actualBoundingBoxLeft ?? ink.width / 2) - (ink.actualBoundingBoxRight ?? ink.width / 2)) / 2;
  ctx.fillText(text, x, centerY + 20 + (ink.actualBoundingBoxAscent ?? 26 * 0.8));
  ctx.restore();
}
