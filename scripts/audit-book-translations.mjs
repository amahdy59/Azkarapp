import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { format, resolveConfig } from "prettier";
import { buildAllBookReferenceReview } from "./audit-all-book-references.mjs";
import { buildBookCitationInventory } from "./inventory-book-citations.mjs";
import { resolveEnglishEdition } from "./english-book-editions.mjs";
import {
  originalEnglishDraftPaths,
  validateOriginalEnglishDraft,
  originalFrontMatterReviewPath,
} from "./validate-original-english-drafts.mjs";
import {
  validateFullUmrahEnglish,
  fullEnglishDraftPath,
  fullEnglishReviewPath,
  fullEnglishParagraphQuranPath,
} from "./validate-full-umrah-english.mjs";

export const translationAuditPath = "docs/learning/audit/translation-coverage-2026-12-04.json";
const digest = (value) => createHash("sha256").update(value).digest("hex");
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

export function assertSemanticReview(review, english, authoring) {
  const pages = new Set();
  const findings = new Set(review.findings.map((finding) => finding.id));
  for (const page of review.pages) {
    const source = english.pages.find((candidate) => candidate.sourcePage === page.sourcePage);
    const draft = authoring.pages.find((candidate) => candidate.sourcePage === page.sourcePage);
    if (
      pages.has(page.sourcePage) ||
      !source ||
      !draft ||
      !page.comparison?.trim() ||
      page.sourceArabicSha256 !== source.sourceSha256 ||
      page.englishPageSha256 !== digest(JSON.stringify(draft)) ||
      page.findingIds.some((id) => !findings.has(id))
    )
      throw new Error(`Stale or incomplete semantic translation review ${page.sourcePage}`);
    pages.add(page.sourcePage);
  }
  if (pages.size !== english.pages.length) throw new Error("Missing semantic translation review pages");
}

/** Enumerate actual editions, never infer a translation from a sample or a page count. */
export async function buildTranslationAudit() {
  const references = buildAllBookReferenceReview();
  const citations = buildBookCitationInventory();
  const catalogue = read("src/app/learning/catalogue.json");
  const english = await resolveEnglishEdition("english-umrah.json");
  const authored = read("docs/learning/english-umrah.json");
  const fullEnglish = validateFullUmrahEnglish();
  const fullEnglishAuthoring = read(fullEnglishDraftPath);
  const originalDrafts = originalEnglishDraftPaths.map((file) => ({
    file,
    draft: read(file),
    report: validateOriginalEnglishDraft(read(file)),
  }));
  const full = read("docs/learning/source-editions/umrah-full-runtime.json");
  const semantic = read("docs/learning/audit/english-umrah-semantic-review-2026-11-30.json");
  assertSemanticReview(semantic, english, authored);
  const inputs = new Map();
  const pin = (file) => {
    const bytes = fs.readFileSync(file);
    inputs.set(file, digest(bytes));
    return bytes;
  };
  for (const file of [
    "src/app/learning/catalogue.json",
    "docs/learning/english-umrah.json",
    "docs/learning/english-samples.json",
    "docs/learning/english-wird-source-overrides.json",
    fullEnglishDraftPath,
    fullEnglishReviewPath,
    fullEnglishParagraphQuranPath,
    ...originalEnglishDraftPaths,
    originalFrontMatterReviewPath,
    "docs/learning/audit/source-candidates-2026-11-27.json",
    "docs/learning/source-editions/umrah-full-runtime.json",
    "docs/learning/audit/english-umrah-semantic-review-2026-11-30.json",
    ...references.inputs.map((input) => input.file),
  ])
    pin(file);
  for (const original of read("docs/learning/source-editions/originals.json").books) pin(original.path);
  const books = citations.books.map((book) => {
    const entry = catalogue.find((entry) => entry.id === book.id && entry.language === "ar");
    const packFile = entry
      ? `docs/learning/assets/${entry.pack.path}`
      : `docs/learning/assets/${full.pack[0]}.${full.pack[2]}`;
    const bytes = pin(packFile);
    if (digest(bytes) !== book.packSha256) throw new Error(`Changed Arabic pack ${book.id}`);
    const pack = JSON.parse(gunzipSync(bytes));
    const originalId = book.id === "dalil-al-mutamir-full" ? "dalil-al-mutamir" : book.id;
    const original = references.books.find((source) => source.id === originalId);
    return {
      id: book.id,
      scope: book.id === "dalil-al-mutamir" ? "16-page-adaptation" : "original-page-edition",
      originalPdfSha256: original.originalPdfSha256,
      packSha256: book.packSha256,
      independentReview: "pending",
      units: book.pages.map((page) => {
        const unit = pack.units.find((unit) => unit.id === page.unitId);
        if (!unit || digest(unit.text) !== page.textSha256) throw new Error("Changed translation source unit");
        const translated =
          book.id === "dalil-al-mutamir"
            ? english.pages.find((candidate) => candidate.sourcePage === page.sourcePage)
            : undefined;
        const draft = translated && authored.pages.find((candidate) => candidate.sourcePage === page.sourcePage);
        const review = translated && semantic.pages.find((candidate) => candidate.sourcePage === page.sourcePage);
        const fullDraft =
          book.id === "dalil-al-mutamir-full" &&
          fullEnglishAuthoring.pages.find((candidate) => candidate.sourcePage === page.sourcePage);
        const otherDraft = originalDrafts.find((entry) => entry.report.resourceId === book.id);
        const otherPage = otherDraft?.draft.pages.find((candidate) => candidate.sourcePage === page.sourcePage);
        if (
          translated &&
          (!review ||
            review.sourceArabicSha256 !== translated.sourceSha256 ||
            review.englishPageSha256 !== digest(JSON.stringify(draft)))
        )
          throw new Error(`Stale semantic translation review ${page.sourcePage}`);
        return {
          unitId: page.unitId,
          sourcePage: page.sourcePage,
          arabicTextSha256: page.textSha256,
          citationOccurrences: page.citations.length,
          primaryCheckIds: page.scopedPrimaryChecks,
          referenceAcceptance: "not-complete",
          english: translated
            ? {
                status: "draft-source-meaning-compared-independent-review-pending",
                sourceArabicSha256: translated.sourceSha256,
                authoringPageSha256: review.englishPageSha256,
                findingIds: review.findingIds,
                quranBindings: translated.blocks
                  .filter((block) => block.type === "quran")
                  .map((block) => block.binding),
              }
            : fullDraft
              ? {
                  status: fullEnglish.missingPages.length
                    ? "draft-in-incomplete-edition-not-activated"
                    : "complete-unit-in-source-draft-not-activated",
                  sourcePageSha256: fullDraft.sourcePageSha256,
                  authoringPageSha256: digest(JSON.stringify(fullDraft)),
                  scopedSourceComparison: fullEnglish.scopedReviewPages.includes(page.sourcePage),
                  quranBindings: fullEnglish.quranPairs.filter((pair) => pair.sourcePage === page.sourcePage),
                }
              : otherPage
                ? {
                    status: otherDraft.report.missingPages.length
                      ? "draft-in-incomplete-original-edition-not-activated"
                      : "complete-unit-in-original-source-draft-not-activated",
                    sourceCandidatePageSha256: otherPage.sourceCandidatePageSha256,
                    comparedImageSha256: otherPage.comparedImageSha256,
                    authoringPageSha256: digest(JSON.stringify(otherPage)),
                    quranBindings: otherDraft.report.quranPairs.filter((pair) => pair.sourcePage === page.sourcePage),
                  }
                : { status: "missing-complete-unit-translation" },
        };
      }),
    };
  });
  const units = books.flatMap((book) => book.units);
  return {
    schema: 1,
    date: "2026-12-04",
    status: "complete-edition-coverage-inventory-content-and-independent-review-open",
    method:
      "Verify original PDF identities and current Arabic packs, enumerate every available reading unit and explicit citation, resolve all authored English Quran pairings and bind the manual adaptation comparison to exact source and translation hashes. Missing full editions are findings, never filled by Arabic, samples, overrides or a different adaptation. This is not complete semantic/reference acceptance of all Arabic books.",
    inputs: [...inputs].map(([file, sha256]) => ({ file, sha256 })),
    summary: {
      originalPages: references.coverage.originalPages,
      arabicEditions: books.length,
      arabicReadingUnits: units.length,
      citationOccurrences: units.reduce((total, unit) => total + unit.citationOccurrences, 0),
      completeEnglishEditionDraftUnits: english.pages.length,
      fullSourceEnglishDraftUnits: fullEnglish.translatedPages.length,
      otherOriginalEnglishDraftUnits: originalDrafts.reduce(
        (sum, entry) => sum + entry.report.translatedPages.length,
        0,
      ),
      unitsWithoutCompleteUnitDraft: units.filter((unit) => unit.english.status.startsWith("missing-")).length,
      unitsInIncompleteEnglishEditions:
        units.length -
        english.pages.length -
        (fullEnglish.missingPages.length ? 0 : fullEnglish.translatedPages.length) -
        originalDrafts.reduce(
          (sum, entry) => sum + (entry.report.missingPages.length ? 0 : entry.report.translatedPages.length),
          0,
        ),
      englishQuranPairsVerified:
        Object.keys(english.pairs).length +
        fullEnglish.quranPairs.length +
        originalDrafts.reduce((sum, entry) => sum + entry.report.quranPairs.length, 0),
      independentlyAcceptedBooks: 0,
    },
    fullSourceEnglishDraft: {
      resourceId: "dalil-al-mutamir-full",
      file: fullEnglishDraftPath,
      translatedPages: fullEnglish.translatedPages,
      missingPages: fullEnglish.missingPages,
      translatedBlocks: fullEnglish.translatedBlocks,
      quranPairs: fullEnglish.quranPairs.length,
      scopedReviewPages: fullEnglish.scopedReviewPages,
      scopedReviewFile: fullEnglishReviewPath,
      translationNotes: fullEnglish.translationNotes,
      status: fullEnglish.missingPages.length
        ? "partial-draft-not-activated"
        : "complete-source-draft-not-activated-independent-review-pending",
    },
    partialEnglishEvidence: [
      { file: "docs/learning/english-samples.json", disposition: "accepted-samples-only-not-complete-books" },
      {
        file: "docs/learning/english-wird-source-overrides.json",
        disposition: "selected-original-based-passages-only",
      },
    ],
    partialOriginalEnglishDrafts: originalDrafts.map(({ file, report }) => ({
      file,
      resourceId: report.resourceId,
      translatedPages: report.translatedPages,
      missingPages: report.missingPages,
      translatedBlocks: report.translatedBlocks,
      quranPairs: report.quranPairs.length,
      translationNotes: report.translationNotes,
      status: report.status,
    })),
    findings: semantic.findings,
    books,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const audit = await buildTranslationAudit();
  fs.writeFileSync(
    translationAuditPath,
    await format(JSON.stringify(audit), {
      ...(await resolveConfig(translationAuditPath)),
      filepath: translationAuditPath,
    }),
  );
  const output = path.resolve("output/books-lessons-audit-2026-11-30");
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(path.join(output, "translation-coverage.json"), JSON.stringify(audit, null, 2) + "\n");
  console.log(JSON.stringify(audit.summary));
}
