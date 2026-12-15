import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";

/**
 * The CSS limits were raised from 134 kB / 23 kB in DEC-065. They had been
 * calibrated against a build that silently omitted every utility used only
 * inside src/app/components/ui (DEC-064 / F01), so they were never a ceiling on
 * a correct build — restoring 126 required rules cost 15.7 kB raw / 2.1 kB gzip.
 * The new numbers leave roughly the same proportional headroom over the
 * corrected build as the old ones did over the broken one. Do not raise them
 * again to make a build pass; reduce the CSS instead.
 *
 * Raised once more in DEC-109, from 160 kB to 164 kB raw, on an explicit user
 * decision. The 160 kB ceiling had drifted to roughly 1 kB of headroom, which
 * is less than one component's worth of styling: it had stopped separating
 * "this feature costs a little CSS" from "the purge broke again", and was
 * failing the first while a 15 kB regression of the second is what it exists to
 * catch. 164 kB restores ~3.7 kB of room without weakening that. The gzip
 * ceiling is deliberately unchanged — it is the number that reflects what is
 * actually shipped over the wire, and it still holds 1.4 kB of headroom.
 */
/**
 * `totalOutput` and `largestFile` walk the whole of dist/, not just dist/assets.
 * Everything copied verbatim from public/ lands outside dist/assets, so until
 * DEC-066 this gate could not see it at all — roughly 24 MB of unreferenced
 * masters, design sources and superseded imagery shipped on every release
 * without the budget noticing (F24/F25). The owner explicitly approved an
 * 11 MiB total-output exception on 2026-10-10 for the complete English Quran
 * corpus. Keep existing Mushaf JSON URLs readable by installed older clients.
 * On 2026-10-14 the owner explicitly approved 12 MiB for the supplied sleep
 * sharing cards, offline page 207 font and Home refinement release.
 * On 2026-12-09 the owner approved 13 MiB for the consolidated release,
 * subject to reviewing its asset growth and preserving the remaining guards.
 * On 2026-12-15 the owner approved 13.25 MiB (13,568 KiB) for the Tajweed
 * learning UX release (verified rule guide, bilingual explanations, Color
 * Guide panel/sheet, and unified contextual popover) while keeping all
 * per-file, compressed, initial-route, and baseline growth guards intact.
 * All per-file, compressed, initial-route and baseline growth guards remain.
 */
const limits = {
  javascript: 480 * 1024,
  css: 164 * 1024,
  asset: 1024 * 1024,
  javascriptGzip: 140 * 1024,
  cssGzip: 28 * 1024,
  initialGzip: 250 * 1024,
  totalOutput: 13568 * 1024,
  largestFile: 2 * 1024 * 1024,
};
/**
 * The ceilings above are backstops; this is the guard that does the work.
 *
 * A fixed ceiling answers one question — "has the purge broken?" — and answers
 * everything else by accident. It spent months at 14 bytes of headroom, where a
 * 200-byte layout fix and a 15 kB regression failed identically, and the only
 * available response to either was to argue about the ceiling. Neither outcome
 * is what the ceiling was for.
 *
 * So growth is measured against a recorded baseline instead. Creep fails; a
 * deliberate increase is accepted by updating `bundle-baseline.json` in the
 * same change, which puts the number in the diff where a reviewer can see it
 * and ask why. Ceiling changes require an explicit owner decision and review.
 */
const TOLERANCE = 0.02;
/** Below this, percentage growth is noise rather than creep. */
const TOLERANCE_FLOOR = 512;

const baselinePath = path.resolve("scripts/bundle-baseline.json");
const baseline = JSON.parse(await readFile(baselinePath, "utf8"));

function checkAgainstBaseline(name, actual) {
  const recorded = baseline.metrics?.[name];
  if (typeof recorded !== "number") {
    failures.push(`No baseline recorded for "${name}". Add it to scripts/bundle-baseline.json.`);
    return;
  }
  const allowance = Math.max(recorded * TOLERANCE, TOLERANCE_FLOOR);
  if (actual > recorded + allowance) {
    const growth = (((actual - recorded) / recorded) * 100).toFixed(1);
    failures.push(
      `${name}: ${actual} bytes is ${growth}% above the recorded ${recorded}.\n` +
        `      If that growth is intended, update scripts/bundle-baseline.json in this change so the number is reviewed.`,
    );
    return;
  }
  // A baseline that has drifted far above reality stops guarding anything.
  if (actual < recorded * 0.9) {
    console.log(
      `Note: ${name} is ${(((recorded - actual) / recorded) * 100).toFixed(1)}% below its baseline (${recorded} → ${actual}).\n` +
        "      Re-baselining keeps the guard tight.",
    );
  }
}

const distDirectory = path.resolve(process.argv[2] ?? "dist");
const assetsDirectory = path.join(distDirectory, "assets");
const entries = await readdir(assetsDirectory);
const failures = [];

async function* walkFiles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) yield* walkFiles(entryPath);
    else yield entryPath;
  }
}

let totalOutputSize = 0;
for await (const filePath of walkFiles(distDirectory)) {
  const size = (await stat(filePath)).size;
  totalOutputSize += size;
  if (size > limits.largestFile) {
    const relativePath = path.relative(distDirectory, filePath).split(path.sep).join("/");
    failures.push(`${relativePath}: ${size} bytes exceeds the ${limits.largestFile} byte single-file limit`);
  }
}
if (totalOutputSize > limits.totalOutput) {
  failures.push(`dist total: ${totalOutputSize} bytes exceeds ${limits.totalOutput} bytes`);
}

for (const entry of entries) {
  const filePath = path.join(assetsDirectory, entry);
  const size = (await stat(filePath)).size;
  const limit = entry.endsWith(".js") ? limits.javascript : entry.endsWith(".css") ? limits.css : limits.asset;
  if (size > limit) failures.push(`${entry}: ${size} bytes exceeds ${limit} bytes`);

  if (entry.endsWith(".js") || entry.endsWith(".css")) {
    const compressedSize = gzipSync(await readFile(filePath)).byteLength;
    const compressedLimit = entry.endsWith(".js") ? limits.javascriptGzip : limits.cssGzip;
    if (compressedSize > compressedLimit) {
      failures.push(`${entry}: ${compressedSize} gzip bytes exceeds ${compressedLimit} bytes`);
    }
    /* The one stylesheet every visitor loads, tracked by name-independent
       role rather than by its hashed filename. */
    if (entry.startsWith("index-") && entry.endsWith(".css")) {
      checkAgainstBaseline("stylesheetBytes", size);
      checkAgainstBaseline("stylesheetGzip", compressedSize);
    }
  }
}

const manifest = JSON.parse(await readFile(path.join(distDirectory, ".vite/manifest.json"), "utf8"));
const entryKey = Object.keys(manifest).find((key) => manifest[key].isEntry);
if (!entryKey) {
  failures.push("Build manifest does not contain an entry chunk.");
} else {
  const initialFiles = new Set();
  const visitManifestEntry = (key) => {
    const item = manifest[key];
    if (!item) return;
    if (item.file) initialFiles.add(item.file);
    for (const cssFile of item.css ?? []) initialFiles.add(cssFile);
    for (const importedKey of item.imports ?? []) visitManifestEntry(importedKey);
  };
  visitManifestEntry(entryKey);

  /*
   * The audio chunk is deferred on purpose (src/app/audio/lazyAudio.ts loads it
   * in the background after first paint, and vite.config.ts keeps it out of the
   * module preload). It had nonetheless become a static import of the entry:
   * the azkar corpus, which state.ts needs at startup, had been folded into it,
   * so every visitor fetched the audio manifest before the first screen and the
   * deferral was decorative. Under the gzip ceiling alone that cost 121 kB
   * quietly; named here it fails loudly instead.
   */
  const eagerAudio = [...initialFiles].filter((file) => file.split("/").pop().startsWith("audio-"));
  if (eagerAudio.length > 0) {
    failures.push(`Initial route statically imports the deferred audio chunk: ${eagerAudio.join(", ")}`);
  }

  let initialGzipSize = gzipSync(await readFile(path.join(distDirectory, "index.html"))).byteLength;
  for (const file of initialFiles) {
    initialGzipSize += gzipSync(await readFile(path.join(distDirectory, file))).byteLength;
  }
  if (initialGzipSize > limits.initialGzip) {
    failures.push(`Initial route: ${initialGzipSize} gzip bytes exceeds ${limits.initialGzip} bytes`);
  }
  checkAgainstBaseline("initialRouteGzip", initialGzipSize);

  const shellKey = Object.keys(manifest).find((key) => /\/App-[^/]+\.js$/.test(manifest[key].file));
  const homeKey = Object.keys(manifest).find((key) => /\/HomeScreen-[^/]+\.js$/.test(manifest[key].file));
  if (!shellKey || !homeKey) {
    failures.push("Build manifest does not contain the application shell and Home screen.");
  } else {
    visitManifestEntry(shellKey);
    visitManifestEntry(homeKey);
    let homeGzipSize = gzipSync(await readFile(path.join(distDirectory, "index.html"))).byteLength;
    for (const file of initialFiles) {
      if (/\/(?:audio-|baqarah-)/.test(file)) {
        failures.push(`Home statically imports a deferred audio or Al-Baqarah chunk: ${file}`);
      }
      homeGzipSize += gzipSync(await readFile(path.join(distDirectory, file))).byteLength;
    }
    checkAgainstBaseline("homeStartupGzip", homeGzipSize);
    console.log(`Home startup JavaScript, CSS and HTML: ${homeGzipSize} gzip bytes.`);
  }
}

if (failures.length) {
  console.error(`Bundle budget exceeded:\n${failures.join("\n")}`);
  process.exit(1);
}

console.log("Bundle budget passed.");
