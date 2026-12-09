import { afterEach, describe, expect, it, vi } from "vitest";
import {
  drawShareCardBackdrop,
  drawShareCardLowerLandscape,
  getShareArtworkSources,
  loadShareCardArtwork,
  svgToDataUrl,
  type ShareCardArtwork,
} from "./shareCardArtwork";
import { readFileSync } from "node:fs";

describe("shareCardArtwork", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("keeps text export usable when an optional production artwork pack is unavailable", async () => {
    vi.stubEnv("PROD", true);
    const loader = vi.fn();
    // The test module deliberately has no generated production pack.
    const artwork = await loadShareCardArtwork("ivory", loader);
    expect(Object.values(artwork).every((image) => image === null)).toBe(true);
    expect(loader).not.toHaveBeenCalled();
  });
  it("decodes every renderer-used asset and leaves reserved authoring assets out of export preparation", async () => {
    const reserved = ["crescentStar", "ornamentalContentFrame", "ornamentalDivider", "botanicalSprig"];
    for (const theme of ["ivory", "emerald", "midnight"] as const) {
      const loader = vi.fn(async () => ({ width: 10, height: 10 }) as unknown as CanvasImageSource);
      const result = await loadShareCardArtwork(theme, loader);
      const sources = getShareArtworkSources(theme);
      expect(loader).toHaveBeenCalledTimes(
        Object.entries(sources).filter(([key, source]) => source && !reserved.includes(key)).length,
      );
      for (const key of reserved) expect(result[key as keyof typeof result]).toBeNull();
    }
    // A future design that begins using a reserved field must explicitly
    // promote it into the active map instead of silently omitting its artwork.
    for (const file of ["shareCardArtwork.ts", "ayahShareCard.ts", "collectionShareCard.ts"]) {
      const code = readFileSync(`src/app/share/${file}`, "utf8");
      for (const key of reserved) expect(code).not.toMatch(new RegExp(`artwork\\??\\.${key}\\b`));
    }
  });
  it("paints the mosque landscape beneath the frame rails, clipped inside them", () => {
    const calls: string[] = [];
    const mosque = { tag: "mosque" } as unknown as CanvasImageSource;
    const arch = { tag: "arch" } as unknown as CanvasImageSource;
    const ctx = new Proxy({} as Record<string, unknown>, {
      get(target, key: string) {
        if (key in target) return target[key];
        if (key === "drawImage")
          return (image: CanvasImageSource) =>
            calls.push(image === mosque ? "mosque" : image === arch ? "arch" : "image");
        if (key === "stroke") return () => calls.push("rail");
        if (key === "clip") return () => calls.push("clip");
        return () => undefined;
      },
      set(target, key: string, value) {
        target[key] = value;
        return true;
      },
    }) as unknown as CanvasRenderingContext2D;
    const artwork = { mosqueSilhouette: mosque, pointedArchFrame: arch } as unknown as ShareCardArtwork;
    drawShareCardBackdrop(ctx, {
      width: 1080,
      height: 1920,
      format: "story",
      appearance: "ivory",
      palette: { background: "#ffffff", surface: "#ffffff", accent: "#000000" } as never,
      single: true,
      topBoundary: 300,
      footerTop: 1700,
      artwork,
      landscapeContentBottom: 600,
    });
    expect(calls.indexOf("mosque")).toBeGreaterThan(-1);
    expect(calls.indexOf("clip")).toBeLessThan(calls.indexOf("mosque"));
    // Native responsive frame paths replace the old aspect-ratio-specific SVG.
    expect(calls).not.toContain("arch");
    expect(calls.indexOf("mosque")).toBeLessThan(calls.indexOf("rail"));
  });
  it("encodes kit SVGs with URL-safe hex color tokens for every theme", () => {
    for (const theme of ["ivory", "emerald", "midnight"] as const) {
      const sources = getShareArtworkSources(theme);
      expect(sources.crescentStar).toContain("<svg");
      expect(sources.pointedArchFrame).toContain("<svg");
      expect(sources.geometricCorner).toContain("<svg");
      expect(sources.minimalDivider).toContain("<svg");
      expect(sources.rosette).toContain("<svg");
      expect(sources.layeredHills).toContain("<svg");
      expect(sources.mosqueSilhouette).toContain("<svg");
      const url = svgToDataUrl(sources.crescentStar!);
      expect(url.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
      expect(url).not.toContain("#");
    }
    expect(getShareArtworkSources("midnight").starfield).toContain("<svg");
    expect(getShareArtworkSources("emerald").ornamentalContentFrame).toContain("<svg");
  });

  it("loads decoded assets with a custom loader and returns null cleanly when an entry fails", async () => {
    const fakeImage = { width: 100, height: 100 } as unknown as CanvasImageSource;
    const cornerUrl = svgToDataUrl(getShareArtworkSources("ivory").geometricCorner!);
    const loader = vi.fn(async (dataUrl: string) =>
      dataUrl === cornerUrl ? fakeImage : Promise.reject(new Error("decode error")),
    );
    const loaded = await loadShareCardArtwork("ivory", loader);
    expect(loader).toHaveBeenCalled();
    expect(loaded.geometricCorner).toBe(fakeImage);
    expect(loaded.crescentStar).toBeNull();
    expect(loaded.pointedArchFrame).toBeNull();
  });

  it("preserves natural mosque and sun proportions without horizontal stretching", () => {
    const mosque = { width: 1080, height: 320 } as unknown as CanvasImageSource;
    const sun = { width: 1080, height: 350 } as unknown as CanvasImageSource;
    const hills = { width: 1080, height: 320 } as unknown as CanvasImageSource;
    const drawImage = vi.fn();
    const ctx = {
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      rect: vi.fn(),
      clip: vi.fn(),
      fillRect: vi.fn(),
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      drawImage,
      globalAlpha: 1,
    } as unknown as CanvasRenderingContext2D;

    for (const format of ["portrait", "story"] as const) {
      drawImage.mockClear();
      drawShareCardLowerLandscape(ctx, {
        width: 1080,
        contentBottom: 400,
        footerTop: format === "story" ? 1656 : 1080,
        format,
        appearance: "ivory",
        palette: { background: "#F7F3EA" },
        artwork: {
          mosqueSilhouette: mosque,
          sunGlow: sun,
          layeredHills: hills,
        } as unknown as ShareCardArtwork,
        clipX: 48,
      });
      const mosqueCall = drawImage.mock.calls.find((call) => call[0] === mosque)!;
      const sunCall = drawImage.mock.calls.find((call) => call[0] === sun)!;
      const mosqueScaleX = (mosqueCall[3] as number) / 1080;
      const mosqueScaleY = (mosqueCall[4] as number) / 320;
      const sunScaleX = (sunCall[3] as number) / 1080;
      const sunScaleY = (sunCall[4] as number) / 350;
      expect(Math.abs(mosqueScaleX - mosqueScaleY)).toBeLessThan(0.01);
      expect(Math.abs(sunScaleX - sunScaleY)).toBeLessThan(0.01);
      expect(mosqueCall[1] as number).toBe(Math.round((1080 - (mosqueCall[3] as number)) / 2));
    }
  });
});
