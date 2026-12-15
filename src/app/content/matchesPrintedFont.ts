/** Verify the signed QCF v4 font decoded non-empty outlines for every page glyph. */
export function verifyTajweedFont(words: readonly { code: string }[], family: string): boolean {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!ctx) return false;

  ctx.direction = "rtl";
  ctx.textAlign = "left";
  ctx.font = `100px "${family}"`;

  const codes = [...new Set(words.map((word) => word.code))];
  if (!codes.length) return false;

  let sample: { code: string; bounds: TextMetrics } | undefined;
  for (const code of codes) {
    const bounds = ctx.measureText(code);
    if (!Number.isFinite(bounds.width) || bounds.width <= 0) {
      return false;
    }
    if (!sample) sample = { code, bounds };
  }

  if (!sample) return false;
  const { code, bounds } = sample;
  const left = Math.max(0, Math.ceil(bounds.actualBoundingBoxLeft || 0)) + 1;
  const width = left + Math.ceil(Math.max(bounds.width, bounds.actualBoundingBoxRight || 0)) + 1;
  // Firefox can report zero actualBoundingBoxAscent/Descent for synthetic COLR glyphs
  // even when canvas rendering paints ink; reserve a 120px/20px box around the baseline.
  const ascent = Math.max(120, Math.ceil(bounds.actualBoundingBoxAscent || 0)) + 1;
  const descent = Math.max(20, Math.ceil(bounds.actualBoundingBoxDescent || 0)) + 1;
  const height = ascent + descent;
  if (width <= 0 || width > 1024 || height <= 0 || height > 512) return false;

  const font = ctx.font;
  ctx.canvas.width = width;
  ctx.canvas.height = height;
  ctx.direction = "rtl";
  ctx.textAlign = "left";
  ctx.font = font;
  ctx.fillText(code, left, ascent);

  const pixels = ctx.getImageData(0, 0, width, height).data;
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i]! >= 128) return true;
  }
  return false;
}
