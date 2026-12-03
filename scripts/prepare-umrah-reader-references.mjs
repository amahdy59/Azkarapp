import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { format, resolveConfig } from "prettier";
import { normalizePrimaryWords } from "./compare-book-primary-passages.mjs";
import { projectCurrentBookPack } from "./audit-current-book-readings.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const runtimeFile = "docs/learning/source-editions/umrah-full-runtime.json";
const correctionFile = "src/app/learning/readingCorrections.json";
const arabicFile = "docs/learning/source-editions/umrah-full-source.ar.json";
const originalsFile = "docs/learning/source-editions/originals.json";
const archiveFile = "docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json";
const sourceFiles = [
  "docs/learning/audit/primary-source-snapshots-2026-11-29.json",
  "docs/learning/audit/supplementary-primary-sources-2026-11-29.json",
];
const outputFile = "src/app/learning/umrahReaderReferences.json";

/** Primary matches supply locators only. The owner's original book remains linked on every page. */
export async function prepareUmrahReaderReferences() {
  const runtime = read(runtimeFile);
  const packFile = `docs/learning/assets/${runtime.pack[0]}.${runtime.pack[2]}`;
  const bytes = fs.readFileSync(packFile);
  if (sha(bytes) !== runtime.pack[0]) throw Error("Changed Umrah source pack");
  const corrections = read(correctionFile).changes;
  const book = projectCurrentBookPack(
    JSON.parse(gunzipSync(bytes)),
    { id: "dalil-al-mutamir-full", pack: { sha256: runtime.pack[0] } },
    corrections,
  );
  const sources = new Map(Object.entries(read(archiveFile)).map(([id, source]) => [id, { ...source, id }]));
  for (const file of sourceFiles) for (const source of read(file).records) sources.set(source.id, source);
  const normalized = [...sources.values()]
    .filter((s) => s.arabicWithChain && s.url?.startsWith("https://"))
    .map((source) => ({ source, text: ` ${normalizePrimaryWords(source.arabicWithChain)} ` }));
  const sourceBook = read(arabicFile);
  const links = [],
    indices = new Map();
  const link = (id, url) => {
    if (!indices.has(id)) {
      indices.set(id, links.length);
      const canonical =
        url === `https://sunnah.com/${id}` || url === `https://quran.com/${id.slice(6).replace(":", "/")}`;
      links.push(canonical ? id : [id, url]);
    }
    return indices.get(id);
  };
  const pages = book.units.map((unit) => {
    const ids = new Set(
      corrections
        .filter((edit) => edit.resourceId === book.resourceId && edit.unitId === unit.id)
        .flatMap((edit) => edit.sourceIds),
    );
    for (const quote of unit.text.matchAll(/«([^«»]+)»/gu)) {
      const words = normalizePrimaryWords(quote[1]);
      if (words.split(" ").length < 5) continue;
      const matches = normalized.filter((source) => source.text.includes(` ${words} `));
      const chosen = matches.find(({ source }) => /^(bukhari|muslim):/u.test(source.id)) ?? matches[0];
      if (chosen) ids.add(chosen.source.id);
    }
    const references = [...ids].filter((id) => sources.has(id)).map((id) => link(id, sources.get(id).url));
    const original = sourceBook.pages.find((page) => page.page === unit.sourcePage);
    for (const [ref] of original.blocks.flatMap((block) => (block.type === "quran" ? (block.ranges ?? []) : [])))
      references.push(link(`quran:${ref}`, `https://quran.com/${ref.replace(":", "/")}`));
    return [unit.sourcePage, [...new Set(references)]];
  });
  if (pages.length !== 138 || pages.some(([page], index) => page !== index + 1))
    throw Error("Incomplete Umrah reference pages");
  const original = read(originalsFile).books.find((book) => book.id === "dalil-al-mutamir");
  const result = {
    schema: 1,
    original: `https://raw.githubusercontent.com/amahdy59/Azkarapp/main/${original.path}`,
    links,
    pages,
  };
  fs.writeFileSync(
    outputFile,
    await format(JSON.stringify(result), { ...(await resolveConfig(outputFile)), parser: "json" }),
  );
  const inputs = [
    "scripts/prepare-umrah-reader-references.mjs",
    runtimeFile,
    packFile,
    correctionFile,
    arabicFile,
    originalsFile,
    archiveFile,
    ...sourceFiles,
    outputFile,
  ];
  const audit = {
    schema: 1,
    date: "2026-12-02",
    status: "owner-linked-reference-criterion-accepted",
    ownerCriterion:
      "A clearly identified reference that is easy to open is sufficient for owner content acceptance. No independent scholarly certification is claimed.",
    scope:
      "Full 138-page Arabic/English Umrah reader. Every page links the owner-approved original. Primary/Quran links are supplementary locators; consonantal matching is not a newly exhaustive hadith authentication.",
    pages: pages.length,
    pagesWithOriginalReference: pages.length,
    pagesWithAdditionalLinks: pages.filter((page) => page[1].length).length,
    uniqueAdditionalReferences: links.length,
    inputs: inputs.map((file) => ({ file, sha256: sha(fs.readFileSync(file)) })),
  };
  const auditFile = "docs/learning/audit/umrah-reader-reference-acceptance-2026-12-02.json";
  fs.writeFileSync(
    auditFile,
    await format(JSON.stringify(audit), { ...(await resolveConfig(auditFile)), parser: "json" }),
  );
  console.log(JSON.stringify({ pages: pages.length, additionalReferences: links.length }));
  return result;
}
await prepareUmrahReaderReferences();
