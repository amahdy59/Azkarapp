import fs from "node:fs";
import crypto from "node:crypto";
import { gunzipSync } from "node:zlib";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";
import { readSemanticWords } from "./listening-alignment-inputs.mjs";

const { PROVIDER_TIMING_INDEX_SHA } = loadTypeScriptModule("src/app/audio/providerTimingIndex.ts");
const { validateQuranTiming } = loadTypeScriptModule("src/app/audio/quranTimings.ts");
const { AUDIO_CATALOG } = loadTypeScriptModule("src/app/audio/audioManifest.ts");
const semantic = readSemanticWords("public/data/mushaf");
const records = JSON.parse(fs.readFileSync("src/app/audio/mushafAudio.data.json"));
const evidence = JSON.parse(fs.readFileSync("docs/audio/provider-timings/manifest.json"));
function read(sha) {
  if (!/^[a-f0-9]{64}$/.test(sha)) throw new Error("Invalid provider timing digest");
  const bytes = fs.readFileSync(`docs/audio/timing-assets/${sha}.bin`);
  if (bytes.length > 250_000 || crypto.createHash("sha256").update(bytes).digest("hex") !== sha)
    throw new Error("Provider timing digest or size differs");
  return JSON.parse(gunzipSync(bytes, { maxOutputLength: 2_000_000 }));
}
const index = read(PROVIDER_TIMING_INDEX_SHA);
if (
  index.version !== 1 ||
  index.recordings.length !== evidence.recordings ||
  evidence.indexSha256 !== PROVIDER_TIMING_INDEX_SHA ||
  new Set(index.recordings.map(([sha]) => sha)).size !== index.recordings.length
)
  throw new Error("Provider index or evidence differs");
let count = 0,
  events = 0;
for (const [audioSha, sha] of index.recordings) {
  const data = read(sha);
  const record = records.find((record) => record.variants.some((variant) => variant.sha256 === audioSha));
  if (
    data.version !== 1 ||
    !record ||
    data.annotation.sha256 !== audioSha ||
    !data.variantIds?.length ||
    data.annotation.reviewStatus !== "owner-preview" ||
    !/^https:\/\/cdn\.mp3quran\.net\/timings\/2026\.10\.8\/recitations\/(60|74|89|107|113|181)\.json$/.test(
      data.annotation.source,
    )
  )
    throw new Error("Provider recording or provenance differs");
  for (const id of data.variantIds) {
    const variant =
      record.variants.find((variant) => variant.id === id) ??
      Object.values(AUDIO_CATALOG.assets)
        .flatMap((asset) => asset.segments.flatMap((segment) => segment.variants))
        .find((variant) => variant.id === id && variant.sha256 === audioSha);
    if (!variant) throw new Error("Unregistered provider timing alias");
    const segment = {
      ...variant,
      variantId: id,
      quranReference: { surah: record.surah, ayahStart: 1, ayahEnd: record.verseCount },
    };
    const errors = validateQuranTiming({ ...data.annotation, variantId: id }, segment);
    if (errors.length) throw new Error(`${id}: ${[...new Set(errors)].join("; ")}`);
  }
  for (const word of data.annotation.wordOccurrences ?? [])
    if (!semantic.get(word.verseKey)?.some((item) => item.position === word.position))
      throw new Error("Provider canonical word coordinate differs");
  const note = evidence.evidence.find((entry) => entry.audioSha256 === audioSha);
  if (note?.annotationSha256 !== sha || note.occurrences !== data.annotation.wordOccurrences.length)
    throw new Error("Provider evidence does not describe exact intervals");
  count++;
  events += data.annotation.wordOccurrences.length;
}
if (count !== records.reduce((sum, record) => sum + record.variants.length, 0))
  throw new Error("Mushaf recording coverage is incomplete");
console.log(
  `Validated ${count} exact-file provider estimates and ${events} acoustic word events; original content and recording identities preserved.`,
);
