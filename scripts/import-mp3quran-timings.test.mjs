import { test } from "vitest";
import assert from "node:assert/strict";
import { convertProviderTiming } from "./import-mp3quran-timings.mjs";

const record = { sha256: "a".repeat(64), byteSize: 100, durationMs: 1000, surah: 1, verseCount: 1 };
const semantic = new Map([
  [
    "1:1",
    [
      { position: 1, text: "بَعْدَ مَا" },
      { position: 2, text: "نَصٌّ ۚ" },
    ],
  ],
]);
const source = {
  audio: { sha256: record.sha256, bytes: 100 },
  surah: 1,
  duration_ms: 1000,
  alignment: { text_source: { edition: "hafs" } },
  ayahs: {
    1: {
      1: [[100, 300, 1]],
      2: [[250, 400, 1]],
      3: [
        [500, 700, 1],
        [750, 900, 2],
      ],
    },
  },
  estimated: [],
};
test("maps existing multiword semantic tokens without changing text or inventing boundaries", () => {
  const value = convertProviderTiming(source, record, semantic);
  assert.deepEqual(
    value.wordOccurrences.map(({ position, occurrence, startMs, endMs }) => [position, occurrence, startMs, endMs]),
    [
      [1, 1, 100, 300],
      [1, 2, 250, 400],
      [2, 1, 500, 700],
      [2, 2, 750, 900],
    ],
  );
  assert.equal(value.missing, 0);
});
test("rejects swapped bytes, unsupported editions and incompatible word coordinates", () => {
  for (const patch of [
    { audio: { ...source.audio, sha256: "b".repeat(64) } },
    { duration_ms: 9000 },
    { alignment: { text_source: { edition: "warsh" } } },
    { ayahs: { 1: { ...source.ayahs[1], 4: [[100, 200, 1]] } } },
  ])
    assert.throws(() => convertProviderTiming({ ...source, ...patch }, record, semantic));
});
test("leaves an out-of-recording word empty instead of estimating or stretching its end", () => {
  const value = convertProviderTiming(
    { ...source, ayahs: { 1: { 1: [[100, 300, 1]], 2: [[300, 400, 1]], 3: [[900, 1001, 1]] } } },
    record,
    semantic,
  );
  assert.equal(value.omittedIntervals, 1);
  assert.equal(value.missing, 1);
  assert.equal(
    value.wordOccurrences.some((word) => word.position === 2),
    false,
  );
});
