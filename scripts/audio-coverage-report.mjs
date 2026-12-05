import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import { gunzipSync } from "node:zlib";

const OPTIONAL_PACK_MAX_COMPRESSED_BYTES = 250_000;
const OPTIONAL_PACK_MAX_DECODED_BYTES = 2_000_000;
const isSha256 = (value) => typeof value === "string" && /^[a-f0-9]{64}$/i.test(value);

/** Metadata diagnostics only. Candidates never create or restore assignments. */
export function inspectAudioCoverage({
  zikrs,
  catalog,
  fingerprint,
  suspensions = [],
  mushafRecords = [],
  isSourceAllowed = () => true,
  android = false,
}) {
  const assets = Object.values(catalog.assets);
  const approved = assets.filter((asset) => asset.reviewStatus === "approved");
  const assignedAssets = new Set(Object.values(catalog.assignments));
  const voices = new Map();
  function voice(id) {
    if (!voices.has(id)) voices.set(id, { id, collectionEntries: 0, mushafSurahs: 0, recordings: new Set() });
    return voices.get(id);
  }
  function completeVoices(asset) {
    if (asset.reviewStatus !== "approved" || !asset.segments.length) return [];
    const ids = new Set(asset.segments.flatMap((s) => s.variants.map((v) => v.voiceId)));
    const eligible = [...ids].filter((id) =>
      asset.segments.every((s) =>
        s.variants.some(
          (v) =>
            v.voiceId === id &&
            v.reviewStatus === "approved" &&
            isSourceAllowed(v.sourceId) &&
            catalog.sources[v.sourceId]?.attribution?.trim(),
        ),
      ),
    );
    if (!android && asset.defaultVoiceId && !eligible.includes(asset.defaultVoiceId)) return [];
    return eligible;
  }
  for (const asset of approved) {
    for (const segment of asset.segments) {
      for (const v of segment.variants) {
        if (v.reviewStatus === "approved" && isSourceAllowed(v.sourceId)) {
          voice(v.voiceId).recordings.add(`${v.relativePath}:${v.sha256}`);
        }
      }
    }
  }
  const entries = zikrs.map((zikr) => {
    const hash = fingerprint(zikr.arabicText);
    const assetId = catalog.assignments[zikr.id];
    const asset = catalog.assets[assetId];
    const textMatches = asset?.normalizedTextHash === hash;
    const availableVoices = asset && textMatches && zikr.audioAssetId === assetId ? completeVoices(asset) : [];
    for (const id of availableVoices) voice(id).collectionEntries++;
    const historical = suspensions.find((row) => row.id === zikr.id);
    const candidates = approved.filter((a) => a.normalizedTextHash === hash).map((a) => a.id);
    return {
      id: zikr.id,
      canonicalKey: zikr.canonicalKey,
      assetId: assetId ?? null,
      availableVoices,
      status: availableVoices.length ? "available" : historical ? "suspended-after-text-review" : "unavailable",
      exactCandidates: assetId ? [] : candidates,
      ...(historical ? { historicalAssetId: historical.assetId, historicalReason: historical.reason } : {}),
    };
  });
  for (const record of mushafRecords) {
    const ids = new Set();
    for (const variant of record.variants) {
      // Packed library variants are expanded by the caller before inspection.
      if (variant.reviewStatus !== "approved" || !isSourceAllowed(variant.sourceId)) continue;
      if (catalog.sources && !catalog.sources[variant.sourceId]?.attribution?.trim()) continue;
      ids.add(variant.voiceId);
      voice(variant.voiceId).recordings.add(`${variant.relativePath}:${variant.sha256}`);
    }
    for (const id of ids) voice(id).mushafSurahs++;
  }
  return {
    entries,
    voices: [...voices.values()]
      .map((row) => ({ ...row, recordings: row.recordings.size }))
      .sort((a, b) => a.id.localeCompare(b.id)),
    unassignedApprovedAssets: approved.filter((a) => !assignedAssets.has(a.id)).map((a) => a.id),
  };
}

/** Intentional withdrawals require a documented baseline change, never a silent loss. */
export function findAudioCoverageRegressions(
  coverage,
  mushafRecords,
  baseline,
  { isSourceAllowed = () => true, label = "" } = {},
) {
  const issues = [];
  const prefix = label ? `${label}: ` : "";
  const entries = new Map(coverage.entries.map((row) => [row.id, row]));
  for (const [id, voices] of Object.entries(baseline.collections)) {
    for (const voiceId of voices) {
      if (!entries.get(id)?.availableVoices.includes(voiceId)) {
        issues.push({
          code: "audio-coverage-regression",
          message: `${prefix}${id} lost ${voiceId} coverage.`,
          zikrId: id,
        });
      }
    }
  }
  const records = new Map(mushafRecords.map((row) => [row.surah, row]));
  for (const [voiceId, surahs] of Object.entries(baseline.mushaf)) {
    for (const surah of surahs) {
      if (
        !records
          .get(surah)
          ?.variants.some((v) => v.voiceId === voiceId && v.reviewStatus === "approved" && isSourceAllowed(v.sourceId))
      ) {
        issues.push({
          code: "audio-coverage-regression",
          message: `${prefix}Mushaf surah ${surah} lost ${voiceId} coverage.`,
        });
      }
    }
  }
  return issues;
}

/** Catch silent Mushaf, optional-pack, voice-label, Android-policy, and worship-clip drift locally. */
export function validateAudioDeliveryReadiness({
  catalog,
  rawMushafRecords,
  mushafRecords,
  surahs,
  getAudioVoices,
  getAudioVoiceName,
  isAudioSourceAllowed,
  mushafPackBase64,
  mushafPackSha,
  mushafPackBytes,
  waveformPackSha,
  waveformPackBytes,
  worshipClips = [],
  zikrs = [],
}) {
  const issues = [];
  const enabledDuaVoices = new Set(
    getAudioVoices("ar")
      .filter((v) => !v.disabled)
      .map((v) => v.id),
  );
  const filesByPath = new Map();
  const recordFile = (variant, owner) => {
    const existing = filesByPath.get(variant.relativePath);
    if (
      existing &&
      (existing.sha256 !== variant.sha256 ||
        existing.byteSize !== variant.byteSize ||
        existing.mimeType !== variant.mimeType)
    ) {
      issues.push({
        code: "conflicting-file-metadata",
        message: `${variant.relativePath} has conflicting byte/checksum/MIME metadata between ${existing.owner} and ${owner}.`,
      });
    } else if (!existing) {
      filesByPath.set(variant.relativePath, {
        sha256: variant.sha256,
        byteSize: variant.byteSize,
        mimeType: variant.mimeType,
        owner,
      });
    }
  };

  for (const asset of Object.values(catalog.assets)) {
    for (const segment of asset.segments) {
      for (const variant of segment.variants) {
        recordFile(variant, variant.id);
        if (asset.reviewStatus !== "approved" || variant.reviewStatus !== "approved") continue;
        if (!getAudioVoiceName(variant.voiceId, "ar")?.trim() || !getAudioVoiceName(variant.voiceId, "en")?.trim()) {
          issues.push({
            code: "missing-voice-label",
            message: `${variant.id} uses unregistered voiceId ${variant.voiceId}.`,
          });
        }
        if (asset.contentKind === "dua" && !enabledDuaVoices.has(variant.voiceId)) {
          issues.push({
            code: "disabled-dua-voice",
            message: `${variant.id} uses dua voiceId ${variant.voiceId} that is missing or disabled in audioVoices.ts.`,
          });
        }
        if (!isAudioSourceAllowed(variant.sourceId, true)) {
          issues.push({
            code: "android-source-blocked",
            message: `${variant.id} uses source ${variant.sourceId} that is blocked on Android.`,
          });
        }
      }
    }
  }

  if (!Array.isArray(mushafRecords) || mushafRecords.length !== surahs.length) {
    issues.push({
      code: "invalid-mushaf-registry",
      message: `Expected ${surahs.length} Mushaf audio records, found ${Array.isArray(mushafRecords) ? mushafRecords.length : "non-array"}.`,
    });
  } else {
    mushafRecords.forEach((record, index) => {
      const expected = surahs[index];
      if (
        !expected ||
        record.surah !== expected.number ||
        record.verseCount !== expected.versesCount ||
        !Array.isArray(record.pages) ||
        record.pages.length === 0 ||
        !/^arabic-v1-[a-f0-9]{16}$/.test(record.textHash ?? "")
      ) {
        issues.push({
          code: "invalid-mushaf-surah",
          message: `Mushaf surah ${expected?.number ?? index + 1} has invalid range, pages or textHash metadata.`,
        });
      }
      const seenVoices = new Set();
      let approvedCount = 0;
      for (const variant of record.variants ?? []) {
        if (seenVoices.has(variant.voiceId)) {
          issues.push({
            code: "duplicate-mushaf-voice",
            message: `Mushaf surah ${record.surah} lists ${variant.voiceId} more than once.`,
          });
        }
        seenVoices.add(variant.voiceId);
        recordFile(variant, variant.id);
        const source = catalog.sources[variant.sourceId];
        if (!source || !source.attribution?.trim() || !source.licenseName?.trim() || !source.licenseEvidence?.trim()) {
          issues.push({
            code: "missing-mushaf-source",
            message: `${variant.id} has incomplete source/attribution/licence metadata.`,
          });
        }
        if (
          !isSha256(variant.sha256) ||
          !(variant.byteSize > 0) ||
          !(variant.durationMs > 0) ||
          !variant.voiceName?.trim() ||
          /^(?:https?:)?\/\//i.test(variant.relativePath ?? "") ||
          (variant.relativePath ?? "").includes("..")
        ) {
          issues.push({
            code: "invalid-mushaf-variant",
            message: `${variant.id} has invalid checksum, size, duration, voiceName or path.`,
          });
        }
        if (variant.reviewStatus === "approved") {
          approvedCount++;
          if (!getAudioVoiceName(variant.voiceId, "ar")?.trim() || !getAudioVoiceName(variant.voiceId, "en")?.trim()) {
            issues.push({
              code: "missing-voice-label",
              message: `${variant.id} uses unregistered voiceId ${variant.voiceId}.`,
            });
          }
          if (!isAudioSourceAllowed(variant.sourceId, true)) {
            issues.push({
              code: "android-source-blocked",
              message: `${variant.id} uses source ${variant.sourceId} that is blocked on Android.`,
            });
          }
        }
      }
      if (approvedCount === 0) {
        issues.push({
          code: "missing-mushaf-approved-variant",
          message: `Mushaf surah ${record.surah} has no approved recording variants.`,
        });
      }
    });
  }

  try {
    const fallback = JSON.parse(gunzipSync(Buffer.from(mushafPackBase64 ?? "", "base64")).toString("utf8"));
    if (!Array.isArray(fallback) || fallback.length !== surahs.length) {
      issues.push({ code: "invalid-mushaf-fallback-pack", message: "Bundled MUSHAF_AUDIO_PACK is incomplete." });
    }
  } catch {
    issues.push({
      code: "invalid-mushaf-fallback-pack",
      message: "Bundled MUSHAF_AUDIO_PACK failed gzip/JSON decode.",
    });
  }

  function verifyOptionalPack(label, sha, bytes, validateDecoded) {
    if (!isSha256(sha) || !bytes) {
      issues.push({ code: "invalid-optional-audio-pack", message: `${label} optional pack is missing.` });
      return;
    }
    if (bytes.byteLength > OPTIONAL_PACK_MAX_COMPRESSED_BYTES) {
      issues.push({
        code: "optional-audio-pack-too-large",
        message: `${label} compressed size ${bytes.byteLength} exceeds runtime limit ${OPTIONAL_PACK_MAX_COMPRESSED_BYTES}.`,
      });
      return;
    }
    if (createHash("sha256").update(bytes).digest("hex") !== sha) {
      issues.push({ code: "optional-audio-pack-hash", message: `${label} SHA-256 does not match ${sha}.` });
      return;
    }
    try {
      const decoded = gunzipSync(bytes, { maxOutputLength: OPTIONAL_PACK_MAX_DECODED_BYTES });
      validateDecoded(JSON.parse(decoded.toString("utf8")));
    } catch {
      issues.push({
        code: "invalid-optional-audio-pack",
        message: `${label} failed gzip/JSON decode within ${OPTIONAL_PACK_MAX_DECODED_BYTES} bytes.`,
      });
    }
  }

  verifyOptionalPack("Mushaf audio", mushafPackSha, mushafPackBytes, (decoded) => {
    if (JSON.stringify(decoded) !== JSON.stringify(rawMushafRecords)) {
      issues.push({
        code: "stale-mushaf-optional-pack",
        message: "Packed Mushaf optional resource does not match mushafAudio.data.json.",
      });
    }
  });
  verifyOptionalPack("Audio waveform", waveformPackSha, waveformPackBytes, (decoded) => {
    if (!decoded || typeof decoded !== "object" || Array.isArray(decoded)) {
      issues.push({ code: "invalid-optional-audio-pack", message: "Packed waveform resource is not a JSON map." });
    }
  });

  if (worshipClips.length && zikrs.length) {
    const zikrById = new Map(zikrs.map((z) => [z.id, z]));
    for (const clip of worshipClips) {
      if (!clip.existingContent?.id) continue;
      const target = zikrById.get(clip.existingContent.id);
      if (!target || target.arabicText !== clip.spokenText) {
        issues.push({
          code: "broken-worship-audio-link",
          message: `Worship clip ${clip.id} (${clip.existingContent.id}) no longer matches displayed Arabic text.`,
        });
      }
    }
  }

  return issues;
}
