import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const evidence = path.join(root, "docs/agent/handoffs/parallel-2026-12-27/C/source-reviews/5A");
const json = async (file) => JSON.parse(await readFile(file, "utf8"));
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const packBytes = await readFile(path.join(root, "src/app/content/dailyLearning/hadithC.data.json"));
const pack = JSON.parse(packBytes);
const acceptance = await json(path.join(evidence, "acceptance.json"));
const sources = await json(path.join(evidence, "source-responses.json"));
assert.equal(hash(packBytes), acceptance.packSha256, "Runtime bytes changed since source review");
assert.equal(pack.items.length, 30);
assert.equal(acceptance.items.length, 30);
for (const item of pack.items) {
  const review = acceptance.items.find((row) => row.id === item.id);
  assert.equal(hash(JSON.stringify(item)), review.runtimeSha256);
  assert.equal(review.runtimeDisposition, "accepted-source-compared");
  for (const language of ["ar", "en"]) {
    const bytes = await readFile(path.join(evidence, "api", `${item.providerId}-${language}.txt`));
    assert.equal(hash(bytes), review.sourceSha256[language]);
    const source = JSON.parse(bytes);
    assert.deepEqual(source, sources.find((row) => row.id === item.providerId)[language]);
    for (const field of ["title", "hadeeth", "explanation", "grade", "attribution"])
      assert.equal(item[language][field], source[field], `${item.id}/${language}/${field}`);
    assert.equal(source.grade, language === "ar" ? "صحيح" : "Authentic");
  }
}
console.log("30 bilingual Hadith records match exact archived source bytes and reviewed runtime hashes.");

if (process.argv.includes("--live")) {
  const output = path.join(root, "output/parallel-c/5A/source-recheck");
  await mkdir(output, { recursive: true });
  const run = promisify(execFile);
  const download = async (url, file) => {
    await run("curl", [
      "--fail",
      "--silent",
      "--show-error",
      "--location",
      "--max-time",
      "35",
      "--retry",
      "1",
      url,
      "--output",
      file,
    ]);
    return readFile(file);
  };
  const jobs = pack.items.flatMap((item) => ["ar", "en"].map((language) => ({ item, language })));
  let next = 0;
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (next < jobs.length) {
        const { item, language } = jobs[next++];
        const bytes = await download(
          `https://hadeethenc.com/api/v1/hadeeths/one/?id=${item.providerId}&language=${language}`,
          path.join(output, `${item.providerId}-${language}.json`),
        );
        assert.deepEqual(
          JSON.parse(bytes),
          sources.find((row) => row.id === item.providerId)[language],
          `Provider changed ${item.id}/${language}; new source review required`,
        );
      }
    }),
  );
  for (const language of ["ar", "en"]) {
    const edition = pack.publisherVersions[language];
    const bytes = await download(edition.downloadUrl, path.join(output, `${language}.xlsx`));
    assert.equal(hash(bytes), edition.archiveSha256, `Publisher download changed: ${language}`);
    const page = (await download(edition.checkUrl, path.join(output, `${language}-version.html`))).toString("utf8");
    assert.match(page, /is up to date/u, `Publisher version superseded: ${language}`);
  }
  const observation = {
    checkedAt: new Date().toISOString(),
    packId: pack.id,
    packSha256: acceptance.packSha256,
    responses: jobs.length,
    editions: ["ar:1.9.0", "en:1.25.0"],
    result: "exact source and current publisher downloads verified",
  };
  await writeFile(path.join(output, "result.json"), JSON.stringify(observation, null, 2) + "\n");
  console.log(
    "60 live API responses and both current publisher downloads match. Result: output/parallel-c/5A/source-recheck/result.json",
  );
}
