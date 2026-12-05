/** Full second-pass acquisition comparison; never changes the approved snapshot. */
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { digest, projectChapter, source } from "./prepare-tafsir-resources.mjs";
import { Buffer } from "node:buffer";
const { fetch, AbortSignal } = globalThis;
const root = "docs/external-sources/tafsir-muyassar";
const evidence = JSON.parse(await readFile(`${root}/evidence.json`, "utf8"));
const manifest = JSON.parse(await readFile(`${root}/${evidence.releaseId}/manifest.json`, "utf8"));
let firstId = 1;
const observations = [];
for (const descriptor of manifest.chapters) {
  const response = await fetch(`https://quranenc.com/api/v1/translation/sura/${source.key}/${descriptor.surah}`, {
    signal: AbortSignal.timeout(30000),
  });
  assert.equal(response.status, 200);
  const bytes = Buffer.from(await response.arrayBuffer());
  const entries = projectChapter(JSON.parse(bytes), descriptor.surah, descriptor.count, firstId);
  const expected = evidence.observations[descriptor.surah - 1];
  assert.equal(digest(bytes), expected.sourceSha256, "Source bytes changed; reject mixed snapshot");
  assert.equal(digest(JSON.stringify(entries)), expected.entriesSha256);
  observations.push({ surah: descriptor.surah, sha256: digest(bytes) });
  firstId += descriptor.count;
  console.log(`Source parity ${descriptor.surah}/114`);
}
const current = await fetch(source.versionUrl).then((response) => response.text());
assert(current.includes("up to date"), "Source version superseded; review before publication");
const sampleParity = [];
for (const surah of [1, 2, 9, 18, 27, 114]) {
  const response = await fetch(`https://quranenc.com/ar/browse/${source.key}/${surah}`);
  assert(response.ok);
  const page = await response.text();
  const original = JSON.parse(await readFile(`output/tafsir-muyassar-discovery/chapters/${surah}.json`, "utf8"));
  // First numbered ayah on each selected rendered surah page, including 1:1/9:1.
  assert(page.includes(original.result[0].translation), "Rendered edition and API disagree");
  sampleParity.push({ surah, pageSha256: digest(page), verseKey: `${surah}:1` });
}
await writeFile(
  `${root}/verification.json`,
  JSON.stringify(
    {
      releaseId: evidence.releaseId,
      checkedAt: new Date().toISOString(),
      ayahs: firstId - 1,
      observations,
      sampleParity,
      versionPageSha256: digest(current),
    },
    null,
    2,
  ) + "\n",
);
console.log("Complete source parity", firstId - 1);
