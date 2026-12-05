import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import { gzipSync } from "node:zlib";

const rawDir = "output/tafsir-source-2026-12-03/raw";
await mkdir(rawDir, { recursive: true });
const hash = (value) => createHash("sha256").update(value).digest("hex");
const calls = [];
async function get(url, name) {
  const response = await globalThis.fetch(url, { signal: globalThis.AbortSignal.timeout(30000) });
  const bytes = Buffer.from(await response.arrayBuffer());
  await writeFile(`${rawDir}/${name}`, bytes);
  calls.push({
    url,
    observedAt: new Date().toISOString(),
    status: response.status,
    bytes: bytes.length,
    sha256: hash(bytes),
    contentType: response.headers.get("content-type"),
    etag: response.headers.get("etag"),
    lastModified: response.headers.get("last-modified"),
  });
  return { response, text: bytes.toString("utf8"), bytes };
}
const all = await get("https://quranenc.com/api/v1/translations/list", "catalogue.json");
const ar = await get("https://quranenc.com/api/v1/translations/list/ar?localization=ar", "catalogue-ar.json");
assert.equal(all.response.status, 200);
assert.equal(ar.response.status, 200);
const allRows = JSON.parse(all.text).translations;
const arRows = JSON.parse(ar.text).translations;
assert(Array.isArray(allRows) && Array.isArray(arRows));
const home = await get("https://quranenc.com/ar/home", "publisher-home.html");
assert.equal(home.response.status, 200);
const position = home.text.indexOf("https://quranenc.com/ar/browse/arabic_mokhtasar");
assert(position >= 0);
const card = home.text.slice(home.text.lastIndexOf('class="tab_card ', position), position);
const edition = card.match(/(\d{2}\/\d{2}\/\d{4})\s*-\s*V([0-9.]+)/);
assert(edition, "Source card must expose its own version/date");
assert(card.includes("مركز تفسير للدراسات القرآنية"));
const terms = await get("https://quranenc.com/en/home/api/", "api-and-terms.html");
assert.equal(terms.response.status, 200);
assert(terms.text.includes("No modification, addition, or deletion"));
assert(terms.text.includes("Mentioning the version number"));

const metaSource = await readFile("src/app/content/surahInfo.ts", "utf8");
const counts = [...metaSource.matchAll(/number:\s*(\d+),[\s\S]*?versesCount:\s*(\d+),/g)].map((m) => [
  Number(m[1]),
  Number(m[2]),
]);
assert.equal(counts.length, 114);
const chapterCounts = new Map(counts);
assert.equal(
  counts.reduce((sum, [, count]) => sum + count, 0),
  6236,
);
const canonical = new Set();
for (let page = 1; page <= 604; page++) {
  const data = JSON.parse(await readFile(`public/data/mushaf/${page}.json`, "utf8"));
  for (const verse of data) {
    const [surah, ayah] = verse.k.split(":").map(Number);
    assert(chapterCounts.has(surah) && ayah >= 1 && ayah <= chapterCounts.get(surah));
    canonical.add(verse.k);
  }
}
assert.equal(canonical.size, 6236);
for (const [surah, count] of counts)
  for (let ayah = 1; ayah <= count; ayah++) assert(canonical.has(`${surah}:${ayah}`));

const keys = ["1:1", "1:7", "2:1", "2:282", "2:286", "9:1", "27:30", "18:110", "114:6"];
const samples = [];
const records = new Map();
for (const key of keys) {
  const [surah, ayah] = key.split(":");
  const result = await get(
    `https://quranenc.com/api/v1/translation/aya/arabic_mokhtasar/${surah}/${ayah}`,
    `ayah-${surah}-${ayah}.json`,
  );
  assert.equal(result.response.status, 200);
  const record = JSON.parse(result.text).result;
  assert.equal(String(record.sura), surah);
  assert.equal(String(record.aya), ayah);
  assert(canonical.has(key));
  for (const field of ["arabic_text", "translation"]) assert.equal(typeof record[field], "string");
  assert(record.footnotes === null || typeof record.footnotes === "string");
  assert(record.translation.trim().length > 0);
  records.set(key, record);
  samples.push({
    key,
    fields: Object.keys(record).sort(),
    canonicalKeyExists: true,
    tafsirCharacters: record.translation.length,
    footnotesType: record.footnotes === null ? "null" : "string",
    footnoteCharacters: record.footnotes?.length ?? null,
    tafsirSha256: hash(record.translation),
    footnotesSha256: record.footnotes === null ? null : hash(record.footnotes),
    markupTags: [
      ...new Set(
        [...`${record.translation}${record.footnotes ?? ""}`.matchAll(/<\/?([a-z][a-z0-9]*)\b/gi)].map((m) =>
          m[1].toLowerCase(),
        ),
      ),
    ],
    serializedRecordBytes: Buffer.byteLength(JSON.stringify(record)),
    gzipRecordBytes: gzipSync(JSON.stringify(record)).length,
  });
}
const fatihah = await get("https://quranenc.com/api/v1/translation/sura/arabic_mokhtasar/1", "surah-1.json");
assert.equal(fatihah.response.status, 200);
const rows = JSON.parse(fatihah.text).result;
assert.equal(rows.length, 7);
assert.deepEqual(
  rows.map((r) => `${r.sura}:${r.aya}`),
  Array.from({ length: 7 }, (_, i) => `1:${i + 1}`),
);
for (const key of ["1:1", "1:7"])
  assert.deepEqual(
    rows.find((r) => `${r.sura}:${r.aya}` === key),
    records.get(key),
  );
const invalid = [];
for (const [surah, ayah] of [
  [1, 8],
  [9, 0],
]) {
  const result = await get(
    `https://quranenc.com/api/v1/translation/aya/arabic_mokhtasar/${surah}/${ayah}`,
    `invalid-${surah}-${ayah}.txt`,
  );
  const body = JSON.parse(result.text);
  const candidate = body.result;
  const hasUsableEntry =
    candidate &&
    typeof candidate === "object" &&
    !Array.isArray(candidate) &&
    typeof candidate.translation === "string" &&
    candidate.translation.trim().length > 0;
  const key = `${surah}:${ayah}`;
  const accepted =
    canonical.has(key) &&
    hasUsableEntry &&
    String(candidate.sura) === String(surah) &&
    String(candidate.aya) === String(ayah);
  invalid.push({
    key,
    status: result.response.status,
    bytes: result.bytes.length,
    resultType: candidate === null ? "null" : Array.isArray(candidate) ? "array" : typeof candidate,
    hasContent: Boolean(hasUsableEntry),
    returnedKey: hasUsableEntry ? `${candidate.sura}:${candidate.aya}` : null,
    acceptedByProposedMappingGate: Boolean(accepted),
  });
  assert(!accepted, "Proposed mapping gate must reject invalid requested keys");
}
const evidence = {
  schemaVersion: 1,
  phase: "1A-source-contract-only",
  observedAt: new Date().toISOString(),
  source: {
    key: "arabic_mokhtasar",
    title: "المختصر في تفسير القرآن الكريم",
    publisher: "مركز تفسير للدراسات القرآنية",
    version: edition[2],
    displayedDate: edition[1],
    metadataSource: "https://quranenc.com/ar/home",
    apiCatalogueEntry: allRows.find((r) => r.key === "arabic_mokhtasar") ?? null,
    arabicCatalogueEntry: arRows.find((r) => r.key === "arabic_mokhtasar") ?? null,
    allCatalogueCount: allRows.length,
    arabicCatalogueCount: arRows.length,
  },
  canonicalMapping: {
    chapterCount: counts.length,
    verseKeyCount: canonical.size,
    pageCount: 604,
    chapterMetadataSha256: hash(metaSource),
    fullLocalKeyCoveragePassed: true,
    upstreamFullCorpusVerified: false,
  },
  sampledAyahs: samples,
  surahSample: {
    chapter: 1,
    recordCount: rows.length,
    completeChapterKeyCheckPassed: true,
    endpointParityKeys: ["1:1", "1:7"],
    serializedBytes: Buffer.byteLength(JSON.stringify(rows)),
    gzipBytes: gzipSync(JSON.stringify(rows)).length,
  },
  invalidAyahs: invalid,
  calls,
  limitations: [
    "No full upstream corpus downloaded or validated",
    "Displayed version is HTML metadata, not a machine-readable release identity",
    "Raw upstream responses are kept only in ignored local evidence",
    "No publication permission beyond published site terms is inferred",
    "Sample sizes do not estimate a complete tafsir pack",
    "Ayah keys were compared; Arabic orthography was not normalized or replaced",
  ],
};
await writeFile(
  "docs/external-sources/tafsir-mukhtasar-2026-12-03-evidence.json",
  `${JSON.stringify(evidence, null, 2)}\n`,
);
console.log(
  JSON.stringify(
    {
      requests: calls.length,
      source: evidence.source,
      localKeys: canonical.size,
      sampledAyahs: samples.length,
      invalidAyahs: invalid,
      surahSample: evidence.surahSample,
      status: "passed-bounded-probe; publication-not-cleared",
    },
    null,
    2,
  ),
);
