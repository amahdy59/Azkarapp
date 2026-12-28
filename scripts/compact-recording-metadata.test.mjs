import fs from "node:fs";
import path from "node:path";
import { Buffer } from "node:buffer";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { transformWithEsbuild } from "vite";
import { recordingMetadataCode, compactRecordingMetadata } from "./compact-recording-metadata.ts";
const decode = (code) => {
  const context = {};
  runInNewContext(code.replace("export default", "result="), context);
  return JSON.parse(JSON.stringify(context.result));
};
it("keeps code-looking authored strings inert in generated external modules", () => {
  const text = '";globalThis.injected=true;//\\\n\u2028\u2029</script><script>globalThis.injected=true</script>';
  for (const shared of [false, true]) {
    const data = { first: text.repeat(20), second: text.repeat(20), quoted: { ['";throw 1;//']: text } };
    const context = { injected: false };
    runInNewContext(recordingMetadataCode(data, shared).replace("export default", "result="), context);
    expect(context.injected).toBe(false);
    expect(JSON.parse(JSON.stringify(context.result))).toEqual(data);
  }
});
it("restores every recording field, array order, path and checksum from the actual catalogue", async () => {
  const source = JSON.parse(fs.readFileSync("src/app/audio/additionalAudio.data.json", "utf8")),
    code = recordingMetadataCode(source);
  expect(decode(code)).toEqual(source);
  const [plain, compact] = await Promise.all([
    transformWithEsbuild(`export default ${JSON.stringify(source)}`, "data.js", { minify: true, charset: "utf8" }),
    transformWithEsbuild(code, "data.js", { minify: true, charset: "utf8" }),
  ]);
  expect(decode(compact.code)).toEqual(source);
  expect(Buffer.byteLength(plain.code) - Buffer.byteLength(compact.code)).toBeGreaterThan(10000);
});
it("preserves nested/empty arrays, numeric sentinels, nulls, Unicode and special own keys", () => {
  const data = JSON.parse(
    '{"__proto__":{"safe":true},"empty":[],"array":[-1,0,null,"عَرَبِيّ 🌙",[0,-1],{}],"first":{"a":1,"b":2},"second":{"b":3,"a":4}}',
  );
  expect(decode(recordingMetadataCode(data))).toEqual(data);
  expect(Object.getPrototypeOf(decode(recordingMetadataCode(data)))).toBe(Object.prototype);
  expect(compactRecordingMetadata().transform("export default {}", "/repo/other.json")).toBeUndefined();
});

it("shares repeated recording strings losslessly without colliding with literal arrays or sentinels", async () => {
  const original = JSON.parse(fs.readFileSync("src/app/audio/additionalAudio.data.json", "utf8"));
  const shared = recordingMetadataCode(original, true);
  expect(decode(shared)).toEqual(original);
  const [before, after] = await Promise.all([
    transformWithEsbuild(recordingMetadataCode(original), "data.js", { minify: true, charset: "utf8" }),
    transformWithEsbuild(shared, "data.js", { minify: true, charset: "utf8" }),
  ]);
  expect(Buffer.byteLength(before.code) - Buffer.byteLength(after.code)).toBeGreaterThan(1000);
  const repeated = "Repeated Arabic transcript عَرَبِيّ and original source provenance. ".repeat(8);
  const tricky = {
    first: repeated,
    second: [repeated, [-2, 0], [-1, repeated]],
    third: { value: repeated },
    empty: [],
  };
  expect(decode(recordingMetadataCode(tricky, true))).toEqual(tricky);
  const keyed = JSON.parse('{"__proto__":{"id":"__proto__","value":[-3,0]},"second":{"id":"second","value":null}}');
  expect(decode(recordingMetadataCode(keyed, true))).toEqual(keyed);
  const result = compactRecordingMetadata().transform(
    "export default {}",
    path.resolve("src/app/audio/additionalAudio.data.json"),
  );
  expect(decode(result.code)).toEqual(original);
});

it("restores every worship, artwork and source field through the production transform", () => {
  for (const file of [
    "src/app/learning/worshipCurriculum.runtime.json",
    "src/app/learning/worshipContent.json",
    "src/app/learning/readerArtwork.json",
    "src/app/learning/readerArtworkPart2.json",
    "src/app/learning/readerArtworkAdditions.json",
    "src/app/content/quranWordMeanings.data.json",
    "src/app/content/reviewedCollectionCitations.json",
    "src/app/content/homeReminderFallbacks.json",
    "src/app/content/readerWordDefinitions.en.json",
    "src/app/content/quranWordQuiz.data.json",
    "src/app/learning/weeklyStories.review.json",
    "src/app/learning/nawawi.review.json",
    "src/app/learning/nawawi-benefits.review.json",
    "src/app/learning/nawawi-commentary.review.json",
    "src/app/learning/nawawi-glossary.review.json",
    "src/app/learning/nawawi-vocabulary.review.json",
  ]) {
    const original = JSON.parse(fs.readFileSync(file, "utf8"));
    const result = compactRecordingMetadata().transform("export default {}", path.resolve(file));
    expect(decode(result.code)).toEqual(original);
    expect(JSON.stringify(decode(result.code))).toBe(JSON.stringify(original));
    expect(Buffer.byteLength(result.code)).toBeLessThanOrEqual(Buffer.byteLength(recordingMetadataCode(original)));
  }
});
