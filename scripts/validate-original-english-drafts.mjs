import fs from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { umrahSourceWords, sourceQuotation } from "./umrah-source-content.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const digest = (value) => createHash("sha256").update(value).digest("hex");
export const originalEnglishDraftPaths = [
  "docs/learning/source-editions/al-mukhtar-english-draft.json",
  "docs/learning/source-editions/al-wird-an-nabawi-english-draft.json",
];
export const originalFrontMatterReviewPath = "docs/learning/audit/original-front-matter-review-2026-11-30.json";

/** Original-page drafts, distinct from native layout additions and selected samples. */
export function validateOriginalEnglishDraft(draft) {
  const originals = read("docs/learning/source-editions/originals.json");
  const original = originals.books.find((book) => book.id === draft.resourceId);
  const candidate = read("docs/learning/audit/source-candidates-2026-11-27.json").sources.find(
    (book) => book.id === draft.resourceId,
  );
  if (
    !original ||
    !candidate ||
    !["al-mukhtar", "al-wird-an-nabawi"].includes(draft.resourceId) ||
    draft.originalPdfSha256 !== original.sha256 ||
    digest(fs.readFileSync(original.path)) !== original.sha256 ||
    draft.language !== "en" ||
    ![
      "partial-original-page-translation-draft-not-activated",
      "complete-original-page-translation-draft-not-activated",
    ].includes(draft.status) ||
    draft.sourceCandidateFile !== "docs/learning/audit/source-candidates-2026-11-27.json"
  )
    throw new Error("Changed original English draft identity");
  const words = umrahSourceWords();
  const reviewed = read(originalFrontMatterReviewPath).books.find((entry) => entry.resourceId === draft.resourceId);
  if (
    !reviewed ||
    reviewed.originalPdfSha256 !== original.sha256 ||
    reviewed.reviewedOriginalPages.length !== draft.pages.length
  )
    throw new Error("Missing original draft review");
  const pages = new Set();
  const quranPairs = [];
  for (const page of draft.pages) {
    const source = candidate.pages.find((item) => item.page === page.sourcePage);
    if (
      !source ||
      pages.has(page.sourcePage) ||
      page.sourcePage <= Math.max(0, ...pages) ||
      page.sourceCandidatePageSha256 !== digest(JSON.stringify(source)) ||
      !/^[a-f0-9]{64}$/.test(page.comparedImageSha256) ||
      !page.blocks?.length
    )
      throw new Error(`Stale or missing original page ${page.sourcePage}`);
    pages.add(page.sourcePage);
    for (const [index, block] of page.blocks.entries()) {
      if (!["heading", "paragraph", "footnote", "list", "contents", "quran", "source-artwork"].includes(block.type))
        throw new Error("Unsupported original English block");
      if (block.type === "quran") {
        const meanings = block.meanings ?? [block.meaning];
        if (
          JSON.stringify([...new Set(block.ranges?.map(([ref]) => ref))]) !==
          JSON.stringify(meanings.map((meaning) => meaning?.ref))
        )
          throw new Error("Missing original Quran meaning");
        for (const meaning of meanings) {
          const file = `public/data/translations/en/${meaning.ref.split(":")[0]}.json`;
          const full = read(file)[meaning.ref.split(":")[1]];
          const start = meaning.mode === "full" ? 0 : full?.indexOf(meaning.start);
          const end = meaning.mode === "full" ? full?.length : full?.indexOf(meaning.end, start) + meaning.end.length;
          if (
            !full ||
            !Number.isInteger(start) ||
            start < 0 ||
            !end ||
            end <= start ||
            (meaning.mode !== "full" && !full.slice(start, end).endsWith(meaning.end))
          )
            throw new Error("Missing exact attributed original Quran meaning");
          const ranges = block.ranges.filter(([ref]) => ref === meaning.ref);
          if (
            meaning.mode === "full" &&
            (ranges.length !== 1 || ranges[0][1] !== 1 || ranges[0][2] !== words.get(meaning.ref)?.length)
          )
            throw new Error("Full Quran meaning does not match complete Arabic verse");
          quranPairs.push({
            sourcePage: page.sourcePage,
            block: index,
            ref: meaning.ref,
            arabic: sourceQuotation(words, ranges),
            english: full.slice(start, end),
            translator: "Saheeh International",
            translationFileSha256: digest(fs.readFileSync(file)),
          });
        }
      } else {
        const texts = block.items ?? block.entries?.map((entry) => entry.label) ?? [block.text ?? block.description];
        if (
          !texts.length ||
          texts.some(
            (text) => typeof text !== "string" || !/[A-Za-z]/.test(text) || /\b(TODO|TBD|placeholder)\b/i.test(text),
          )
        )
          throw new Error("Missing original English rendering");
        if (
          block.type === "contents" &&
          block.entries.some(
            (entry) =>
              !Number.isInteger(entry.printedPage) || entry.printedPage < 1 || entry.printedPage > original.pages,
          )
        )
          throw new Error("Invalid original contents target");
      }
    }
    const review = reviewed.reviewedOriginalPages.find((entry) => entry.sourcePage === page.sourcePage);
    if (
      !review ||
      review.englishPageSha256 !== digest(JSON.stringify(page)) ||
      review.sourceCandidatePageSha256 !== page.sourceCandidatePageSha256 ||
      review.comparedImageSha256 !== page.comparedImageSha256
    )
      throw new Error("Stale original English comparison");
  }
  const complete = pages.size === original.pages;
  if (!pages.size || draft.status.startsWith("complete-") !== complete)
    throw new Error("Original draft completeness mismatch");
  return {
    resourceId: draft.resourceId,
    originalPages: original.pages,
    translatedPages: [...pages],
    missingPages: Array.from({ length: original.pages }, (_, index) => index + 1).filter((page) => !pages.has(page)),
    translatedBlocks: draft.pages.reduce((sum, page) => sum + page.blocks.length, 0),
    quranPairs,
    translationNotes: draft.pages.flatMap((page) =>
      page.blocks.flatMap((block, index) =>
        block.translationNote ? [{ sourcePage: page.sourcePage, block: index, note: block.translationNote }] : [],
      ),
    ),
    status: complete
      ? "complete-original-draft-not-independent-acceptance"
      : "partial-original-draft-not-independent-acceptance",
    independentReview: "not-claimed",
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const file of originalEnglishDraftPaths) {
    const report = validateOriginalEnglishDraft(read(file));
    console.log(
      JSON.stringify({
        resourceId: report.resourceId,
        translatedPages: report.translatedPages.length,
        missingPages: report.missingPages.length,
        blocks: report.translatedBlocks,
        quranPairs: report.quranPairs.length,
      }),
    );
  }
}
