import { afterEach, expect, it, vi } from "vitest";
import { drawShareFooterBrand, SHARE_BRAND_SYMBOL_PATHS } from "./shareBrandSymbol";

afterEach(() => vi.unstubAllGlobals());

it("centers the app wordmark beneath the existing theme-colored symbol with clear space", () => {
  const paths: string[] = [];
  vi.stubGlobal(
    "Path2D",
    class {
      constructor(path: string) {
        paths.push(path);
      }
    },
  );
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    fill: vi.fn(),
    fillText: vi.fn(),
    measureText: () => ({
      width: 80,
      actualBoundingBoxLeft: 44,
      actualBoundingBoxRight: 36,
      actualBoundingBoxAscent: 28,
      actualBoundingBoxDescent: 6,
    }),
  } as unknown as CanvasRenderingContext2D;
  drawShareFooterBrand(ctx, 500, 1000, "#E3C47E");
  expect(paths).toEqual(SHARE_BRAND_SYMBOL_PATHS);
  expect(ctx.translate).toHaveBeenCalledWith(500, 979);
  expect(ctx.fillStyle).toBe("#E3C47E");
  expect(ctx.font).toContain("700 26px");
  const [text, x, baseline] = vi.mocked(ctx.fillText).mock.calls[0]!;
  expect(text).toBe("وَذَكِّرْ");
  expect((x - 44 + x + 36) / 2).toBe(500);
  expect(baseline - 28 - (979 + (422 - 280) * 0.22)).toBeGreaterThanOrEqual(8);
  expect(baseline + 6).toBeLessThan(1000 + 96);
  expect(ctx.save).toHaveBeenCalledTimes(2);
  expect(ctx.restore).toHaveBeenCalledTimes(2);
});
