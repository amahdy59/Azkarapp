import { describe, expect, it, vi } from "vitest";
import {
  centeredInkBaseline,
  drawInkTop,
  drawAppDownloadFooter,
  drawShareReference,
  drawShareBrand,
} from "./shareCardBrand";
import { SHARE_PILL } from "./shareLayout";
import { SHARE_CARD, shareFooterBox } from "./shareCardLayout";

describe("share card visible-ink spacing", () => {
  it("aligns paragraph ink to the margin despite outward glyph bearings", () => {
    const ctx = {
      font: "500 52px serif",
      textAlign: "right",
      measureText: () => ({ actualBoundingBoxLeft: 99, actualBoundingBoxRight: 1, actualBoundingBoxAscent: 40 }),
      fillText: vi.fn(),
    } as unknown as CanvasRenderingContext2D;
    drawInkTop(ctx, "Arabic", 976, 200);
    expect(vi.mocked(ctx.fillText).mock.calls[0]![1] + 1).toBe(976);
    ctx.textAlign = "left";
    drawInkTop(ctx, "English", 104, 200);
    expect(vi.mocked(ctx.fillText).mock.calls[1]![1] - 99).toBe(104);
  });
  for (const [text, ascent, descent] of [
    ["٣ مرات", 29, 9],
    ["3 repetitions", 22, 7],
  ] as const) {
    it(`centers ${text} by its actual glyph bounds and preserves the sixteen-pixel content gap`, () => {
      const ctx = {
        font: "600 30px sans-serif",
        textBaseline: "top",
        measureText() {
          expect(this.textBaseline).toBe("alphabetic");
          return { actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent };
        },
        fillText: vi.fn(),
      } as unknown as CanvasRenderingContext2D;
      const center = SHARE_PILL.top + SHARE_PILL.height / 2;
      const baseline = centeredInkBaseline(ctx, text, center);
      expect((baseline - ascent + baseline + descent) / 2).toBe(center);
      expect(baseline - ascent).toBeGreaterThan(SHARE_PILL.top);
      expect(baseline + descent).toBeLessThan(SHARE_PILL.top + SHARE_PILL.height);
      drawInkTop(ctx, "Reading text", 112, SHARE_PILL.textTop);
      expect(ctx.textBaseline).toBe("alphabetic");
      const inkTop = vi.mocked(ctx.fillText).mock.calls[0]![2] - ascent;
      expect(inkTop - (SHARE_PILL.top + SHARE_PILL.height)).toBe(16);
    });
  }
});

it("draws an RTL reference with an intact LTR chapter/verse range on one baseline", () => {
  const draws: { text: string; x: number; y: number; direction: string }[] = [];
  const ctx = {
    font: "400 34px sans-serif",
    direction: "rtl",
    textAlign: "center",
    save: vi.fn(),
    restore: vi.fn(),
    measureText: (text: string) => ({
      width: text.length * 10,
      actualBoundingBoxAscent: 25,
      actualBoundingBoxDescent: 5,
    }),
    fillText(text: string, x: number, y: number) {
      draws.push({ text, x, y, direction: this.direction });
    },
  } as unknown as CanvasRenderingContext2D;
  const source = "سورة الروم 30:17-18";
  drawShareReference(ctx, source, 540, 100);
  expect(draws.map((draw) => draw.text).join("")).toBe(source);
  expect(draws[0]!.direction).toBe("rtl");
  expect(
    draws
      .slice(1)
      .map((draw) => draw.text)
      .join(""),
  ).toBe("30:17-18");
  expect(draws.slice(1).every((draw) => draw.direction === "ltr" && draw.y === draws[0]!.y)).toBe(true);
  expect(draws[1]!.x).toBeLessThan(draws.at(-1)!.x);
});

it("centers both text-only wordmarks independently despite asymmetric ink bearings", () => {
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    drawImage: vi.fn(),
    fillText: vi.fn(),
    measureText: (text: string) => ({
      width: 100,
      actualBoundingBoxLeft: text === "wa-zaker" ? 48 : 42,
      actualBoundingBoxRight: text === "wa-zaker" ? 51 : 46,
      actualBoundingBoxAscent: 28,
      actualBoundingBoxDescent: 6,
    }),
  } as unknown as CanvasRenderingContext2D;
  drawShareBrand(ctx, 232, "#ffffff");
  const wordmarkX = vi.mocked(ctx.fillText).mock.calls.find((call) => call[0] === "wa-zaker")![1];
  const arabicX = vi.mocked(ctx.fillText).mock.calls.find((call) => call[0] === "وَذَكِّرْ")![1];
  expect((wordmarkX - 48 + wordmarkX + 51) / 2).toBeCloseTo(540);
  expect((arabicX - 42 + arabicX + 46) / 2).toBeCloseTo(540);
  expect(ctx.drawImage).not.toHaveBeenCalled();
  expect(vi.mocked(ctx.fillText).mock.calls.map((call) => call[0])).toEqual(["وَذَكِّرْ", "wa-zaker"]);
});

it("draws the exact public Play Store QR with a white quiet zone and separate app label", async () => {
  const { default: qrcode } = await import("qrcode-generator");
  const { PLAY_STORE_URL } = await import("./appShareLinks");
  const code = qrcode(0, "M");
  code.addData(PLAY_STORE_URL);
  code.make();
  const calls: { color: string; box: number[] }[] = [];
  const ctx = {
    fillStyle: "",
    font: "",
    textBaseline: "",
    textAlign: "",
    direction: "",
    fillRect(...box: number[]) {
      calls.push({ color: this.fillStyle, box });
    },
    fillText: vi.fn(),
    measureText: () => ({ width: 100, actualBoundingBoxAscent: 20, actualBoundingBoxDescent: 5 }),
  } as unknown as CanvasRenderingContext2D;
  drawAppDownloadFooter(ctx, 1700, "en", "#ffffff");
  const size = (code.getModuleCount() + 8) * 5;
  const box = shareFooterBox(1700);
  const x = box.x + box.width - SHARE_CARD.footerPadding - size;
  const y = Math.round(box.y + (box.height - size) / 2);
  expect(calls[0]).toEqual({ color: "#ffffff", box: [x, y, size, size] });
  const expected = [];
  for (let row = 0; row < code.getModuleCount(); row++)
    for (let col = 0; col < code.getModuleCount(); col++)
      if (code.isDark(row, col)) expected.push({ color: "#000000", box: [x + (col + 4) * 5, y + (row + 4) * 5, 5, 5] });
  expect(calls.slice(1)).toEqual(expected);
  expect(ctx.fillText).toHaveBeenCalledWith("Get the Wa-Zaker app", 128, expect.any(Number));
  expect(ctx.fillText).toHaveBeenCalledWith("wa-zaker.com", 128, expect.any(Number));
  calls.length = 0;
  vi.mocked(ctx.fillText).mockClear();
  drawAppDownloadFooter(ctx, 1700, "ar", "#ffffff");
  expect(calls[0]).toEqual({ color: "#ffffff", box: [128, y, size, size] });
  expect(ctx.fillText).toHaveBeenCalledWith("حمّل تطبيق وذكّر", 952, expect.any(Number));
  expect(ctx.fillText).toHaveBeenCalledWith("wa-zaker.com", 952, expect.any(Number));
  expect(ctx.direction).toBe("ltr");
});
