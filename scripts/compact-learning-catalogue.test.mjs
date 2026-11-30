import fs from "node:fs";
import { Buffer } from "node:buffer";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { transformWithEsbuild } from "vite";
import { learningCatalogueCode, compactLearningCatalogue } from "./compact-learning-catalogue.ts";

it("restores every real book identity, prior offline pack, image and PDF field with smaller emitted metadata", async () => {
  const original = JSON.parse(fs.readFileSync("src/app/learning/catalogue.json", "utf8"));
  const code = learningCatalogueCode(original);
  const context = {};
  runInNewContext(code.replace("export default", "result="), context);
  expect(JSON.parse(JSON.stringify(context.result))).toEqual(original);
  const before = await transformWithEsbuild(`export default ${JSON.stringify(original)};`, "catalogue.js", {
    minify: true,
  });
  const after = await transformWithEsbuild(code, "catalogue.js", { minify: true });
  expect(Buffer.byteLength(after.code)).toBeLessThan(Buffer.byteLength(before.code) - 1000);
  expect(compactLearningCatalogue().apply).toBe("build");
  expect(compactLearningCatalogue().transform("export default []", "/repo/unrelated.json")).toBeUndefined();
});

it("refuses malformed, extended or mismatched immutable asset metadata", () => {
  const sha256 = "a".repeat(64);
  const asset = { path: sha256 + ".bin", sha256, bytes: 10, mime: "application/gzip" };
  for (const changed of [
    { ...asset, path: "../outside.bin" },
    { ...asset, bytes: -1 },
    { ...asset, extra: "must not disappear" },
    { ...asset, path: sha256 + ".js" },
    { ...asset, mime: "application/pdf" },
  ])
    expect(learningCatalogueCode([{ pack: changed }])).toBeUndefined();
  expect(learningCatalogueCode({})).toBeUndefined();
});
