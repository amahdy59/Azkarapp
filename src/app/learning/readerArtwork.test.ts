import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import manifest from "./readerArtwork.json";
import { readerArtworks, stageArtworkIds, instructionArtworkIds, coverArtwork } from "./readerArtwork";
import curriculum from "./worshipCurriculum.runtime.json";

const hash = (bytes: string | Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const ledger = JSON.parse(readFileSync("docs/learning/worship-artwork/reader-image-selection-2026-12-02.json", "utf8"));
describe("selected owner reader images", () => {
  it("preserves all source identities, exact originals, bounded WebP derivatives and bilingual descriptions", () => {
    expect(ledger.inventories.rest).toHaveLength(40);
    expect(ledger.inventories.prayer).toHaveLength(88);
    expect(ledger.selected).toHaveLength(42);
    expect(ledger.independentTeachingAcceptance).toBe(false);
    for (const row of ledger.selected) {
      const asset = readerArtworks[row.id]!;
      const source = readFileSync(row.original.master);
      expect(hash(source)).toBe(row.original.sha256);
      expect(source.length).toBe(row.original.bytes);
      const bytes = readFileSync(`docs/learning/assets/${asset.path}`);
      expect(hash(bytes)).toBe(asset.sha256);
      expect(bytes.length).toBe(asset.bytes);
      expect(asset.bytes).toBeLessThan(250_000);
      expect(bytes.subarray(0, 4).toString()).toBe("RIFF");
      expect(bytes.subarray(8, 12).toString()).toBe("WEBP");
      expect(asset.width).toBe(row.original.width);
      expect(asset.height).toBe(row.original.height);
      expect(asset.alt.ar.length).toBeGreaterThan(10);
      expect(asset.alt.en.length).toBeGreaterThan(10);
      expect(row.independentTeachingAcceptance).toBe(false);
    }
  });
  it("binds curriculum placements to exact instruction text and uses only known images", () => {
    for (const binding of ledger.bindings) {
      const lesson = curriculum.lessons.find((l) => l.id === binding.lessonId)!;
      expect(hash(JSON.stringify(lesson.steps[binding.instruction]!.text))).toBe(binding.textSha256);
      expect(instructionArtworkIds(binding.lessonId, binding.instruction)).toEqual(binding.images);
    }
    const placements = [
      ...Object.values(manifest.stages),
      ...Object.values(manifest.lessons).flat(),
      Object.values(manifest.covers),
    ];
    for (const ids of placements) for (const id of ids) expect(readerArtworks[id]).toBeDefined();
    const used = new Set(placements.flat());
    for (const id of Object.keys(manifest.images)) expect(used.has(id)).toBe(true);
    expect(instructionArtworkIds("missing", 0)).toEqual([]);
    expect(instructionArtworkIds("W-00", -1)).toEqual([]);
  });
  it("retains text-only stages, both anatomical sides, original overviews and separate cover identity", () => {
    expect(stageArtworkIds("wudu", "w00")).toEqual([]);
    expect(stageArtworkIds("wudu", "p02")).toEqual([]);
    expect(stageArtworkIds("prayer", "p99")).toEqual([]);
    expect(stageArtworkIds("prayer", "p01")).toEqual(["owner-raised-hands"]);
    expect(stageArtworkIds("wudu", "w06")).toEqual(["right-arm"]);
    expect(stageArtworkIds("wudu", "w07")).toEqual(["left-arm"]);
    expect(stageArtworkIds("prayer", "p11")).toEqual([]);
    expect(coverArtwork("al-mukhtar")?.path).not.toBe(coverArtwork("al-wird-an-nabawi")?.path);
    expect(coverArtwork("dalil-al-mutamir")).toBeUndefined();
    expect(ledger.missing).toHaveLength(6);
  });
});
