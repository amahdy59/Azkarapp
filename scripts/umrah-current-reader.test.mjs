import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { expect, it } from "vitest";
import { compileSourceEnglishEdition, sourceEnglishDefinitions } from "./source-english-editions.mjs";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

it("ships the exact corrected 138-page English reader independently of PDF preparation", () => {
  const manifest = read("docs/learning/source-editions/umrah-current-reader.json");
  for (const input of manifest.inputs) expect(sha(fs.readFileSync(input.file))).toBe(input.sha256);
  const edition = compileSourceEnglishEdition(sourceEnglishDefinitions.find((d) => d.id === manifest.resourceId));
  expect(edition.pack.units).toHaveLength(138);
  expect(sha(edition.bytes)).toBe(manifest.pack[0]);
  const bytes = fs.readFileSync(`docs/learning/assets/${manifest.pack[0]}.bin`);
  expect(bytes.length).toBe(manifest.pack[1]);
  expect(JSON.parse(gunzipSync(bytes))).toEqual(edition.pack);
  expect(edition.pack.units.find((u) => u.id === "p-117").text).toContain("acknowledge to You my sin");
  expect(edition.pack.units.find((u) => u.id === "p-116").text).toContain("Ibn Majah 3850");
});
