import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { artworkForStage, WORSHIP_STAGE_IMAGES, worshipArtworks, worshipArtworkUrl } from "./worshipArtwork";
import { worshipStages } from "./worship";

describe("owner-supplied overview illustrations", () => {
  it("binds each derivative to an authorized immutable original without claiming teaching acceptance", () => {
    const ledger = JSON.parse(
      readFileSync("docs/learning/worship-artwork/owner-overview-derivatives-2026-11-30.json", "utf8"),
    );
    const inventory = JSON.parse(readFileSync("docs/learning/worship-artwork/owner-images-2026-11-30.json", "utf8"));
    expect(inventory.ownerStatement).toBe("Yes, I created them and authorize app publication");
    expect(inventory.independentTeachingReview).toBe("pending");
    expect(ledger.images).toHaveLength(2);
    for (const row of ledger.images) {
      expect(inventory.images).toContainEqual(row.original);
      const asset = worshipArtworks[row.id];
      expect(asset.sha256).toBe(row.sha256);
      expect(asset.width).toBe(row.original.width);
      expect(asset.height).toBe(row.original.height);
      expect(row.original.status).toBe("visually-inspected-not-teaching-approved");
    }
  });
  it("uses only the six supported prayer overviews and retains text recovery for all other stages", () => {
    const shown: string[] = [];
    for (const guide of ["wudu", "prayer"] as const) {
      for (const stage of worshipStages(guide)) {
        const artwork = artworkForStage(guide, stage.id);
        if (artwork) shown.push(stage.id);
        else expect(WORSHIP_STAGE_IMAGES[guide][Number(stage.id.slice(1))]).toBeNull();
      }
    }
    expect(shown).toEqual(["p01", "p02", "p03", "p04", "p10", "p16"]);
    expect(artworkForStage("wudu", "p05")).toBeUndefined();
    expect(artworkForStage("prayer", "p99")).toBeUndefined();
    for (const stage of ["p05", "p06", "p07", "p08", "p11", "p14"])
      expect(artworkForStage("prayer", stage)).toBeUndefined();
  });
  it("keeps exact WebP bytes, complete portrait framing and useful bilingual limitations", () => {
    expect(Object.keys(worshipArtworks)).toHaveLength(2);
    for (const artwork of Object.values(worshipArtworks)) {
      const file = readFileSync(`docs/learning/assets/${artwork.path}`);
      expect(createHash("sha256").update(file).digest("hex")).toBe(artwork.sha256);
      expect(file.byteLength).toBe(artwork.bytes);
      expect(file.byteLength).toBeLessThan(250_000);
      expect(file.subarray(0, 4).toString()).toBe("RIFF");
      expect(file.subarray(8, 12).toString()).toBe("WEBP");
      expect(artwork.width).toBe(1086);
      expect(artwork.height).toBe(1448);
      expect(artwork.alt.ar.length).toBeGreaterThan(15);
      expect(artwork.alt.en.length).toBeGreaterThan(15);
      expect(artwork.detail.ar.length).toBeGreaterThan(10);
      expect(artwork.focus.x).toBeGreaterThanOrEqual(0);
      expect(artwork.focus.x).toBeLessThanOrEqual(100);
      expect(artwork.focus.y).toBeGreaterThanOrEqual(0);
      expect(artwork.focus.y).toBeLessThanOrEqual(100);
      expect(artwork.focus.scale).toBeGreaterThan(1);
      expect(artwork.focus.scale).toBeLessThanOrEqual(1.8);
      expect(worshipArtworkUrl(artwork)).toContain(artwork.path);
    }
  });
  it("preserves historical assets while excluding the rejected renderer and stage pictures", () => {
    const ledger = JSON.parse(readFileSync("docs/learning/worship-artwork/sources.json", "utf8"));
    expect(ledger.images).toHaveLength(17);
    for (const frame of ledger.images) {
      const bytes = readFileSync(`design-sources/worship-learning/${frame.original}`);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(frame.originalSha256);
      expect(worshipArtworks[frame.id]).toBeUndefined();
    }
    const dependencies = JSON.parse(readFileSync("package.json", "utf8"));
    expect(dependencies.dependencies.three).toBeUndefined();
    expect(dependencies.devDependencies["@types/three"]).toBeUndefined();
    expect(readFileSync("src/app/components/WorshipLessonScene.tsx", "utf8")).not.toMatch(
      /WebGL|requestAnimationFrame|worshipScene/,
    );
  });
});
