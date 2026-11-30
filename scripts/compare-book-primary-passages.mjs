import fs from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { JSDOM } from "jsdom";
import { format, resolveConfig } from "prettier";

export const primaryPassagePath = "docs/learning/audit/primary-passage-comparison-2026-11-29.json";
const sourcePath = "docs/learning/audit/primary-source-snapshots-2026-11-29.json";
const archivePath = "docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json";
const mukhtarPath = "docs/external-sources/book1_al_mukhtar/al_mukhtar_light.html";
const wirdPath = "docs/external-sources/book3_al_wird_an_nabawi/al_wird_an_nabawi_light.html";
const umrahPath = "docs/learning/source-editions/umrah-full-source.ar.json";
const hash = (value) => createHash("sha256").update(value).digest("hex");
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const tidy = (value) => value.replace(/\s+/g, " ").trim();

/** Consonantal lookup only: never use this to approve vowels, counts or attribution. */
export function normalizePrimaryWords(value) {
  return (
    value
      .normalize("NFKD")
      .replace(/[\u064b-\u065f\u0670\u06d6-\u06edـ]/g, "")
      .replace(/ٱ/g, "ا")
      .replace(/ى/g, "ي")
      .match(/[\u0621-\u064a]+/g) ?? []
  ).join(" ");
}

export function containsPrimaryWords(source, excerpt, minimumWords = 4) {
  const needle = normalizePrimaryWords(excerpt);
  return needle.split(" ").length >= minimumWords && ` ${normalizePrimaryWords(source)} `.includes(` ${needle} `);
}

function quotedPassages(rows, book) {
  // Stitch reading-order paragraphs before selecting quotes, retaining every crossed source page.
  // Unbalanced/nested quotation marks are explicit parser limitations, never silent approvals.
  let joined = "";
  const positions = rows.map((row) => {
    const start = joined.length;
    joined += `${row.text}\n`;
    return { ...row, start, end: joined.length };
  });
  return [...joined.matchAll(/«([^«»]+)»/g)].map((match, index) => {
    const touched = positions.filter((row) => row.start < match.index + match[0].length && row.end > match.index);
    return {
      id: `${book}:quote-${index + 1}`,
      book,
      pdfPages: [...new Set(touched.map((row) => row.page))],
      locators: touched.map((row) => row.locator),
      kind: "explicit-quotation-candidate",
      body: tidy(match[1]),
      printedReferences: [],
    };
  });
}

export function buildPrimaryPassageComparison() {
  const captured = read(sourcePath).records;
  const sources = new Map(
    Object.entries(read(archivePath))
      .filter(([id, value]) => !id.startsWith("hisn:") && value.arabicWithChain)
      .map(([id, value]) => [id, { id, ...value, provenance: archivePath }]),
  );
  captured.forEach((source) => sources.set(source.id, source));
  const sourceWords = [...sources.values()].map((source) => ({
    ...source,
    plain: normalizePrimaryWords(source.arabicWithChain),
  }));
  const passages = [];
  const mukhtar = new JSDOM(fs.readFileSync(mukhtarPath, "utf8")).window.document;
  let item;
  for (const card of mukhtar.querySelectorAll(".dua-card")) {
    const number = Number(card.getAttribute("data-recitation-number"));
    if (number) {
      item = {
        id: `al-mukhtar:item-${number}`,
        book: "al-mukhtar",
        number,
        pdfPages: [],
        kind: card.querySelector(".quran-quote, .quran-text") ? "quran-excerpt" : "numbered-recitation",
        body: "",
        printedReferences: [],
      };
      passages.push(item);
    }
    if (!item) continue;
    const bodyParts = [...card.querySelectorAll(".dua-text")].map((node) => node.textContent);
    // Closing/index cards are not continuations of the last numbered recitation.
    if (!bodyParts.some((part) => part.trim())) continue;
    const page = Number(card.closest("[data-source-page]")?.getAttribute("data-source-page"));
    if (page && !item.pdfPages.includes(page)) item.pdfPages.push(page);
    item.body = tidy(`${item.body} ${bodyParts.join(" ")}`);
    item.printedReferences.push(...[...card.querySelectorAll(".takhrij-inline")].map((node) => tidy(node.textContent)));
    if (/[﴿﴾]/.test(item.body)) item.kind = "quran-excerpt";
  }
  const wird = new JSDOM(fs.readFileSync(wirdPath, "utf8")).window.document;
  const wirdRows = [];
  for (const page of wird.querySelectorAll("[data-source-page]")) {
    const pageNumber = Number(page.getAttribute("data-source-page"));
    for (const [index, paragraph] of [...page.querySelectorAll(".book-flow p")].entries()) {
      if (paragraph.querySelector("p")) continue;
      const text = tidy(paragraph.textContent);
      const locator = `${page.id}:p-${index}`;
      wirdRows.push({ page: pageNumber, locator, text });
      if (paragraph.classList.contains("hadith-text") || paragraph.classList.contains("quran-quote")) {
        passages.push({
          id: `al-wird-an-nabawi:${locator}`,
          book: "al-wird-an-nabawi",
          pdfPages: [pageNumber],
          locators: [locator],
          kind: paragraph.classList.contains("quran-quote") ? "quran-excerpt" : "unstructured-source-paragraph",
          body: text,
          printedReferences: [],
        });
      }
    }
  }
  passages.push(...quotedPassages(wirdRows, "al-wird-an-nabawi"));
  const umrahRows = [];
  for (const page of read(umrahPath).pages) {
    page.blocks.forEach((block, index) => {
      if (block.text) umrahRows.push({ page: page.page, locator: `p-${page.page}:block-${index}`, text: block.text });
    });
  }
  passages.push(...quotedPassages(umrahRows, "dalil-al-mutamir-full"));
  const groups = new Map();
  for (const passage of passages) {
    passage.bodySha256 = hash(passage.body);
    const normalized = normalizePrimaryWords(passage.body);
    const groupId = hash(normalized);
    passage.wordingGroup = groupId;
    if (!groups.has(groupId)) {
      const primaryMatches =
        passage.kind === "quran-excerpt" || normalized.split(" ").length < 4
          ? []
          : sourceWords
              .filter((source) => ` ${source.plain} `.includes(` ${normalized} `))
              .map((source) => ({
                id: source.id,
                url: source.url,
                grade: source.grade ?? null,
                provenance: source.provenance,
              }));
      groups.set(groupId, { id: groupId, normalizedWords: normalized, occurrences: [], primaryMatches });
    }
    groups.get(groupId).occurrences.push(passage.id);
    passage.wordingResult =
      passage.kind === "quran-excerpt"
        ? "quran-binding-review-separate"
        : groups.get(groupId).primaryMatches.length
          ? "complete-normalized-passage-found-in-primary-display"
          : "no-complete-match-in-captured-subset";
    passage.referenceAcceptance = "not-inferred-from-wording-match";
  }
  const byBook = [...new Set(passages.map((passage) => passage.book))].map((book) => {
    const selected = passages.filter((passage) => passage.book === book);
    return {
      book,
      passages: selected.length,
      completeNormalizedMatches: selected.filter(
        (passage) => passage.wordingResult === "complete-normalized-passage-found-in-primary-display",
      ).length,
      quranExcerpts: selected.filter((passage) => passage.kind === "quran-excerpt").length,
      otherOpenPassages: selected.filter((passage) => passage.wordingResult === "no-complete-match-in-captured-subset")
        .length,
    };
  });
  return {
    schema: 1,
    date: "2026-11-29",
    status: "reproducible-wording-comparison-reference-audit-open",
    method:
      "Compare complete consonantal word sequences with word boundaries, never fuzzy fragments. Group repeated text to reuse source acquisition. Every matching source is retained; grades, chains and different routes are not merged. Numbered Mukhtar recitations include continuation cards. Wird explicit quotation marks are stitched across paragraphs/pages; unstructured legacy paragraphs remain separately open. Umrah explicit quotation candidates include nested book titles as well as hadith; they are not automatically classified as prophetic reports. This is a bounded comparison inventory, not exhaustive semantic extraction, complete citation verification or independent scholarly review.",
    limits: [
      "Matching excludes punctuation, Arabic combining marks and compatibility characters; it cannot verify vocalization or orthography in full.",
      "A matching phrase may be a companion statement, quotation or compiler comment; attribution requires the scoped review ledger.",
      "A selected excerpt does not establish a fixed repetition count, timing, benefit, grade or every collection printed beside it.",
      "Short, unbalanced, nested or implicit quotations and unstructured PDF extraction require separate inspection. No-match means outside this captured subset or wording differs; it does not mean fabricated.",
      "The abridged Arabic/English Umrah adaptation remains covered by the citation-occurrence inventory; no original-page mapping is invented here.",
    ],
    inputs: [sourcePath, archivePath, mukhtarPath, wirdPath, umrahPath].map((file) => ({
      file,
      sha256: hash(fs.readFileSync(file)),
    })),
    summary: {
      capturedPrimarySources: captured.length,
      availablePrimaryDisplays: sourceWords.length,
      passageOccurrences: passages.length,
      distinctWordingGroups: groups.size,
      byBook,
      fullyVerifiedBooks: 0,
    },
    passages,
    wordingGroups: [...groups.values()],
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = buildPrimaryPassageComparison();
  fs.writeFileSync(
    primaryPassagePath,
    await format(JSON.stringify(result), {
      ...(await resolveConfig(primaryPassagePath)),
      filepath: primaryPassagePath,
    }),
  );
  console.log(JSON.stringify(result.summary));
}
