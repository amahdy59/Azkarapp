import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import manifest from "./readerArtworkPart2.json";
import curriculum from "./worshipCurriculum.runtime.json";
import { instructionArtworkIds, readerArtworks } from "./readerArtwork";
import { readerArtworkLabel } from "./readerArtworkLabels";

const hash = (bytes: string | Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const ledger = JSON.parse(readFileSync("docs/learning/worship-artwork/part2-image-selection-2026-12-03.json", "utf8"));
const hosted = JSON.parse(readFileSync("docs/learning/worship-artwork/r2-part2-images-2026-12-03.json", "utf8"));

describe("second owner curriculum image batch", () => {
  it("accounts for all supplied images without turning asset selection into teaching acceptance", () => {
    expect(ledger.inventory).toHaveLength(63);
    expect(new Set(ledger.inventory.map((row: { sha256: string }) => row.sha256)).size).toBe(63);
    expect(ledger.selected).toHaveLength(10);
    expect(ledger.bindings).toHaveLength(9);
    expect(ledger.independentTeachingAcceptance).toBe(false);
    expect(ledger.ownerEyePermission.scope).toContain("explicitly permits");
    expect(ledger.remaining).toHaveLength(5);
    for (const row of ledger.inventory) expect(row.disposition.length).toBeGreaterThan(30);
    const used = new Set(Object.values(manifest.lessons).flatMap(Object.values).flat());
    for (const id of Object.keys(manifest.images)) expect(used.has(id)).toBe(true);
  });

  it("preserves original bytes, full framing and bounded verified copies", () => {
    for (const row of ledger.selected) {
      const original = readFileSync(row.original.master);
      expect(hash(original)).toBe(row.original.sha256);
      expect(original.length).toBe(row.original.bytes);
      const asset = readerArtworks[row.id]!;
      expect(asset).toEqual(row.asset);
      const bytes = readFileSync(`docs/learning/assets/${asset.path}`);
      expect(hash(bytes)).toBe(asset.sha256);
      expect(bytes.length).toBe(asset.bytes);
      expect(bytes.length).toBeLessThan(250_000);
      expect(bytes.subarray(0, 4).toString()).toBe("RIFF");
      expect(bytes.subarray(8, 12).toString()).toBe("WEBP");
      expect(asset.path).toBe(`${asset.sha256}.webp`);
      expect([asset.width, asset.height]).toEqual([row.original.width, row.original.height]);
      expect(row.conversion).toMatchObject({ cropped: false, mirrored: false, resized: false });
      expect(row.independentTeachingAcceptance).toBe(false);
      for (const language of ["ar", "en"] as const) {
        expect(asset.alt[language].length).toBeGreaterThan(20);
        expect(asset.detail[language].length).toBeGreaterThan(30);
        expect(readerArtworkLabel(row.id, language)).toMatch(/\S/);
      }
    }
  });

  it("binds actual runtime placements to unchanged complete instructions and source identities", () => {
    for (const binding of ledger.bindings) {
      const lesson = curriculum.lessons.find((entry) => entry.id === binding.lessonId)!;
      const step = lesson.steps[binding.instruction]!;
      expect(hash(JSON.stringify(step.text))).toBe(binding.textSha256);
      expect(step.sources).toEqual(binding.sourceIds);
      const ids = instructionArtworkIds(binding.lessonId, binding.instruction);
      expect(ids).toEqual(binding.images);
      expect(binding.independentTeachingAcceptance).toBe(false);
      for (const id of ids) expect(readerArtworks[id]).toBeDefined();
      for (const language of ["ar", "en"] as const) {
        const labels = ids.map((id) => readerArtworkLabel(id, language));
        expect(labels.every(Boolean)).toBe(true);
        expect(new Set(labels).size).toBe(labels.length);
      }
    }
    expect(instructionArtworkIds("W-00", 3)).toEqual([
      "right-foot",
      "left-foot",
      "foot-detail",
      "toes",
      "heel-washing",
    ]);
    // The roots detail belongs to the procedural step, not repeated at the braid warning.
    expect(instructionArtworkIds("W-D", 3)).toEqual([]);
    expect(curriculum.reviewOnly).toBe(true);
    expect(curriculum.independentAcceptance).toBe(false);
  });

  it("verifies every selected original and copy on the existing immutable public boundary", () => {
    expect(hosted.bucket).toBe("azkar-audio");
    expect(hosted.results).toHaveLength(20);
    for (const row of ledger.selected) {
      for (const asset of [row.original, row.asset]) {
        const proof = hosted.results.find((entry: { sha256: string }) => entry.sha256 === asset.sha256);
        expect(proof.bytes).toBe(asset.bytes);
        expect(proof.verifiedOrigins).toEqual(["https://wa-zaker.com", "https://amahdy59.github.io"]);
        expect(proof.url).toMatch(/^https:\/\/pub-[a-f0-9]+\.r2\.dev\/learning\/reader-images\//);
      }
    }
  });

  it("exposes owner-approved part-2 placements and public covers in ordinary production", async () => {
    vi.stubEnv("DEV", false);
    vi.stubGlobal("__LEARNING_REVIEW__", false);
    vi.resetModules();
    try {
      const production = await import("./readerArtwork");
      for (const id of Object.keys(manifest.images)) expect(production.readerArtworks[id]).toBeDefined();
      for (const binding of ledger.bindings) {
        expect(production.instructionArtworkIds(binding.lessonId, binding.instruction)).toEqual(binding.images);
      }
      expect(production.instructionArtworkIds("W-D", 3)).toEqual([]);
      expect(production.instructionArtworkIds("P-E", 0).length).toBeGreaterThan(0);
      expect(production.coverArtwork("al-mukhtar")).toBeDefined();
      expect(production.coverArtwork("al-wird-an-nabawi")).toBeDefined();
    } finally {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });
});
