import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Buffer } from "node:buffer";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";
import { readSemanticWords } from "./listening-alignment-inputs.mjs";

export const digest = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
export function convertProviderTiming(source, record, semantic) {
  if (
    source.audio?.sha256 !== record.sha256 ||
    source.audio?.bytes !== record.byteSize ||
    source.surah !== record.surah ||
    source.alignment?.text_source?.edition !== "hafs" ||
    Math.abs(source.duration_ms - record.durationMs) > 1000 ||
    !source.ayahs ||
    source.estimated?.length
  )
    throw new Error("Provider recording, duration, text edition or acoustic coverage differs");
  const words = [];
  let missing = 0,
    omittedIntervals = 0;
  for (let ayah = 1; ayah <= record.verseCount; ayah++) {
    const canonical = semantic.get(`${record.surah}:${ayah}`);
    if (!canonical?.length) throw new Error("Canonical Quran verse missing");
    // QCF has four existing semantic tokens containing two printed words.
    // Expand only explicit lexical parts (not standalone pause marks), then
    // map each provider event back to the untouched canonical token.
    const positions = new Map();
    let providerPosition = 0;
    for (const word of canonical)
      for (let part = 0; part < word.text.split(/\s+/u).filter((part) => /\p{L}/u.test(part)).length; part++) {
        positions.set(++providerPosition, word.position);
      }
    for (const position of Object.keys(source.ayahs[ayah] ?? {}))
      if (!positions.has(Number(position))) throw new Error("Provider word coordinates differ from canonical Mushaf");
    for (const [providerPosition, position] of positions) {
      const intervals = source.ayahs[ayah]?.[providerPosition] ?? [];
      for (const [startMs, endMs, occurrence] of intervals) {
        if (
          ![startMs, endMs, occurrence].every(Number.isSafeInteger) ||
          startMs < 0 ||
          endMs <= startMs ||
          occurrence < 1
        )
          throw new Error("Provider interval exceeds the exact recording timeline");
        if (endMs > record.durationMs) {
          omittedIntervals++;
          continue;
        }
        words.push({ verseKey: `${record.surah}:${ayah}`, position, occurrence, startMs, endMs });
      }
    }
    missing += canonical.filter(
      ({ position }) =>
        !words.some((word) => word.verseKey === `${record.surah}:${ayah}` && word.position === position),
    ).length;
  }
  words.sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs || a.position - b.position);
  const occurrences = new Map();
  for (const word of words) {
    const key = `${word.verseKey}:${word.position}`;
    word.occurrence = (occurrences.get(key) ?? 0) + 1;
    occurrences.set(key, word.occurrence);
  }
  const verses = [];
  let end = 0;
  for (let ayah = 1; ayah <= record.verseCount; ayah++) {
    const key = `${record.surah}:${ayah}`;
    const items = words.filter((word) => word.verseKey === key);
    if (!items.length) continue;
    const startMs = Math.min(...items.map((word) => word.startMs));
    const endMs = Math.max(...items.map((word) => word.endMs));
    // Flat occurrences retain every overlap/repetition. Optional sequential
    // verse anchors stay strict and omit an overlapping aggregate interval.
    if (startMs >= end) {
      verses.push({ verseKey: key, startMs, endMs });
      end = endMs;
    }
  }
  return { verses, wordOccurrences: words, missing, omittedIntervals };
}

export function importProviderTimings(inputDirectory) {
  const semantic = readSemanticWords("public/data/mushaf");
  const mushaf = JSON.parse(fs.readFileSync("src/app/audio/mushafAudio.data.json"));
  const { AUDIO_CATALOG } = loadTypeScriptModule("src/app/audio/audioManifest.ts");
  const { validateQuranTiming } = loadTypeScriptModule("src/app/audio/quranTimings.ts");
  const sources = [
    { voice: "mp3quran-al-minshawi", id: 107, file: "provider-107.json" },
    { voice: "mp3quran-al-hussary", id: 113, file: "provider-113.json" },
    { voice: "mp3quran-yasser-al-dosari", id: 89, file: "dosari-release.json" },
    { voice: "mp3quran-abdullah-al-juhani", id: 60, file: "provider-60.json" },
    { voice: "mp3quran-bandar-baleela", id: 181, file: "provider-181.json" },
    { voice: "mp3quran-ali-jaber", id: 74, file: "provider-74.json" },
  ];
  const recordings = [],
    evidence = [],
    rejected = [];
  let bytes = 0;
  const directory = "docs/audio/timing-assets";
  fs.mkdirSync(directory, { recursive: true });
  function write(value) {
    const raw = Buffer.from(JSON.stringify(value));
    const packed = gzipSync(raw, { level: 9 });
    if (packed.length > 250_000 || raw.length > 2_000_000) throw new Error("Optional timing size ceiling exceeded");
    const sha = digest(packed);
    fs.writeFileSync(path.join(directory, `${sha}.bin`), packed);
    bytes += packed.length;
    return sha;
  }
  for (const source of sources) {
    const original = fs.readFileSync(path.join(inputDirectory, source.file));
    const release = JSON.parse(original);
    if (release.release !== "2026.10.8" || release.recitation_id !== source.id)
      throw new Error("Unexpected provider release");
    for (const surah of mushaf) {
      const variant = surah.variants.find((variant) => variant.voiceId === source.voice);
      if (!variant) continue;
      try {
        const timing = release.surahs[surah.surah]?.word_timings;
        if (!timing) throw new Error("No provider timing for this exact surah");
        const { verses, wordOccurrences, missing, omittedIntervals } = convertProviderTiming(
          timing,
          { ...variant, surah: surah.surah, verseCount: surah.verseCount },
          semantic,
        );
        const annotation = {
          reviewStatus: "owner-preview",
          source: `https://cdn.mp3quran.net/timings/2026.10.8/recitations/${source.id}.json`,
          authoredBy: "MP3Quran automatic word alignment, release 2026.10.8",
          reviewedBy: "",
          reviewedAt: "",
          acceptedBy: "Repository owner — local player implementation authorization",
          acceptedAt: [60, 181, 74].includes(source.id) ? "2026-11-29" : "2026-11-28",
          variantId: variant.id,
          sha256: variant.sha256,
          durationMs: variant.durationMs,
          unit: "milliseconds",
          verses,
          wordOccurrences,
        };
        const segment = {
          ...variant,
          variantId: variant.id,
          quranReference: { surah: surah.surah, ayahStart: 1, ayahEnd: surah.verseCount },
        };
        const issues = validateQuranTiming(annotation, segment);
        if (issues.length) throw new Error([...new Set(issues)].join("; "));
        const aliases = Object.values(AUDIO_CATALOG.assets).flatMap((asset) =>
          asset.segments.flatMap((segment) =>
            segment.quranReference?.surah === surah.surah &&
            segment.quranReference.ayahStart === 1 &&
            segment.quranReference.ayahEnd === surah.verseCount
              ? segment.variants
                  .filter((value) => value.sha256 === variant.sha256 && value.durationMs === variant.durationMs)
                  .map((value) => value.id)
              : [],
          ),
        );
        const variantIds = [...new Set([variant.id, ...aliases])].sort();
        const sha = write({ version: 1, variantIds, annotation });
        recordings.push([variant.sha256, sha]);
        evidence.push({
          surah: surah.surah,
          voice: source.voice,
          audioSha256: variant.sha256,
          annotationSha256: sha,
          variants: variantIds,
          occurrences: wordOccurrences.length,
          missingCanonicalWords: missing,
          omittedIntervals,
          sourceSha256: digest(original),
          source: annotation.source,
        });
      } catch (error) {
        rejected.push({ surah: surah.surah, voice: source.voice, reason: error.message });
      }
    }
  }
  recordings.sort(([a], [b]) => a.localeCompare(b));
  if (new Set(recordings.map(([sha]) => sha)).size !== recordings.length) throw new Error("Ambiguous recording index");
  const indexSha = write({ version: 1, recordings });
  fs.writeFileSync(
    "src/app/audio/providerTimingIndex.ts",
    `// Generated by scripts/import-mp3quran-timings.mjs. Optional index, not intervals.\nexport const PROVIDER_TIMING_INDEX_SHA = "${indexSha}";\n`,
  );
  fs.mkdirSync("docs/audio/provider-timings", { recursive: true });
  const report = {
    release: "2026.10.8",
    indexSha256: indexSha,
    recordings: evidence.length,
    bytes,
    evidence,
    rejected,
  };
  fs.writeFileSync("docs/audio/provider-timings/manifest.json", JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify({ recordings: evidence.length, bytes, rejected }, null, 2));
  return report;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  importProviderTimings(process.argv[2] ?? "output/audio-navigation-sync-20261128");
