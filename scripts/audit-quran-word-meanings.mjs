import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { pathToFileURL, URL } from "node:url";
import { applyMeaningCorrections, readMeaningCorrections, REVIEW_DIRECTORY } from "./quran-word-meaning-review.mjs";

const ROOT = new URL("../", import.meta.url);
const sha = (value) => createHash("sha256").update(value).digest("hex");
const readJson = async (file) => JSON.parse(await readFile(new URL(file, ROOT), "utf8"));
const spaces = (value) => value.replace(/\s+/gu, " ").trim();

/** Matching only. Exact marked strings are compared separately below. */
export function lookupForm(value) {
  return value
    .normalize("NFKD")
    .replace(/\p{Mark}|ـ|ء/gu, "")
    .replace(/ٱ/gu, "ا")
    .replace(/ى/gu, "ي")
    .replace(/[^\p{Letter}\p{Number}]/gu, "");
}

export function invalidMarkClusters(value) {
  return [...value.matchAll(/([^\p{Mark}])([\p{Mark}]+)/gu)]
    .filter(
      (match) =>
        !/[\p{Letter}ـ]/u.test(match[1]) ||
        [...match[2]].filter((mark) => /[\u064b-\u0650\u0652]/u.test(mark)).length > 1,
    )
    .map((match) => match[0]);
}

/** Five source explanations contain quotations which must not become new glosses. */
export function parseIndependentRecords(records) {
  const quotedExplanations = new Set(["35:10", "40:6", "46:28", "73:18", "87:18"]);
  return records.flatMap((record) => {
    const verse = `${record.surah}:${record.ayah}`;
    let heads = [...record.text.matchAll(/﴿([^﴾]+)﴾/gu)];
    if (quotedExplanations.has(verse))
      heads = heads.filter((head) => head.index === 0 || record.text[head.index - 1] === "\n");
    return heads.map((head, index) => ({
      verse,
      word: head[1],
      definition: record.text
        .slice(head.index + head[0].length, heads[index + 1]?.index ?? record.text.length)
        .replace(/^[:\s]+/u, "")
        .trim(),
    }));
  });
}

export async function auditWordMeanings() {
  const sources = await readJson("docs/external-sources/word-meaning-audit-2026-12-04/sources.json");
  const archives = {};
  for (const source of sources.sources) {
    const bytes = gunzipSync(await readFile(new URL(source.file, REVIEW_DIRECTORY)));
    if (sha(bytes) !== source.rawSha256 || bytes.length !== source.rawBytes)
      throw new Error(`Source bytes changed: ${source.file}`);
    archives[source.file] = bytes;
  }
  const pinned = JSON.parse(archives["pinned.json.gz"]);
  const independent = parseIndependentRecords(JSON.parse(archives["independent-entries.json.gz"]).records);
  const patches = await readMeaningCorrections();
  const expected = applyMeaningCorrections(pinned, patches);
  const canonical = new Map();
  const canonicalFiles = [];
  for (let page = 1; page <= 604; page++) {
    const bytes = await readFile(new URL(`public/data/mushaf/${page}.json`, ROOT));
    canonicalFiles.push(sha(bytes));
    for (const ayah of JSON.parse(bytes)) {
      const words = canonical.get(ayah.k) ?? [];
      words.push(...ayah.w.filter((word) => !word[2]).map((word) => ({ position: word[0], text: word[3] })));
      canonical.set(ayah.k, words);
    }
  }
  const entries = [];
  const failures = [];
  const publicChapters = [];
  for (let surah = 1; surah <= 114; surah++) {
    const chapter = await readJson(`public/data/word-meanings/${surah}.json`);
    publicChapters.push(chapter);
    if (JSON.stringify(chapter) !== JSON.stringify(expected[surah - 1]))
      failures.push(`Generated chapter differs: ${surah}`);
    for (const [ayah, meanings] of Object.entries(chapter))
      for (const [word, definition] of Object.entries(meanings)) {
        const verse = `${surah}:${ayah}`;
        const rekey = patches.find(
          (patch) => patch.kind === "rekey" && patch.verse === verse && patch.afterWord === word,
        );
        const independentlyFound = independent.filter(
          (entry) => entry.verse === verse && lookupForm(entry.word) === lookupForm(rekey?.word ?? word),
        );
        const markFix = patches.find(
          (patch) =>
            patch.kind === "replace" &&
            patch.verse === verse &&
            patch.word === word &&
            (patch.reason.startsWith("Remove an accidentally duplicated") ||
              patch.reason.startsWith("Repair misplaced vowel")),
        );
        const exactSource = independentlyFound.some(
          (entry) => spaces(entry.definition) === spaces(markFix?.before ?? definition),
        );
        if (markFix && (lookupForm(markFix.before) !== lookupForm(markFix.after) || definition !== markFix.after)) {
          failures.push(`Mark repair changed base wording: ${verse} ${word}`);
        }
        const marks = invalidMarkClusters(definition);
        const crossVerse = verse === "42:1" || (verse === "53:19" && word.includes("۞"));
        const words = [
          ...(canonical.get(verse) ?? []),
          ...(crossVerse ? (canonical.get(`${surah}:${Number(ayah) + 1}`) ?? []) : []),
        ];
        const alignment = lookupForm(words.map((word) => word.text).join(" ")).includes(lookupForm(word));
        if (!exactSource || marks.length || !alignment)
          failures.push(`${verse} ${word}: source=${exactSource}, marks=${marks.length}, aligned=${alignment}`);
        entries.push({
          verse,
          word,
          definitionSha256: sha(definition),
          independentOriginalConfirmed: exactSource,
          finalEqualsIndependentMarkedText: independentlyFound.some(
            (entry) => spaces(entry.definition) === spaces(definition),
          ),
          reviewedMarkRepair: Boolean(markFix),
          sourceComparison: markFix ? "exact original before recorded mark repair" : "exact marked definition",
          canonicalSpanLocated: alignment,
          crossVerse,
          invalidMarkClusters: marks,
        });
      }
  }
  const bundled = await readJson("src/app/content/quranWordMeanings.data.json");
  const bundledEntries = [];
  for (const [surah, chapter] of Object.entries(bundled))
    for (const [ayah, words] of Object.entries(chapter)) {
      for (const [word, definition] of Object.entries(words)) {
        const separateReview = surah === "2";
        const equal = publicChapters[Number(surah) - 1][ayah]?.[word] === definition;
        const marks = invalidMarkClusters(definition);
        if ((!separateReview && !equal) || marks.length)
          failures.push(`Bundled definition changed unexpectedly: ${surah}:${ayah} ${word}`);
        bundledEntries.push({
          verse: `${surah}:${ayah}`,
          word,
          definitionSha256: sha(definition),
          separateReviewedParaphrase: separateReview,
          matchesPublicMarkedText: equal,
          invalidMarkClusters: marks,
        });
      }
    }
  const occurrences = await readJson("src/app/content/quranWordMeaningOccurrences.data.json");
  for (const [verse, rows] of Object.entries(occurrences))
    for (const row of rows) {
      const words = (canonical.get(verse) ?? [])
        .filter((word) => word.position >= row.first && word.position <= row.last)
        .map((word) => word.text);
      if (
        JSON.stringify(words) !== JSON.stringify(row.canonicalWords) ||
        !independent.some(
          (entry) =>
            entry.verse === verse &&
            lookupForm(entry.word) === lookupForm(row.word) &&
            spaces(entry.definition) === spaces(row.explanationArabic),
        )
      ) {
        failures.push(`Occurrence source/canonical mismatch: ${verse}:${row.first}`);
      }
    }
  return {
    date: "2026-12-04",
    sources,
    canonicalFilesSha256: sha(canonicalFiles.join("\n")),
    scope:
      "Complete source/Unicode/canonical alignment audit; not independent scholarly certification of every source vocalization.",
    summary: {
      surahs: 114,
      canonicalAyahs: canonical.size,
      publicGlosses: entries.length,
      bundledGlosses: bundledEntries.length,
      separatelyReviewedBundledParaphrases: bundledEntries.filter((entry) => entry.separateReviewedParaphrase).length,
      corrections: patches.length,
      markedDefinitionRepairs: entries.filter((entry) => entry.reviewedMarkRepair).length,
      exactIndependentMarkedDefinitions: entries.filter((entry) => entry.finalEqualsIndependentMarkedText).length,
      occurrenceBoundVerses: Object.keys(occurrences).length,
      failures: failures.length,
    },
    failures,
    entries,
    bundledEntries,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await auditWordMeanings();
  const destination = new URL("../docs/agent/evidence/word-meaning-audit-2026-12-04/inventory.json", import.meta.url);
  await mkdir(new URL(".", destination), { recursive: true });
  await writeFile(destination, `${JSON.stringify(result, null, 2)}\n`);
  console.log(JSON.stringify(result.summary, null, 2));
  for (const failure of result.failures) console.error(failure);
  process.exitCode = result.failures.length ? 1 : 0;
}
