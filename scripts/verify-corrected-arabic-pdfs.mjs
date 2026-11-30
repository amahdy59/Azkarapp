import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { arabicPdfResources, correctedPdfManifestPath } from "./build-corrected-arabic-pdfs.mjs";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";

const manifest = JSON.parse(fs.readFileSync(correctedPdfManifestPath));
const editorial = loadTypeScriptModule("src/app/learning/editorialCodec.ts").decodeLearningEditorialData(
  gunzipSync(fs.readFileSync("src/app/learning/editorialData.runtime.bin")),
);
const { applyLearningReadingCorrections } = loadTypeScriptModule("src/app/learning/readingCorrections.ts");
const textOf = (node) => (typeof node === "string" ? node : node.children.map(textOf).join(""));
const expected = manifest.resources.map((item) => {
  const resource = arabicPdfResources().find((resource) => resource.id === item.resourceId);
  if (item.packSha256 !== resource.pack.sha256) throw new Error("Changed PDF input pack");
  const original = JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${resource.pack.path}`)));
  const corrected = applyLearningReadingCorrections(original, resource, editorial);
  const readings = item.corrections.map(({ unitId, nodePath }) => {
    let target = { children: corrected.units.find((unit) => unit.id === unitId).nodes };
    for (const index of nodePath) target = target.children[index];
    return { unitId, text: textOf(target) };
  });
  const references = [
    ...new Set(
      item.sourceNotes.flatMap((id) =>
        editorial.notes.find((note) => note.id === id).references.map((reference) => reference.url),
      ),
    ),
  ];
  return { ...item, readings, references };
});
execFileSync(process.env.BOOK_PYTHON || "python", ["scripts/verify-corrected-arabic-pdfs.py"], {
  input: JSON.stringify(expected),
  stdio: ["pipe", "inherit", "inherit"],
});
