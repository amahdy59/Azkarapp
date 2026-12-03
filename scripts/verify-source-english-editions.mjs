import fs from "node:fs";
import { execFileSync } from "node:child_process";
import {
  compileSourceEnglishEdition,
  sourceEnglishDefinitions,
  sourceEnglishHash,
  sourceEnglishManifestPath,
} from "./source-english-editions.mjs";
const manifest = JSON.parse(fs.readFileSync(sourceEnglishManifestPath, "utf8"));
for (const [file, hash] of Object.entries(manifest.inputs))
  if (sourceEnglishHash(fs.readFileSync(file)) !== hash) throw Error(`Stale English export input: ${file}`);
const expected = sourceEnglishDefinitions.map((definition) => {
  const edition = compileSourceEnglishEdition(definition);
  const resource = manifest.resources.find((item) => item.id === definition.id);
  if (
    resource.authoringSha256 !== sourceEnglishHash(fs.readFileSync(edition.file)) ||
    resource.pack.sha256 !== sourceEnglishHash(edition.bytes)
  )
    throw Error(`Stale English export ${definition.id}`);
  const phrases = (item) =>
    typeof item === "string"
      ? /[A-Za-z]/u.test(item)
        ? [item]
        : []
      : item.lang === "ar"
        ? []
        : item.children.flatMap(phrases);
  const links = (item) =>
    typeof item === "string" ? [] : [...(item.href ? [item.href] : []), ...item.children.flatMap(links)];
  return {
    id: resource.id,
    originalPages: definition.pages,
    pdfs: resource.pdfs,
    englishPhrases: edition.pack.units.flatMap((unit) => [unit.title, ...unit.nodes.flatMap(phrases)]),
    references: [...new Set(edition.pack.units.flatMap((unit) => unit.nodes.flatMap(links)))],
  };
});
console.log(
  execFileSync(process.env.BOOK_PYTHON || "python", ["scripts/verify-source-english-editions.py"], {
    input: JSON.stringify(expected),
    encoding: "utf8",
    maxBuffer: 2 ** 22,
  }),
);
