import fs from "node:fs";
import { createHash } from "node:crypto";
import { format, resolveConfig } from "prettier";
import { correctedPdfManifestPath } from "./build-corrected-arabic-pdfs.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file));
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const write = async (file, value) =>
  fs.writeFileSync(file, await format(JSON.stringify(value), { ...(await resolveConfig(file)), parser: "json" }));
const manifest = read(correctedPdfManifestPath);
const verification = read("output/books-lessons-audit-2026-11-30/corrected-arabic-pdf-verification.json");
if (verification.status !== "pass" || verification.editions.length !== 12)
  throw new Error("All twelve saved PDFs must pass before installation");
for (const [file, digest] of Object.entries(manifest.inputs))
  if (hash(fs.readFileSync(file)) !== digest) throw new Error(`Changed corrected-PDF build input: ${file}`);
for (const resource of manifest.resources)
  for (const [theme, asset] of Object.entries(resource.pdfs)) {
    const checked = verification.editions.find(
      (entry) => entry.resourceId === resource.resourceId && entry.theme === theme,
    );
    const bytes = fs.readFileSync(`docs/learning/assets/${asset.path}`);
    if (checked?.sha256 !== asset.sha256 || hash(bytes) !== asset.sha256 || bytes.length !== asset.bytes)
      throw new Error("Changed or unverified corrected PDF");
  }
const catalogueFile = "src/app/learning/catalogue.json";
const catalogue = read(catalogueFile);
const fullFile = "docs/learning/source-editions/umrah-full-export-manifest.json";
const full = read(fullFile);
for (const item of manifest.resources) {
  const resource =
    item.resourceId === full.resource.id
      ? full.resource
      : catalogue.find((r) => r.id === item.resourceId && r.language === "ar");
  if (resource?.pack.sha256 !== item.packSha256) throw new Error("PDF installation cannot change a reading identity");
  resource.pdfs = item.pdfs;
}
// The extractor and print stylesheet gained layout/provenance rules without
// altering packed text or reading identity; confirm unchanged packs via tests.
full.inputs["scripts/pack-umrah-source-edition.mjs"] = hash(fs.readFileSync("scripts/pack-umrah-source-edition.mjs"));
full.inputs["src/app/components/umrah-learning.css"] = hash(fs.readFileSync("src/app/components/umrah-learning.css"));
full.inputs["docs/external-sources/finalize-book-pdf.py"] = hash(
  fs.readFileSync("docs/external-sources/finalize-book-pdf.py"),
);
full.inputs["scripts/finalize-english-edition-pdf.py"] = hash(
  fs.readFileSync("scripts/finalize-english-edition-pdf.py"),
);
full.correctedPdfManifest = correctedPdfManifestPath;
const compact = read("docs/learning/source-editions/umrah-full-runtime.json");
compact.pdfs = Object.fromEntries(
  Object.entries(full.resource.pdfs).map(([theme, asset]) => [theme, [asset.sha256, asset.bytes, "pdf"]]),
);
await write(catalogueFile, catalogue);
await write(fullFile, full);
await write("docs/learning/source-editions/umrah-full-runtime.json", compact);
console.log("Installed twelve verified corrected PDF assets; all reading packs and saved identities preserved.");
