import fs from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { umrahSourceWords, sourceQuotation } from "./umrah-source-content.mjs";
const digest = (value) => createHash("sha256").update(value).digest("hex");
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
export const fullEnglishDraftPath = "docs/learning/source-editions/umrah-full-english-draft.json";
export const fullArabicSourcePath = "docs/learning/source-editions/umrah-full-source.ar.json";
export const fullEnglishReviewPath = "docs/learning/audit/umrah-full-pages-28-46-review-2026-11-30.json";
export const fullEnglishParagraphQuranPath = "docs/learning/source-editions/umrah-english-paragraph-quran.json";

export function validateFullUmrahReview(review, draft, source) {
  const findings = new Map(review.findings.map((finding) => [finding.id, finding]));
  const pages = new Set();
  if (findings.size !== review.findings.length || review.independentReview !== "pending")
    throw new Error("Changed scoped review identity");
  for (const page of review.reviewPages) {
    const original = source.pages.find((candidate) => candidate.page === page.sourcePage);
    const english = draft.pages.find((candidate) => candidate.sourcePage === page.sourcePage);
    if (
      !original ||
      !english ||
      pages.has(page.sourcePage) ||
      page.sourcePageSha256 !== digest(JSON.stringify(original)) ||
      page.englishPageSha256 !== digest(JSON.stringify(english)) ||
      !page.findingIds.length ||
      page.findingIds.some((id) => !findings.get(id)?.pages.includes(page.sourcePage))
    )
      throw new Error(`Stale scoped source/English review ${page.sourcePage}`);
    pages.add(page.sourcePage);
  }
  if (JSON.stringify([...pages]) !== JSON.stringify(Array.from({ length: 19 }, (_, index) => index + 28)))
    throw new Error("Missing scoped source/English review pages");
  return [...pages];
}

export function validateFullUmrahEnglish(draft = read(fullEnglishDraftPath), source = read(fullArabicSourcePath)) {
  if (
    draft.originalPdfSha256 !== source.originalPdfSha256 ||
    draft.resourceId !== "dalil-al-mutamir-full" ||
    draft.language !== "en" ||
    !["partial-translation-draft-not-activated", "complete-source-translation-draft-not-activated"].includes(
      draft.status,
    )
  )
    throw new Error("Changed full-source English identity/status");
  const words = umrahSourceWords();
  const inlineQuran = [
    ...read("docs/learning/source-editions/umrah-inline-quran.json").entries,
    ...read(fullEnglishParagraphQuranPath).entries,
  ];
  const translatedPages = new Set();
  const pairs = [];
  for (const page of draft.pages) {
    const original = source.pages.find((candidate) => candidate.page === page.sourcePage);
    if (
      !original ||
      translatedPages.has(page.sourcePage) ||
      page.sourcePage <= Math.max(0, ...translatedPages) ||
      page.sourcePageSha256 !== digest(JSON.stringify(original)) ||
      page.blocks.length !== original.blocks.length
    )
      throw new Error(`Changed, missing or reordered English source page ${page.sourcePage}`);
    translatedPages.add(page.sourcePage);
    page.blocks.forEach((block, index) => {
      const originalBlock = original.blocks[index];
      if (block.sourceBlockSha256 !== digest(JSON.stringify(originalBlock)) || block.type !== originalBlock.type)
        throw new Error(`Changed English source block ${page.sourcePage}:${index}`);
      const texts =
        block.type === "correction"
          ? [block.error, block.correct]
          : block.type === "source-contents"
            ? block.entries?.map((entry) => entry.label)
            : (block.items ??
              block.labels ??
              (block.text ? [block.text] : block.description ? [block.description] : []));
      if (
        block.type !== "quran" &&
        (!texts.length ||
          texts.some(
            (text) =>
              typeof text !== "string" ||
              !text.trim() ||
              (!/[A-Za-z]/.test(text) && !(block.type === "heading" && /^[0-9]+$/.test(text))) ||
              /\b(?:TODO|TBD|placeholder)\b/i.test(text),
          ))
      )
        throw new Error(`Missing English rendering ${page.sourcePage}:${index}`);
      for (const key of ["items", "labels"])
        if (originalBlock[key] && block[key]?.length !== originalBlock[key].length)
          throw new Error(`Missing or merged English list items ${page.sourcePage}:${index}`);
      if (originalBlock.kind && block.kind !== originalBlock.kind) throw new Error("Changed diagram meaning");
      if (originalBlock.description && (!block.description?.trim() || !/[A-Za-z]/.test(block.description)))
        throw new Error("Missing English source artwork/blank description");
      if (
        block.type === "source-contents" &&
        (block.entries?.length !== originalBlock.entries.length ||
          block.entries.some(
            (entry, position) =>
              entry.printedPage !== originalBlock.entries[position].printedPage ||
              entry.targetUnitId !== originalBlock.entries[position].targetUnitId,
          ))
      )
        throw new Error("Changed source contents targets or printed numbers");
      const quotations =
        block.type === "quran" ? [block] : (block.quranPairs ?? (block.quranPair ? [block.quranPair] : []));
      if (block.quranPair && block.quranPairs) throw new Error("Ambiguous inline Quran pairings");
      const expectedInline = inlineQuran.filter(
        (entry) => entry.page === page.sourcePage && entry.blockIndex === index,
      );
      if (block.type !== "quran" && expectedInline.length !== quotations.length)
        throw new Error("Missing inline Quran pairing");
      for (const [quotationIndex, quotation] of quotations.entries()) {
        if (block.type === "quran" && JSON.stringify(quotation.ranges) !== JSON.stringify(originalBlock.ranges))
          throw new Error("Changed Arabic Quran quotation boundary");
        if (block.type !== "quran") {
          const inline = expectedInline[quotationIndex];
          if (
            !inline ||
            quotation.field !== inline.field ||
            JSON.stringify(quotation.ranges) !== JSON.stringify(inline.ranges) ||
            digest(originalBlock[inline.field]) !== inline.sourceTextSha256
          )
            throw new Error("Changed inline Quran source binding");
        }
        const meanings = quotation.meanings ?? [quotation.meaning];
        const rangeRefs = [...new Set(quotation.ranges.map(([ref]) => ref))];
        if (JSON.stringify(meanings.map((meaning) => meaning?.ref)) !== JSON.stringify(rangeRefs))
          throw new Error("Missing or reordered Quran meanings");
        for (const meaning of meanings) {
          const selectedRanges = quotation.ranges.filter(([ref]) => ref === meaning.ref);
          if (
            meaning.mode === "full" &&
            (selectedRanges.length !== 1 ||
              selectedRanges[0][1] !== 1 ||
              selectedRanges[0][2] !== words.get(meaning.ref)?.length)
          )
            throw new Error("Full Quran meaning does not match complete Arabic verse");
          const file = `public/data/translations/en/${meaning.ref.split(":")[0]}.json`;
          const fullMeaning = read(file)[meaning.ref.split(":")[1]];
          const start = meaning.mode === "full" ? 0 : fullMeaning?.indexOf(meaning.start);
          const end =
            meaning.mode === "full"
              ? fullMeaning?.length
              : fullMeaning?.indexOf(meaning.end, start) + meaning.end.length;
          if (
            !fullMeaning ||
            !Number.isInteger(start) ||
            start < 0 ||
            !end ||
            end <= start ||
            (meaning.mode !== "full" && !fullMeaning.slice(start, end).endsWith(meaning.end))
          )
            throw new Error("Missing exact attributed Quran meaning");
          pairs.push({
            sourcePage: page.sourcePage,
            block: index,
            ref: meaning.ref,
            arabic: sourceQuotation(
              words,
              quotation.ranges.filter(([ref]) => ref === meaning.ref),
            ),
            english: fullMeaning.slice(start, end),
            translator: "Saheeh International",
            translationFileSha256: digest(fs.readFileSync(file)),
          });
          if (block.type !== "quran" && !block[quotation.field].includes(fullMeaning.slice(start, end)))
            throw new Error(
              `Inline Quran meaning missing from its English explanation ${page.sourcePage}:${index}:${meaning.ref}`,
            );
        }
      }
    });
  }
  const complete = translatedPages.size === source.pages.length;
  if (complete !== (draft.status === "complete-source-translation-draft-not-activated"))
    throw new Error("English draft completeness/status mismatch");
  return {
    status: complete ? "complete-source-draft-not-independent-acceptance" : "partial-draft-not-independent-acceptance",
    originalPages: source.pages.length,
    translatedPages: [...translatedPages],
    missingPages: source.pages.filter((page) => !translatedPages.has(page.page)).map((page) => page.page),
    translatedBlocks: draft.pages.reduce((total, page) => total + page.blocks.length, 0),
    quranPairs: pairs,
    sourceSha256: digest(fs.readFileSync(fullArabicSourcePath)),
    authoringSha256: digest(JSON.stringify(draft)),
    independentReview: "not-claimed",
    scopedReviewPages: validateFullUmrahReview(read(fullEnglishReviewPath), draft, source),
    translationNotes: draft.pages.flatMap((page) =>
      page.blocks.flatMap((block, index) =>
        block.translationNote ? [{ sourcePage: page.sourcePage, block: index, note: block.translationNote }] : [],
      ),
    ),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = validateFullUmrahEnglish();
  fs.mkdirSync("output/books-lessons-audit-2026-11-30", { recursive: true });
  fs.writeFileSync(
    "output/books-lessons-audit-2026-11-30/full-umrah-english-coverage.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(
    JSON.stringify({
      originalPages: report.originalPages,
      translatedPages: report.translatedPages.length,
      missingPages: report.missingPages.length,
      translatedBlocks: report.translatedBlocks,
      quranPairs: report.quranPairs.length,
      independentReview: report.independentReview,
    }),
  );
}
