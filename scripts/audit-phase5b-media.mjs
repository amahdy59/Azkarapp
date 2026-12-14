import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { pathToFileURL, URL } from "node:url";
import { gunzipSync } from "node:zlib";
import { Buffer } from "node:buffer";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";

const digest = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const evidenceRoot = "docs/agent/evidence/phase5b-media-2026-12-13";

/** Match the delivery owners: legacy worship stills have no mime field and
 * SingleScene uses worshipArtworkUrl; verified reader assets use the R2 base. */
export function artworkDeliveryReference(image, details) {
  if (!image.mime)
    return {
      ...details,
      domain: "instruction-image",
      deliveryOwner: "worshipArtworkUrl",
      sourceType: "github-learning-assets",
      url: `https://raw.githubusercontent.com/amahdy59/Azkarapp/main/docs/learning/assets/${image.path}`,
      bytes: image.bytes,
      sha256: image.sha256,
      mime: "image/webp",
      width: image.width,
      height: image.height,
    };
  return {
    ...details,
    domain: "instruction-image",
    deliveryOwner: "useReaderImage",
    sourceType: "r2-reader-images",
    bucket: "azkar-audio",
    key: `learning/reader-images/${image.path}`,
    bytes: image.bytes,
    sha256: image.sha256,
    mime: image.mime,
    width: image.width,
    height: image.height,
  };
}

/** Metadata comparisons do not prove full remote-byte identity or deletion safety. */
export function reconcileMedia(expected, buckets) {
  if (buckets.some((bucket) => !bucket.complete)) throw new Error("Incomplete bucket inventory");
  const objects = new Map();
  for (const bucket of buckets)
    for (const object of bucket.objects) {
      const identity = `${bucket.bucket}/${object.key}`;
      if (objects.has(identity)) throw new Error(`Duplicate inventory key: ${identity}`);
      objects.set(identity, object);
    }
  const mapped = expected.map((item) => {
    const object = objects.get(`${item.bucket}/${item.key}`);
    return {
      ...item,
      observedSize: object?.size ?? null,
      observedMime: object?.http_metadata?.contentType ?? null,
      status: !object
        ? "missing"
        : item.bytes != null && object.size !== item.bytes
          ? "size-mismatch"
          : "metadata-match",
      remoteSha256Verified: false,
    };
  });
  const references = new Set(mapped.map((item) => `${item.bucket}/${item.key}`));
  const candidates = [...objects]
    .filter(([identity]) => !references.has(identity))
    .map(([identity, object]) => ({
      identity,
      bytes: object.size,
      etag: object.etag,
      disposition:
        object.size === 0 && object.key.endsWith("/") ? "folder-marker" : "not-in-enumerated-registries; retain",
    }));
  const groups = new Map();
  for (const item of mapped)
    if (item.sha256) {
      const group = groups.get(item.sha256) ?? new Set();
      group.add(`${item.bucket}/${item.key}`);
      groups.set(item.sha256, group);
    }
  return {
    mapped,
    candidates,
    expectedHashAliases: [...groups]
      .filter(([, keys]) => keys.size > 1)
      .map(([sha256, keys]) => ({ sha256, keys: [...keys], remoteBytesVerified: false })),
  };
}

export function collectExpected({ hadithRoot } = {}) {
  const { AUDIO_CATALOG } = loadTypeScriptModule("src/app/audio/audioManifest.ts");
  const { getAudioVoices } = loadTypeScriptModule("src/app/audio/audioVoices.ts");
  const provider = read("docs/audio/provider-timings/manifest.json");
  const owner = read("src/app/audio/ownerTimingPartitions.json");
  const { OWNER_TIMING_PACK_SHA } = loadTypeScriptModule("src/app/audio/ownerTimingPreviews.ts");
  const ownerPacks = [
    { sha256: OWNER_TIMING_PACK_SHA, file: `public/data/listening-timings/owner-${OWNER_TIMING_PACK_SHA}.bin` },
    ...owner.map((row) => ({ sha256: row.sha256, file: `docs/audio/timing-assets/${row.sha256}.bin` })),
  ].map((row) => ({ ...row, records: JSON.parse(gunzipSync(fs.readFileSync(row.file))).records }));
  const { REVIEWED_TIMING_FILES } = loadTypeScriptModule("src/app/audio/reviewedTimingFiles.ts");
  const expected = [],
    recordings = [],
    externalResources = [];
  const add = (key, details) => expected.push({ bucket: "azkar-audio", key, ...details });
  const timingFor = (variant) => ({
    reviewed: REVIEWED_TIMING_FILES.filter(
      (row) => row.sha256 === variant.sha256 && row.variantIds.includes(variant.id) && !row.ownerPreview,
    ).map((row) => row.annotationSha256),
    ownerPreview: ownerPacks
      .filter((pack) => pack.records.some((row) => row.s === variant.sha256 && row.v.includes(variant.id)))
      .map((row) => row.sha256),
    providerEstimate: provider.evidence
      .filter((row) => row.audioSha256 === variant.sha256 && row.variants.includes(variant.id))
      .map((row) => row.annotationSha256),
  });
  for (const asset of Object.values(AUDIO_CATALOG.assets))
    for (const segment of asset.segments)
      for (const variant of segment.variants) {
        const row = {
          domain: "devotional",
          id: variant.id,
          assetId: asset.id,
          segmentId: segment.id,
          voiceId: variant.voiceId,
          language: variant.voiceId === "english-george" ? "en" : "ar",
          sourceId: variant.sourceId,
          reviewStatus: variant.reviewStatus,
          key: variant.relativePath,
          bytes: variant.byteSize,
          sha256: variant.sha256,
          mime: variant.mimeType,
          durationMs: variant.durationMs,
          transcriptHash: segment.normalizedTranscriptHash,
          timing: timingFor(variant),
        };
        recordings.push(row);
        add(row.key, { ...row, source: "src/app/audio/audioManifest.ts" });
      }
  for (const surah of read("src/app/audio/mushafAudio.data.json"))
    for (const variant of surah.variants) {
      const row = {
        domain: "mushaf",
        id: variant.id,
        surah: surah.surah,
        voiceId: variant.voiceId,
        language: "ar",
        sourceId: variant.sourceId ?? "mp3quran",
        reviewStatus: variant.reviewStatus,
        key: variant.relativePath,
        bytes: variant.byteSize,
        sha256: variant.sha256,
        mime: variant.mimeType ?? "audio/mpeg",
        durationMs: variant.durationMs,
        transcriptHash: surah.textHash,
        timing: timingFor(variant),
      };
      recordings.push(row);
      add(row.key, { ...row, source: "src/app/audio/mushafAudio.data.json" });
    }
  for (const file of ["readerArtwork", "readerArtworkAdditions", "readerArtworkPart2", "worshipArtwork"]) {
    const source = `src/app/learning/${file}.json`;
    for (const [id, image] of Object.entries(read(source).images ?? {})) {
      const reference = artworkDeliveryReference(image, { id, source });
      if (reference.bucket) expected.push(reference);
      else externalResources.push(reference);
    }
  }
  for (const file of fs.readdirSync("docs/audio/timing-assets"))
    if (file.endsWith(".bin")) {
      const bytes = fs.readFileSync(`docs/audio/timing-assets/${file}`);
      externalResources.push({
        domain: "timing-resource",
        source: `docs/audio/timing-assets/${file}`,
        url: `https://raw.githubusercontent.com/amahdy59/Azkarapp/main/docs/audio/timing-assets/${file}`,
        bytes: bytes.length,
        sha256: digest(bytes),
      });
    }
  for (const domain of ["tafsir", "tajweed"]) {
    const source =
      domain === "tafsir"
        ? "docs/external-sources/tafsir-muyassar/muyassar-1.0.1-48609d2ce36eef9a/manifest.json"
        : "docs/external-sources/tajweed-study/study-2-8460e95b8f9a12d0/manifest.json";
    const manifest = read(source),
      release = manifest.releaseId ?? manifest.release;
    for (const chapter of manifest.chapters)
      add(`${domain}/${release}/${chapter.path}`, {
        domain,
        source,
        id: String(chapter.surah),
        bytes: chapter.bytes,
        sha256: chapter.sha256,
      });
    const bytes = fs.readFileSync(source);
    add(`${domain}/${release}/manifest.json`, { domain, source, bytes: bytes.length, sha256: digest(bytes) });
  }
  const reminder = read("src/app/content/homeReminderManifest.json");
  add(new URL(reminder.url).pathname.slice(1), {
    domain: "reminder-data",
    source: "src/app/content/homeReminderManifest.json",
    bytes: reminder.bytes,
    sha256: reminder.sha256,
  });
  for (const resource of read("src/app/learning/catalogue.json")) {
    for (const asset of [
      resource.pack,
      ...resource.images,
      ...Object.values(resource.pdfs),
      ...(resource.previousPacks ?? []),
    ])
      externalResources.push({
        domain: "book-resource",
        resourceId: resource.id,
        language: resource.language,
        source: "src/app/learning/catalogue.json",
        url: `https://raw.githubusercontent.com/amahdy59/Azkarapp/main/docs/learning/assets/${asset.path}`,
        bytes: asset.bytes,
        sha256: asset.sha256,
      });
  }
  let hadith = null;
  if (hadithRoot) {
    const file = path.join(hadithRoot, "src/app/learning/nawawi.review.json");
    const bytes = fs.readFileSync(file),
      data = JSON.parse(bytes);
    hadith = {
      source: file,
      sourceSha256: digest(bytes),
      lessons: data.lessons.length,
      base: data.base,
      reviewOnly: true,
    };
    for (const lesson of data.lessons)
      for (const [voice, audio] of Object.entries(lesson.audio)) {
        const timingFile = path.join(hadithRoot, `src/app/learning/nawawi-timings/${lesson.id}.json`);
        const timingData = fs.existsSync(timingFile) ? read(timingFile) : {};
        const row = {
          domain: "hadith-review",
          id: `${lesson.id}:${voice}`,
          voiceId: `nawawi:${voice}`,
          language: voice === "ar" ? "ar" : "en",
          key: audio.path,
          sha256: audio.sha256,
          bytes: audio.bytes,
          reviewStatus: "private-review",
          transcriptHash: digest(Buffer.from(voice === "ar" ? lesson.arabic : lesson.translation)),
          timing: {
            reviewed: [],
            ownerPreview: [],
            providerEstimate: [],
            privateReviewEstimate: timingData[audio.sha256]?.length ? [digest(fs.readFileSync(timingFile))] : [],
          },
        };
        recordings.push(row);
        add(row.key, { ...row, source: "external-worktree:nawawi.review.json" });
      }
  }
  const voices = [...new Set([...getAudioVoices("en").map((v) => v.id), ...recordings.map((r) => r.voiceId)])]
    .sort()
    .map((voiceId) => {
      const rows = recordings.filter((r) => r.voiceId === voiceId);
      return {
        voiceId,
        disabled: getAudioVoices("en").find((v) => v.id === voiceId)?.disabled ?? false,
        registrations: rows.length,
        uniqueRecordings: new Set(rows.map((r) => r.sha256)).size,
        mushafSurahs: [...new Set(rows.filter((r) => r.domain === "mushaf").map((r) => r.surah))].sort((a, b) => a - b),
        reviewed: rows.filter((r) => r.timing.reviewed.length).length,
        ownerPreview: rows.filter((r) => r.timing.ownerPreview.length).length,
        providerEstimated: rows.filter((r) => r.timing.providerEstimate.length).length,
        privateReviewEstimated: rows.filter((r) => r.timing.privateReviewEstimate?.length).length,
        noEnumeratedTiming: rows.filter((r) => !Object.values(r.timing).some((v) => v.length)).length,
        humanListening: "not performed in Phase 5B",
      };
    });
  return {
    expected,
    externalResources,
    recordings,
    voices,
    sources: AUDIO_CATALOG.sources,
    hadith,
    assignmentCount: Object.keys(AUDIO_CATALOG.assignments).length,
  };
}

export function runAudit(options = {}) {
  const snapshot = read(`${evidenceRoot}/r2-inventory.json`);
  const data = collectExpected(options),
    reconciliation = reconcileMedia(data.expected, snapshot.buckets);
  const counts = {};
  for (const row of reconciliation.mapped) counts[row.status] = (counts[row.status] ?? 0) + 1;
  const result = {
    schema: 1,
    generatedAt: new Date().toISOString(),
    inventoryObservedAt: snapshot.observedAt,
    baseCommit: "66862515",
    scope: "local UX checkpoint; external Hadith review snapshot; metadata reconciliation only",
    counts,
    externalResources: data.externalResources,
    assignmentCount: data.assignmentCount,
    voices: data.voices,
    sources: data.sources,
    hadith: data.hadith,
    recordings: data.recordings,
    ...reconciliation,
  };
  fs.writeFileSync(
    options.outputFile ?? `${evidenceRoot}/media-reconciliation.json`,
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(
    JSON.stringify(
      {
        counts,
        expected: data.expected.length,
        recordings: data.recordings.length,
        candidates: result.candidates.length,
        voices: data.voices,
      },
      null,
      2,
    ),
  );
  return result;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  runAudit({ hadithRoot: process.argv[2], outputFile: process.argv[3] });
