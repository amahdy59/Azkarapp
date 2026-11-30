import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { expect, it } from "vitest";
import { decodeLearningEditorialData } from "../src/app/learning/editorialCodec.ts";
import {
  buildLearningSourceNotes,
  primaryArabicExcerpt,
  correctionReading,
  sourceNotesPath,
  sourceNotesEvidencePath,
  readingCorrectionsRuntimePath,
  editorialDataRuntimePath,
  verifyPrimaryReadingReplacement,
} from "./prepare-learning-source-notes.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const hash = (value) => createHash("sha256").update(value).digest("hex");

it("applies the authorized findings and continued corrections with references and exact primary Arabic", () => {
  const result = buildLearningSourceNotes();
  expect(read(sourceNotesPath)).toEqual(result.notes);
  expect(read(sourceNotesEvidencePath)).toEqual(result.evidence);
  expect(read(readingCorrectionsRuntimePath)).toEqual(result.corrections);
  expect(decodeLearningEditorialData(gunzipSync(fs.readFileSync(editorialDataRuntimePath)))).toEqual({
    notes: result.notes,
    corrections: {
      resources: result.corrections.resources.map(([id, digest, edits]) => [
        id,
        digest,
        edits.map(([unit, path, words, ...tail]) => [
          unit,
          path,
          words.map((index) => result.corrections.words[index]).join(" "),
          ...tail,
        ]),
      ]),
    },
  });
  const expanded = result.corrections.resources.flatMap(([resourceId, packSha256, edits]) =>
    edits.map(([unitId, nodePath, words, after, sourceNoteIndex]) => {
      const before = words.map((index) => result.corrections.words[index]).join(" ");
      return {
        resourceId,
        packSha256,
        unitId,
        nodePath,
        before,
        after: Array.isArray(after)
          ? before.slice(0, after[0]) + after[2] + before.slice(before.length - after[1])
          : (after ?? result.notes[sourceNoteIndex].reading),
      };
    }),
  );
  const authored = read("src/app/learning/readingCorrections.json").changes.map(
    ({ resourceId, packSha256, unitId, nodePath, before, after }) => ({
      resourceId,
      packSha256,
      unitId,
      nodePath,
      before,
      after,
    }),
  );
  expect(expanded).toEqual(
    [...authored].sort(
      (a, b) =>
        result.corrections.resources.findIndex(([id]) => id === a.resourceId) -
        result.corrections.resources.findIndex(([id]) => id === b.resourceId),
    ),
  );
  expect(result.notes).toHaveLength(105);
  expect(new Set(result.notes.map((note) => note.id)).size).toBe(105);
  expect(result.notes.reduce((sum, note) => sum + note.bindings.length, 0)).toBe(140);
  for (const note of result.notes)
    expect(new Set(note.bindings.map((binding) => `${binding.resourceId}:${binding.unitId}`)).size).toBe(
      note.bindings.length,
    );
  for (const input of result.evidence.inputs) expect(hash(fs.readFileSync(input.file))).toBe(input.sha256);
  const primary = new Map(Object.entries(read("docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json")));
  read("docs/learning/audit/primary-source-snapshots-2026-11-29.json").records.forEach((source) =>
    primary.set(source.id, source),
  );
  read("docs/learning/audit/supplementary-primary-sources-2026-11-29.json").records.forEach((source) =>
    primary.set(source.id, source),
  );
  read("docs/learning/audit/original-source-excerpts-2026-11-30.json").records.forEach((source) =>
    primary.set(source.id, { ...source, arabicWithChain: source.text }),
  );
  for (const note of result.notes) {
    expect(note.references.length).toBeGreaterThan(0);
    expect(
      note.references.every(
        (reference) => reference.url.startsWith("https://") && reference.collection.ar && reference.collection.en,
      ),
    ).toBe(true);
    expect(note.explanation.ar).toBeTruthy();
    expect(note.explanation.en).toBeTruthy();
    const evidence = result.evidence.notes.find((entry) => entry.id === note.id);
    expect(evidence.originalTextChanged).toBe(false);
    expect(evidence.independentReview).toBe("not-claimed");
    if (note.reading) expect(primary.get(evidence.primarySourceId).arabicWithChain).toContain(note.reading);
  }
  const distress = result.notes.find((note) => note.id === "wird-distress-greatness");
  const closing = result.notes.filter((note) => note.id.startsWith("wird-back-cover-"));
  expect(closing).toHaveLength(3);
  expect(closing.map((note) => note.reading).join(" ")).toContain("وأرفعها");
  expect(closing.every((note) => note.references[0].url.endsWith(".pdf#page=137"))).toBe(true);
  expect(closing.every((note) => note.explanation.en.includes("not a prophetic report"))).toBe(true);
  expect(distress.reading).toContain("الْعَظِيمُ الْحَلِيمُ");
  expect(distress.bindings.map((binding) => binding.unitId)).toEqual(["p-113", "p-114"]);
  const counts = result.notes.find((note) => note.id === "separate-count-evidence");
  expect(counts.reading).toBeNull();
  expect(counts.bindings.map((binding) => binding.unitId)).toEqual(["p-52", "p-54", "p-56"]);
  expect(
    result.notes
      .find((note) => note.id === "purification-intact-muslim-route")
      .bindings.map((binding) => binding.unitId),
  ).toEqual(["p-14", "p-54"]);
  expect(result.notes.find((note) => note.id === "fear-ruler-ibn-abbas-attribution").references[0].url).toBe(
    "https://sunnah.com/adab:708",
  );
});

it("preserves explanatory context exactly while validating only the primary reading inside it", () => {
  const edit = {
    before: "Face the direction: «short».",
    after: "Face the direction: «complete primary wording».",
    preserveContext: { prefix: "Face the direction: «", suffix: "»." },
  };
  expect(correctionReading(edit)).toBe("complete primary wording");
  expect(() => correctionReading({ ...edit, after: "Invented direction: «complete primary wording»." })).toThrow(
    /context/,
  );
  expect(() => correctionReading({ ...edit, before: "Different old context" })).toThrow(/context/);
  expect(() => correctionReading({ ...edit, preserveContext: { prefix: "", suffix: "" } })).toThrow(/context/);
  expect(correctionReading({ after: "unchanged direct reading" })).toBe("unchanged direct reading");
});

it("rejects edited, reordered or invented preferred text and retains source vocalization", () => {
  const source = "قال: اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي ثم قال";
  expect(primaryArabicExcerpt(source, "اللهم اهدني وسددني")).toBe("اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي");
  expect(() => primaryArabicExcerpt(source, "اللهم سددني واهدني")).toThrow(/complete sequence/);
  expect(() => primaryArabicExcerpt(source, "اللهم اهدني دائما وسددني")).toThrow(/complete sequence/);
  expect(() => primaryArabicExcerpt(source, "اللهم اهدني")).toThrow(/too short/);
});

it("retains commentary and reference text around an exact primary quotation replacement", () => {
  const source = "قال: اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي ثم قال";
  const replacement = primaryArabicExcerpt(source, "اللهم اهدني وسددني");
  const before = "تقديم المصنف: «نص قديم» [المصدر].";
  const start = before.indexOf("نص قديم");
  const end = start + "نص قديم".length;
  const edit = {
    before,
    after: before.slice(0, start) + replacement + before.slice(end),
    sourceSpan: { start, end, before: "نص قديم", replacement },
  };
  expect(() => verifyPrimaryReadingReplacement(source, replacement, edit)).not.toThrow();
  expect(() => verifyPrimaryReadingReplacement(source, replacement, { ...edit, after: replacement })).toThrow(
    /surrounding commentary/,
  );
  expect(() =>
    verifyPrimaryReadingReplacement(source, replacement, { ...edit, sourceSpan: { ...edit.sourceSpan, start: -1 } }),
  ).toThrow();
  expect(() =>
    verifyPrimaryReadingReplacement(source, replacement, {
      ...edit,
      sourceSpan: { ...edit.sourceSpan, replacement: "اللهم دائما اهدني وسددني" },
    }),
  ).toThrow(/complete sequence/);
});
