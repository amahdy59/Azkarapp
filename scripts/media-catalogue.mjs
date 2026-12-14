import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL, URL } from "node:url";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";

export const CATALOGUE_PATH = "docs/media/catalogue.json";
const SHA256 = /^[a-f0-9]{64}$/;
const STATES = new Set(["active", "legacy", "superseded", "archived", "unresolved"]);
const MIME = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  webp: "image/webp",
  avif: "image/avif",
  png: "image/png",
  jpg: "image/jpeg",
  svg: "image/svg+xml",
  woff2: "font/woff2",
  pdf: "application/pdf",
  json: "application/json",
  bin: "application/gzip",
  gz: "application/gzip",
};
const digest = (value) => createHash("sha256").update(value).digest("hex");
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const extension = (key) => key.split(".").at(-1);
const sortById = (values) => values.sort((a, b) => a.id.localeCompare(b.id, "en"));

export function validateMediaKey(key) {
  if (
    typeof key !== "string" ||
    key.length > 1024 ||
    !/^[a-z0-9][a-z0-9._/-]*$/.test(key) ||
    key.split("/").some((part) => !part || part === "." || part === "..")
  )
    throw new Error("Invalid canonical media key: " + key);
  return key;
}

export function validateUpload(asset, key) {
  validateMediaKey(key);
  if (!SHA256.test(asset.sha256) || !Number.isSafeInteger(asset.bytes) || asset.bytes < 1 || !asset.mime)
    throw new Error("Upload requires immutable SHA-256, positive byte size and MIME");
  if (!key.includes(asset.sha256)) throw new Error("New immutable key must contain its complete SHA-256");
  if (MIME[extension(key)] !== asset.mime) throw new Error("File extension and MIME disagree");
  if (!/^(audio|images|data)\//.test(key)) throw new Error("New uploads require an audio, images or data family");
  if (/^images\/learning\/[^/]+\//.test(key))
    throw new Error("Learning images must sit flat under images/learning/<sha256>.<ext>");
  if (/^data\/(?:tafsir|tajweed)\/\d+\//.test(key))
    throw new Error("Use release folders under data/tafsir/<release>/ or data/tajweed/<release>/");
  if (key.startsWith("data/reminder-data/")) throw new Error("Use data/reminders/ for reminder data");
  if (!asset.source || !asset.reviewStatus || !asset.rights)
    throw new Error("Upload requires source, review and rights metadata");
}

export function validateCatalogue(catalogue) {
  if (catalogue.schema !== 1 || !Array.isArray(catalogue.assets)) throw new Error("Unsupported media catalogue");
  const ids = new Set(),
    locations = new Map(),
    sourceObjects = new Map(),
    destinations = new Map(),
    useIds = new Set();
  for (const asset of catalogue.assets) {
    if (
      asset.id !== "sha256:" + asset.sha256 ||
      !SHA256.test(asset.sha256) ||
      ids.has(asset.id) ||
      !Number.isSafeInteger(asset.bytes) ||
      asset.bytes < 1
    )
      throw new Error("Invalid or duplicated immutable asset");
    ids.add(asset.id);
    if (!asset.locations.length || !asset.uses.length || !asset.source || !asset.rights || !asset.reviewStatus)
      throw new Error("Asset lacks locations, uses or provenance: " + asset.id);
    for (const location of asset.locations) {
      const url = new URL(location.url);
      if (url.protocol !== "https:" || url.username || url.password || !STATES.has(location.lifecycle))
        throw new Error("Unsafe media location: " + location.url);
      const previous = locations.get(location.url);
      if (previous && previous !== asset.id) throw new Error("Conflicting media URL: " + location.url);
      locations.set(location.url, asset.id);
      if (location.bucket && location.key) {
        const sourceKey = location.bucket + "/" + location.key;
        if (sourceObjects.has(sourceKey) && sourceObjects.get(sourceKey) !== asset.id)
          throw new Error("Conflicting source object: " + sourceKey);
        sourceObjects.set(sourceKey, asset.id);
      }
      if (location.destination) {
        validateMediaKey(location.destination.key);
        const key = location.destination.bucket + "/" + location.destination.key;
        if (destinations.has(key) && destinations.get(key) !== asset.id)
          throw new Error("Conflicting destination: " + key);
        destinations.set(key, asset.id);
        if (
          MIME[extension(location.destination.key)] &&
          asset.mime &&
          MIME[extension(location.destination.key)] !== asset.mime
        )
          throw new Error("Destination changes file format: " + key);
      }
    }
    for (const use of asset.uses) {
      if (!use.id || useIds.has(use.id) || !use.family || !use.contentId)
        throw new Error("Invalid or duplicated app use");
      useIds.add(use.id);
      if (!asset.locations.some((location) => location.url === use.url))
        throw new Error("Use has no location: " + use.id);
      if (use.recordingSetId && !catalogue.recordingSets.some((set) => set.id === use.recordingSetId))
        throw new Error("Unknown recording set: " + use.recordingSetId);
      if (use.audioSha256 && !SHA256.test(use.audioSha256)) throw new Error("Invalid timing audio identity");
    }
  }
  for (const asset of catalogue.assets)
    for (const use of asset.uses)
      if (use.audioSha256 && !ids.has("sha256:" + use.audioSha256))
        throw new Error("Orphan recording timing: " + use.id);
  return { assets: ids.size, locations: locations.size, uses: useIds.size };
}

function normalizeDestination(row) {
  if (row.migrationAction !== "copy-after-approval") return null;
  if (row.domain === "instruction-image") {
    return {
      bucket: "azkar-audio",
      key: validateMediaKey(
        "images/learning/" + row.expectedSha256 + "." + extension(new URL(row.currentUrl).pathname),
      ),
    };
  }
  const clean = row.finalProposedR2Key.toLowerCase().replace(/[^a-z0-9._/-]/g, "-");
  const key = /^(audio|images)\//.test(clean) ? clean : "data/" + clean;
  return { bucket: "azkar-audio", key: validateMediaKey(key) };
}

/** Authoring metadata is separate from runtime activation. */
export function buildCatalogue(
  rows,
  { recordingSets = [], images = [], provenance = new Map(), timingBindings = [] } = {},
) {
  const assets = new Map();
  const timingByUse = new Map(timingBindings.map((row) => [row.appUse, row]));
  const imageByUrl = new Map(images.map((row) => [row.currentUrl, row]));
  for (const row of rows) {
    if (!SHA256.test(row.expectedSha256) || !Number.isSafeInteger(row.expectedBytes) || row.expectedBytes < 1)
      throw new Error("Unresolved expected file identity: " + row.currentUrl);
    const hash = row.expectedSha256,
      inherited = provenance.get(hash);
    const asset = assets.get(hash) ?? {
      id: "sha256:" + hash,
      sha256: hash,
      bytes: row.expectedBytes,
      mime: row.observedMime || MIME[extension(new URL(row.currentUrl).pathname)] || "application/octet-stream",
      source: inherited?.source ?? row.source ?? row.sourceRecordingUrl ?? "audit:media-2026-12-14",
      rights: inherited?.rights ?? { status: "inherited; consult owning source registry" },
      reviewStatus: inherited?.reviewStatus ?? "inherited; consult owning source registry",
      locations: [],
      uses: [],
    };
    if (asset.bytes !== row.expectedBytes) throw new Error("Conflicting sizes for " + hash);
    const image = imageByUrl.get(row.currentUrl);
    if (!asset.locations.some((location) => location.url === row.currentUrl))
      asset.locations.push({
        url: row.currentUrl,
        bucket: row.bucket || null,
        key: row.currentKey || null,
        lifecycle: image
          ? { retired: "archived", superseded: "superseded", "legacy-responsive-variant": "legacy", active: "active" }[
              image.status
            ]
          : row.domain === "hosted-visual-candidate"
            ? "unresolved"
            : "active",
        verification: row.audioVerification ?? row.byteVerification ?? "unverified",
        destination: normalizeDestination(row),
        hold:
          row.audioVerification === "fresh-complete-file-verification-incomplete"
            ? "owner-no-download; incomplete fresh verification"
            : null,
        retain: true,
      });
    const timing = timingByUse.get(row.appUse);
    const use = {
      id: digest(row.domain + "\n" + row.appUse + "\n" + row.currentUrl),
      family: row.domain,
      contentId: String(row.appUse),
      url: row.currentUrl,
      variantId: row.recordingVariant || null,
      voiceId: row.voice || null,
      surah: row.surah || null,
      recordingSetId: row.recordingSetId || null,
      sourceRegistry: row.source || null,
      source: inherited?.source ?? row.source ?? row.sourceRecordingUrl ?? null,
      rights: inherited?.rights ?? asset.rights,
      reviewStatus: inherited?.reviewStatus ?? asset.reviewStatus,
      ...(row.domain === "quran-timing-binding" ? { audioSha256: timing?.audioSha256 } : {}),
    };
    if (!asset.uses.some((entry) => entry.id === use.id)) asset.uses.push(use);
    assets.set(hash, asset);
  }
  const result = {
    schema: 1,
    purpose: "Engineering media ownership and immutable publication. Current delivery URLs remain authoritative.",
    scope: "main and identified local UX review inputs from the 2026-12-14 owner-approved audit",
    recordingSets: recordingSets
      .map(({ id, voice, sourceParent, evidence }) => ({ id, voice, sourceParent, evidence }))
      .sort((a, b) => a.id.localeCompare(b.id, "en")),
    assets: sortById([...assets.values()]),
  };
  for (const asset of result.assets) {
    asset.locations.sort((a, b) => a.url.localeCompare(b.url, "en"));
    sortById(asset.uses);
  }
  validateCatalogue(result);
  return result;
}

export function buildCopyPlan(catalogue, inventory) {
  validateCatalogue(catalogue);
  const observed = new Map(
    inventory.map(([bucket, key, bytes, etag, mime]) => [bucket + "/" + key, { bytes, etag, mime }]),
  );
  const copies = new Map(),
    held = [],
    external = [];
  for (const asset of catalogue.assets)
    for (const location of asset.locations) {
      if (!location.destination) continue;
      if (location.hold) {
        held.push({ url: location.url, reason: location.hold });
        continue;
      }
      if (!location.bucket || !location.key) {
        external.push({ url: location.url, reason: "source remains on its existing delivery owner" });
        continue;
      }
      const source = observed.get(location.bucket + "/" + location.key);
      if (!source || source.bytes !== asset.bytes || !source.etag)
        throw new Error("Source inventory mismatch: " + location.url);
      const destinationKey = location.destination.bucket + "/" + location.destination.key;
      const existing = observed.get(destinationKey);
      if (existing && existing.bytes !== asset.bytes) throw new Error("Destination size conflict: " + destinationKey);
      const job = {
        id: digest(location.bucket + "/" + location.key + "\n" + destinationKey + "\n" + asset.sha256),
        sourceBucket: location.bucket,
        sourceKey: location.key,
        sourceEtag: source.etag,
        destinationBucket: location.destination.bucket,
        destinationKey: location.destination.key,
        sha256: asset.sha256,
        bytes: asset.bytes,
        mime: source.mime || asset.mime,
      };
      copies.set(destinationKey, job);
    }
  return { schema: 1, copies: sortById([...copies.values()]), held, external };
}

export function checkAudioCoverage(catalogue) {
  const known = new Map(
    catalogue.assets.flatMap((asset) =>
      asset.locations.map((location) => [new URL(location.url).pathname.slice(1), asset]),
    ),
  );
  const catalog = loadTypeScriptModule("src/app/audio/audioManifest.ts").AUDIO_CATALOG;
  const recordings = Object.values(catalog.assets).flatMap((asset) =>
    asset.segments.flatMap((segment) => segment.variants),
  );
  recordings.push(...read("src/app/audio/mushafAudio.data.json").flatMap((surah) => surah.variants));
  for (const variant of recordings) {
    if (!variant.relativePath.startsWith("audio/"))
      throw new Error("Runtime recording must use canonical audio/ prefix: " + variant.relativePath);
    const asset = known.get(variant.relativePath);
    if (!asset || asset.sha256 !== variant.sha256 || asset.bytes !== variant.byteSize)
      throw new Error("Runtime recording is missing or changed in media catalogue: " + variant.id);
    if (
      !asset.locations.some(
        (location) =>
          location.lifecycle === "active" && location.url === "https://media.wa-zaker.com/" + variant.relativePath,
      )
    )
      throw new Error("Runtime recording lacks an active media.wa-zaker.com location: " + variant.id);
  }
  const edition = read("src/app/learning/nawawi.review.json");
  for (const lesson of edition.lessons)
    for (const track of Object.values(lesson.audio)) {
      if (!track.path.startsWith("audio/"))
        throw new Error("Hadith recording must use canonical audio/ prefix: " + track.path);
      const asset = known.get(track.path);
      if (!asset || asset.sha256 !== track.sha256 || asset.bytes !== track.bytes)
        throw new Error("Hadith recording is missing or changed: " + lesson.id);
    }
  return { recordingRegistrations: recordings.length, hadithLessons: edition.lessons.length };
}

export function registerMediaAsset(catalogue, entry) {
  validateCatalogue(catalogue);
  validateUpload(entry, entry.key);
  if (
    !entry.publication ||
    entry.publication.sha256 !== entry.sha256 ||
    entry.publication.bytes !== entry.bytes ||
    !entry.publication.receipt
  )
    throw new Error("A matching publication receipt is required");
  const url = new URL(entry.publication.url);
  if (url.protocol !== "https:" || url.pathname.slice(1) !== entry.key || !entry.uses?.length)
    throw new Error("Published URL and app uses must match the canonical key");
  const result = globalThis.structuredClone(catalogue);
  let asset = result.assets.find((item) => item.sha256 === entry.sha256);
  if (!asset) {
    asset = {
      id: "sha256:" + entry.sha256,
      sha256: entry.sha256,
      bytes: entry.bytes,
      mime: entry.mime,
      source: entry.source,
      rights: entry.rights,
      reviewStatus: entry.reviewStatus,
      locations: [],
      uses: [],
    };
    result.assets.push(asset);
  }
  if (asset.bytes !== entry.bytes || asset.mime !== entry.mime)
    throw new Error("Existing immutable file identity differs");
  if (!asset.locations.some((item) => item.url === url.href))
    asset.locations.push({
      url: url.href,
      bucket: "azkar-audio",
      key: entry.key,
      lifecycle: "active",
      verification: "publication receipt " + entry.publication.receipt,
      destination: null,
      hold: null,
      retain: true,
    });
  for (const item of entry.uses) {
    const use = {
      ...item,
      url: url.href,
      source: entry.source,
      rights: entry.rights,
      reviewStatus: entry.reviewStatus,
      id: digest(item.family + "\n" + item.contentId + "\n" + url.href),
    };
    if (!asset.uses.some((existing) => existing.id === use.id)) asset.uses.push(use);
  }
  sortById(result.assets);
  validateCatalogue(result);
  return result;
}

function save(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = file + "." + process.pid + ".tmp";
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + "\n");
  fs.renameSync(temporary, file);
}

function main(args) {
  const [command, ...values] = args;
  if (command === "check") {
    const catalogue = read(values[0] || CATALOGUE_PATH);
    console.log({ ...validateCatalogue(catalogue), ...checkAudioCoverage(catalogue) });
  } else if (command === "plan") {
    if (!values[0] || !values[1]) throw new Error("plan requires inventory.json and output.json");
    save(values[1], buildCopyPlan(read(CATALOGUE_PATH), read(values[0])));
  } else if (command === "check-upload") {
    const entry = read(values[0]);
    validateUpload(entry, entry.key);
    console.log("Upload naming, identity, format and provenance passed");
  } else if (command === "register") {
    if (!values[0]) throw new Error("register requires a published entry.json");
    save(CATALOGUE_PATH, registerMediaAsset(read(CATALOGUE_PATH), read(values[0])));
    console.log("Registered immutable media and preserved existing locations and uses");
  } else {
    throw new Error(
      "Use check [catalogue.json], plan <inventory.json> <output.json>, check-upload <entry.json>, or register <entry.json>",
    );
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  main(process.argv.slice(2));
