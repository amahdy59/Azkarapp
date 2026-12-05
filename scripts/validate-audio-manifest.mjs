import fs from "node:fs";
import { probeAudioVariants } from "./probe-audio-variants.mjs";
import path from "node:path";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";
import {
  inspectAudioCoverage,
  findAudioCoverageRegressions,
  validateAudioDeliveryReadiness,
} from "./audio-coverage-report.mjs";

const root = process.cwd();
const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && args[0] !== "--local")) {
  console.error("Usage: node scripts/validate-audio-manifest.mjs [--local]");
  process.exit(1);
}
const localOnly = args[0] === "--local";
const content = loadTypeScriptModule(path.join(root, "src/app/content/azkar.ts"));
const comprehensive = loadTypeScriptModule(path.join(root, "src/app/content/comprehensiveDuas.ts"));
const fridayKahf = loadTypeScriptModule(path.join(root, "src/app/content/fridayKahf.ts"));
const manifest = loadTypeScriptModule(path.join(root, "src/app/audio/audioManifest.ts"));
const validation = loadTypeScriptModule(path.join(root, "src/app/audio/validateAudioCatalog.ts"));
const zikrs = [...content.ALL_AZKAR, ...comprehensive.COMPREHENSIVE_DUAS, ...fridayKahf.FRIDAY_KAHF];
const issues = validation.validateAudioCatalog(manifest.AUDIO_CATALOG, zikrs);

for (const zikr of zikrs) {
  if (!zikr.canonicalKey || !zikr.audioBehavior) {
    issues.push({
      code: "missing-audio-content-identity",
      message: `${zikr.id} has no finalized audio content identity.`,
    });
  }
  const assignment = manifest.AUDIO_CATALOG.assignments[zikr.id];
  if ((zikr.audioAssetId ?? undefined) !== (assignment ?? undefined)) {
    issues.push({ code: "content-assignment-conflict", message: `${zikr.id} does not match the assignment registry.` });
  }
}

const forbidden = ["getZikrAudioUrl", "useAudioPlayer", "everyayah.com/data"];
const sourceRoot = path.join(root, "src/app");
const sourceFiles = [];
const visit = (directory) => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) visit(target);
    else if (/\.[jt]sx?$/.test(entry.name) && !entry.name.endsWith(".test.ts") && !entry.name.endsWith(".test.tsx"))
      sourceFiles.push(target);
  }
};
visit(sourceRoot);
for (const file of sourceFiles) {
  const source = fs.readFileSync(file, "utf8");
  for (const marker of forbidden) {
    if (source.includes(marker))
      issues.push({ code: "legacy-resolver", message: `${path.relative(root, file)} contains ${marker}.` });
  }
}

const approvedVariants = Object.values(manifest.AUDIO_CATALOG.assets)
  .filter((asset) => asset.reviewStatus === "approved")
  .flatMap((asset) =>
    asset.segments.flatMap((segment) => segment.variants.filter((variant) => variant.reviewStatus === "approved")),
  );
// Main Mushaf recordings are loaded only on a listening request, preserving
// the startup/content graph. Their separate pinned registry has the same live
// availability gate as ordinary collection recordings.
const mushafRecords = JSON.parse(fs.readFileSync(path.join(root, "src/app/audio/mushafAudio.data.json"), "utf8"));
const { expandLibraryVariant } = loadTypeScriptModule("src/app/audio/libraryVerification.ts");
const { SURAHS } = loadTypeScriptModule("src/app/content/surahInfo.ts");
const { getAudioVoices, getAudioVoiceName } = loadTypeScriptModule("src/app/audio/audioVoices.ts");
const { isAudioSourceAllowed } = loadTypeScriptModule("src/app/audio/platformAudioPolicy.ts");
const { MUSHAF_AUDIO_PACK, MUSHAF_AUDIO_PACK_SHA } = loadTypeScriptModule("src/app/audio/mushafAudioPack.ts");
const { AUDIO_WAVEFORM_PACK_SHA } = loadTypeScriptModule("src/app/audio/audioWaveformPack.ts");
const worshipContent = JSON.parse(fs.readFileSync(path.join(root, "src/app/learning/worshipContent.json"), "utf8"));
const readPackBytes = (sha) => {
  const target = path.join(root, "docs/audio/timing-assets", `${sha}.bin`);
  return fs.existsSync(target) ? fs.readFileSync(target) : null;
};
const expandedMushaf = mushafRecords.map((record) => ({
  ...record,
  variants: record.variants.map(expandLibraryVariant),
}));
approvedVariants.push(
  ...expandedMushaf.flatMap((record) => record.variants.filter((variant) => variant.reviewStatus === "approved")),
);
const { createArabicTextFingerprint } = loadTypeScriptModule("src/app/audio/arabicMatching.ts");
const baseline = JSON.parse(fs.readFileSync(path.join(root, "scripts/audio-coverage-baseline.json"), "utf8"));
const allowAndroidSource = (sourceId) => isAudioSourceAllowed(sourceId, true);
issues.push(
  ...validateAudioDeliveryReadiness({
    catalog: manifest.AUDIO_CATALOG,
    rawMushafRecords: mushafRecords,
    mushafRecords: expandedMushaf,
    surahs: SURAHS,
    getAudioVoices,
    getAudioVoiceName,
    isAudioSourceAllowed,
    mushafPackBase64: MUSHAF_AUDIO_PACK,
    mushafPackSha: MUSHAF_AUDIO_PACK_SHA,
    mushafPackBytes: readPackBytes(MUSHAF_AUDIO_PACK_SHA),
    waveformPackSha: AUDIO_WAVEFORM_PACK_SHA,
    waveformPackBytes: readPackBytes(AUDIO_WAVEFORM_PACK_SHA),
    worshipClips: worshipContent.clips,
    zikrs,
  }),
  ...findAudioCoverageRegressions(
    inspectAudioCoverage({
      zikrs,
      catalog: manifest.AUDIO_CATALOG,
      fingerprint: createArabicTextFingerprint,
      mushafRecords: expandedMushaf,
    }),
    expandedMushaf,
    baseline,
  ),
  ...findAudioCoverageRegressions(
    inspectAudioCoverage({
      zikrs,
      catalog: manifest.AUDIO_CATALOG,
      fingerprint: createArabicTextFingerprint,
      mushafRecords: expandedMushaf,
      isSourceAllowed: allowAndroidSource,
      android: true,
    }),
    expandedMushaf,
    baseline,
    { isSourceAllowed: allowAndroidSource, label: "Android" },
  ),
);
const baseUrl = (process.env.VITE_AUDIO_BASE_URL || "https://pub-6e537fd865454e599c23a2bcfc22136e.r2.dev").replace(
  /\/+$/,
  "",
);
if (approvedVariants.length > 0 && !baseUrl) {
  issues.push({ code: "missing-base-url", message: "VITE_AUDIO_BASE_URL is required when approved assets exist." });
}

if (!localOnly && baseUrl) {
  issues.push(
    ...(await probeAudioVariants(approvedVariants, baseUrl, {
      origins: ["https://amahdy59.github.io", "https://wa-zaker.com", "https://localhost"],
    })),
  );
}

if (issues.length > 0) {
  console.error(`Audio manifest validation failed with ${issues.length} issue(s):`);
  for (const issue of issues) console.error(`- [${issue.code}] ${issue.message}`);
  process.exitCode = 1;
} else {
  console.log(
    `Audio manifest valid (${localOnly ? "local metadata; hosted probes required separately" : "including hosted probes"}): ${zikrs.length} zikr instances, ${Object.keys(manifest.AUDIO_CATALOG.assets).length} assets, ${Object.keys(manifest.AUDIO_CATALOG.assignments).length} approved mappings.`,
  );
}
