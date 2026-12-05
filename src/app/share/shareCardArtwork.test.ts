import { afterEach, describe, expect, it, vi } from "vitest";
import { getShareArtworkSources, loadShareCardArtwork, svgToDataUrl } from "./shareCardArtwork";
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
});
