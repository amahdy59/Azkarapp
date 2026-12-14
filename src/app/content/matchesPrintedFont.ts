import { getQcfFontFamily } from "./qcfMushaf";

const metrics = [
  "width",
  "actualBoundingBoxLeft",
  "actualBoundingBoxRight",
  "actualBoundingBoxAscent",
  "actualBoundingBoxDescent",
  "fontBoundingBoxAscent",
  "fontBoundingBoxDescent",
] as const;

/** Admit colours only when both the layout and the painted glyph silhouettes agree. */
export function matchesPrintedFont(page: number, words: readonly { code: string }[], optionalFamily: string) {
  const contexts = [getQcfFontFamily(page), optionalFamily].map((family) => {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (ctx) {
      ctx.direction = "rtl";
      ctx.textAlign = "left";
      ctx.font = `100px "${family}"`;
    }
    return ctx;
  });
  const [printed, optional] = contexts;
  if (!printed || !optional) return false;

  const glyphs = [];
  for (const code of new Set(words.map((word) => word.code))) {
    const bounds = printed.measureText(code);
    const candidate = optional.measureText(code);
    if (!bounds.width || metrics.some((key) => bounds[key] !== candidate[key])) return false;
    glyphs.push({ code, bounds });
  }

  // Read each strip once. Different colours are expected. An equal advance and
  // bounding box alone cannot distinguish a moved diacritic or an interior hole.
  const stripWidth = 1536;
  const ascent = Math.max(120, ...glyphs.map(({ bounds }) => Math.ceil(bounds.actualBoundingBoxAscent))) + 1;
  const descent = Math.max(0, ...glyphs.map(({ bounds }) => Math.ceil(bounds.actualBoundingBoxDescent))) + 1;
  const height = ascent + descent;
  if (height > 512) return false;
  for (const ctx of [printed, optional]) {
    const font = ctx.font;
    ctx.canvas.width = stripWidth;
    ctx.canvas.height = height;
    ctx.direction = "rtl";
    ctx.textAlign = "left";
    ctx.font = font;
  }
  let used = 0;
  const sameStrip = () => {
    const a = printed.getImageData(0, 0, used, height).data;
    const b = optional.getImageData(0, 0, used, height).data;
    let ink = false;
    for (let i = 3; i < a.length; i += 4) {
      const printedInk = a[i]! >= 128;
      const optionalInk = b[i]! >= 128;
      if (printedInk !== optionalInk) return false;
      if (a[i]! >= 128) ink = true;
    }
    return ink;
  };
  for (const { code, bounds } of glyphs) {
    const left = Math.max(0, Math.ceil(bounds.actualBoundingBoxLeft)) + 1;
    const width = left + Math.ceil(Math.max(bounds.width, bounds.actualBoundingBoxRight)) + 1;
    if (width <= 0 || width > stripWidth) return false;
    if (used + width > stripWidth) {
      if (!sameStrip()) return false;
      printed.clearRect(0, 0, used, height);
      optional.clearRect(0, 0, used, height);
      used = 0;
    }
    printed.fillText(code, used + left, ascent);
    optional.fillText(code, used + left, ascent);
    used += width;
  }
  return used > 0 && sameStrip();
}
