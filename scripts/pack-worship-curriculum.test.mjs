/* global structuredClone */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { curriculumRuntimePath, curriculumLedgerPath, projectWorshipCurriculum } from "./pack-worship-curriculum.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const manuscript = read("docs/learning/curriculum/manuscript-2026-12-02.json");
const diagrams = read("docs/learning/curriculum/graphics/teaching-diagrams.json");
const hash = (value) => createHash("sha256").update(value).digest("hex");

describe("source-bound native worship curriculum", () => {
  it("reproduces all bilingual instructions, practice, fiqh and sacred bytes from the validated manuscript", () => {
    const projected = projectWorshipCurriculum(manuscript, diagrams);
    expect(projected).toEqual(read(curriculumRuntimePath));
    expect(projected.lessons.filter((l) => l.guide === "wudu")).toHaveLength(10);
    expect(projected.lessons.filter((l) => l.guide === "prayer")).toHaveLength(27);
    for (const lesson of projected.lessons) {
      const source = manuscript.lessons.find((l) => l.id === lesson.id);
      expect(lesson.steps).toEqual(source.steps);
      expect(lesson.fiqh).toEqual(source.fiqh);
      expect(lesson.practice).toEqual(source.practice);
      expect(lesson.recitations.every((id) => projected.cards.some((c) => c.id === id))).toBe(true);
    }
    for (const card of projected.cards)
      expect(card.arabic).toBe(manuscript.recitationCards.find((c) => c.id === card.id).arabic);
    expect(projected.reviewOnly).toBe(true);
    expect(projected.independentAcceptance).toBe(false);
  });
  it("binds all 139 evidence dispositions to exact source inputs without inventing consensus or independent acceptance", () => {
    const ledger = read(curriculumLedgerPath);
    expect(ledger.instructions).toHaveLength(139);
    expect(new Set(ledger.instructions.map((s) => s.id)).size).toBe(139);
    expect(ledger.consensusClaimsAdded).toBe(0);
    expect(ledger.inputs.some((input) => input.file === "src/app/learning/worshipPresentation.json")).toBe(true);
    for (const input of ledger.inputs) expect(hash(fs.readFileSync(input.file))).toBe(input.sha256);
    for (const row of ledger.instructions) {
      const i = Number(row.id.split(":")[1]) - 1;
      const instruction = manuscript.lessons.find((l) => l.id === row.lessonId).steps[i];
      expect(row.textSha256).toBe(hash(JSON.stringify(instruction.text)));
      expect(row.sourceIds).toEqual(instruction.sources);
      expect(row.independentAcceptance).toBe(false);
    }
    expect(ledger.runtimeSha256).toBe(hash(JSON.stringify(read(curriculumRuntimePath))));
  });
  it("rejects a changed instruction, missing source and modified recitation before creating runtime teaching", () => {
    for (const mutate of [
      (m) => {
        m.lessons[0].steps[0].text.en += " extra instruction";
      },
      (m) => {
        m.lessons[0].steps[0].sources.push("unverified-source");
      },
      (m) => {
        m.recitationCards[0].arabic += " extra";
      },
    ]) {
      const altered = structuredClone(manuscript);
      mutate(altered);
      expect(() => projectWorshipCurriculum(altered, diagrams)).toThrow();
    }
  });
});
