/** Offline source qualification only. Never rewrites text or generates rulings. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const TAJWEED_CANDIDATE_COMMIT = "b8e45f4e0a10fc72ffb31568db0e0309d5195c05";
export const TAJWEED_CANDIDATE_FILES = {
  "packages/annotations/uthmani-hafs.json": "c4f97c933bd56e7ead7402276776d36396d87561f53202fdd38a4b2027e246fa",
  "packages/rules/rules.json": "6e420fcdbf1dddeaeae3eba6c4dd711b41c9a6f5b87a921f2bd5d5275bb51e95",
  "editions/uthmani-hafs.json": "a37f715634cc1dfec295814b20cb4a6caa9c864b686376afe76011484de237cc",
};
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const order = (a, b) => {
  const [sa, aa] = a.split(":").map(Number);
  const [sb, ab] = b.split(":").map(Number);
  return sa - sb || aa - ab;
};

export function editionDigest(ayahs) {
  return digest(
    Object.keys(ayahs)
      .sort(order)
      .map((key) => `${key}\0${ayahs[key]}`)
      .join("\x01"),
  );
}

function indexed(records, name) {
  assert(Array.isArray(records), `Missing ${name}`);
  const map = new Map();
  for (const record of records) {
    assert(record && typeof record.id === "string" && record.id, `Invalid ${name} id`);
    assert(!map.has(record.id), `Duplicate ${name} id`);
    map.set(record.id, record);
  }
  return map;
}

/** Pure structural/mapping observation. It deliberately grants no content approval. */
export function auditTajweedSource({ edition, corpus, annotations, localWords, canonicalKeys }) {
  assert(
    Array.isArray(canonicalKeys) && new Set(canonicalKeys).size === canonicalKeys.length,
    "Duplicate canonical key",
  );
  assert(
    canonicalKeys.every((key) => /^[1-9]\d*:[1-9]\d*$/.test(key)),
    "Invalid canonical key",
  );
  const expected = [...canonicalKeys].sort(order);
  assert(edition?.ayahs && typeof edition.ayahs === "object", "Missing exact source edition");
  assert(typeof edition.id === "string" && edition.id, "Missing edition identity");
  assert(typeof corpus?.version === "string" && corpus.version, "Missing corpus version");
  assert.deepEqual(Object.keys(edition.ayahs).sort(order), expected, "Source ayah keys differ");
  assert.equal(annotations?.corpusVersion, corpus?.version, "Annotation/corpus version mismatch");
  assert.equal(annotations?.edition?.id, edition.id, "Annotation edition identity mismatch");
  assert.equal(annotations.edition.ayahCount, expected.length, "Annotation edition count mismatch");
  assert.equal(edition.riwayah, "hafs-an-asim", "Unsupported riwayah");
  assert.equal(corpus.riwayah, edition.riwayah, "Corpus riwayah mismatch");
  assert.equal(annotations.riwayah, edition.riwayah, "Annotation riwayah mismatch");
  for (const key of expected) {
    assert(typeof edition.ayahs[key] === "string" && edition.ayahs[key].trim(), `Empty source ayah ${key}`);
    assert(
      !edition.ayahs[key].includes("\0") && !edition.ayahs[key].includes("\x01"),
      `Digest separator in source ayah ${key}`,
    );
  }
  const sourceDigest = editionDigest(edition.ayahs);
  assert.equal(sourceDigest, annotations.edition.sha256, "Exact annotation edition digest mismatch");
  const topics = indexed(corpus.topics, "topic");
  const categories = indexed(corpus.categories, "category");
  const hukums = indexed(corpus.hukums, "hukum");
  const rules = indexed(corpus.rules, "rule");
  for (const category of categories.values()) assert(topics.has(category.topic), "Unknown category topic");
  for (const hukum of hukums.values()) assert(categories.has(hukum.category), "Unknown hukum category");
  const statuses = { stable: 0, disabled: 0, disputed: 0 };
  const needsReview = [];
  for (const rule of rules.values()) {
    assert(hukums.has(rule.hukum), "Unknown rule hukum");
    assert(Object.hasOwn(statuses, rule.status), "Unknown rule status requires review");
    assert(rule.needsReview === undefined || typeof rule.needsReview === "boolean", "Invalid review status");
    statuses[rule.status]++;
    if (rule.needsReview) needsReview.push(rule.id);
  }
  assert(Array.isArray(annotations.ruleIds), "Missing annotation rule ids");
  assert.equal(new Set(annotations.ruleIds).size, annotations.ruleIds.length, "Duplicate annotation rule id");
  for (const id of annotations.ruleIds) assert(rules.has(id), "Unknown annotation rule id");
  assert(annotations.spans && typeof annotations.spans === "object", "Missing spans");
  assert(
    Object.keys(annotations.spans).every((key) => Object.hasOwn(edition.ayahs, key)),
    "Unknown span ayah",
  );
  assert.deepEqual(Object.keys(localWords).sort(order), expected, "Local ayah keys differ");
  let spanCount = 0;
  let flaggedSpanCount = 0;
  let crossWordFocusCount = 0;
  let exactAyahs = 0;
  let sourceWordCount = 0;
  let localWordCount = 0;
  let exactPositionedWords = 0;
  const mismatchKeys = [];
  const ayahsWithoutSpans = [];
  for (const key of expected) {
    const text = edition.ayahs[key];
    const codePoints = Array.from(text);
    const words = localWords[key];
    assert(Array.isArray(words) && words.length, `Missing local words ${key}`);
    for (const [i, word] of words.entries()) {
      assert(word.position === i + 1, `Non-contiguous local word positions ${key}`);
      assert(typeof word.text === "string" && word.text.trim(), `Invalid local word text ${key}`);
    }
    const sourceWords = text.match(/\S+/gu) ?? [];
    sourceWordCount += sourceWords.length;
    localWordCount += words.length;
    exactPositionedWords += words.filter((word, i) => word.text === sourceWords[i]).length;
    if (words.map((word) => word.text).join(" ") === text) exactAyahs++;
    else mismatchKeys.push(key);
    const spans = annotations.spans[key] ?? [];
    assert(Array.isArray(spans), `Invalid span list ${key}`);
    if (!spans.length) ayahsWithoutSpans.push(key);
    for (const span of spans) {
      assert(Array.isArray(span) && (span.length === 3 || span.length === 5), `Invalid packed span ${key}`);
      assert(span.every(Number.isSafeInteger), `Non-integer span ${key}`);
      const [start, end, ruleIndex, focusStart = start, focusEnd = end] = span;
      assert(start >= 0 && start < end && end <= codePoints.length, `Span outside exact text ${key}`);
      assert(focusStart >= start && focusStart < focusEnd && focusEnd <= end, `Focus outside span ${key}`);
      assert(ruleIndex >= 0 && ruleIndex < annotations.ruleIds.length, `Unknown span rule index ${key}`);
      const rule = rules.get(annotations.ruleIds[ruleIndex]);
      assert(rule.status !== "disabled", `Disabled rule emitted spans ${key}`);
      spanCount++;
      if (rule.needsReview || rule.status !== "stable") flaggedSpanCount++;
      if (/\s/u.test(codePoints.slice(focusStart, focusEnd).join(""))) crossWordFocusCount++;
    }
  }
  return {
    schemaVersion: 1,
    purpose: "source-qualification-only",
    runtimeApproved: false,
    corpusVersion: corpus.version,
    riwayah: edition.riwayah,
    edition: { id: edition.id, sha256: sourceDigest, provenanceVerified: edition.source?.verified === true },
    counts: {
      ayahs: expected.length,
      topics: topics.size,
      categories: categories.size,
      hukums: hukums.size,
      rules: rules.size,
      ruleStatuses: statuses,
      needsReviewRules: needsReview.length,
      spanCount,
      flaggedSpanCount,
      crossWordFocusCount,
      sourceWordCount,
      localWordCount,
      exactPositionedWords,
      exactAyahs,
      mismatchedAyahs: mismatchKeys.length,
    },
    needsReviewRuleIds: needsReview,
    disputedRuleIds: [...rules.values()].filter((rule) => rule.status === "disputed").map((rule) => rule.id),
    ayahsWithoutSpans,
    mismatchKeys,
    blockers: [
      ...(edition.source?.verified !== true ? ["annotation-edition-provenance-not-verified"] : []),
      ...(mismatchKeys.length ? ["exact-local-text-mismatch-no-offset-transfer"] : []),
      ...(needsReview.length || statuses.disputed ? ["pending-or-disputed-rulings-require-qualified-review"] : []),
      "no-approved-arabic-english-explanation-catalogue",
      "no-repository-content-review-sign-off",
    ],
  };
}

async function localCorpus() {
  const info = await readFile("src/app/content/surahInfo.ts", "utf8");
  const counts = [...info.matchAll(/number:\s*(\d+),[\s\S]*?versesCount:\s*(\d+),/g)].map((m) => Number(m[2]));
  assert.equal(counts.length, 114, "Missing canonical chapter counts");
  assert.equal(
    counts.reduce((a, b) => a + b, 0),
    6236,
    "Changed canonical ayah count",
  );
  const canonicalKeys = counts.flatMap((count, i) => Array.from({ length: count }, (_, j) => `${i + 1}:${j + 1}`));
  const positions = new Map();
  const pageHashes = [];
  for (let page = 1; page <= 604; page++) {
    const bytes = await readFile(`public/data/mushaf/${page}.json`);
    pageHashes.push([page, digest(bytes)]);
    for (const verse of JSON.parse(bytes)) {
      let words = positions.get(verse.k);
      if (!words) positions.set(verse.k, (words = new Map()));
      for (const tuple of verse.w) {
        if (tuple[2] === 1) continue;
        assert(tuple[2] === 0, "Unknown local token kind");
        assert(!words.has(tuple[0]), `Duplicate local word position ${verse.k}`);
        words.set(tuple[0], { position: tuple[0], text: tuple[3] });
      }
    }
  }
  return {
    canonicalKeys,
    localWords: Object.fromEntries(
      [...positions].map(([key, words]) => [key, [...words.values()].sort((a, b) => a.position - b.position)]),
    ),
    localPageHashesSha256: digest(JSON.stringify(pageHashes)),
  };
}

export async function auditCandidate(inputDirectory, outputFile) {
  const files = {};
  for (const [path, sha256] of Object.entries(TAJWEED_CANDIDATE_FILES)) {
    const bytes = await readFile(`${inputDirectory}/${path.replaceAll("/", "__")}`);
    assert(bytes.byteLength <= 8_000_000, "Oversized candidate resource");
    assert.equal(digest(bytes), sha256, `Candidate bytes changed: ${path}`);
    files[path] = JSON.parse(bytes);
  }
  const local = await localCorpus();
  const report = auditTajweedSource({
    annotations: files["packages/annotations/uthmani-hafs.json"],
    corpus: files["packages/rules/rules.json"],
    edition: files["editions/uthmani-hafs.json"],
    ...local,
  });
  report.candidate = {
    repository: "https://github.com/quran-ws/quran-tajweed",
    commit: TAJWEED_CANDIDATE_COMMIT,
    files: TAJWEED_CANDIDATE_FILES,
  };
  report.localPageHashesSha256 = local.localPageHashesSha256;
  await writeFile(outputFile, JSON.stringify(report, null, 2) + "\n");
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  assert.equal(process.argv.length, 4, "Usage: node scripts/audit-tajweed-source.mjs INPUT_DIRECTORY OUTPUT_JSON");
  const report = await auditCandidate(process.argv[2], process.argv[3]);
  console.log(
    JSON.stringify(
      { runtimeApproved: report.runtimeApproved, counts: report.counts, blockers: report.blockers },
      null,
      2,
    ),
  );
}
