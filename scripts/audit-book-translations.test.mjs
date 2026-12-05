import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { assertSemanticReview, buildTranslationAudit, translationAuditPath } from "./audit-book-translations.mjs";
import { resolveEnglishEdition } from "./english-book-editions.mjs";

describe("book translation source coverage", () => {
  it("accounts for every edition without counting samples or another edition as a complete translation", async () => {
    const audit = await buildTranslationAudit();
    expect(JSON.parse(fs.readFileSync(translationAuditPath, "utf8"))).toEqual(audit);
    expect(audit.books.map((book) => book.units.length)).toEqual([64, 16, 137, 138]);
    expect(audit.summary).toEqual({
      originalPages: 339,
      arabicEditions: 4,
      arabicReadingUnits: 355,
      citationOccurrences: 855,
      completeEnglishEditionDraftUnits: 16,
      fullSourceEnglishDraftUnits: 138,
      otherOriginalEnglishDraftUnits: 201,
      unitsWithoutCompleteUnitDraft: 0,
      unitsInIncompleteEnglishEditions: 0,
      englishQuranPairsVerified: 257,
      independentlyAcceptedBooks: 0,
    });
    const full = audit.books.find((book) => book.id === "dalil-al-mutamir-full");
    expect(full.units.filter((unit) => unit.english.status === "missing-complete-unit-translation")).toHaveLength(0);
    expect(
      full.units.filter((unit) => unit.english.status === "complete-unit-in-source-draft-not-activated"),
    ).toHaveLength(138);
    expect(full.units.filter((unit) => unit.english.scopedSourceComparison)).toHaveLength(19);
    expect(audit.books.every((book) => book.independentReview === "pending")).toBe(true);
  });

  it("rejects changed Arabic/English, duplicate pages, missing pages and invented finding bindings", async () => {
    const draft = { sourcePage: 1, blocks: [{ text: "Exact draft" }] };
    // Deliberately wrong English fingerprint must be rejected even if Arabic is unchanged.
    const review = {
      findings: [],
      pages: [
        { sourcePage: 1, sourceArabicSha256: "a", englishPageSha256: "wrong", comparison: "Compared", findingIds: [] },
      ],
    };
    const english = { pages: [{ sourcePage: 1, sourceSha256: "a" }] };
    expect(() => assertSemanticReview(review, english, { pages: [draft] })).toThrow(/Stale/);
    expect(() => assertSemanticReview({ findings: [], pages: [] }, english, { pages: [draft] })).toThrow(/Missing/);
    const recorded = JSON.parse(
      fs.readFileSync("docs/learning/audit/english-umrah-semantic-review-2026-11-30.json", "utf8"),
    );
    expect(new Set(recorded.pages.map((page) => page.sourcePage)).size).toBe(16);
    expect(recorded.pages.every((page) => /^[a-f0-9]{64}$/.test(page.englishPageSha256))).toBe(true);
    const authoring = JSON.parse(fs.readFileSync("docs/learning/english-umrah.json", "utf8"));
    const resolved = await resolveEnglishEdition("english-umrah.json");
    expect(() => assertSemanticReview(recorded, resolved, authoring)).not.toThrow();
    for (const mutation of [
      (copy) => {
        copy.pages[0].sourceArabicSha256 = "changed";
      },
      (copy) => {
        copy.pages.push(copy.pages[0]);
      },
      (copy) => {
        copy.pages[0].findingIds.push("unknown-finding");
      },
    ]) {
      const copy = globalThis.structuredClone(recorded);
      mutation(copy);
      expect(() => assertSemanticReview(copy, resolved, authoring)).toThrow(/Stale/);
    }
  });
});
