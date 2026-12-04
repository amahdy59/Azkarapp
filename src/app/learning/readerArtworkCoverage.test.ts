import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import coverage from "./readerArtworkCoverage.json";
import base from "./readerArtwork.json";
import additions from "./readerArtworkAdditions.json";
import part2 from "./readerArtworkPart2.json";
import curriculum from "./worshipCurriculum.runtime.json";
import { instructionArtworkIds, readerArtworks } from "./readerArtwork";
import { readerArtworkLabel } from "./readerArtworkLabels";

const ledger = JSON.parse(readFileSync("docs/learning/worship-artwork/image-curation-2026-12-03.json", "utf8"));
const hash = (text: unknown) => createHash("sha256").update(JSON.stringify(text)).digest("hex");

describe("curated relevant curriculum image placements", () => {
  it("adds exact source-bound placements only to previously unillustrated instructions", () => {
    expect(ledger.bindings).toHaveLength(17);
    expect(ledger.independentTeachingAcceptance).toBe(false);
    for (const binding of ledger.bindings) {
      const step = curriculum.lessons.find((l) => l.id === binding.lessonId)!.steps[binding.instruction]!;
      expect(hash(step.text)).toBe(binding.textSha256);
      expect(step.sources).toEqual(binding.sourceIds);
      const old = (base.lessons as Record<string, string[][]>)[binding.lessonId]?.[binding.instruction] ?? [];
      expect(old).toEqual([]);
      for (const manifest of [additions, part2])
        expect(
          (manifest.lessons as Record<string, Record<number, string[]>>)[binding.lessonId]?.[binding.instruction] ?? [],
        ).toEqual([]);
      const ids = instructionArtworkIds(binding.lessonId, binding.instruction);
      expect(ids).toEqual(binding.images);
      expect(ids.length).toBeGreaterThan(0);
      expect(ids.length).toBeLessThanOrEqual(3);
      for (const language of ["ar", "en"] as const) {
        const labels = ids.map((id) => readerArtworkLabel(id, language));
        expect(labels.every(Boolean)).toBe(true);
        expect(new Set(labels).size).toBe(ids.length);
      }
      for (const id of ids) expect(readerArtworks[id]).toBeDefined();
    }
  });
  it("accounts for all 139 instructions without implying every concept has a photograph", () => {
    const illustrated = curriculum.lessons.flatMap((l) =>
      l.steps.map((_, i) => instructionArtworkIds(l.id, i).length > 0),
    );
    expect(illustrated).toHaveLength(139);
    expect(illustrated.filter(Boolean)).toHaveLength(45);
    expect(ledger.before).toBe(79);
    expect(ledger.after).toBe(45);
    expect(ledger.changes).toHaveLength(42);
    for (const entry of ledger.changes) {
      const step = curriculum.lessons.find((l) => l.id === entry.lessonId)!.steps[entry.instruction]!;
      expect(hash(step.text)).toBe(entry.textSha256);
      expect(step.sources).toEqual(entry.sourceIds);
      expect(instructionArtworkIds(entry.lessonId, entry.instruction)).toEqual(entry.after);
    }
    expect(Object.keys(coverage.lessons)).toHaveLength(15);
    expect(curriculum.reviewOnly).toBe(true);
    expect(curriculum.independentAcceptance).toBe(false);
    expect(instructionArtworkIds("P-E", 2)).toEqual([]);
    expect(instructionArtworkIds("P-E", 3)).toEqual([]);
    expect(instructionArtworkIds("W-D", 3)).toEqual([]);
    expect(instructionArtworkIds("S-C", 3)).toEqual([]); // Do not substitute a seated salam into standing funeral prayer.
  });
  it("does not repeat added photos within a lesson, including aliases and earlier placements", () => {
    for (const [id, steps] of Object.entries(coverage.lessons)) {
      const lesson = curriculum.lessons.find((l) => l.id === id)!;
      const used = new Set<string>();
      for (let i = 0; i < lesson.steps.length; i++) {
        const prior =
          (part2.lessons as Record<string, Record<number, string[]>>)[id]?.[i] ??
          (additions.lessons as Record<string, Record<number, string[]>>)[id]?.[i] ??
          (base.lessons as Record<string, string[][]>)[id]?.[i] ??
          [];
        for (const key of prior) used.add(readerArtworks[key]!.path);
      }
      for (const ids of Object.values(steps))
        for (const key of ids) {
          const path = readerArtworks[key]!.path;
          expect(used.has(path), `${id}: repeated ${key}`).toBe(false);
          used.add(path);
        }
    }
  });
});
