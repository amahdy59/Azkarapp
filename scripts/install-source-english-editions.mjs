import fs from "node:fs";
import { format, resolveConfig } from "prettier";
import { sourceEnglishManifestPath, sourceEnglishHash } from "./source-english-editions.mjs";
const manifest = JSON.parse(fs.readFileSync(sourceEnglishManifestPath, "utf8"));
const verification = JSON.parse(
  fs.readFileSync("output/books-lessons-audit-2026-11-30/source-english-pdf-verification.json", "utf8"),
);
if (manifest.resources.length !== 3 || verification.status !== "pass" || verification.editions.length !== 9)
  throw Error("Incomplete English export verification");
for (const [file, hash] of Object.entries(manifest.inputs))
  if (sourceEnglishHash(fs.readFileSync(file)) !== hash) throw Error(`Stale English export input ${file}`);
const compact = (asset) => {
  const bytes = fs.readFileSync(`docs/learning/assets/${asset.path}`);
  if (bytes.length !== asset.bytes || sourceEnglishHash(bytes) !== asset.sha256)
    throw Error("Changed English export bytes");
  return [asset.sha256, asset.bytes, asset.path.split(".").at(-1)];
};
const runtime = manifest.resources.map((resource) => {
  if (sourceEnglishHash(fs.readFileSync(resource.authoringFile)) !== resource.authoringSha256)
    throw Error("Changed English authoring");
  for (const [appearance, asset] of Object.entries(resource.pdfs))
    if (
      !verification.editions.some(
        (entry) => entry.id === resource.id && entry.appearance === appearance && entry.sha256 === asset.sha256,
      )
    )
      throw Error("Unverified saved English PDF");
  if (resource.id === "dalil-al-mutamir-full") {
    const shared = JSON.parse(fs.readFileSync("docs/learning/source-editions/umrah-full-runtime.json", "utf8")).images;
    if (JSON.stringify(resource.images.map(compact)) !== JSON.stringify(shared))
      throw Error("English source artwork differs from shared originals");
  }
  return {
    id: resource.id,
    title: resource.title,
    author: resource.author,
    pack: compact(resource.pack),
    images: resource.id === "dalil-al-mutamir-full" ? [] : resource.images.map(compact),
    pdfs: Object.fromEntries(Object.entries(resource.pdfs).map(([appearance, asset]) => [appearance, compact(asset)])),
  };
});
const file = "docs/learning/source-editions/english-source-runtime.json";
fs.writeFileSync(file, await format(JSON.stringify(runtime), { ...(await resolveConfig(file)), parser: "json" }));
console.log("Installed three verified English source review editions; production availability stays gated.");
