import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  validateFullUmrahEnglish,
  fullEnglishDraftPath,
  fullArabicSourcePath,
} from "./validate-full-umrah-english.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
  );
const paragraph = (text) => `<p>${escape(text).replaceAll("\n", "<br>\n")}</p>`;

function prose(block) {
  switch (block.type) {
    case "heading":
      return `<h3>${escape(block.text)}</h3>`;
    case "list":
    case "bullet-list":
      return `<${block.type === "list" ? "ol" : "ul"}>${block.items.map((text) => `<li>${escape(text)}</li>`).join("")}</${block.type === "list" ? "ol" : "ul"}>`;
    case "correction":
      return `<dl class="correction"><dt>Mistake described by the source</dt><dd>${escape(block.error)}</dd><dt>Source’s correction</dt><dd>${escape(block.correct)}</dd></dl>`;
    case "source-contents":
      return `<ol class="contents">${block.entries.map((entry) => `<li><a href="#${escape(entry.targetUnitId)}">${escape(entry.label)} <span>Printed p. ${entry.printedPage}</span></a></li>`).join("")}</ol>`;
    case "source-diagram":
      return `<figure><figcaption>Source diagram labels</figcaption><ul>${block.labels.map((label) => `<li>${escape(label)}</li>`).join("")}</ul>${block.description ? paragraph(block.description) : ""}</figure>`;
    case "source-blank":
    case "source-artwork":
      return `<aside>${escape(block.description)}</aside>`;
    case "quran":
      return "";
    case "paragraph":
    case "footnote":
      return paragraph(block.text);
    default:
      throw new Error(`Unsupported full-source English block ${block.type}`);
  }
}

export function fullUmrahEnglishReviewHtml() {
  const draft = read(fullEnglishDraftPath);
  const source = read(fullArabicSourcePath);
  const report = validateFullUmrahEnglish(draft, source);
  if (report.missingPages.length) throw new Error("Full-source English review requires every original page");
  const fonts = read("docs/external-sources/fonts_base64.json");
  const original = read("docs/learning/source-editions/umrah-original-manifest.json");
  const originalUrl = pathToFileURL(path.resolve(original.original.path)).href;
  const units = draft.pages
    .map((page) => {
      const originalPage = source.pages.find((candidate) => candidate.page === page.sourcePage);
      const blocks = page.blocks
        .map((block, index) => {
          const pairs = report.quranPairs.filter((pair) => pair.sourcePage === page.sourcePage && pair.block === index);
          const quotations = pairs
            .map(
              (pair) =>
                `<figure class="quran-pair" data-quran="${escape(pair.ref)}"><figcaption>Quran ${escape(pair.ref)} · corresponding source quotation</figcaption><blockquote lang="ar" dir="rtl">${escape(pair.arabic)}</blockquote><blockquote lang="en" dir="ltr">${escape(pair.english)}</blockquote><p class="metadata">Translation of meaning: ${escape(pair.translator)}</p></figure>`,
            )
            .join("");
          const originalBlock = originalPage.blocks[index];
          const sourceText =
            originalBlock.text ??
            (originalBlock.error
              ? `${originalBlock.error}\n${originalBlock.correct}`
              : (originalBlock.description ??
                (
                  originalBlock.items ??
                  originalBlock.labels ??
                  originalBlock.entries?.map((entry) => entry.label)
                )?.join("\n")));
          return `<section class="block" data-english-block="${page.sourcePage}:${index}">${prose(block)}${quotations}${block.translationNote ? `<aside class="note"><strong>Editorial question / source distinction</strong>${paragraph(block.translationNote)}</aside>` : ""}${sourceText ? `<details><summary>Compare source Arabic for this block</summary><div lang="ar" dir="rtl">${paragraph(sourceText)}</div></details>` : ""}</section>`;
        })
        .join("");
      return `<article id="p-${page.sourcePage}" aria-labelledby="heading-${page.sourcePage}"><header><p class="metadata">Original PDF page ${page.sourcePage} of 138</p><h2 id="heading-${page.sourcePage}"><span lang="ar" dir="rtl">${escape(originalPage.title)}</span></h2><a href="${originalUrl}#page=${page.sourcePage}">Open immutable original PDF at this page</a></header>${blocks}<footer><a href="#top">Return to contents</a></footer></article>`;
    })
    .join("");
  return `<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Umrah Guide — complete source English review draft</title><style>
@font-face{font-family:Arabic;src:url(data:font/woff2;base64,${fonts.plex400}) format('woff2')}@font-face{font-family:Quran;src:url(data:font/woff2;base64,${fonts.amiri}) format('woff2')}
*{box-sizing:border-box}body{margin:0;background:#f4f1e9;color:#20241f;font:1.1rem/1.8 system-ui,sans-serif}main,.intro{width:min(100% - 2rem,58rem);margin:auto}.intro{padding-block:2rem}article{background:#fffdf8;border:1px solid #b6b5a8;border-radius:1rem;padding:clamp(1rem,4vw,2.5rem);margin-block:1.5rem}header{border-block-end:1px solid #b6b5a8;padding-block-end:1rem}h1,h2,h3{line-height:1.45}h1{font-size:1.8rem}h2{font-size:1.4rem}h3{font-size:1.2rem}.block{margin-block:1.25rem;overflow-wrap:anywhere}p{white-space:normal}[lang=ar]{font-family:Arabic,sans-serif;font-size:1.2em;line-height:2.1}.quran-pair{margin:1rem 0;border:1px solid #b6b5a8;border-radius:.75rem;padding:1rem}.quran-pair blockquote[lang=ar]{font-family:Quran,serif;font-size:1.5em}.quran-pair blockquote{margin:1rem 0}figcaption,.metadata{font-size:.9rem;color:#4e554b}.note{border-inline-start:4px solid #70500c;padding:1rem;background:#f1e9d8}.correction{border:1px solid #b6b5a8;padding:1rem}.correction dt{font-weight:700}.correction dd{margin:0 0 1rem}.contents a{display:flex;flex-wrap:wrap;justify-content:space-between;gap:1rem}.contents span{white-space:nowrap}a{color:#644400;text-underline-offset:.2em;min-height:44px;display:inline-flex;align-items:center}a:focus-visible,summary:focus-visible{outline:3px solid #644400;outline-offset:4px}summary{cursor:pointer;min-height:44px;display:list-item;padding:.5rem}details{border-block-start:1px solid #d4d0c6;margin-block-start:1rem}details>div{padding:1rem}nav ul{columns:3;list-style:none;padding:0}nav a{padding:.3rem}footer{margin-block-start:1.5rem}@media(max-width:500px){nav ul{columns:2}}@media print{body{background:white}.intro{break-after:page}article{break-after:page;border:0;margin:0}details,nav,article header a,footer{display:none}.quran-pair{break-inside:avoid}}
</style></head><body><a href="#reading">Skip to reading</a><div class="intro" id="top"><h1>The Umrah Guide</h1><p>Complete first English draft of the 138-page original. Compiled by Abu Muhammad Yusuf ibn Zabn Allah al-Utayr.</p><aside class="note">This is a source-faithful translation draft, separate from the 16-page abridgement. It preserves the compiler’s selected rulings and reported assessments. Recognized scholarly opinions may differ. Source verification, language review, editorial questions and independent acceptance remain open. It is not a verified ruling service or current venue-policy guide.</aside><p>All ${report.translatedPages.length} original pages and ${report.translatedBlocks} blocks are represented, with ${report.quranPairs.length} Arabic/English Quran meaning pairs. Source diagrams/artwork are identified through descriptions and labels; consult the immutable original PDF for visual comparison. The printed source’s wording remains separate from the app’s annotated primary-reading corrections.</p><nav aria-label="Original source pages"><ul>${draft.pages.map((page) => `<li><a href="#p-${page.sourcePage}">Page ${page.sourcePage}</a></li>`).join("")}</ul></nav></div><main id="reading">${units}</main></body></html>`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const output = "output/books-lessons-audit-2026-11-30/full-umrah-english-review.html";
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, fullUmrahEnglishReviewHtml());
  console.log(output);
}
