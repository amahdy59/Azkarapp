import { test } from "vitest";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { Buffer } from "node:buffer";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";
import { HARAM_RECITERS, validateHaramSource } from "./prepare-haram-reciters.mjs";
const target = HARAM_RECITERS[0];
test("retains exhaustive public byte proofs for every hosted original", () => {
  const evidence = JSON.parse(fs.readFileSync("docs/audio/haram-reciters/evidence.json", "utf8"));
  const proofs = JSON.parse(fs.readFileSync("docs/audio/haram-reciters/public-byte-proofs.json", "utf8"));
  assert.equal(proofs.recordings.length, 342);
  let ranges = 0;
  for (const original of evidence.recordings) {
    const proof = proofs.recordings.find((item) => item.sha256 === original.sha256);
    assert.equal(proof.byteSize, original.byteSize);
    for (const check of ["audio-mime", "production-cors", "byte-ranges"]) assert.ok(proof.checks.includes(check));
    if (!proof.publicRanges) {
      assert.ok(proof.checks.includes("public-sha256"));
      continue;
    }
    assert.ok(proof.checks.includes("public-complete-range-sha256"));
    let next = 0;
    for (const [start, end, sha] of proof.publicRanges) {
      assert.equal(start, next);
      assert.ok(end >= start && end - start < 2 * 1024 * 1024);
      assert.match(sha, /^[a-f0-9]{64}$/);
      next = end + 1;
      ranges++;
    }
    assert.equal(next, original.byteSize);
  }
  assert.equal(ranges, 2510);
});
test("browser fixtures retain the exact attributed Al-Ikhlas originals outside the install bundle", () => {
  const evidence = JSON.parse(fs.readFileSync("docs/audio/haram-reciters/evidence.json", "utf8"));
  for (const reciter of HARAM_RECITERS) {
    const original = evidence.recordings.find((item) => item.voiceId === reciter.voice && item.surah === 112);
    assert.ok(original, reciter.voice);
    const bytes = fs.readFileSync(`media/haram-reciter-fixtures/${reciter.id}-112.mp3`);
    assert.equal(bytes.byteLength, original.byteSize);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), original.sha256);
  }
});
test("adds every selected reciter's 114 verified originals and exact timings while preserving prior voices", () => {
  const records = JSON.parse(fs.readFileSync("src/app/audio/mushafAudio.data.json", "utf8"));
  const evidence = JSON.parse(fs.readFileSync("docs/audio/haram-reciters/evidence.json", "utf8"));
  const timings = JSON.parse(fs.readFileSync("docs/audio/provider-timings/manifest.json", "utf8"));
  const { MUSHAF_AUDIO_PACK } = loadTypeScriptModule("src/app/audio/mushafAudioPack.ts");
  const originals = JSON.parse(gunzipSync(Buffer.from(MUSHAF_AUDIO_PACK, "base64")));
  assert.equal(evidence.recordings.length, 342);
  const added = new Set(HARAM_RECITERS.map((reciter) => reciter.voice));
  for (const original of originals) {
    const current = records.find((record) => record.surah === original.surah);
    assert.deepEqual(
      { ...current, variants: current.variants.filter((variant) => !added.has(variant.voiceId)) },
      original,
    );
    for (const reciter of HARAM_RECITERS) {
      const variant = current.variants.find((item) => item.voiceId === reciter.voice);
      assert.ok(variant, `${reciter.voice}:${current.surah}`);
      const proof = evidence.recordings.find((item) => item.sha256 === variant.sha256);
      assert.equal(proof.fullDecodePassed, true);
      assert.equal(proof.surah, current.surah);
      assert.equal(proof.verseCount, current.verseCount);
      assert.equal(proof.byteSize, variant.byteSize);
      assert.equal(proof.durationMs, variant.durationMs);
      assert.ok(
        timings.evidence.some((item) => item.audioSha256 === variant.sha256 && item.variants.includes(variant.id)),
      );
    }
  }
});
const record = { surah: 1, verseCount: 2, sha256: "a".repeat(64), byteSize: 100, durationMs: 1000 };
const semantic = new Map([
  ["1:1", [{ position: 1, text: "نص" }]],
  ["1:2", [{ position: 1, text: "نص" }]],
]);
const source = {
  ayah_timings: {
    complete: true,
    ayahs: [
      [0, 0, 10],
      [1, 100, 200],
      [1, 210, 300],
      [2, 400, 500],
    ],
  },
  word_timings: {
    recitation_id: target.id,
    surah: 1,
    audio: { sha256: record.sha256, bytes: 100 },
    duration_ms: 1000,
    alignment: { text_source: { edition: "hafs" } },
    timings: { range: { kind: "complete", gaps: [], ayahs: { start: 1, end: 2 } } },
    estimated: [],
    ayahs: {
      1: {
        1: [
          [100, 200, 1],
          [210, 300, 2],
        ],
      },
      2: { 1: [[400, 500, 1]] },
    },
  },
};
test("keeps repeated ayahs/words while verifying complete selected Hafs originals", () => {
  const result = validateHaramSource(source, target, record, semantic);
  assert.equal(result.wordOccurrences.length, 3);
  assert.equal(result.missing, 0);
  assert.deepEqual(
    result.wordOccurrences.map((word) => word.occurrence),
    [1, 2, 1],
  );
});
test("rejects another reciter, changed original bytes, incomplete coverage and unsupported edition", () => {
  for (const altered of [
    { ...source, ayah_timings: { complete: true, ayahs: [[1, 100, 200]] } },
    {
      ...source,
      ayah_timings: {
        complete: true,
        ayahs: [
          [1, 100, 200],
          [3, 300, 400],
        ],
      },
    },
    { ...source, word_timings: { ...source.word_timings, recitation_id: 74 } },
    { ...source, word_timings: { ...source.word_timings, audio: { sha256: "b".repeat(64), bytes: 100 } } },
    { ...source, word_timings: { ...source.word_timings, alignment: { text_source: { edition: "warsh" } } } },
  ])
    assert.throws(() => validateHaramSource(altered, target, record, semantic));
});
