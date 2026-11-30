/** Explicit, resumable authoring intake. Never invoked by application startup. */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { Buffer } from "node:buffer";
import { digest, convertProviderTiming } from "./import-mp3quran-timings.mjs";
import { readSemanticWords } from "./listening-alignment-inputs.mjs";
import { loadAudioUploadConfiguration, uploadImmutableAudio, verifyHostedAudio } from "./upload-opendua-audio.mjs";

const { fetch, AbortSignal } = globalThis;

export const HARAM_RECITERS = [
  {
    id: 60,
    code: "abdullah-juhani/r1",
    voice: "mp3quran-abdullah-al-juhani",
    ar: "عبدالله الجهني",
    en: "Abdullah Al-Juhani",
  },
  { id: 181, code: "bandar-baleela/r1", voice: "mp3quran-bandar-baleela", ar: "بندر بليلة", en: "Bandar Baleela" },
  { id: 74, code: "ali-jaber/r1", voice: "mp3quran-ali-jaber", ar: "علي جابر", en: "Ali Jaber" },
];
const root = "output/haram-reciters-20261129";
const run = (exe, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(exe, args, { windowsHide: true });
    const chunks = [];
    let error = "";
    child.stdout.on("data", (bytes) => chunks.push(bytes));
    child.stderr.on("data", (bytes) => {
      error = (error + bytes).slice(-2000);
    });
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0 ? resolve(Buffer.concat(chunks)) : reject(new Error(error || `Decoder exit ${code}`)),
    );
  });
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const write = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n");

async function downloadOriginal(url, file, byteSize) {
  const part = `${file}.partial`,
    checkpoint = `${part}.json`;
  const chunkSize = 4 * 1024 * 1024;
  const done = fs.existsSync(checkpoint) ? read(checkpoint) : [];
  const handle = fs.openSync(part, fs.existsSync(part) ? "r+" : "w+");
  try {
    const chunks = Array.from({ length: Math.ceil(byteSize / chunkSize) }, (_, index) => index).filter(
      (index) => !done.includes(index),
    );
    let next = 0;
    const results = await Promise.allSettled(
      Array.from({ length: 4 }, async () => {
        while (next < chunks.length) {
          const index = chunks[next++],
            start = index * chunkSize,
            end = Math.min(byteSize, start + chunkSize) - 1;
          for (let attempt = 1; ; attempt++) {
            try {
              const response = await fetch(url, {
                headers: { Range: `bytes=${start}-${end}` },
                signal: AbortSignal.timeout(90000),
              });
              if (
                response.status !== 206 ||
                response.headers.get("content-range") !== `bytes ${start}-${end}/${byteSize}`
              )
                throw new Error("Source byte range differs");
              const bytes = Buffer.from(await response.arrayBuffer());
              if (bytes.length !== end - start + 1) throw new Error("Truncated source range");
              fs.writeSync(handle, bytes, 0, bytes.length, start);
              done.push(index);
              write(checkpoint, done);
              break;
            } catch (error) {
              if (attempt >= 3) throw error;
            }
          }
        }
      }),
    );
    const failed = results.find((result) => result.status === "rejected");
    if (failed) throw failed.reason;
    fs.ftruncateSync(handle, byteSize);
  } finally {
    fs.closeSync(handle);
  }
  fs.renameSync(part, file);
}

export function validateHaramSource(source, target, record, semantic) {
  const timing = source.word_timings;
  const ayahs = source.ayah_timings;
  if (
    timing?.recitation_id !== target.id ||
    !ayahs?.complete ||
    timing.timings?.range?.kind !== "complete" ||
    timing.timings.range.gaps?.length ||
    timing.timings.range.ayahs?.start !== 1 ||
    timing.timings.range.ayahs?.end !== record.verseCount ||
    new Set(ayahs.ayahs.filter(([ayah]) => ayah > 0).map(([ayah]) => ayah)).size !== record.verseCount ||
    ayahs.ayahs.some(([ayah]) => !Number.isInteger(ayah) || ayah < -1 || ayah > record.verseCount)
  )
    throw new Error("Incomplete exact-recording Quran coverage");
  const result = convertProviderTiming(timing, record, semantic);
  if (!result.wordOccurrences.length) throw new Error("No acoustic word events");
  return result;
}

async function intake() {
  fs.mkdirSync(`${root}/media`, { recursive: true });
  const semantic = readSemanticWords("public/data/mushaf");
  const records = read("src/app/audio/mushafAudio.data.json");
  const tasks = [];
  for (const target of HARAM_RECITERS) {
    const file = `${root}/provider-${target.id}.json`;
    if (!fs.existsSync(file)) {
      const response = await fetch(`https://cdn.mp3quran.net/timings/2026.10.8/recitations/${target.id}.json`);
      if (!response.ok) throw new Error("Provider timing export unavailable");
      fs.writeFileSync(file, Buffer.from(await response.arrayBuffer()));
    }
    const source = read(file);
    if (source.release !== "2026.10.8" || source.recitation_id !== target.id)
      throw new Error("Unexpected timing release");
    for (const record of records) tasks.push({ target, record, source: source.surahs[record.surah] });
  }
  const onlyIndex = process.argv.indexOf("--only");
  if (onlyIndex >= 0) {
    const selected = new Set(process.argv[onlyIndex + 1].split(","));
    for (let i = tasks.length - 1; i >= 0; i--)
      if (!selected.has(`${tasks[i].target.id}-${String(tasks[i].record.surah).padStart(3, "0")}`)) tasks.splice(i, 1);
  }
  const priority = (number) =>
    [1, 67, 112, 113, 114].includes(number) ? [1, 67, 112, 113, 114].indexOf(number) - 10 : number;
  tasks.sort((a, b) => priority(a.record.surah) - priority(b.record.surah) || a.target.id - b.target.id);
  let next = 0,
    completed = 0;
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (next < tasks.length) {
        const { target, record, source } = tasks[next++];
        const file = `${target.id}-${String(record.surah).padStart(3, "0")}.mp3`;
        const local = `${root}/media/${file}`,
          receipt = `${local}.json`;
        try {
          if (fs.existsSync(receipt)) {
            const existing = read(receipt);
            if (
              existing.sha256 === source.word_timings.audio.sha256 &&
              existing.fullDecodePassed &&
              fs.existsSync(local) &&
              digest(fs.readFileSync(local)) === existing.sha256
            ) {
              completed++;
              continue;
            }
            throw new Error("Existing source receipt differs");
          }
          const identity = source.word_timings.audio;
          const expected = {
            sha256: identity.sha256,
            byteSize: identity.bytes,
            durationMs: source.word_timings.duration_ms,
            surah: record.surah,
            verseCount: record.verseCount,
          };
          validateHaramSource(source, target, expected, semantic);
          const sourceUrl = `https://cdn.mp3quran.net/audio/${target.code}/${String(record.surah).padStart(3, "0")}.mp3`;
          if (!fs.existsSync(local)) {
            await downloadOriginal(sourceUrl, local, identity.bytes);
          }
          const bytes = fs.readFileSync(local);
          if (bytes.length !== identity.bytes || digest(bytes) !== identity.sha256)
            throw new Error("Cached source differs");
          const ffroot = "output/consolidation-20261126/ffmpeg-bin";
          const probe = JSON.parse(
            (
              await run(`${ffroot}/ffprobe.exe`, [
                "-v",
                "error",
                "-select_streams",
                "a",
                "-show_entries",
                "format=duration:stream=codec_name",
                "-of",
                "json",
                local,
              ])
            ).toString(),
          );
          const durationMs = Math.round(Number(probe.format.duration) * 1000);
          if (!Number.isSafeInteger(durationMs) || probe.streams.length !== 1 || probe.streams[0].codec_name !== "mp3")
            throw new Error("Unsupported source codec/duration");
          const converted = validateHaramSource(source, target, { ...expected, durationMs }, semantic);
          // Decode the entire original while deriving 96 timeline peaks. No trimming/time scaling.
          const pcm = await run(`${ffroot}/ffmpeg.exe`, [
            "-v",
            "error",
            "-xerror",
            "-i",
            local,
            "-map",
            "0:a:0",
            "-ac",
            "1",
            "-ar",
            "1000",
            "-f",
            "f32le",
            "-",
          ]);
          const count = pcm.length / 4;
          const peaks = Array.from({ length: 96 }, (_, index) => {
            let peak = 0;
            for (let i = Math.floor((index * count) / 96); i < Math.floor(((index + 1) * count) / 96); i++)
              peak = Math.max(peak, Math.abs(pcm.readFloatLE(i * 4)));
            return peak;
          });
          const maximum = Math.max(...peaks);
          if (!(maximum > 0)) throw new Error("Silent original");
          write(receipt, {
            ...expected,
            durationMs,
            kind: "quran",
            voiceId: target.voice,
            recitationId: target.id,
            file,
            sourceUrl,
            sourceSha256: digest(fs.readFileSync(`${root}/provider-${target.id}.json`)),
            fullDecodePassed: true,
            relativePath: `quran/mp3quran/${target.voice}/${identity.sha256}.mp3`,
            peaks: peaks.map((peak) => Math.round((peak / maximum) * 255)),
            occurrences: converted.wordOccurrences.length,
            missingCanonicalWords: converted.missing,
            omittedIntervals: converted.omittedIntervals,
          });
          console.log(`Verified ${++completed}/${tasks.length}: ${file}`);
        } catch (error) {
          write(`${local}.rejected.json`, { file, error: error.message });
          console.log(`Rejected ${file}: ${error.message}`);
        }
      }
    }),
  );
  console.log(`Intake complete: ${completed}/${tasks.length}`);
}

async function upload(envFile) {
  const { httpsFetch } = await import("./audio-authoring-transport.mjs");
  const { uploadParts } = await import("./upload-audio-multipart.mjs");
  const configuration = loadAudioUploadConfiguration(envFile);
  const pending = fs
    .readdirSync(`${root}/media`)
    .filter((file) => file.endsWith(".mp3.json"))
    .sort((a, b) => read(`${root}/media/${a}`).byteSize - read(`${root}/media/${b}`).byteSize);
  let next = 0;
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      while (next < pending.length) {
        const file = pending[next++],
          item = read(`${root}/media/${file}`),
          receipt = `${root}/media/${item.file}.hosted.json`;
        if (fs.existsSync(receipt) && read(receipt).sha256 === item.sha256) continue;
        try {
          const variant = { ...item, mimeType: "audio/mpeg" },
            bytes = fs.readFileSync(`${root}/media/${item.file}`);
          let result;
          const existing = await httpsFetch(`${configuration.publicBase}/${variant.relativePath}`);
          console.log(`Hosting checked: ${item.file}, HTTP ${existing.status}`);
          if (existing.ok) {
            if (digest(Buffer.from(await existing.arrayBuffer())) !== variant.sha256)
              throw new Error("Immutable hosted original differs");
            result = "reused";
          } else {
            if (existing.status !== 404) throw new Error(`Hosted original HTTP ${existing.status}`);
            result =
              bytes.length > 8 * 1024 * 1024
                ? await uploadParts(variant, bytes, configuration, `${root}/media/${item.file}`)
                : await uploadImmutableAudio({
                    variant,
                    bytes,
                    configuration,
                    timeoutMs: 600000,
                    fetchImpl: httpsFetch,
                  });
          }
          await verifyHostedAudio(variant, configuration, 600000, httpsFetch);
          write(receipt, {
            sha256: item.sha256,
            byteSize: item.byteSize,
            result,
            checks: ["public-sha256", "audio-mime", "production-cors", "byte-ranges"],
          });
          console.log(`Hosted verified: ${item.file}`);
        } catch (error) {
          console.log(`Hosting retry needed: ${item.file}: ${error.message}`);
        }
      }
    }),
  );
}

function install() {
  const records = read("src/app/audio/mushafAudio.data.json"),
    additions = read("src/app/audio/additionalAudio.data.json");
  const { AUDIO_CATALOG } = loadTypeScriptModule("src/app/audio/audioManifest.ts");
  const evidence = read("docs/audio/expanded-library/evidence.json");
  const waveforms = read("src/app/audio/audioWaveforms.json");
  const installed = [];
  for (const target of HARAM_RECITERS)
    for (const record of records) {
      const file = `${target.id}-${String(record.surah).padStart(3, "0")}.mp3`,
        local = `${root}/media/${file}`;
      if (!fs.existsSync(`${local}.json`) || !fs.existsSync(`${local}.hosted.json`)) continue;
      const item = read(`${local}.json`),
        hosted = read(`${local}.hosted.json`);
      if (!item.fullDecodePassed || item.sha256 !== hosted.sha256 || item.byteSize !== hosted.byteSize)
        throw new Error("Unverified hosting");
      const variant = {
        id: `mushaf-${record.surah}-${target.voice}-${item.sha256.slice(0, 12)}`,
        voiceId: target.voice,
        relativePath: item.relativePath,
        durationMs: item.durationMs,
        byteSize: item.byteSize,
        sha256: item.sha256,
        reviewStatus: "approved",
        reviewedBy: "Automated exact-source verification under owner selection",
        reviewedAt: "2026-11-29",
      };
      const previous = record.variants.find((entry) => entry.voiceId === target.voice);
      if (previous && previous.sha256 !== variant.sha256) throw new Error("Existing immutable voice differs");
      if (!previous) record.variants.push(variant);
      for (const asset of Object.values(AUDIO_CATALOG.assets)) {
        if (
          asset.contentKind !== "quran" ||
          asset.requiredQuranRange?.surah !== record.surah ||
          asset.requiredQuranRange.ayahStart !== 1 ||
          asset.requiredQuranRange.ayahEnd !== record.verseCount ||
          asset.segments.length !== 1
        )
          continue;
        const segment = asset.segments[0];
        if (segment.variants.some((entry) => entry.voiceId === target.voice)) continue;
        const list = ((additions.additions[asset.id] ??= {})[segment.id] ??= []);
        list.push({ ...variant, id: `${asset.id}-${target.voice}-${item.sha256.slice(0, 12)}` });
      }
      const { peaks, ...proof } = item;
      if (!evidence.recordings.some((entry) => entry.sha256 === item.sha256)) evidence.recordings.push(proof);
      waveforms[item.sha256] = peaks;
      installed.push(proof);
    }
  if (!installed.length) throw new Error("No verified new originals");
  write("src/app/audio/mushafAudio.data.json", records);
  write("src/app/audio/additionalAudio.data.json", additions);
  write("docs/audio/expanded-library/evidence.json", evidence);
  write("src/app/audio/audioWaveforms.json", waveforms);
  const peaks = Object.fromEntries(
    Object.entries(waveforms).map(([sha, values]) => [sha, Buffer.from(values).toString("base64")]),
  );
  const waveformBytes = gzipSync(Buffer.from(JSON.stringify(peaks)), { level: 9 });
  if (waveformBytes.length > 250000) throw new Error("Optional waveform size limit");
  const waveformSha = digest(waveformBytes);
  fs.writeFileSync(`docs/audio/timing-assets/${waveformSha}.bin`, waveformBytes);
  fs.writeFileSync(
    "src/app/audio/audioWaveformPack.ts",
    `// Optional lossless exact-recording waveform data.\nexport const AUDIO_WAVEFORM_PACK_SHA = "${waveformSha}";\n`,
  );
  // Same optional, immutable cache boundary as the exact-recording timing resources.
  const packed = gzipSync(Buffer.from(JSON.stringify(records)), { level: 9 });
  if (packed.length > 250000) throw new Error("Optional catalogue size limit");
  const sha = digest(packed);
  fs.writeFileSync(`docs/audio/timing-assets/${sha}.bin`, packed);
  const existingPack = fs.readFileSync("src/app/audio/mushafAudioPack.ts", "utf8");
  const originalPack = existingPack.slice(0, existingPack.indexOf("export const MUSHAF_AUDIO_PACK_SHA")).trim();
  fs.writeFileSync(
    "src/app/audio/mushafAudioPack.ts",
    `${originalPack}\n\nexport const MUSHAF_AUDIO_PACK_SHA = "${sha}";\n`,
  );
  fs.mkdirSync("docs/audio/haram-reciters", { recursive: true });
  write("docs/audio/haram-reciters/evidence.json", {
    date: "2026-11-29",
    authority: "docs/agent/phases/HARAM_RECITERS_DOWNLOADS_LOCAL_2026_11_29.md",
    verification:
      "Exact-source bytes, complete decode, canonical ranges and immutable public hosting checked automatically. Independent human listening is not claimed.",
    catalogueSha256: sha,
    recordings: installed,
  });
  console.log(`Installed ${installed.length} hosted originals; optional catalogue ${packed.length} bytes`);
}
// Late import keeps the network/decode intake independent from application modules.
import { loadTypeScriptModule } from "./load-typescript-module.mjs";
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--intake")) await intake();
  else if (process.argv.includes("--upload")) await upload(process.argv[process.argv.indexOf("--env-file") + 1]);
  else if (process.argv.includes("--install")) install();
  else throw new Error("Choose --intake, --upload --env-file <private configuration>, or --install");
}
