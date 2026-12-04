import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { format, resolveConfig } from "prettier";

export const citationInventoryPath = "docs/learning/audit/citation-inventory-2026-12-04.json";
const hash = (value) => createHash("sha256").update(value).digest("hex");
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const text = (node) => (typeof node === "string" ? node : node.children.map(text).join(""));
const collection =
  /البخاري|مسلم|داود|الترمذي|النسائي|النَّسائي|ماجه|أحمد|احمد|الدارمي|الطبراني|البيهقي|الحاكم|الموطأ|متفق عليه|رواه|أخرجه|إسناد|إِسناد/;

/** An exhaustive occurrence list of the explicit citation nodes, not reference acceptance. */
export function buildBookCitationInventory() {
  const cataloguePath = "src/app/learning/catalogue.json";
  const fullPath = "docs/learning/source-editions/umrah-full-runtime.json";
  const primaryPath = "docs/learning/audit/primary-reference-checks-2026-11-29.json";
  const primary = read(primaryPath);
  const full = read(fullPath).pack;
  const editions = read(cataloguePath)
    .filter((entry) => entry.language === "ar")
    .map((entry) => ({
      id: entry.id,
      path: entry.pack.path,
      sha256: entry.pack.sha256,
    }));
  editions.push({ id: "dalil-al-mutamir-full", path: `${full[0]}.${full[2]}`, sha256: full[0] });
  const books = editions.map((edition) => {
    const bytes = fs.readFileSync(`docs/learning/assets/${edition.path}`);
    if (hash(bytes) !== edition.sha256) throw new Error(`Changed pack: ${edition.id}`);
    const pack = JSON.parse(gunzipSync(bytes));
    const pages = pack.units.map((unit) => {
      const citations = [];
      const visit = (node, path) => {
        if (typeof node === "string") return;
        const value = text(node).trim();
        const metadata = node.className?.split(" ").includes("meta");
        // Keep every explicit reference node, including Quran references and narrator metadata.
        // Other leaf paragraphs retain collection mentions and bracketed source labels.
        if (
          metadata ||
          ((node.tag === "p" || /^h[1-6]$/.test(node.tag)) && (collection.test(value) || /\[[^\]]+\]/.test(value)))
        ) {
          citations.push({
            nodePath: path,
            text: value,
            textSha256: hash(value),
            kind: metadata ? "explicit-metadata" : "citation-bearing-paragraph",
            disposition: "requires-passage-and-each-cited-source-comparison",
          });
          return;
        }
        node.children.forEach((child, index) => visit(child, `${path}.${index}`));
      };
      unit.nodes.forEach((node, index) => visit(node, String(index)));
      return {
        unitId: unit.id,
        sourcePage: unit.sourcePage,
        textSha256: hash(unit.text),
        citations,
        scopedPrimaryChecks: primary.checks
          .filter((check) =>
            check.books.some((book) => book.id === edition.id && book.pdfPages.includes(unit.sourcePage)),
          )
          .map((check) => check.id),
        disposition: "not-fully-verified",
      };
    });
    return { id: edition.id, packSha256: edition.sha256, pages };
  });
  return {
    schema: 1,
    date: "2026-12-04",
    status: "complete-explicit-citation-occurrence-inventory-reference-audit-open",
    method:
      "Enumerate every explicit metadata node and citation-bearing leaf paragraph from checksum-verified current Arabic packs, preserving node paths, text and source pages. A scoped page-level check is a locator, never proof that every citation or paragraph on that page was verified. Source labels without a number need primary identification; joint labels need each cited source. Quran references, narrator metadata and compiler grading remain separately inspectable. Implicit uncited claims, prose/diacritics, narration conditions and original/adaptation mapping still require semantic review. No record grants independent review or runtime content approval.",
    inputs: [cataloguePath, fullPath, primaryPath].map((file) => ({ file, sha256: hash(fs.readFileSync(file)) })),
    summary: {
      arabicEditions: books.length,
      readingUnits: books.reduce((sum, book) => sum + book.pages.length, 0),
      citationNodes: books.reduce(
        (sum, book) => sum + book.pages.reduce((count, page) => count + page.citations.length, 0),
        0,
      ),
      scopedPrimaryChecks: primary.checks.length,
      fullyVerifiedBooks: 0,
    },
    books,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = buildBookCitationInventory();
  fs.writeFileSync(
    citationInventoryPath,
    await format(JSON.stringify(result), {
      ...(await resolveConfig(citationInventoryPath)),
      filepath: citationInventoryPath,
    }),
  );
  console.log(JSON.stringify(result.summary));
}
