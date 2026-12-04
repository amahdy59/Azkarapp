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

it("restores every worship, artwork and source field through the production transform", () => {
  for (const file of [
    "src/app/learning/worshipCurriculum.runtime.json",
    "src/app/learning/worshipContent.json",
    "src/app/learning/readerArtwork.json",
    "src/app/content/reviewedCollectionCitations.json",
    "src/app/content/homeReminderFallbacks.json",
  ]) {
    const original = JSON.parse(fs.readFileSync(file, "utf8"));
    const result = compactRecordingMetadata().transform("export default {}", path.resolve(file));
    expect(decode(result.code)).toEqual(original);
  }
});
