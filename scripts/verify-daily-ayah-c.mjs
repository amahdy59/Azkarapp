/** Scoped source verification; --live is maintainer evidence, never a network unit-test gate. */
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import assert from "node:assert/strict";
const ledgerPath = "docs/agent/handoffs/parallel-2026-12-27/C/source-reviews/5B";
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const accepted = JSON.parse(await readFile(`${ledgerPath}/occurrences.json`, "utf8"));
const sourceCheck = JSON.parse(await readFile(`${ledgerPath}/tafsir-source-check.json`, "utf8"));
const deckBytes = await readFile("src/app/content/quranWordQuiz.data.json");
assert.equal(digest(deckBytes), accepted.quizDeckSha256);
const deck = JSON.parse(deckBytes);
assert.equal(accepted.items.length, 30);
const sourceRoot = `docs/external-sources/tafsir-muyassar/${sourceCheck.releaseId}`;
const manifestBytes = await readFile(`${sourceRoot}/manifest.json`);
assert.equal(digest(manifestBytes), sourceCheck.manifestSha256);
const manifest = JSON.parse(manifestBytes);
for (const row of accepted.items) {
  const q = deck.find((item) => item.verseKey === row.verseKey);
  assert.equal(q.page, row.page);
  assert.equal(q.word, row.canonicalWord);
  assert.equal(q.ayahText, row.ayahText);
  assert.deepEqual(q.options[0], row.meaning);
  const page = await readFile(`public/data/mushaf/${row.page}.json`);
  assert.equal(digest(page), row.canonicalPageSha256);
  const verse = JSON.parse(page).find((item) => item.k === row.verseKey);
  const words = verse.w.filter((word) => !word[2]);
  assert.equal(words.map((word) => word[3]).join(" "), row.ayahText);
  assert.equal(words.find((word) => word[0] === row.wordPosition)[3], row.canonicalWord);
  assert.equal(words.filter((word) => word[3] === row.canonicalWord).length, 1);
  const [surah, ayah] = row.verseKey.split(":");
  const definitions = await readFile(`public/data/word-meanings/${surah}.json`);
  assert.equal(digest(definitions), row.glossChapterSha256);
  assert.equal(JSON.parse(definitions)[ayah][row.sourceWord], row.meaning.ar);
}
for (const chapter of sourceCheck.chapters) {
  const bytes = await readFile(`${sourceRoot}/${chapter.surah}.json.gz`);
  assert.equal(digest(bytes), chapter.deliverySha256);
  assert.equal(digest(bytes), manifest.chapters[chapter.surah - 1].sha256);
  const sourceBytes = gunzipSync(await readFile(`${sourceRoot}/source/${chapter.surah}.json.gz`));
  const source = JSON.parse(sourceBytes);
  const projected = JSON.parse(gunzipSync(bytes));
  for (const row of accepted.items.filter((item) => Number(item.verseKey.split(":")[0]) === chapter.surah)) {
    const ayah = Number(row.verseKey.split(":")[1]);
    const original = source.result.find((item) => Number(item.aya) === ayah);
    const entry = projected.entries.find((item) => item[0] === row.verseKey);
    assert.equal(entry[1], original.id);
    assert.equal(entry[2], original.translation);
    assert.equal(entry[3], original.footnotes);
  }
}
console.log("30 exact ayah/word/page/bilingual meanings and complete pinned Tafsir projections verified offline.");
if (process.argv.includes("--live")) {
  const run = promisify(execFile);
  const output = "output/parallel-c/5B/source-recheck";
  await mkdir(output, { recursive: true });
  const download = async (url, file) => {
    await run("curl", ["-fsSL", "--max-time", "35", "--retry", "1", url, "-o", file]);
    return readFile(file);
  };
  const liveManifest = await download(
    `https://media.wa-zaker.com/data/tafsir/${sourceCheck.releaseId}/manifest.json`,
    `${output}/manifest.json`,
  );
  assert.equal(digest(liveManifest), sourceCheck.manifestSha256);
  for (const chapter of sourceCheck.chapters) {
    const liveBytes = await download(
      `https://quranenc.com/api/v1/translation/sura/arabic_moyassar/${chapter.surah}`,
      `${output}/${chapter.surah}.json`,
    );
    const source = JSON.parse(liveBytes);
    const projected = JSON.parse(gunzipSync(await readFile(`${sourceRoot}/${chapter.surah}.json.gz`)));
    for (const row of accepted.items.filter((item) => Number(item.verseKey.split(":")[0]) === chapter.surah)) {
      const original = source.result.find((item) => Number(item.aya) === Number(row.verseKey.split(":")[1]));
      const entry = projected.entries.find((item) => item[0] === row.verseKey);
      assert.equal(entry[1], original.id);
      assert.equal(entry[2], original.translation);
      assert.equal(entry[3], original.footnotes);
    }
  }
  const edition = (await download("https://quranenc.com/en/browse/arabic_moyassar", `${output}/edition.html`)).toString(
    "utf8",
  );
  assert.match(edition, /V1\.0\.1/u);
  await writeFile(
    `${output}/result.json`,
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        releaseId: sourceCheck.releaseId,
        manifestSha256: sourceCheck.manifestSha256,
        selectedAyahs: accepted.items.length,
        chapters: sourceCheck.chapters.length,
        result: "selected complete source text/footnotes and pinned delivery verified; no new translation",
      },
      null,
      2,
    ) + "\n",
  );
  console.log("Live selected-source parity and publisher edition verified.");
}
