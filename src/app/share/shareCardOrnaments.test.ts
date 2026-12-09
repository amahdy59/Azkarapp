import { describe, expect, it, vi } from "vitest";
import { drawPolishedFrame, drawSharePlaque, plaqueTextTop, shareGold } from "./shareCardOrnaments";
import { SHARE_CARD, SHARE_PALETTES, shareHeaderBox } from "./shareCardLayout";

function context() {
  const calls: { name: string; args: unknown[] }[] = [];
  const ctx = new Proxy(
    {
      measureText: (text: string) => ({
        width: text.length * 12,
        actualBoundingBoxAscent: 32,
        actualBoundingBoxDescent: 12,
      }),
      createLinearGradient: () => ({ addColorStop: vi.fn() }),
    } as unknown as CanvasRenderingContext2D,
    {
      get(target, name: keyof CanvasRenderingContext2D) {
        if (name in target) return target[name];
        return (...args: unknown[]) => calls.push({ name, args });
      },
    },
  );
  return { ctx, calls };
}

describe("approved polished share decoration", () => {
  it.each(["square", "portrait", "story", "tall"] as const)(
    "keeps a continuous arch above the %s title buffer",
    (format) => {
      const { ctx, calls } = context();
      const height = { square: 1080, portrait: 1350, story: 1920, tall: 2920 }[format];
      drawPolishedFrame(ctx, { width: 1080, height, format, design: "editorial", appearance: "ivory" });
      const curvePoints = calls
        .filter(({ name }) => name === "bezierCurveTo")
        .flatMap(({ args }) =>
          Array.from({ length: 3 }, (_, index) => [args[index * 2] as number, args[index * 2 + 1] as number]),
        );
      expect(curvePoints.length).toBeGreaterThan(0);
      for (const [x, y] of curvePoints)
        if (x! >= 88 && x! <= 992) expect(y).toBeLessThanOrEqual(shareHeaderBox(format).titleTop - 48);
      // No rectangular gap is cut through the continuous frame.
      expect(calls.filter(({ name }) => name === "rect").every(({ args }) => args[0] === 0)).toBe(true);
    },
  );
  it("maintains supporting-text contrast over every gold gradient stop", () => {
    const colors: string[] = [];
    const ctx = {
      createLinearGradient: () => ({ addColorStop: (_offset: number, color: string) => colors.push(color) }),
    } as unknown as CanvasRenderingContext2D;
    shareGold(ctx, 0, 64);
    const luminance = (color: string) =>
      color
        .match(/[a-f\d]{2}/giu)!
        .map((value) => {
          const channel = parseInt(value, 16) / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        })
        .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index]!, 0);
    expect(colors).toHaveLength(4);
    for (const color of colors)
      expect((luminance(color) + 0.05) / (luminance("#12382F") + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
  it.each(["classic", "editorial", "signature"] as const)(
    "keeps %s frame paths in bounds at all four heights",
    (design) => {
      for (const [format, height] of [
        ["square", 1080],
        ["portrait", 1350],
        ["story", 1920],
        ["tall", 2920],
      ] as const) {
        const { ctx, calls } = context();
        drawPolishedFrame(ctx, { width: 1080, height, format, design, appearance: "emerald" });
        const framePaths = calls.filter(({ name }) =>
          ["bezierCurveTo", "quadraticCurveTo", "roundRect"].includes(name),
        );
        expect(framePaths.length).toBeGreaterThan(0);
        for (const { args } of framePaths) {
          expect(
            args.every((value) => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= height),
          ).toBe(true);
        }
        expect(calls.some(({ name }) => name === "fillText")).toBe(false);
        expect(calls.filter(({ name }) => name === "save")).toHaveLength(
          calls.filter(({ name }) => name === "restore").length,
        );
        if (design !== "classic")
          expect(calls.some(({ name, args }) => name === "clip" && args[0] === "evenodd")).toBe(true);
      }
    },
  );

  it("sizes plaques around real ink, bounds long labels and restores the caller's context", () => {
    for (const text of ["A timely reminder", "Long source ".repeat(20)]) {
      const { ctx, calls } = context();
      const color = drawSharePlaque(ctx, { text, top: 300, lineHeight: 64, appearance: "ivory" });
      expect(color).toBe("#F1D596");
      const points = calls.filter(({ name }) => name === "lineTo").flatMap(({ args }) => args[0] as number);
      expect(Math.min(...points)).toBeGreaterThanOrEqual((1080 - SHARE_CARD.textWidth - 32) / 2);
      expect(Math.max(...points)).toBeLessThanOrEqual((1080 + SHARE_CARD.textWidth + 32) / 2);
      expect(calls.at(-1)?.name).toBe("restore");
      expect(calls.some(({ name }) => name === "fillText")).toBe(false);
    }
  });

  it.each(["ivory", "emerald", "midnight"] as const)(
    "adapts %s source pill surface and preserves WCAG AAA contrast",
    (appearance) => {
      const fills: string[] = [];
      const ctx = new Proxy(
        {
          font: "400 32px sans-serif",
          measureText: (text: string) => ({
            width: text.length * 12,
            actualBoundingBoxAscent: 20,
            actualBoundingBoxDescent: 4,
          }),
          createLinearGradient: () => ({ addColorStop: vi.fn() }),
        } as unknown as CanvasRenderingContext2D,
        {
          set(target, prop, value) {
            if (prop === "fillStyle") fills.push(String(value));
            (target as unknown as Record<PropertyKey, unknown>)[prop] = value;
            return true;
          },
          get(target, name: keyof CanvasRenderingContext2D) {
            if (name in target) return target[name];
            return vi.fn();
          },
        },
      );
      const textColor = drawSharePlaque(ctx, {
        text: "Surah Al-Baqarah · Ayah 255",
        top: 500,
        lineHeight: 48,
        appearance,
        source: true,
      });
      const expectedFill = appearance === "ivory" ? "#FBF2DE" : SHARE_PALETTES[appearance].pillSurface;
      expect(fills).toContain(expectedFill);
      const lum = (hex: string) => {
        const [r, g, b] = hex.match(/[a-f\d]{2}/giu)!.map((v) => {
          const c = parseInt(v, 16) / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      const contrast =
        (Math.max(lum(expectedFill), lum(textColor)) + 0.05) / (Math.min(lum(expectedFill), lum(textColor)) + 0.05);
      expect(contrast).toBeGreaterThanOrEqual(7);
      // 24px ink inside a 44px plaque centers symmetrically at +10px from plaque top (y = top - 10 + 10 = top).
      expect(plaqueTextTop(ctx, "Relevant now", 300, 64)).toBe(300 - 10 + (60 - 24) / 2);
    },
  );
});
