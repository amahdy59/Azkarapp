import fs from "node:fs";
import { runInNewContext } from "node:vm";
import { Buffer } from "node:buffer";
import { expect, it } from "vitest";
import { transformWithEsbuild } from "vite";
import { umrahReferenceCode } from "./compact-umrah-references.ts";
const data = () => JSON.parse(fs.readFileSync("src/app/learning/umrahReaderReferences.json", "utf8"));
it("restores all 138 page bindings and every primary/custom reference exactly with smaller emitted data", async () => {
  const original = data(),
    code = umrahReferenceCode(original),
    context = {};
  runInNewContext(code.replace("export default", "result="), context);
  expect(JSON.parse(JSON.stringify(context.result))).toEqual(original);
  const options = { minify: true, charset: "utf8" };
  const [before, after] = await Promise.all([
    transformWithEsbuild(`export default ${JSON.stringify(original)}`, "refs.js", options),
    transformWithEsbuild(code, "refs.js", options),
  ]);
  expect(Buffer.byteLength(before.code) - Buffer.byteLength(after.code)).toBeGreaterThan(2000);
});
it("refuses unknown fields, missing page identities and malformed links without discarding them", () => {
  const original = data();
  expect(umrahReferenceCode({ ...original, newField: "preserve" })).toBeUndefined();
  expect(umrahReferenceCode({ ...original, pages: original.pages.slice(1) })).toBeUndefined();
  expect(umrahReferenceCode({ ...original, links: ["not-an-id"] })).toBeUndefined();
  expect(umrahReferenceCode({ ...original, links: [["bukhari:1", "https://example.org", "extra"]] })).toBeUndefined();
});
