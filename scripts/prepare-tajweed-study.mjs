/** Project accepted annotations onto exact app-owned words; never normalize or author a ruling. */
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { Buffer } from "node:buffer";
import { pathToFileURL } from "node:url";
import { TAJWEED_CANDIDATE_COMMIT, TAJWEED_CANDIDATE_FILES, editionDigest } from "./audit-tajweed-source.mjs";

export const hash = (value) => createHash("sha256").update(value).digest("hex");
const EN = {
  "always-tarqeeq": "Light letters",
  "lam-jalalah-tafkheem": "Heavy lām in Allah’s name",
  "lam-jalalah-tarqeeq": "Light lām in Allah’s name",
  "raa-tafkheem": "Heavy rāʾ",
  "raa-tarqeeq": "Light rāʾ",
  "raa-either-permissible": "Rāʾ: both forms permitted",
  "mutamathilain-idgham-kamil": "Complete assimilation of identical letters",
  "mutamathilain-izhar": "Clear pronunciation of identical letters",
  "izhar-halqi-noon": "Clear nūn before a throat letter",
  "izhar-halqi-tanween": "Clear tanwīn before a throat letter",
  "idgham-bi-ghunnah-noon": "Nūn assimilation with nasalization",
  "idgham-bi-ghunnah-tanween": "Tanwīn assimilation with nasalization",
  "idgham-bila-ghunnah-noon": "Nūn assimilation without nasalization",
  "idgham-bila-ghunnah-tanween": "Tanwīn assimilation without nasalization",
  "iqlab-noon": "Nūn changed to a concealed mīm",
  "iqlab-tanween": "Tanwīn changed to a concealed mīm",
  "ikhfa-haqiqi-noon": "Concealed nūn with nasalization",
  "ikhfa-haqiqi-tanween": "Concealed tanwīn with nasalization",
  "izhar-mutlaq": "Clear pronunciation within one word",
  "idgham-shafawi-meem": "Mīm assimilation with nasalization",
  "ikhfa-shafawi-meem": "Concealed mīm before bāʾ",
  "izhar-shafawi-meem": "Clear mīm",
  "noon-mushaddadah": "Nasalization of doubled nūn",
  "meem-mushaddadah": "Nasalization of doubled mīm",
  "madd-tabee-kalimi": "Natural word-based lengthening",
  "leen-waw": "Soft wāw",
  "leen-yaa": "Soft yāʾ",
  "madd-badal": "Lengthening after hamza",
  "madd-muttasil": "Connected lengthening",
  "madd-munfasil": "Separate-word lengthening",
  "qalqalah-sughra": "Light qalqalah",
  "qalqalah-mutatarrifa": "Qalqalah at the end of a word",
  "qalqalah-kubra": "Qalqalah when stopping",
  "madd-lazim-kalimi-muthaqqal": "Heavy obligatory word-based lengthening",
  "madd-lazim-harfi": "Lengthening of opening letter names",
  "madd-arid-lissukoon": "Lengthening caused by a stop",
};

/** Equal token counts plus exact text for every context word; no offsets cross editions. */
export function projectStudyAyah(text, localWords, spans, ruleIds, definitions, key) {
  const tokens = [...text.matchAll(/\S+/gu)].map((match) => ({
    text: match[0],
    start: Array.from(text.slice(0, match.index)).length,
    end: Array.from(text.slice(0, match.index + match[0].length)).length,
  }));
  assert(
    localWords.every((word, i) => word.position === i + 1 && typeof word.text === "string"),
    "Invalid local word identity",
  );
  if (tokens.length !== localWords.length) return [];
  const points = Array.from(text);
  const projected = new Map();
  for (const span of spans) {
    assert(
      Array.isArray(span) && [3, 5].includes(span.length) && span.every(Number.isSafeInteger),
      "Invalid source span",
    );
    const [start, end, index, fs = start, fe = end] = span;
    assert(
      start >= 0 && start < end && end <= points.length && fs >= start && fs < fe && fe <= end,
      "Invalid source focus",
    );
    assert(index >= 0 && index < ruleIds.length, "Invalid source rule index");
    const id = ruleIds[index];
    if (!definitions[id] || (key === "42:2" && id === "qalqalah-kubra.1")) continue;
    const focusIndex = tokens.findIndex((token) => fs >= token.start && fe <= token.end);
    if (focusIndex < 0) continue;
    const context = tokens.flatMap((token, i) => (token.end > start && token.start < end ? [i] : []));
    if (!context.length || context.some((i) => tokens[i].text !== localWords[i].text)) continue;
    const word = localWords[focusIndex];
    if (tokens[focusIndex].text !== word.text) continue;
    const relative = [fs - tokens[focusIndex].start, fe - tokens[focusIndex].start];
    const row = projected.get(word.position) ?? { position: word.position, wordSha256: hash(word.text), rules: [] };
    const entry = {
      id,
      focus: relative,
      context: context.map((i) => [localWords[i].position, hash(localWords[i].text)]),
      condition:
        id.startsWith("madd-arid-") || id === "qalqalah-kubra.1"
          ? "stop"
          : definitions[id].scope === "across-words"
            ? "join"
            : "source",
      ayn: id === "madd-lazim-harfi.1" && points[fs] === String.fromCodePoint(0x0639),
    };
    if (!row.rules.some((existing) => JSON.stringify(existing) === JSON.stringify(entry))) row.rules.push(entry);
    projected.set(word.position, row);
  }
  return [...projected.values()].sort((a, b) => a.position - b.position);
}

export async function prepareStudy(input, output) {
  const source = {};
  for (const [path, sha] of Object.entries(TAJWEED_CANDIDATE_FILES)) {
    const bytes = await readFile(`${input}/${path.replaceAll("/", "__")}`);
    assert.equal(hash(bytes), sha, "Changed upstream candidate");
    source[path] = JSON.parse(bytes);
  }
  const corpus = source["packages/rules/rules.json"];
  const annotations = source["packages/annotations/uthmani-hafs.json"];
  const edition = source["editions/uthmani-hafs.json"];
  assert.equal(editionDigest(edition.ayahs), annotations.edition.sha256);
  assert.equal(corpus.version, annotations.corpusVersion);
  const hukums = new Map(corpus.hukums.map((item) => [item.id, item]));
  const review = JSON.parse(
    await readFile("docs/external-sources/tajweed-phase2/primary-rule-review-2026-12-04.json", "utf8"),
  );
  const matrixBytes = await readFile("docs/external-sources/tajweed-phase2/primary-reference-matrix-2026-12-04.json");
  assert.equal(hash(matrixBytes), review.matrixSha256);
  assert.equal(review.candidateCommit, TAJWEED_CANDIDATE_COMMIT);
  const definitions = {};
  for (const rule of corpus.rules) {
    const accepted = review.ruleReviews.find((item) => item.ruleId === rule.id);
    const hukum = hukums.get(rule.hukum);
    if (rule.status === "disabled" || accepted?.sourceAssessment !== "principle-compared" || !EN[hukum.id]) continue;
    definitions[rule.id] = {
      ar: hukum.label.ar,
      en: EN[hukum.id],
      explanationAr: rule.label.ar,
      scope: rule.scope,
      sourceStatus: rule.status,
      sourceNeedsReview: rule.needsReview === true,
      references: accepted.referenceLocators,
    };
  }
  const local = new Map();
  const localHashes = [];
  for (let page = 1; page <= 604; page++) {
    const bytes = await readFile(`public/data/mushaf/${page}.json`);
    localHashes.push([page, hash(bytes)]);
    for (const verse of JSON.parse(bytes)) {
      const words = local.get(verse.k) ?? new Map();
      for (const w of verse.w) {
        if (w[2] === 1) continue;
        assert.equal(w[2], 0);
        assert(!words.has(w[0]), "Duplicate app word");
        words.set(w[0], { position: w[0], text: w[3] });
      }
      local.set(verse.k, words);
    }
  }
  const chapters = Array.from({ length: 114 }, (_, i) => ({ surah: i + 1, ayahs: {} }));
  let wordCount = 0;
  let ruleCount = 0;
  for (const [key, words] of local) {
    assert(Object.hasOwn(edition.ayahs, key), "Unknown source ayah");
    const rows = projectStudyAyah(
      edition.ayahs[key],
      [...words.values()].sort((a, b) => a.position - b.position),
      annotations.spans[key] ?? [],
      annotations.ruleIds,
      definitions,
      key,
    );
    if (rows.length) {
      chapters[Number(key.split(":")[0]) - 1].ayahs[key] = rows;
      wordCount += rows.length;
      ruleCount += rows.reduce((n, row) => n + row.rules.length, 0);
    }
  }
  const release = `study-2-${hash(JSON.stringify({ definitions, chapters })).slice(0, 16)}`;
  await mkdir(`${output}/${release}`, { recursive: true });
  const descriptors = [];
  for (const chapter of chapters) {
    const ids = new Set(
      Object.values(chapter.ayahs).flatMap((rows) => rows.flatMap((row) => row.rules.map((rule) => rule.id))),
    );
    const value = {
      schemaVersion: 1,
      release,
      ...chapter,
      definitions: Object.fromEntries([...ids].map((id) => [id, definitions[id]])),
    };
    const bytes = gzipSync(Buffer.from(JSON.stringify(value)), { level: 9 });
    await writeFile(`${output}/${release}/${chapter.surah}.json.gz`, bytes);
    descriptors.push({
      surah: chapter.surah,
      path: `${chapter.surah}.json.gz`,
      bytes: bytes.length,
      decodedBytes: Buffer.byteLength(JSON.stringify(value)),
      sha256: hash(bytes),
    });
  }
  const manifest = {
    schemaVersion: 1,
    release,
    candidateCommit: TAJWEED_CANDIDATE_COMMIT,
    corpusVersion: corpus.version,
    reviewDate: "2026-12-04",
    source: "Tajweed Rule Corpus, Quranpedia",
    licence: "CC BY 4.0",
    wordCount,
    ruleCount,
    chapters: descriptors,
  };
  const bytes = Buffer.from(JSON.stringify(manifest, null, 2) + "\n");
  await writeFile(`${output}/${release}/manifest.json`, bytes);
  const evidence = {
    release,
    manifestSha256: hash(bytes),
    candidateFiles: TAJWEED_CANDIDATE_FILES,
    localPageHashesSha256: hash(JSON.stringify(localHashes)),
    words: wordCount,
    occurrences: ruleCount,
    compressedBytes: descriptors.reduce((n, item) => n + item.bytes, 0),
    acceptedBy: "owner",
    acceptedOn: "2026-12-04",
    projection:
      "equal token counts; exact position and all context-word text; relative code-point focus; no normalization",
    exclusions: [
      "partial-reference families",
      "cross-word focus",
      "42:2 qalqalah-kubra.1",
      "ambiguous whole-word lazim mukhaffaf focus",
    ],
    attribution:
      "Tajweed Rule Corpus, Quranpedia — https://github.com/quranpedia/tajweed-engine — CC BY 4.0. Azkarapp adds exact app-word projection, accepted exclusions, localized study names and context presentation. Source rules and flags are unchanged.",
  };
  await writeFile(`${output}/activation.json`, JSON.stringify(evidence, null, 2) + "\n");
  await writeFile(
    "src/app/content/tajweedAnchor.ts",
    `/** Generated from the owner-accepted, exact-word study projection. */\nexport const TAJWEED_RELEASE = ${JSON.stringify(release)};\nexport const TAJWEED_MANIFEST_SHA256 = ${JSON.stringify(hash(bytes))};\nexport const TAJWEED_BASE = "https://pub-6e537fd865454e599c23a2bcfc22136e.r2.dev/tajweed/";\n`,
  );
  return evidence;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  assert.equal(
    process.argv.length,
    4,
    "Usage: node scripts/prepare-tajweed-study.mjs INPUT_DIRECTORY OUTPUT_DIRECTORY",
  );
  console.log(JSON.stringify(await prepareStudy(...process.argv.slice(2)), null, 2));
}
