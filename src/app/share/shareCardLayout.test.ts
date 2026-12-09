import { describe, expect, it } from "vitest";
import { SHARE_CARD, isolateShareReference, shareFooterBox, shareHeaderBox } from "./shareCardLayout";
import { SHARE_DIMENSIONS, shareGeometry, wrapShareText, getShareSections, measureShareSection } from "./shareLayout";
import { SHARE_PALETTES } from "./collectionShareCard";

describe("shared export layout", () => {
  it("reserves a distinct heading-to-body gap in measured translation sections", () => {
    const ctx = {
      font: "",
      measureText: () => ({ width: 200, actualBoundingBoxAscent: 36, actualBoundingBoxDescent: 10 }),
    } as unknown as CanvasRenderingContext2D;
    const section = measureShareSection(
      ctx,
      { key: "translation", text: "A complete translation.", direction: "ltr" },
      true,
      SHARE_CARD.textWidth,
    );
    expect(section.height - section.lines.length * section.lineHeight).toBe(64);
    // A 32px Arabic label with generous 46px ink bounds still leaves 18px
    // of clear space before the next section's actual reading ink.
    expect(SHARE_CARD.sectionLabelHeight - 46).toBeGreaterThanOrEqual(16);
  });
  it("keeps Quran RTL even when an English host supplies an LTR direction hint", () => {
    expect(
      getShareSections({
        id: "quran",
        arabicText: "قُلْ هُوَ ٱللَّهُ أَحَدٌ",
        quranText: true,
        textDirection: "ltr",
        language: "en",
      })[0]!.direction,
    ).toBe("rtl");
  });
  it.each(["story", "portrait", "square", "tall"] as const)(
    "keeps equal reading margins and separate measured groups in %s",
    (format) => {
      for (const single of [false, true]) {
        const geometry = shareGeometry(format, false, single);
        const footer = shareFooterBox(geometry.footer);
        expect((SHARE_DIMENSIONS[format].width - geometry.textWidth) / 2).toBe(104);
        expect(footer.x).toBe(104);
        expect(footer.x + footer.width).toBe(1080 - 104);
        expect(footer.y - geometry.bottom).toBeGreaterThanOrEqual(64);
        expect(footer.y + footer.height).toBeLessThan(SHARE_DIMENSIONS[format].height);
        expect(shareHeaderBox(format).titleTop - shareHeaderBox(format).brandTop).toBe(format === "square" ? 104 : 144);
        expect(geometry.top % SHARE_CARD.unit).toBe(0);
        expect(geometry.bottom % SHARE_CARD.unit).toBe(0);
      }
    },
  );

  it("keeps complete Arabic and glyph-font verse markers with their preceding word", () => {
    for (const [text, endings] of [
      ["قُلْ هُوَ ٱللَّهُ أَحَدٌ ﴿١﴾", []],
      ["WORD END X NEXT END X", ["X"]],
    ] as const) {
      const lines = wrapShareText(text, (value) => value.length * 10, 120, endings);
      expect(lines.join("")).toBe(text);
      expect(lines.every((line) => !/^(?:﴿|X\b)/u.test(line.trim()))).toBe(true);
      expect(lines.every((line) => line.trim().length * 10 <= 120)).toBe(true);
    }
  });

  it("isolates complete numeric ranges, Latin references and URLs without changing their order", () => {
    const source = "سورة الروم 30:17-18 — Muslim 2088/4؛ https://example.com/30/17";
    const isolated = isolateShareReference(source);
    expect(isolated.replace(/[\u2066\u2069]/gu, "")).toBe(source);
    expect(isolated).toContain("\u206630:17-18\u2069");
    expect(isolated).toContain("\u2066https://example.com/30/17\u2069");
  });

  it.each(["ivory", "emerald", "midnight"] as const)(
    "maintains reading and supporting text contrast on every %s surface",
    (appearance) => {
      const luminance = (hex: string) => {
        const [r, g, b] = hex.match(/[a-f\d]{2}/giu)!.map((value) => {
          const channel = parseInt(value, 16) / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return r! * 0.2126 + g! * 0.7152 + b! * 0.0722;
      };
      const contrast = (a: string, b: string) =>
        (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);
      const palette = SHARE_PALETTES[appearance];
      for (const background of [palette.background, palette.surface, palette.pillSurface]) {
        expect(contrast(palette.text, background)).toBeGreaterThanOrEqual(7);
        expect(contrast(palette.secondary, background)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(palette.accent, background)).toBeGreaterThanOrEqual(4.5);
      }
    },
  );
});
