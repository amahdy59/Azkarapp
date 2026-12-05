import { Buffer } from "node:buffer";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import {
  inspectAudioCoverage,
  findAudioCoverageRegressions,
  validateAudioDeliveryReadiness,
} from "./audio-coverage-report.mjs";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";

test("checked-in R2 policy preserves range download access for web and Android origins", () => {
  const { rules } = JSON.parse(readFileSync("docs/audio/r2-cors.json", "utf8"));
  for (const origin of ["https://amahdy59.github.io", "https://wa-zaker.com", "https://localhost"]) {
    const matching = rules.filter((rule) => rule.allowed.origins.includes(origin));
    expect(matching.length, `${origin} must have a complete read-only range rule`).toBeGreaterThan(0);
    expect(
      matching.some(
        (rule) =>
          ["GET", "HEAD"].every((method) => rule.allowed.methods.includes(method)) &&
          (rule.allowed.headers ?? []).some((header) => header.toLowerCase() === "range") &&
          ["content-range", "content-length", "accept-ranges"].every((header) =>
            (rule.exposeHeaders ?? []).some((exposed) => exposed.toLowerCase() === header),
          ),
      ),
      `${origin} must support range preflight and expose download metadata`,
    ).toBe(true);
  }
});

const recording = (voiceId, path = voiceId, status = "approved") => ({
  voiceId,
  relativePath: path,
  sha256: "checksum",
  sourceId: "source",
  reviewStatus: status,
});
const asset = (id, hash, segments) => ({ id, normalizedTextHash: hash, reviewStatus: "approved", segments });

test("counts shared exact assignments per instance and recordings once; incomplete voices remain unavailable", () => {
  const shared = recording("arabic", "shared.mp3");
  const catalog = {
    sources: { source: { attribution: "Known speaker" } },
    assignments: { a: "shared", b: "shared", changed: "shared" },
    assets: {
      shared: asset("shared", "same", [
        { variants: [shared, recording("english")] },
        { variants: [shared, recording("english", "english-2", "rejected")] },
      ]),
      candidate: asset("candidate", "unmapped", [{ variants: [recording("arabic", "candidate")] }]),
    },
  };
  const result = inspectAudioCoverage({
    catalog,
    fingerprint: (text) => text,
    zikrs: ["a", "b"]
      .map((id) => ({ id, audioAssetId: "shared", arabicText: "same" }))
      .concat([
        { id: "changed", audioAssetId: "shared", arabicText: "changed" },
        { id: "c", arabicText: "unmapped" },
      ]),
  });
  expect(result.entries.map((row) => row.availableVoices)).toEqual([["arabic"], ["arabic"], [], []]);
  expect(result.voices.find((row) => row.id === "arabic")).toMatchObject({ collectionEntries: 2, recordings: 2 });
  expect(result.entries[3].exactCandidates).toEqual(["candidate"]);
  expect(catalog.assignments).not.toHaveProperty("c");
  expect(result.unassignedApprovedAssets).toEqual(["candidate"]);
});

test("distinguishes a historical suspension from a later exact replacement and deduplicates Mushaf aliases", () => {
  const variant = recording("reciter");
  const result = inspectAudioCoverage({
    fingerprint: (text) => text,
    catalog: {
      sources: { source: { attribution: "Known speaker" } },
      assignments: { restored: "replacement" },
      assets: { replacement: asset("replacement", "current", [{ variants: [variant] }]) },
    },
    zikrs: [
      { id: "suspended", arabicText: "current" },
      { id: "restored", audioAssetId: "replacement", arabicText: "current" },
    ],
    suspensions: ["suspended", "restored"].map((id) => ({ id, assetId: "old", reason: "Text changed" })),
    mushafRecords: [{ variants: [variant, variant, recording("rejected", "bad", "rejected")] }],
  });
  expect(result.entries.map((row) => row.status)).toEqual(["suspended-after-text-review", "available"]);
  expect(result.voices).toEqual([{ id: "reciter", collectionEntries: 1, mushafSurahs: 1, recordings: 1 }]);
});

test("excludes unavailable attribution, unapproved assets and stale content assignments", () => {
  const result = inspectAudioCoverage({
    fingerprint: (text) => text,
    catalog: {
      sources: { source: { attribution: "" } },
      assignments: { a: "a", b: "b", stale: "a" },
      assets: {
        a: asset("a", "same", [{ variants: [recording("arabic")] }]),
        b: { ...asset("b", "same", [{ variants: [recording("arabic")] }]), reviewStatus: "pending" },
      },
    },
    zikrs: [
      { id: "a", audioAssetId: "a", arabicText: "same" },
      { id: "b", audioAssetId: "b", arabicText: "same" },
      { id: "stale", arabicText: "same" },
    ],
  });
  expect(result.entries.every((row) => row.availableVoices.length === 0)).toBe(true);
});

test("real report includes Friday, all reciters and truthful offline/suspension diagnostics", () => {
  const output = execFileSync(process.execPath, ["scripts/generate-audio-mapping-report.mjs"], {
    encoding: "utf8",
    timeout: 20_000,
  });
  const catalog = loadTypeScriptModule("src/app/audio/audioManifest.ts").AUDIO_CATALOG;
  const compact = output.replace(/ +/g, " ");
  expect(compact).toContain(`| Approved audio mappings | ${Object.keys(catalog.assignments).length} |`);
  expect(output).toContain("Not probed by this report");
  expect(compact).toContain("| Local validation issues | 0 |");
  expect(compact).toContain("| `friday-dua-18` | available |");
  expect(compact).toContain("| `friday-dua-13` | suspended-after-text-review |");
  expect(compact).toContain("| `ne-ref-1` | available |");
  expect(output).toContain("`mp3quran-ali-jaber`");
  expect(compact).not.toContain("| Unavailable URLs | 0 |");
});

test("baseline catches deleted assignments, lost voices and rejected/missing surahs while allowing additions", () => {
  const coverage = { entries: [{ id: "kept", availableVoices: ["arabic", "new-voice"] }] };
  const baseline = {
    collections: { kept: ["arabic", "english"], removed: ["arabic"] },
    mushaf: { reciter: [1, 2, 3] },
  };
  const records = [
    { surah: 1, variants: [recording("reciter")] },
    { surah: 2, variants: [recording("reciter", "two", "rejected")] },
  ];
  expect(findAudioCoverageRegressions(coverage, records, baseline).map((issue) => issue.message)).toEqual([
    "kept lost english coverage.",
    "removed lost arabic coverage.",
    "Mushaf surah 2 lost reciter coverage.",
    "Mushaf surah 3 lost reciter coverage.",
  ]);
  expect(
    findAudioCoverageRegressions(coverage, records, { collections: { kept: ["arabic"] }, mushaf: { reciter: [1] } }),
  ).toEqual([]);
});

test("enforces web default-voice availability and Android source eligibility", () => {
  const catalog = {
    sources: {
      allowed: { attribution: "Known speaker" },
      webOnly: { attribution: "Web speaker" },
    },
    assignments: { a: "asset-a" },
    assets: {
      "asset-a": {
        ...asset("asset-a", "same", [
          {
            variants: [
              { ...recording("default-voice", "d.mp3"), sourceId: "webOnly" },
              { ...recording("backup-voice", "b.mp3"), sourceId: "allowed" },
            ],
          },
        ]),
        defaultVoiceId: "default-voice",
      },
    },
  };
  const zikrs = [{ id: "a", audioAssetId: "asset-a", arabicText: "same" }];
  const allowAndroid = (sourceId) => sourceId === "allowed";

  const brokenDefaultWeb = inspectAudioCoverage({
    zikrs,
    catalog: {
      ...catalog,
      sources: { ...catalog.sources, webOnly: { attribution: "" } },
    },
    fingerprint: (text) => text,
  });
  expect(brokenDefaultWeb.entries[0].availableVoices).toEqual([]);

  const androidView = inspectAudioCoverage({
    zikrs,
    catalog,
    fingerprint: (text) => text,
    isSourceAllowed: allowAndroid,
    android: true,
    mushafRecords: [
      {
        surah: 1,
        variants: [
          { ...recording("web-reciter", "w.mp3"), sourceId: "webOnly" },
          { ...recording("android-reciter", "a.mp3"), sourceId: "allowed" },
        ],
      },
    ],
  });
  expect(androidView.entries[0].availableVoices).toEqual(["backup-voice"]);
  expect(
    findAudioCoverageRegressions(
      androidView,
      [
        {
          surah: 1,
          variants: [{ ...recording("web-reciter", "w.mp3"), sourceId: "webOnly" }],
        },
      ],
      { collections: { a: ["default-voice"] }, mushaf: { "web-reciter": [1] } },
      { isSourceAllowed: allowAndroid, label: "Android" },
    ).map((issue) => issue.message),
  ).toEqual(["Android: a lost default-voice coverage.", "Android: Mushaf surah 1 lost web-reciter coverage."]);
});

test("catches conflicting file metadata, oversized/stale optional packs, voice/policy drift and broken worship audio links", () => {
  const sha = "a".repeat(64);
  const otherSha = "b".repeat(64);
  const rawMushaf = [
    {
      surah: 1,
      verseCount: 7,
      textHash: "arabic-v1-0123456789abcdef",
      pages: [{ page: 1, startAyah: 1, endAyah: 7 }],
      variants: [
        {
          id: "mushaf-1",
          voiceId: "unlisted-reciter",
          voiceName: "Reciter",
          relativePath: "shared/path.mp3",
          mimeType: "audio/mpeg",
          durationMs: 1000,
          byteSize: 200,
          sha256: otherSha,
          sourceId: "blocked",
          reviewStatus: "approved",
        },
      ],
    },
  ];
  const stalePack = gzipSync(JSON.stringify([]));
  const stalePackSha = createHash("sha256").update(stalePack).digest("hex");
  const oversizedWaveform = Buffer.alloc(250_001, 1);

  const issues = validateAudioDeliveryReadiness({
    catalog: {
      sources: {
        blocked: {
          id: "blocked",
          name: "Blocked",
          attribution: "Speaker",
          licenseName: "Licence",
          licenseEvidence: "internal:ok",
        },
      },
      assignments: {},
      assets: {
        dua1: {
          id: "dua1",
          contentKind: "dua",
          reviewStatus: "approved",
          segments: [
            {
              variants: [
                {
                  id: "dua-variant",
                  voiceId: "disabled-voice",
                  voiceName: "Speaker",
                  relativePath: "shared/path.mp3",
                  mimeType: "audio/mpeg",
                  durationMs: 1000,
                  byteSize: 100,
                  sha256: sha,
                  sourceId: "blocked",
                  reviewStatus: "approved",
                },
              ],
            },
          ],
        },
      },
    },
    rawMushafRecords: rawMushaf,
    mushafRecords: rawMushaf,
    surahs: [{ number: 1, versesCount: 7 }],
    getAudioVoices: () => [{ id: "disabled-voice", disabled: true }],
    getAudioVoiceName: (id) => (id === "disabled-voice" ? "Speaker" : undefined),
    isAudioSourceAllowed: () => false,
    mushafPackBase64: gzipSync(JSON.stringify(rawMushaf)).toString("base64"),
    mushafPackSha: stalePackSha,
    mushafPackBytes: stalePack,
    waveformPackSha: sha,
    waveformPackBytes: oversizedWaveform,
    worshipClips: [{ id: "clip-1", spokenText: "old text", existingContent: { id: "z-1" } }],
    zikrs: [{ id: "z-1", arabicText: "corrected text" }],
  });

  expect(issues.map((issue) => issue.code)).toEqual(
    expect.arrayContaining([
      "disabled-dua-voice",
      "android-source-blocked",
      "conflicting-file-metadata",
      "missing-voice-label",
      "stale-mushaf-optional-pack",
      "optional-audio-pack-too-large",
      "broken-worship-audio-link",
    ]),
  );
});
