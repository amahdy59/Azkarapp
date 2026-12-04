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
  verifyPrimaryAlternatives,
  verifyEditorialPunctuation,
  verifyEditorialQualification,
} from "./prepare-learning-source-notes.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const hash = (value) => createHash("sha256").update(value).digest("hex");

it("keeps the Abu Dawud 873 narrator distinct from the adjacent Hudhayfah report", () => {
  const source = read("docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json")["abudawud:873"];
  expect(source.arabicWithChain).toContain("عَوْفِ بْنِ مَالِكٍ");
  const note = read("docs/learning/additional-source-notes-authoring.json").findings.find(
    (finding) => finding.id === "majesty-bowing-abu-dawud-identity",
  );
  expect(note.explanation.ar).toContain("عوف بن مالك");
  expect(note.explanation.en).toContain("Awf ibn Malik");
  const edits = read("src/app/learning/readingCorrections.json").changes.filter(
    (edit) => edit.sourceNoteId === note.id,
  );
  expect(edits).toHaveLength(2);
  for (const edit of edits) {
    expect(edit.after).toContain("عوف بن مالك");
    expect(edit.after).not.toContain("حذيفة");
  }
  const english = read("docs/learning/source-editions/english-reading-corrections.json").changes.filter((edit) =>
    edit.arabicCorrectionIds.includes(note.id),
  );
  expect(english).toHaveLength(2);
  for (const edit of english) expect(edit.explanation).toContain("Awf ibn Malik");
});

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
  expect(result.notes).toHaveLength(143);
  expect(new Set(result.notes.map((note) => note.id)).size).toBe(143);
  expect(result.notes.reduce((sum, note) => sum + note.bindings.length, 0)).toBe(193);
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
  const night = result.notes.find((note) => note.id === "night-waking-sequence-context");
  expect(night.references.map((reference) => reference.url)).toEqual([
    "https://sunnah.com/nasai:1617",
    "https://sunnah.com/nasai:5535",
    "https://sunnah.com/abudawud:5085",
  ]);
  expect(night.explanation.en).toContain("does not prescribe ten repetitions of the final prayer");
  expect(
    result.notes
      .find((note) => note.id === "purification-intact-muslim-route")
      .bindings.map((binding) => binding.unitId),
  ).toEqual(["p-14", "p-54"]);
  expect(result.notes.find((note) => note.id === "fear-ruler-ibn-abbas-attribution").references[0].url).toBe(
    "https://sunnah.com/adab:708",
  );
});

it("repairs quotation boundaries without changing words, vowel marks, symbols or counts", () => {
  const edits = read("src/app/learning/readingCorrections.json").changes.filter((edit) => edit.editorialPunctuation);
  expect(edits.map((edit) => edit.id)).toEqual([
    "ibn-abbas-stray-quotation-mark",
    "night-waking-quotation-boundaries",
    "wird-repentance-quotation-close/citation",
    "wird-wind-quotation-close/citation",
    "umrah-travel-quotation-open/citation",
  ]);
  for (const edit of edits) expect(() => verifyEditorialPunctuation(edit.before, edit.after)).not.toThrow();
  const night = edits.find((edit) => edit.id === "night-waking-quotation-boundaries");
  expect((night.after.match(/«/gu) ?? []).length).toBe(2);
  expect((night.after.match(/»/gu) ?? []).length).toBe(2);
  for (const [before, after] of [
    ["لا تفعل", "لاتفعل"],
    ["إِنِّي", "إِنَّي"],
    ["ثلاثًا", "عشرًا"],
    ["٣", "٤"],
    ["١٠%", "١٠"],
  ])
    expect(() => verifyEditorialPunctuation(before, after)).toThrow(/changed words/);
});

it("keeps the Umrah guidance alternatives bound to separate exact Muslim routes", () => {
  const sources = new Map(
    read("docs/learning/audit/primary-source-snapshots-2026-11-29.json").records.map((s) => [s.id, s]),
  );
  const edit = read("src/app/learning/readingCorrections.json").changes.find(
    (change) => change.id === "umrah-guidance-distinct-muslim-forms",
  );
  expect(() => verifyPrimaryAlternatives(sources, edit.sourceIds, edit)).not.toThrow();
  for (const mutate of [
    (copy) => {
      copy.sourceAlternatives[1].text += " دائما";
    },
    (copy) => {
      copy.sourceAlternatives.reverse();
    },
    (copy) => {
      copy.sourceAlternatives[1].sourceArabicSha256 = "changed";
    },
    (copy) => {
      copy.sourceIds.pop();
    },
    (copy) => {
      copy.after = "تغيير خارج الاقتباس " + copy.after;
    },
  ]) {
    const copy = globalThis.structuredClone(edit);
    mutate(copy);
    expect(() => verifyPrimaryAlternatives(sources, edit.sourceIds, copy)).toThrow();
  }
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

it("binds editorial qualifications to primary evidence and rejects unverified quotations", () => {
  const primary = new Map([
    ...Object.entries(read("docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json")),
    ...[
      "docs/learning/audit/primary-source-snapshots-2026-11-29.json",
      "docs/learning/audit/supplementary-primary-sources-2026-11-29.json",
    ].flatMap((file) => read(file).records.map((source) => [source.id, source])),
  ]);
  const edits = read("src/app/learning/readingCorrections.json").changes.filter(
    (change) => change.editorialQualification,
  );
  expect(edits.map((edit) => edit.id)).toEqual([
    "umrah-beard-consensus-attribution/citation",
    "umrah-music-excerpt-and-consensus/citation",
    "wird-witness-route-reward/citation",
    "wird-thanksgiving-intact-route/citation",
    "wird-ruqyah-aishah-attribution/citation",
    "umrah-delegation-intact-route/citation",
    "umrah-pardon-ibnmajah-reference/citation",
    "umrah-sayyid-istighfar-restore-laka/citation",
    "umrah-trials-preserve-bukhari-6368/citation",
    "umrah-appendix-tahlil-identified-tirmidhi-route/citation",
    "umrah-appendix-qunut-intact-witr-route/citation",
    "umrah-appendix-sorrow-intact-ahmad-primary/citation",
    "umrah-appendix-blameworthy-traits-intact-hakim/citation",
    "umrah-appendix-good-deeds-intact-tirmidhi-wording/citation",
    "umrah-appendix-islam-protection-intact-hakim/citation",
    "umrah-appendix-refuge-preserve-muslim-wording/citation",
    "umrah-appendix-wellbeing-intact-ibn-majah-route/citation",
    "umrah-appendix-umrah-khayr-masalah-restore-li/citation",
    "umrah-appendix-umrah-alim-ghayb-restore-min/citation",
    "umrah-appendix-umrah-united-hearts-intact-abudawud/citation",
    "umrah-appendix-umrah-iqsim-intact-tirmidhi/citation",
    "umrah-appendix-umrah-short-tahlil-bukhari/citation",
    "umrah-appendix-praise-requests-separate-dialogue/wording/citation",
    "umrah-appendix-praise-requests-separate-dialogue/citation",
    "umrah-appendix-mukhtar-greatest-name-exact-tirmidhi-reference/citation",
    "umrah-appendix-greatest-name-intact-abu-dawud/citation",
    "umrah-appendix-umrah-love-prayer-named-assessments/citation",
    "umrah-appendix-hardship-refuge-narrator-caution/wording/citation",
    "umrah-appendix-hardship-refuge-narrator-caution/citation",
    "umrah-appendix-umrah-rushd-named-assessments/citation",
    "umrah-appendix-umrah-knowledge-excerpt-named-assessments/citation",
    "umrah-appendix-umrah-istighfar-named-assessments/citation",
    "umrah-appendix-ibn-masud-approved-personal-prayer/wording/citation",
    "umrah-appendix-ibn-masud-approved-personal-prayer/citation",
    "mukhtar-introduction-honoured-dua-narrator/citation",
    "mukhtar-safa-three-remembrances/citation",
    "wird-forgiveness-compiler-recommendation/citation",
    "wird-funeral-servant-critical-assessments/citation",
    "wird-tenfold-bukhari-wording/citation",
  ]);
  for (const edit of edits) {
    expect(() => verifyEditorialQualification(primary, edit.sourceIds, edit)).not.toThrow();
    for (const mutate of [
      (copy) => {
        copy.editorialQualification.sourceEvidence[0].sourceArabicSha256 = "changed";
      },
      (copy) => {
        copy.editorialQualification.sourceEvidence.pop();
      },
      (copy) => {
        copy.after += " «نص غير موثق»";
      },
      (copy) => {
        if (copy.editorialQualification.quotationReadings.length)
          copy.editorialQualification.quotationReadings[0].text += " دائما";
        else copy.editorialQualification.quotationReadings.push({ sourceId: copy.sourceIds[0], text: "غير موثق" });
      },
      (copy) => {
        copy.after = copy.after.includes("«") ? copy.after.replace("«", "«زيادة ") : copy.after + " «زيادة»";
      },
    ]) {
      const copy = globalThis.structuredClone(edit);
      mutate(copy);
      expect(() => verifyEditorialQualification(primary, edit.sourceIds, copy)).toThrow();
    }
  }
  expect(edits[1].after).toContain("وَالْخَمْرَ وَالْمَعَازِفَ");
  expect(edits[1].after).toContain("البخاري ٩٥٢");
});

it("allows attribution-only qualification to preserve a printed quotation without silently revocalizing it", () => {
  const edit = read("src/app/learning/readingCorrections.json").changes.find(
    (change) => change.id === "wird-funeral-servant-critical-assessments/citation",
  );
  const sources = new Map(
    read("docs/learning/audit/supplementary-primary-sources-2026-11-29.json").records.map((s) => [s.id, s]),
  );
  expect(() => verifyEditorialQualification(sources, edit.sourceIds, edit)).not.toThrow();
  expect(edit.after.match(/«([^»]+)»/u)[1]).toBe(edit.before.match(/«([^»]+)»/u)[1]);
  for (const mutate of [
    (copy) => (copy.editorialQualification.quotationReadings[0].preservedTextSha256 = "changed"),
    (copy) => (copy.editorialQualification.quotationReadings[0].sourceExcerpt += " زيادة"),
    (copy) => (copy.before = copy.before.replace("اللَّهُمَّ", "اللَّهُمَّ زيادة")),
    (copy) => {
      const reading = copy.editorialQualification.quotationReadings[0];
      copy.after = copy.after.replace(reading.text, reading.sourceExcerpt);
      reading.text = reading.sourceExcerpt;
    },
  ]) {
    const copy = globalThis.structuredClone(edit);
    mutate(copy);
    expect(() => verifyEditorialQualification(sources, edit.sourceIds, copy)).toThrow();
  }
});

it("keeps Wird morning/evening rewards and the ruqyah narrator bound to their own primary routes", () => {
  const edits = read("src/app/learning/readingCorrections.json").changes;
  const witness = edits.find((edit) => edit.id === "wird-witness-route-reward/citation");
  expect(witness.after).toContain("ضعّف الألباني إسناده");
  expect(witness.after).toContain("دون تفصيل النصف وثلاثة الأرباع");
  const thanksgiving = edits.find((edit) => edit.id === "wird-thanksgiving-intact-route");
  const registry = read("docs/learning/audit/supplementary-primary-sources-2026-11-29.json").records;
  const source = registry.find((entry) => entry.id === "abudawud:5073");
  expect(source.arabicWithChain).toContain(thanksgiving.sourceSpan.replacement);
  expect(thanksgiving.sourceSpan.replacement).not.toContain("أو بأحد");
  expect(thanksgiving.sourceSpan.replacement).toContain("يُمْسِي");
  const attribution = edits.find((edit) => edit.id === "wird-ruqyah-aishah-attribution/citation");
  expect(attribution.after).toContain("عُرْوَةَ عَنْهَا رَضِيَ اللَّهُ عَنْهَا");
  expect(attribution.after).not.toContain("عَنْهَا ﷺ");
  expect(attribution.editorialQualification.quotationReadings.map((reading) => reading.sourceId)).toEqual([
    "bukhari:5675",
    "bukhari:5744",
  ]);
});

it("separates the Umrah delegation wording and named grading from the distinct Nasai report", () => {
  const edits = read("src/app/learning/readingCorrections.json").changes;
  const correction = edits.find((edit) => edit.id === "umrah-delegation-intact-route/citation");
  expect(correction.sourceIds).toEqual(["ibnmajah:2892", "nasai:2625"]);
  expect(correction.after).toContain("ضعّفه الألباني");
  expect(correction.after).toContain("دار السلام");
  expect(correction.after).toContain("ولا تتضمن جملتي الدعاء والاستغفار");
  const primary = read("docs/learning/audit/supplementary-primary-sources-2026-11-29.json").records;
  expect(primary.find((s) => s.id === "ibnmajah:2892").namedAssessments.map((a) => a.assessment)).toEqual([
    "Hasan",
    "Daif",
  ]);
  expect(primary.find((s) => s.id === "nasai:2625").arabicWithChain).not.toContain("اسْتَغْفَرُوهُ");
  const opening = edits.find((edit) => edit.id === "umrah-travel-quotation-open/citation");
  expect(opening.after).toBe(opening.before + " «");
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
