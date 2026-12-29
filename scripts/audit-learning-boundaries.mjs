import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { createServer } from "vite";

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const outputIndex = process.argv.indexOf("--output");
const destination =
  outputIndex < 0 ? "output/learning-review/continuation-inventory.json" : process.argv[outputIndex + 1];
if (!destination) throw new Error("Missing audit output path");
const server = await createServer({ server: { middlewareMode: true }, appType: "custom" });
try {
  const { allLearningEditions } = await server.ssrLoadModule("/src/app/learning/catalogue.ts");
  const { applyLearningReadingCorrections } = await server.ssrLoadModule("/src/app/learning/readingCorrections.ts");
  const { decodeLearningEditorialData } = await server.ssrLoadModule("/src/app/learning/editorialCodec.ts");
  const { planLearningEndnotes } = await server.ssrLoadModule("/src/app/learning/readingEndnotes.ts");
  const { planLearningPages, learningNodeText, hasOpenDelimiters } = await server.ssrLoadModule(
    "/src/app/learning/readingPages.ts",
  );
  const editorial = decodeLearningEditorialData(
    gunzipSync(fs.readFileSync("src/app/learning/editorialData.runtime.bin")),
  );
  const inputs = [
    "src/app/learning/readingPages.ts",
    "src/app/learning/readingBoundaryBindings.ts",
    "src/app/learning/readingBoundaryBindings.json",
    "src/app/learning/editorialData.runtime.bin",
    "docs/learning/source-editions/originals.json",
    "docs/external-sources/mukhtar-source-headings.json",
    "docs/external-sources/wird-source-navigation.json",
  ];
  const editions = allLearningEditions("ar").map((resource) => {
    const bytes = fs.readFileSync(path.join("docs/learning/assets", resource.pack.path));
    if (sha256(bytes) !== resource.pack.sha256) throw new Error(`Changed pack ${resource.id}:${resource.language}`);
    const pack = applyLearningReadingCorrections(
      JSON.parse(gunzipSync(bytes)),
      resource,
      resource.language === "ar" ? editorial : null,
    );
    const plan = planLearningPages(pack, planLearningEndnotes(pack));
    return {
      resourceId: resource.id,
      language: resource.language,
      packSha256: resource.pack.sha256,
      units: pack.units.map((unit) => ({
        unitId: unit.id,
        sourcePage: unit.sourcePage,
        nodesSha256: sha256(JSON.stringify(unit.nodes)),
      })),
      pages: plan.pages.map((page) => {
        const nodes = page.segments.flatMap((segment) => segment.nodes);
        const text = nodes.map(learningNodeText).join(" ");
        return {
          id: page.id,
          unitIds: page.unitIds,
          sourcePage: page.sourcePage,
          endSourcePage: page.endSourcePage,
          contextTitle: page.contextTitle,
          contextKind: page.contextKind,
          isCover: page.isCover,
          isContents: page.isContents,
          nodesSha256: sha256(JSON.stringify(nodes)),
          openDelimiters: hasOpenDelimiters(text),
          reviewFlags: !page.isCover && !page.isContents && page.contextKind !== "heading" ? ["inherited-context"] : [],
        };
      }),
    };
  });
  const report = {
    schema: 1,
    scope:
      "Source structure and reader context only. Flags require inspection and do not establish religious acceptance.",
    inputs: inputs.map((file) => ({ file, sha256: sha256(fs.readFileSync(file)) })),
    editions,
  };
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, JSON.stringify(report, null, 2) + "\n");
  console.log(
    `${editions.length} editions, ${editions.reduce((sum, edition) => sum + edition.units.length, 0)} source units inventoried → ${destination}`,
  );
} finally {
  await server.close();
}
