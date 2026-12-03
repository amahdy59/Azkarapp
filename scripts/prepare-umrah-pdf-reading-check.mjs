import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { compileSourceEnglishEdition, sourceEnglishDefinitions } from "./source-english-editions.mjs";
import { arabicPdfResources } from "./build-corrected-arabic-pdfs.mjs";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";
const english = compileSourceEnglishEdition(sourceEnglishDefinitions.find((d) => d.id === "dalil-al-mutamir-full"));
const resource = arabicPdfResources().find((r) => r.id === "dalil-al-mutamir-full");
const original = JSON.parse(gunzipSync(fs.readFileSync("docs/learning/assets/" + resource.pack.path)));
const editorial = loadTypeScriptModule("src/app/learning/editorialCodec.ts").decodeLearningEditorialData(
  gunzipSync(fs.readFileSync("src/app/learning/editorialData.runtime.bin")),
);
const corrected = loadTypeScriptModule("src/app/learning/readingCorrections.ts").applyLearningReadingCorrections(
  original,
  resource,
  editorial,
);
const leaves = (n) => (typeof n === "string" ? [n] : n.children.flatMap(leaves));
const phrases = (n) =>
  typeof n === "string" ? (/[A-Za-z]/u.test(n) ? [n] : []) : n.lang === "ar" ? [] : n.children.flatMap(phrases);
const expected = {
  ar: corrected.units.flatMap((u) => u.nodes.flatMap(leaves)),
  en: english.pack.units.flatMap((u) => [u.title, ...u.nodes.flatMap(phrases)]),
};
fs.writeFileSync("output/pdf/umrah-final-2026-12-02/expected-readings.json", JSON.stringify(expected));
const manifest = JSON.parse(fs.readFileSync("output/pdf/umrah-final-2026-12-02/manifest.json", "utf8"));
const text = (n) => (typeof n === "string" ? n : n.children.map(text).join(""));
const edits = manifest.editions.find((e) => e.language === "ar").corrections;
const readings = edits.map(({ unitId, nodePath }) => {
  let target = { children: corrected.units.find((u) => u.id === unitId).nodes };
  for (const index of nodePath) target = target.children[index];
  return { unitId, text: text(target) };
});
const pdfs = Object.fromEntries(manifest.editions.filter((e) => e.language === "ar").map((e) => [e.theme, e.asset]));
const references = [
  ...new Set(
    editorial.notes
      .filter((n) => n.bindings.some((b) => b.resourceId === resource.id))
      .flatMap((n) => n.references.map((r) => r.url)),
  ),
];
fs.writeFileSync(
  "output/pdf/umrah-final-2026-12-02/expected-corrections.json",
  JSON.stringify([{ resourceId: resource.id, pdfs, readings, references }]),
);
console.log(expected.ar.length, expected.en.length);
