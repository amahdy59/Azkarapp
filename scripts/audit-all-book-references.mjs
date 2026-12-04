import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { format, resolveConfig } from "prettier";
import { buildBookContentAudit } from "./audit-learning-book-content.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const sha = (value) => createHash("sha256").update(value).digest("hex");
export const referenceReviewPath = "docs/learning/audit/all-books-reference-review-2026-12-04.json";

/** Coverage and provenance, never an automatic religious/content approval. */
export function buildAllBookReferenceReview() {
  const originalPath = "docs/learning/source-editions/originals.json";
  const sourcePath = "docs/learning/source-editions/umrah-full-source.ar.json";
  const runtimePath = "docs/learning/source-editions/umrah-full-runtime.json";
  const correctionPath = "docs/external-sources/book-source-corrections.json";
  const prosePath = "docs/external-sources/book-prose-audit-corrections.json";
  const candidatesPath = "docs/learning/audit/source-candidates-2026-11-27.json";
  const primaryPath = "docs/learning/audit/primary-reference-checks-2026-11-29.json";
  const headingsPath = "docs/external-sources/mukhtar-source-headings.json";
  const originals = read(originalPath).books;
  const full = read(sourcePath);
  const runtime = read(runtimePath);
  const legacy = buildBookContentAudit();
  const paragraphs = read(correctionPath).changes;
  const prose = read(prosePath).changes;
  const candidates = read(candidatesPath).sources;
  const primary = read(primaryPath);
  const headings = read(headingsPath);
  const catalogue = read("src/app/learning/catalogue.json");
  const packs = new Map();
  for (const edition of catalogue.filter((edition) => edition.language === "ar")) {
    const bytes = fs.readFileSync(`docs/learning/assets/${edition.pack.path}`);
    if (sha(bytes) !== edition.pack.sha256) throw new Error("Changed book reference pack");
    packs.set(edition.id, { hash: edition.pack.sha256, pack: JSON.parse(gunzipSync(bytes)) });
  }
  const fullAsset = runtime.pack;
  const fullBytes = fs.readFileSync(`docs/learning/assets/${fullAsset[0]}.${fullAsset[2]}`);
  if (sha(fullBytes) !== fullAsset[0] || fullBytes.length !== fullAsset[1])
    throw new Error("Changed full-source Umrah reference pack");
  const fullPack = JSON.parse(gunzipSync(fullBytes));
  const books = originals.map((original) => {
    const bytes = fs.readFileSync(original.path);
    if (sha(bytes) !== original.sha256 || bytes.length !== original.bytes) throw new Error("Changed original PDF");
    const isFullUmrah = original.id === "dalil-al-mutamir";
    const edition = isFullUmrah ? { hash: fullAsset[0], pack: fullPack } : packs.get(original.id);
    const candidate = candidates.find((candidate) => candidate.id === original.id);
    const pages = Array.from({ length: original.pages }, (_, index) => {
      const page = index + 1;
      const unit = edition.pack.units.find((unit) => unit.sourcePage === page);
      if (!unit) throw new Error(`Missing original page ${original.id}:${page}`);
      const sourceRecord = isFullUmrah
        ? full.pages.find((record) => record.page === page)
        : candidate.pages.find((record) => record.page === page);
      if (!sourceRecord) throw new Error("Missing reference comparison record");
      const paragraph = paragraphs.find((record) => record.book === original.id && record.page === page);
      const lines = prose.find((record) => record.book === original.id && record.page === page);
      const heading = original.id === headings.book ? headings.pages.find((record) => record.page === page) : null;
      const comparison = legacy.units.find(
        (record) => record.book === original.id && record.language === "ar" && record.sourcePage === page,
      );
      return {
        originalPage: page,
        printedPage: original.id === "al-wird-an-nabawi" ? page - 1 : page,
        editionId: edition.pack.resourceId,
        unitId: unit.id,
        packSha256: edition.hash,
        textSha256: sha(unit.text),
        comparisonRecordSha256: sha(JSON.stringify(sourceRecord)),
        sourceImageSha256:
          sourceRecord.sourceImageSha256 ?? paragraph?.sourceImageSha256 ?? heading?.imageSha256 ?? null,
        sourceComparison: isFullUmrah ? sourceRecord.status : "extraction-comparison-awaiting-reconciliation",
        paragraphRepairSha256: paragraph ? sha(JSON.stringify(paragraph)) : null,
        lineRepairSha256: lines ? sha(JSON.stringify(lines)) : null,
        headingBoundaryReviewSha256: heading ? sha(JSON.stringify(heading)) : null,
        legacyComparison: isFullUmrah ? null : comparison.status,
        primaryReferenceChecks: primary.checks
          .filter((check) =>
            check.books.some((book) => book.id === edition.pack.resourceId && book.pdfPages.includes(page)),
          )
          .map((check) => check.id),
        independentReferenceReview: "pending",
      };
    });
    return {
      id: original.id,
      originalPdfSha256: original.sha256,
      originalPdfBytes: original.bytes,
      primaryReferenceVerification: "not-complete",
      pages,
    };
  });
  const inputs = [
    originalPath,
    sourcePath,
    runtimePath,
    correctionPath,
    prosePath,
    candidatesPath,
    primaryPath,
    headingsPath,
    "src/app/learning/catalogue.json",
  ];
  return {
    schema: 1,
    date: "2026-12-04",
    completion: "incomplete-source-reconciliation-and-independent-reference-review",
    method:
      "All original PDF pages and current Arabic reading units are identified by checksum. Extraction comparison, source-image transcription, specific repairs and independent verification of cited religious references are distinct evidence; no numerical matching score grants approval.",
    inputs: inputs.map((file) => ({ file, sha256: sha(fs.readFileSync(file)) })),
    primaryReferenceSubset: { file: primaryPath, status: primary.status, checks: primary.checks.length },
    coverage: {
      originalPages: books.reduce((sum, book) => sum + book.pages.length, 0),
      completeSourceUmrahPageRecords: full.pages.filter((page) => page.status === "source-image-compared").length,
      legacyAdaptationUnits: legacy.units.length,
      legacyUmrahUnitsWithUnresolvedOriginalMapping: legacy.units.filter(
        (unit) => unit.book === "dalil-al-mutamir" && unit.status === "unresolved-original-mapping",
      ).length,
    },
    books,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const review = buildAllBookReferenceReview();
  fs.writeFileSync(
    referenceReviewPath,
    await format(JSON.stringify(review), {
      ...(await resolveConfig(referenceReviewPath)),
      filepath: referenceReviewPath,
    }),
  );
  console.log(JSON.stringify(review.coverage));
}
