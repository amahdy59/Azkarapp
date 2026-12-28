import { readFileSync } from "node:fs";
import { Buffer } from "node:buffer";
import path from "node:path";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { compactDailyHadith, dailyHadithModuleCode } from "./compact-daily-hadith.ts";

it("restores every reviewed hadith, translation, notice and source field without a network request", async () => {
  const original = JSON.parse(readFileSync("src/app/content/dailyLearning/hadithC.data.json", "utf8"));
  const { code } = compactDailyHadith().transform(
    "export default {}",
    path.resolve("src/app/content/dailyLearning/hadithC.data.json"),
  );
  const context = {
    atob: globalThis.atob,
    Uint8Array: globalThis.Uint8Array,
    Blob: globalThis.Blob,
    DecompressionStream: globalThis.DecompressionStream,
    Response: globalThis.Response,
  };
  runInNewContext(code.replace("export default", "result="), context);
  expect(await context.result).toEqual(original);
  expect(JSON.stringify(await context.result)).toBe(JSON.stringify(original));
  expect(Buffer.byteLength(code)).toBeLessThan(66000);
});

it("preserves Unicode and code-looking data as inert JSON values", async () => {
  const original = { text: "عَرَبِيّ 🌙\n\u2028\u2029", hostile: '";globalThis.injected=true;//</script>' };
  const context = {
    atob: globalThis.atob,
    Uint8Array: globalThis.Uint8Array,
    Blob: globalThis.Blob,
    DecompressionStream: globalThis.DecompressionStream,
    Response: globalThis.Response,
    injected: false,
  };
  runInNewContext(dailyHadithModuleCode(original).replace("export default", "result="), context);
  expect(await context.result).toEqual(original);
  expect(context.injected).toBe(false);
});

it("only transforms the approved deferred hadith module", () => {
  expect(compactDailyHadith().transform("export default {}", "/repo/other.json")).toBeUndefined();
});
