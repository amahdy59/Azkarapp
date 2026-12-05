/** Review observations only: no replacement annotation engine or product approval. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { editionDigest, TAJWEED_CANDIDATE_COMMIT, TAJWEED_CANDIDATE_FILES } from "./audit-tajweed-source.mjs";

const alif = [0x0627, 0x0649, 0x0670];
const waw = [0x0648];
const yaa = [0x064a];
const hamza = [0x0621, 0x0623, 0x0625, 0x0624, 0x0626, 0x0654, 0x0655];
export const REVIEW_CHECKS = {
  "madd-muttasil.2": { focus: waw, after: hamza, separator: false },
  "madd-muttasil.3": { focus: yaa, after: hamza, separator: false },
  "madd-munfasil.1": { focus: alif, after: hamza, separator: true },
  "madd-munfasil.2": { focus: waw, after: hamza, separator: true },
  "madd-munfasil.3": { focus: waw, after: hamza, separator: true },
  "madd-munfasil.4": { focus: yaa, after: hamza, separator: true },
  "qalqalah-sughra.1": { focus: [0x0642, 0x0637, 0x0628, 0x062c, 0x062f] },
  "qalqalah-mutatarrifa.1": { focus: [0x0642, 0x0637, 0x0628, 0x062c, 0x062f] },
  "qalqalah-kubra.1": { focus: [0x0642, 0x0637, 0x0628, 0x062c, 0x062f] },
  "madd-lazim-kalimi-muthaqqal.1": { focus: alif, after: [0x0651], separator: false },
  "madd-lazim-kalimi-muthaqqal.2": { focus: waw, after: [0x0651], separator: false },
  "madd-lazim-kalimi-muthaqqal.3": { focus: yaa, after: [0x0651], separator: false },
  "madd-lazim-kalimi-mukhaffaf.1": { focus: alif },
  "madd-lazim-harfi.1": { focus: [0x0644, 0x0645, 0x0633, 0x0635, 0x0639, 0x0642, 0x0643, 0x0646] },
  "madd-arid-lissukoon.1": { focus: alif },
  "madd-arid-lissukoon.2": { focus: waw },
  "madd-arid-lissukoon.3": { focus: yaa },
  "madd-arid-lissukoon.4": { focus: [0x06e5] },
};

/** Checks only listed code points/boundaries. Passing cannot establish a complete ruling. */
export function inspectNecessaryConditions(text, span, check) {
  const points = Array.from(text);
  assert(Array.isArray(span) && [3, 5].includes(span.length) && span.every(Number.isSafeInteger), "Invalid span");
  const [start, end, , focusStart = start, focusEnd = end] = span;
  assert(start >= 0 && start < end && end <= points.length, "Span outside exact text");
  assert(focusStart >= start && focusStart < focusEnd && focusEnd <= end, "Invalid focus range");
  const contains = (values, from, to) => points.slice(from, to).some((point) => values.includes(point.codePointAt(0)));
  const issues = [];
  if (!contains(check.focus, focusStart, focusEnd)) issues.push("expected-focus-codepoint-absent");
  if (check.after && !contains(check.after, focusEnd, end)) issues.push("expected-following-codepoint-absent");
  if (check.separator !== undefined && /\s/u.test(points.slice(start, end).join("")) !== check.separator)
    issues.push("match-word-boundary-differs");
  return issues;
}

export function buildReferenceReview({ edition, corpus, annotations, matrix }) {
  assert.equal(editionDigest(edition.ayahs), annotations.edition.sha256, "Exact edition mismatch");
  assert.equal(corpus.version, annotations.corpusVersion, "Corpus version mismatch");
  assert.equal(edition.riwayah, "hafs-an-asim", "Unsupported riwayah");
  assert.equal(corpus.riwayah, edition.riwayah, "Corpus riwayah mismatch");
  assert.equal(annotations.riwayah, edition.riwayah, "Annotation riwayah mismatch");
  assert.equal(matrix.candidateCommit, TAJWEED_CANDIDATE_COMMIT, "Review matrix edition changed");
  const sourceIds = new Set(matrix.references.map((source) => source.id));
  assert.equal(sourceIds.size, matrix.references.length, "Duplicate reference");
  const categories = new Map(corpus.categories.map((category) => [category.id, category]));
  const hukums = new Map(corpus.hukums.map((hukum) => [hukum.id, hukum]));
  const rules = new Map(corpus.rules.map((rule) => [rule.id, rule]));
  assert.equal(categories.size, corpus.categories.length, "Duplicate category");
  assert.equal(hukums.size, corpus.hukums.length, "Duplicate hukum");
  assert.equal(rules.size, corpus.rules.length, "Duplicate rule");
  assert.deepEqual(Object.keys(matrix.categoryReviews).sort(), [...categories.keys()].sort(), "Review category gap");
  for (const item of Object.values(matrix.categoryReviews)) {
    assert(["principle-compared", "partial-reference", "unresolved"].includes(item.assessment), "Unknown assessment");
    assert(item.references.length > 0, "Missing source locator");
    for (const ref of item.references)
      assert(sourceIds.has(ref.source) && ref.locator, "Unknown source or empty locator");
  }
  for (const [id, override] of Object.entries(matrix.hukumOverrides)) {
    assert(hukums.has(id), "Unknown hukum override");
    assert(
      ["principle-compared", "partial-reference", "unresolved"].includes(override.assessment),
      "Unknown override assessment",
    );
  }
  assert.equal(new Set(annotations.ruleIds).size, annotations.ruleIds.length, "Duplicate annotation rule id");
  for (const id of annotations.ruleIds) assert(rules.has(id), "Unknown annotation rule");
  const occurrences = new Map([...rules.keys()].map((id) => [id, []]));
  for (const [key, spans] of Object.entries(annotations.spans)) {
    assert(Object.hasOwn(edition.ayahs, key), "Unknown occurrence ayah");
    for (const span of spans) {
      const id = annotations.ruleIds[span[2]];
      assert(occurrences.has(id), "Unknown rule index");
      const issues = REVIEW_CHECKS[id] ? inspectNecessaryConditions(edition.ayahs[key], span, REVIEW_CHECKS[id]) : [];
      occurrences.get(id).push({ key, span, issues });
    }
  }
  const ruleReviews = [...rules.values()].map((rule) => {
    const hukum = hukums.get(rule.hukum);
    assert(hukum && categories.has(hukum.category), "Missing rule hierarchy");
    const review = matrix.categoryReviews[hukum.category];
    const found = occurrences.get(rule.id);
    const flagged = rule.needsReview === true || rule.status === "disputed";
    if (flagged) assert(REVIEW_CHECKS[rule.id], "Flagged rule lacks a necessary-condition specification");
    return {
      ruleId: rule.id,
      hukumId: rule.hukum,
      ruleLabelAr: rule.label?.ar ?? null,
      hukumLabelAr: hukum.label?.ar ?? null,
      categoryId: hukum.category,
      upstreamStatus: rule.status,
      upstreamNeedsReview: rule.needsReview === true,
      sourceAssessment: matrix.hukumOverrides[rule.hukum]?.assessment ?? review.assessment,
      referenceLocators: review.references,
      occurrenceCount: found.length,
      selectedNecessaryChecks: REVIEW_CHECKS[rule.id] ?? null,
      necessaryCheckIssueCount: found.filter((item) => item.issues.length).length,
      samples: flagged ? found.slice(0, 3).map(({ key, span }) => ({ key, span })) : [],
      issueLocations: found.filter((item) => item.issues.length),
      occurrenceApproval: "not-established",
      learnerExplanationApproval: "owner-review-pending",
      runtimeApproved: false,
    };
  });
  return {
    schemaVersion: 1,
    kind: "agent-primary-reference-comparison",
    candidateCommit: TAJWEED_CANDIDATE_COMMIT,
    editionSha256: annotations.edition.sha256,
    corpusVersion: corpus.version,
    runtimeApproved: false,
    ownerReview: "deferred-by-owner",
    scholarlyCertification: false,
    attribution: matrix.attribution,
    categoriesWithoutRules: [...categories.keys()].filter((id) => !ruleReviews.some((item) => item.categoryId === id)),
    counts: {
      categories: categories.size,
      categoriesWithRules: new Set(ruleReviews.map((item) => item.categoryId)).size,
      hukums: hukums.size,
      rules: rules.size,
      inventoriedSpans: ruleReviews.reduce((sum, item) => sum + item.occurrenceCount, 0),
      flaggedRules: ruleReviews.filter((item) => item.upstreamNeedsReview || item.upstreamStatus === "disputed").length,
      selectedNecessaryCheckedSpans: ruleReviews
        .filter((item) => item.selectedNecessaryChecks)
        .reduce((sum, item) => sum + item.occurrenceCount, 0),
      necessaryCheckIssues: ruleReviews.reduce((sum, item) => sum + item.necessaryCheckIssueCount, 0),
    },
    ruleReviews,
  };
}

export async function reviewCandidate(inputDirectory, matrixPath, outputPath) {
  const files = {};
  for (const [path, sha256] of Object.entries(TAJWEED_CANDIDATE_FILES)) {
    const bytes = await readFile(`${inputDirectory}/${path.replaceAll("/", "__")}`);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), sha256, "Changed pinned source bytes");
    files[path] = JSON.parse(bytes);
  }
  const matrixBytes = await readFile(matrixPath);
  const matrix = JSON.parse(matrixBytes.toString("utf8"));
  const report = buildReferenceReview({
    edition: files["editions/uthmani-hafs.json"],
    corpus: files["packages/rules/rules.json"],
    annotations: files["packages/annotations/uthmani-hafs.json"],
    matrix,
  });
  report.matrixSha256 = createHash("sha256").update(matrixBytes).digest("hex");
  await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n");
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  assert.equal(
    process.argv.length,
    5,
    "Usage: node scripts/review-tajweed-conditions.mjs INPUT_DIRECTORY MATRIX_JSON OUTPUT_JSON",
  );
  const report = await reviewCandidate(...process.argv.slice(2));
  console.log(JSON.stringify({ runtimeApproved: false, counts: report.counts }, null, 2));
}
