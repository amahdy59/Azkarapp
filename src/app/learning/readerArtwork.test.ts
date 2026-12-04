import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import manifest from "./readerArtwork.json";
import additions from "./readerArtworkAdditions.json";
import content from "./worshipContent.json";
import { readerArtworkLabel } from "./readerArtworkLabels";
import { readerArtworks, stageArtworkIds, instructionArtworkIds, coverArtwork } from "./readerArtwork";
import curriculum from "./worshipCurriculum.runtime.json";

const hash = (bytes: string | Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const ledger = JSON.parse(readFileSync("docs/learning/worship-artwork/reader-image-selection-2026-12-02.json", "utf8"));
const newLedger = JSON.parse(readFileSync("docs/learning/worship-artwork/new-image-selection-2026-12-03.json", "utf8"));
const hosted = JSON.parse(readFileSync("docs/learning/worship-artwork/r2-new-images-2026-12-03.json", "utf8"));
describe("selected owner reader images", () => {
  it("accounts for every new file and binds only selected uncropped image bytes to real source instructions", () => {
    expect(newLedger.inventory).toHaveLength(19);
    expect(new Set(newLedger.inventory.map((row: { sha256: string }) => row.sha256)).size).toBe(16);
    expect(newLedger.selected).toHaveLength(4);
    expect(newLedger.remaining).toHaveLength(3);
    expect(newLedger.independentTeachingAcceptance).toBe(false);
    expect(newLedger.ownerEyePermission.id).toBe("head-return");
    expect(hosted.bucket).toBe("azkar-audio");
    expect(hosted.results).toHaveLength(8);
    for (const row of newLedger.selected) {
      const asset = readerArtworks[row.id]!;
      const master = readFileSync(row.original.master);
      expect(hash(master)).toBe(row.original.sha256);
      expect(master.length).toBe(row.original.bytes);
      const bytes = readFileSync(`docs/learning/assets/${asset.path}`);
      expect(hash(bytes)).toBe(asset.sha256);
      expect(bytes.length).toBe(asset.bytes);
      expect(bytes.length).toBeLessThan(250_000);
      expect(bytes.subarray(8, 12).toString()).toBe("WEBP");
      expect([asset.width, asset.height]).toEqual([row.original.width, row.original.height]);
      expect(row.conversion).toMatchObject({ cropped: false, mirrored: false, resized: false });
      expect(row.independentTeachingAcceptance).toBe(false);
      for (const record of [row.original, row.asset]) {
        const proof = hosted.results.find((proof: { sha256: string }) => proof.sha256 === record.sha256);
        expect(proof.bytes).toBe(record.bytes);
        expect(proof.verifiedOrigins).toEqual(["https://wa-zaker.com", "https://amahdy59.github.io"]);
        expect(proof.url).toMatch(/^https:\/\/pub-[a-f0-9]+\.r2\.dev\/learning\/reader-images\//);
      }
      for (const language of ["ar", "en"] as const) {
        expect(readerArtworkLabel(row.id, language)).toMatch(/\S/);
        expect(asset.alt[language].length).toBeGreaterThan(10);
        expect(asset.detail[language].length).toBeGreaterThan(20);
      }
    }
    for (const row of newLedger.inventory) expect(row.disposition.length).toBeGreaterThan(20);
    for (const binding of newLedger.bindings) {
      const lesson = curriculum.lessons.find((l) => l.id === binding.lessonId)!;
      expect(hash(JSON.stringify(lesson.steps[binding.instruction]!.text))).toBe(binding.textSha256);
      expect(lesson.steps[binding.instruction]!.sources).toEqual(binding.sourceIds);
      expect(instructionArtworkIds(binding.lessonId, binding.instruction)).toEqual(binding.images);
      expect(binding.independentTeachingAcceptance).toBe(false);
      for (const id of binding.images) expect(readerArtworks[id]).toBeDefined();
    }
    for (const binding of newLedger.stageBindings) {
      const stage = content.stages.find((s) => s.id === binding.stageId)!;
      const clip = content.clips.find((c) => c.id === stage.explanationClipId)!;
      expect(hash(clip.spokenText)).toBe(binding.spokenTextSha256);
      expect(stageArtworkIds(stage.module as "wudu" | "prayer", stage.id)).toEqual(binding.images);
    }
    const used = new Set(
      [...Object.values(additions.stages), ...Object.values(additions.lessons).flatMap(Object.values)].flat(),
    );
    for (const id of Object.keys(additions.images)) expect(used.has(id)).toBe(true);
    expect(instructionArtworkIds("P-00", 6)).toEqual(["sitting-feet-detail", "tashahhud-pointing"]);
    expect(instructionArtworkIds("W-00", 2)).toEqual(["head-start", "head-back", "head-return", "ears", "ears-detail"]);
  });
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
      // The historical selection remains exact; later reviewed additions have
      // their own instruction-bound ledger and integration regressions.
      expect((manifest.lessons as Record<string, string[][]>)[binding.lessonId]?.[binding.instruction]).toEqual(
        binding.images,
      );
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
    expect(stageArtworkIds("prayer", "p11")).toEqual(["sitting-feet-detail", "tashahhud-pointing"]);
    expect(coverArtwork("al-mukhtar")?.path).not.toBe(coverArtwork("al-wird-an-nabawi")?.path);
    expect(coverArtwork("dalil-al-mutamir")).toBeUndefined();
    expect(ledger.missing).toHaveLength(6);
  });
});
