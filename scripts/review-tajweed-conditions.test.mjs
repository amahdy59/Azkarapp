import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { buildReferenceReview, inspectNecessaryConditions, REVIEW_CHECKS } from "./review-tajweed-conditions.mjs";
import { editionDigest, TAJWEED_CANDIDATE_COMMIT } from "./audit-tajweed-source.mjs";

// Plumbing fixtures only: these strings are not scripture or recitation examples.
function fixture() {
  const ayahs = { "1:1": "one two" };
  return {
    edition: { riwayah: "hafs-an-asim", ayahs },
    corpus: {
      version: "fixture",
      riwayah: "hafs-an-asim",
      categories: [{ id: "category" }],
      hukums: [{ id: "hukum", category: "category" }],
      rules: [{ id: "synthetic-rule", hukum: "hukum", status: "stable" }],
    },
    annotations: {
      corpusVersion: "fixture",
      riwayah: "hafs-an-asim",
      edition: { sha256: editionDigest(ayahs) },
      ruleIds: ["synthetic-rule"],
      spans: { "1:1": [[0, 3, 0]] },
    },
    matrix: {
      candidateCommit: TAJWEED_CANDIDATE_COMMIT,
      references: [{ id: "source" }],
      categoryReviews: {
        category: { assessment: "principle-compared", references: [{ source: "source", locator: "fixture section" }] },
      },
      hukumOverrides: {},
    },
  };
}

describe("primary-reference comparison boundaries", () => {
  it("never promotes a cited principle or clean occurrence inventory into runtime/content approval", () => {
    const result = buildReferenceReview(fixture());
    expect(result.runtimeApproved).toBe(false);
    expect(result.scholarlyCertification).toBe(false);
    expect(result.ruleReviews[0]).toMatchObject({ occurrenceApproval: "not-established", runtimeApproved: false });
    expect(result.counts).toMatchObject({ rules: 1, inventoriedSpans: 1, necessaryCheckIssues: 0 });
  });

  it.each([
    ["different text", (v) => (v.edition.ayahs["1:1"] = "changed"), "Exact edition mismatch"],
    ["different corpus", (v) => (v.corpus.version = "other"), "Corpus version mismatch"],
    ["other riwayah", (v) => (v.edition.riwayah = "other"), "Unsupported riwayah"],
    ["unbound matrix", (v) => (v.matrix.candidateCommit = "main"), "Review matrix edition changed"],
    ["missing category review", (v) => delete v.matrix.categoryReviews.category, "Review category gap"],
    ["unknown source", (v) => (v.matrix.references[0].id = "other"), "Unknown source or empty locator"],
    [
      "missing locator",
      (v) => (v.matrix.categoryReviews.category.references[0].locator = ""),
      "Unknown source or empty locator",
    ],
    ["invented approval", (v) => (v.matrix.categoryReviews.category.assessment = "approved"), "Unknown assessment"],
    ["unknown override", (v) => (v.matrix.hukumOverrides.unknown = {}), "Unknown hukum override"],
    ["new unexamined flagged rule", (v) => (v.corpus.rules[0].needsReview = true), "Flagged rule lacks"],
    ["unknown annotation rule", (v) => (v.annotations.ruleIds[0] = "other"), "Unknown annotation rule"],
    ["unknown occurrence key", (v) => (v.annotations.spans["9:0"] = []), "Unknown occurrence ayah"],
  ])("refuses %s", (_name, mutate, message) => {
    const value = fixture();
    mutate(value);
    expect(() => buildReferenceReview(value)).toThrow(message);
  });

  it("retains a narrower partial source assessment rather than inheriting family-level support", () => {
    const value = fixture();
    value.matrix.hukumOverrides.hukum = { assessment: "partial-reference" };
    expect(buildReferenceReview(value).ruleReviews[0].sourceAssessment).toBe("partial-reference");
  });

  it("checks exact code points and word context while keeping semantic exceptions outside its claim", () => {
    const text = String.fromCodePoint(0x0648, 0x0653, 0x20, 0x0623);
    const span = [0, 4, 0, 0, 2];
    expect(inspectNecessaryConditions(text, span, REVIEW_CHECKS["madd-munfasil.2"])).toEqual([]);
    expect(inspectNecessaryConditions(text, span, REVIEW_CHECKS["madd-muttasil.2"])).toContain(
      "match-word-boundary-differs",
    );
    expect(inspectNecessaryConditions(text, span, REVIEW_CHECKS["madd-munfasil.4"])).toContain(
      "expected-focus-codepoint-absent",
    );
    const missingHamza = String.fromCodePoint(0x0648, 0x0653, 0x20, 0x0061);
    expect(inspectNecessaryConditions(missingHamza, span, REVIEW_CHECKS["madd-munfasil.2"])).toContain(
      "expected-following-codepoint-absent",
    );
  });

  it("rejects code-point/focus bounds even when an astral character permits a longer UTF-16 offset", () => {
    const text = String.fromCodePoint(0x1f600, 0x0061);
    expect(() => inspectNecessaryConditions(text, [0, 3, 0], { focus: [0x0061] })).toThrow("Span outside");
    expect(() => inspectNecessaryConditions(text, [0, 2, 0, 1, 3], { focus: [0x0061] })).toThrow("Invalid focus");
  });

  it("keeps the installed review inventory traceable, complete and explicitly unapproved", async () => {
    const root = "docs/external-sources/tajweed-phase2";
    const matrix = JSON.parse(await readFile(`${root}/primary-reference-matrix-2026-12-04.json`, "utf8"));
    const review = JSON.parse(await readFile(`${root}/primary-rule-review-2026-12-04.json`, "utf8"));
    const findings = JSON.parse(await readFile(`${root}/reference-findings-2026-12-04.json`, "utf8"));
    expect(review.matrixSha256).toBe(
      createHash("sha256")
        .update(await readFile(`${root}/primary-reference-matrix-2026-12-04.json`))
        .digest("hex"),
    );
    expect(review.ruleReviews).toHaveLength(review.counts.rules);
    expect(new Set(review.ruleReviews.map((item) => item.hukumId)).size).toBe(review.counts.hukums);
    const populated = new Set(review.ruleReviews.map((item) => item.categoryId));
    expect(populated.size).toBe(review.counts.categoriesWithRules);
    expect(review.categoriesWithoutRules.every((id) => !populated.has(id))).toBe(true);
    expect([...populated, ...review.categoriesWithoutRules].sort()).toEqual(Object.keys(matrix.categoryReviews).sort());
    expect(
      review.ruleReviews.every(
        (item) => item.runtimeApproved === false && item.occurrenceApproval === "not-established",
      ),
    ).toBe(true);
    expect(
      review.ruleReviews
        .filter((item) => item.upstreamNeedsReview || item.upstreamStatus === "disputed")
        .every((item) => item.selectedNecessaryChecks),
    ).toBe(true);
    expect(review.ruleReviews.reduce((sum, item) => sum + item.occurrenceCount, 0)).toBe(
      review.counts.inventoriedSpans,
    );
    const sources = new Set(matrix.references.map((item) => item.id));
    const rules = new Set(review.ruleReviews.map((item) => item.ruleId));
    const hukums = new Set(review.ruleReviews.map((item) => item.hukumId));
    expect(findings.runtimeApproved).toBe(false);
    expect(new Set(findings.findings.map((item) => item.id)).size).toBe(findings.findings.length);
    for (const finding of findings.findings) {
      expect(finding.reviewNote.ar.trim().length).toBeGreaterThan(0);
      expect(finding.reviewNote.en.trim().length).toBeGreaterThan(0);
      expect(finding.referenceLocators.every((ref) => sources.has(ref.source) && ref.locator)).toBe(true);
      expect(finding.ruleIds.every((id) => rules.has(id))).toBe(true);
      expect((finding.hukumIds ?? []).every((id) => hukums.has(id))).toBe(true);
    }
  });
});
