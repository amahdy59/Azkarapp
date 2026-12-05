/** Authoring: losslessly package the identified, permitted QuranEnc edition. */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { Buffer } from "node:buffer";

export const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const source = {
  key: "arabic_moyassar",
  title: "التفسير الميسر",
  titleEnglish: "Al-Tafsir Al-Muyassar",
  issuer: "مجمع الملك فهد لطباعة المصحف الشريف بالمدينة المنورة",
  issuerEnglish: "King Fahd Complex for Printing the Holy Quran in Madinah",
  provider: "QuranEnc.com",
  version: "1.0.1",
  date: "2026-11-09",
  url: "https://quranenc.com/en/browse/arabic_moyassar",
  termsUrl: "https://quranenc.com/en/home/api/",
  permissionUrl: "https://quranenc.com/ar/home/about",
  versionUrl: "https://quranenc.com/en/check/arabic_moyassar/v1.0.1-csv.1",
};

export function projectChapter(value, surah, count, firstId) {
  assert(value && Array.isArray(value.result), "Missing source result");
  assert.deepEqual(Object.keys(value), ["result"], "New source metadata needs review");
  assert.equal(value.result.length, count, "Incomplete chapter");
  return value.result.map((entry, i) => {
    assert.deepEqual(
      Object.keys(entry).sort(),
      ["arabic_text", "aya", "footnotes", "id", "sura", "translation"],
      "New transcript fields need review",
    );
    assert.equal(entry.sura, String(surah), "Substituted surah");
    assert.equal(entry.aya, String(i + 1), "Missing, duplicate or substituted ayah");
    assert.equal(entry.id, String(firstId + i), "Changed source identity");
    assert(typeof entry.translation === "string" && entry.translation.trim(), "Empty tafsir");
    assert(entry.footnotes === null || typeof entry.footnotes === "string", "Invalid footnotes");
    for (const text of [entry.translation, entry.footnotes ?? ""]) {
      assert(!/<[a-z/][^>]*>/iu.test(text), "Source markup needs review; never strip it");
    }
    return [`${surah}:${i + 1}`, entry.id, entry.translation, entry.footnotes];
  });
}

export async function prepareTafsir(inputDirectory, outputDirectory) {
  const canonical = await readFile("src/app/content/surahInfo.ts", "utf8");
  const counts = [...canonical.matchAll(/number:\s*(\d+),[\s\S]*?versesCount:\s*(\d+),/g)].map((m) => Number(m[2]));
  assert.equal(counts.length, 114);
  assert.equal(
    counts.reduce((a, b) => a + b, 0),
    6236,
  );
  const chapters = [];
  let firstId = 1;
  for (const [index, count] of counts.entries()) {
    const surah = index + 1;
    const raw = await readFile(`${inputDirectory}/chapters/${surah}.json`);
    const entries = projectChapter(JSON.parse(raw), surah, count, firstId);
    chapters.push({ surah, count, raw, entries });
    firstId += count;
  }
  const releaseId = `muyassar-1.0.1-${digest(JSON.stringify(chapters.map((c) => c.entries))).slice(0, 16)}`;
  await mkdir(`${outputDirectory}/${releaseId}/source`, { recursive: true });
  const descriptors = [];
  const observations = [];
  for (const chapter of chapters) {
    const { surah, count, entries, raw } = chapter;
    const decoded = Buffer.from(JSON.stringify({ schemaVersion: 1, releaseId, source, surah, entries }));
    const bytes = gzipSync(decoded, { level: 9 });
    const path = `${surah}.json.gz`;
    await writeFile(`${outputDirectory}/${releaseId}/${path}`, bytes);
    await writeFile(`${outputDirectory}/${releaseId}/source/${surah}.json.gz`, gzipSync(raw, { level: 9 }));
    descriptors.push({ surah, count, path, bytes: bytes.length, decodedBytes: decoded.length, sha256: digest(bytes) });
    observations.push({ surah, sourceSha256: digest(raw), entriesSha256: digest(JSON.stringify(entries)) });
  }
  const manifest = {
    schemaVersion: 1,
    resourceId: source.key,
    releaseId,
    source,
    chapters: descriptors,
  };
  const bytes = Buffer.from(JSON.stringify(manifest, null, 2) + "\n");
  await writeFile(`${outputDirectory}/${releaseId}/manifest.json`, bytes);
  const evidence = { releaseId, source, manifestSha256: digest(bytes), observations };
  await writeFile(`${outputDirectory}/evidence.json`, JSON.stringify(evidence, null, 2) + "\n");
  let trusted = {};
  try {
    trusted = JSON.parse(await readFile(`${outputDirectory}/trusted-releases.json`, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  trusted[releaseId] = digest(bytes);
  await writeFile(`${outputDirectory}/trusted-releases.json`, JSON.stringify(trusted, null, 2) + "\n");
  await writeFile(
    "src/app/content/tafsirAnchor.ts",
    `/** Generated source anchors. Preserve older approved releases unless explicitly withdrawn. */\nexport const TAFSIR_RELEASE = ${JSON.stringify(releaseId)};\nexport const TAFSIR_MANIFEST_SHA256 = ${JSON.stringify(digest(bytes))};\nexport const TAFSIR_MANIFESTS: Readonly<Record<string, string>> = ${JSON.stringify(trusted, null, 2)};\nexport const TAFSIR_BASE = "https://pub-6e537fd865454e599c23a2bcfc22136e.r2.dev/tafsir/";\n`,
  );
  return {
    releaseId,
    chapters: descriptors.length,
    ayahs: firstId - 1,
    compressedBytes: descriptors.reduce((s, r) => s + r.bytes, 0),
    manifestSha256: digest(bytes),
  };
}

if (globalThis.process.argv[1] && import.meta.url === pathToFileURL(globalThis.process.argv[1]).href) {
  console.log(await prepareTafsir("output/tafsir-muyassar-discovery", "docs/external-sources/tafsir-muyassar"));
}
