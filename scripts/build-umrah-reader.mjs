import fs from "node:fs";
import { createHash } from "node:crypto";
import { format, resolveConfig } from "prettier";
import { compileSourceEnglishEdition, sourceEnglishDefinitions } from "./source-english-editions.mjs";

/** Refresh the reader independently. Existing PDF identities are deliberately untouched. */
export async function buildUmrahReader() {
  const edition = compileSourceEnglishEdition(sourceEnglishDefinitions.find((d) => d.id === "dalil-al-mutamir-full"));
  const sha = (b) => createHash("sha256").update(b).digest("hex");
  const digest = sha(edition.bytes);
  fs.writeFileSync(`docs/learning/assets/${digest}.bin`, edition.bytes);
  const inputs = [
    "scripts/build-umrah-reader.mjs",
    "scripts/source-english-editions.mjs",
    edition.file,
    "docs/learning/source-editions/english-reading-corrections.json",
    "src/app/learning/readingCorrections.json",
    "src/app/learning/sourceNotes.json",
    "src/app/learning/umrahReaderReferences.json",
  ];
  const manifest = {
    schema: 1,
    resourceId: "dalil-al-mutamir-full",
    language: "en",
    status: "current-reader-pdf-refresh-separate",
    pack: [digest, edition.bytes.length, "bin"],
    pages: edition.pack.units.length,
    inputs: inputs.map((file) => ({ file, sha256: sha(fs.readFileSync(file)) })),
  };
  const file = "docs/learning/source-editions/umrah-current-reader.json";
  fs.writeFileSync(file, await format(JSON.stringify(manifest), { ...(await resolveConfig(file)), parser: "json" }));
  console.log(JSON.stringify({ readerPages: manifest.pages, bytes: edition.bytes.length, pdfsChanged: false }));
  return manifest;
}
await buildUmrahReader();
