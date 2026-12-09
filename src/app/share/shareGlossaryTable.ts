import { SHARE_ARABIC_FONT, wrapShareText } from "./shareLayout";
import { drawInkTop } from "./shareCardBrand";
import { SHARE_CARD, SHARE_PALETTES } from "./shareCardLayout";
import type { ShareAppearance } from "./shareLayout";

export interface ShareGlossaryEntry {
  word: string;
  explanationArabic: string;
}
export interface ShareGlossaryCells {
  wordLines: string[];
  continuedWordLines?: string[];
  meaningLines: string[];
  fontSize: number;
  lineHeight: number;
  stripe: number;
}

/** Split only at measured line boundaries; every source character stays in ordered cells. */
export function measureShareGlossaryRows(
  ctx: CanvasRenderingContext2D,
  entries: readonly ShareGlossaryEntry[],
  fontSize: number,
  maxHeight: number,
  width: number = SHARE_CARD.textWidth,
) {
  const padding = 20;
  const wordWidth = Math.round(width * 0.28);
  const result: { cells: ShareGlossaryCells; height: number; text: string }[] = [];
  for (const [stripe, entry] of entries.entries()) {
    ctx.font = `600 ${fontSize}px ${SHARE_ARABIC_FONT}`;
    const wordLines = wrapShareText(entry.word, (text) => ctx.measureText(text).width, wordWidth - padding * 2);
    const wordInk = ctx.measureText(entry.word);
    ctx.font = `400 ${fontSize}px ${SHARE_ARABIC_FONT}`;
    const meaningLines = wrapShareText(
      entry.explanationArabic,
      (text) => ctx.measureText(text).width,
      width - wordWidth - padding * 2,
    );
    const ink = Math.max(
      ...meaningLines.map((text) => {
        const bounds = ctx.measureText(text.trim());
        return (bounds.actualBoundingBoxAscent ?? fontSize) + (bounds.actualBoundingBoxDescent ?? 0);
      }),
      (wordInk.actualBoundingBoxAscent ?? fontSize) + (wordInk.actualBoundingBoxDescent ?? 0),
    );
    const lineHeight = Math.ceil(Math.max(fontSize * 1.65, ink + 12));
    const count = Math.floor((maxHeight - padding * 2) / lineHeight);
    if (count < 1) throw new RangeError("The complete glossary row does not fit.");
    for (let offset = 0; offset < Math.max(wordLines.length, meaningLines.length); offset += count) {
      const words = wordLines.slice(offset, offset + count);
      const meanings = meaningLines.slice(offset, offset + count);
      result.push({
        cells: {
          wordLines: words,
          continuedWordLines: words.length ? undefined : wordLines,
          meaningLines: meanings,
          fontSize,
          lineHeight,
          stripe,
        },
        height: Math.max(words.length, meanings.length) * lineHeight + padding * 2,
        text:
          (offset === 0 ? entry.word + ": " : "") +
          meanings.join("") +
          (offset + count >= Math.max(wordLines.length, meaningLines.length) ? "\n" : ""),
      });
    }
  }
  return result;
}

export function drawShareGlossaryRow(
  ctx: CanvasRenderingContext2D,
  top: number,
  height: number,
  appearance: ShareAppearance,
  cells: ShareGlossaryCells,
  header = false,
  last = false,
) {
  const palette = SHARE_PALETTES[appearance];
  const left = SHARE_CARD.inset;
  const width = SHARE_CARD.textWidth;
  const split = left + width - Math.round(width * 0.28);
  ctx.save();
  ctx.fillStyle = header || cells.stripe % 2 === 0 ? palette.pillSurface : palette.surface;
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, [header ? 16 : 0, header ? 16 : 0, last ? 16 : 0, last ? 16 : 0]);
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(split, top);
  ctx.lineTo(split, top + height);
  ctx.stroke();
  ctx.direction = "rtl";
  ctx.textAlign = "right";
  for (const [lines, x, weight] of [
    [cells.wordLines.length ? cells.wordLines : (cells.continuedWordLines ?? []), left + width - 20, 600],
    [cells.meaningLines, split - 20, header ? 600 : 400],
  ] as const) {
    ctx.font = `${weight} ${cells.fontSize}px ${SHARE_ARABIC_FONT}`;
    ctx.fillStyle = header || weight === 600 ? palette.accent : palette.text;
    const contentHeight = lines.length * cells.lineHeight;
    const start = top + (height - contentHeight) / 2 + 4;
    lines.forEach((line, index) => drawInkTop(ctx, line.trim(), x, start + index * cells.lineHeight));
  }
  ctx.restore();
}
