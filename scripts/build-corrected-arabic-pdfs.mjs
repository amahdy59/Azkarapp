/* global document, getComputedStyle */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { JSDOM } from "jsdom";
import { format, resolveConfig } from "prettier";
import { BOOK_SOURCES, extractBook } from "./pack-learning-books.mjs";
import { extractFullUmrahPack } from "./pack-umrah-source-edition.mjs";
import { sourceReviewHtml } from "./render-umrah-source-review.mjs";
import { paginateBookDocument } from "../docs/external-sources/book-presentation.mjs";
import {
  coalesceArticlePrintUnitsInDocument,
  coalesceBookPresentationPagesInDocument,
} from "./coalesce-print-passages.mjs";
import { enhanceEditorialPdfDocument } from "./pdf-editorial-graphics.mjs";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";
const root = path.resolve(import.meta.dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const hash = (b) => createHash("sha256").update(b).digest("hex");
const assetDirectory = path.join(root, "docs/learning/assets");
export const correctedPdfManifestPath = "docs/learning/corrected-arabic-pdf-manifest.json";
const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const textOf = (n) => (typeof n === "string" ? n : n.children.map(textOf).join(""));
// Explicit RTL HTML owns direction in exports. Imported bidi controls otherwise
// split Skia/PDF extraction runs in the middle of a complete Arabic clause.
export const publicationReadingText = (text) =>
  text
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, "")
    // A word-initial non-joiner has no joining effect after whitespace, but can
    // split Skia's extraction run and reverse the adjacent words in the PDF.
    .replace(/(^|\s)\u200c/gu, "$1");
export const publicationReadingRuns = (text) =>
  (text.match(/[^،.؛:;()]*[،.؛:;()]+|[^،.؛:;()]+$/gu) ?? [text]).flatMap((part) =>
    part.split(/([0-9٠-٩]+)/gu).filter(Boolean),
  );
const storeAsset = async (bytes, mime, extension) => {
  const sha256 = hash(bytes);
  return { path: `${sha256}.${extension}`, sha256, bytes: bytes.length, mime };
};
export function arabicPdfResources() {
  return [
    ...read("src/app/learning/catalogue.json").filter((r) => r.language === "ar"),
    read("docs/learning/source-editions/umrah-full-export-manifest.json").resource,
  ];
}

/** Apply the reader's exact atomic correction set to the unchanged publication DOM. */
export async function correctedArabicDocument(resource, theme = "light", overrides = {}) {
  const bytes = fs.readFileSync(path.join(assetDirectory, resource.pack.path));
  if (hash(bytes) !== resource.pack.sha256 || bytes.length !== resource.pack.bytes)
    throw Error("Changed publication pack");
  const originalPack = JSON.parse(gunzipSync(bytes));
  const objectSources = new Map(),
    sourceResults = new Map();
  const onNode = (result, source) => {
    sourceResults.set(source, result);
    if (result && typeof result === "object") objectSources.set(result, source);
  };
  let document, extracted;
  if (resource.id === "dalil-al-mutamir-full") {
    extracted = extractFullUmrahPack(sourceReviewHtml({ includeArtwork: true, theme }), {
      onNode,
      onDocument: (d) => (document = d),
    });
  } else {
    const source = BOOK_SOURCES.find((s) => s.id === resource.id);
    if (!source) throw Error("Unknown Arabic export");
    document = new JSDOM(
      fs.readFileSync(path.join(root, "docs/external-sources", source.folder, `${source.file}_light.html`), "utf8"),
    ).window.document;
    extracted = await extractBook(document, storeAsset, { onNode });
    // One canonical body for every appearance: legacy dark/navy exports can have stale text.
    if (theme !== "light") {
      const appearance = new JSDOM(
        fs.readFileSync(
          path.join(root, "docs/external-sources", source.folder, `${source.file}_${theme}.html`),
          "utf8",
        ),
      ).window.document;
      for (const style of document.querySelectorAll("head style")) style.remove();
      for (const style of appearance.querySelectorAll("head style"))
        document.head.append(document.importNode(style, true));
      document.documentElement.setAttribute("data-edition", theme);
    }
  }
  if (JSON.stringify(extracted.units) !== JSON.stringify(originalPack.units))
    throw Error(`Publication DOM differs from immutable pack: ${resource.id}/${theme}`);
  const editorial =
    overrides.editorial ??
    loadTypeScriptModule("src/app/learning/editorialCodec.ts").decodeLearningEditorialData(
      gunzipSync(fs.readFileSync(path.join(root, "src/app/learning/editorialData.runtime.bin"))),
    );
  const { applyLearningReadingCorrections } = loadTypeScriptModule(
    path.join(root, "src/app/learning/readingCorrections.ts"),
  );
  const corrected = applyLearningReadingCorrections(originalPack, resource, editorial);
  const selected = editorial.corrections.resources
    .filter(([id, digest]) => id === resource.id && digest === resource.pack.sha256)
    .flatMap(([, , edits]) => edits);
  if (selected.length && corrected === originalPack) throw Error("Reader correction set rejected; export stopped");
  const replacements = [];
  for (const [unitId, nodePath, before, , noteIndex] of selected) {
    const unit = extracted.units.find((u) => u.id === unitId),
      updated = corrected.units.find((u) => u.id === unitId);
    let parent = { children: unit.nodes },
      target = { children: updated.nodes };
    for (const i of nodePath.slice(0, -1)) {
      parent = parent.children[i];
      target = target.children[i];
    }
    const index = nodePath.at(-1),
      old = parent.children[index],
      next = target.children[index];
    if (textOf(old) !== before) throw Error("Changed correction target");
    let source;
    if (typeof old === "object") source = objectSources.get(old);
    else {
      const container = objectSources.get(parent);
      const candidates = [...container.childNodes].filter((n) => sourceResults.has(n) && sourceResults.get(n) !== null);
      source = candidates[index];
    }
    if (!source) throw Error(`Missing exact DOM target ${unitId}/${nodePath}`);
    const element = source.nodeType === 3 ? source.parentElement : source;
    replacements.push({
      source,
      text: textOf(next),
      unitId,
      noteIndex,
      nodePath,
      readingCard: element.closest(".dua-card"),
    });
  }
  // Resolve every target first; no partial continuation is exported on a stale binding.
  for (const { source, text } of replacements) {
    if (source.nodeType === 3) {
      const span = document.createElement("span");
      span.className = "source-corrected-reading";
      span.textContent = publicationReadingText(text);
      source.replaceWith(span);
    } else {
      source.textContent = publicationReadingText(text);
      source.classList.add("source-corrected-reading");
    }
  }
  const { planReadingCallouts } = loadTypeScriptModule("src/app/learning/readingCallouts.ts");
  for (const unit of extracted.units) {
    for (const { note, anchor, before } of planReadingCallouts(unit.nodes)) {
      const noteElement = objectSources.get(note);
      const anchorElement = objectSources.get(anchor);
      if (!noteElement || !anchorElement) throw Error("Missing publication callout anchor");
      if (before) anchorElement.before(noteElement);
      else anchorElement.after(noteElement);
    }
  }
  for (const reading of document.querySelectorAll(".source-corrected-reading")) {
    const parts = publicationReadingRuns(reading.textContent);
    if (parts.length === 1) continue;
    reading.replaceChildren(
      ...parts.map((text) => {
        const run = document.createElement("bdi");
        run.dir = /^[0-9٠-٩]+$/u.test(text) ? "ltr" : "rtl";
        run.style.display = "inline-block";
        run.style.maxInlineSize = "100%";
        run.style.whiteSpace = "pre-wrap";
        run.textContent = text;
        return run;
      }),
    );
  }
  const fonts = read("docs/external-sources/fonts_base64.json");
  const correctionStyle = document.createElement("style");
  correctionStyle.textContent = `@font-face{font-family:CorrectedArabic;src:url(data:font/woff2;base64,${fonts.amiri}) format('woff2');font-weight:400}.source-corrected-reading{font-family:CorrectedArabic,sans-serif!important;display:block;direction:rtl;unicode-bidi:isolate}.corrected-source-references a{color:inherit;text-decoration:underline}`;
  document.head.append(correctionStyle);
  const noteFonts = document.createElement("style");
  noteFonts.textContent = `@font-face{font-family:PublicationArabic;src:url(data:font/woff2;base64,${fonts.plex400}) format('woff2');font-weight:400}@font-face{font-family:PublicationArabic;src:url(data:font/woff2;base64,${fonts.plex600}) format('woff2');font-weight:600}`;
  document.head.append(noteFonts);
  document.body.classList.add("pdf-corrected-edition");
  if (resource.id !== "dalil-al-mutamir-full") {
    const baseStyle = document.createElement("style");
    baseStyle.textContent = fs.readFileSync(path.join(root, "docs/external-sources/book-presentation.css"), "utf8");
    document.head.append(baseStyle);
  }
  const presentationStyle = document.createElement("style");
  presentationStyle.textContent = fs.readFileSync(
    path.join(root, "docs/external-sources/corrected-publication.css"),
    "utf8",
  );
  document.head.append(presentationStyle);
  const notes = editorial.notes.filter((n) =>
    n.bindings.some((b) => b.resourceId === resource.id && b.packSha256 === resource.pack.sha256),
  );
  const cardNumbers = new Map(),
    lastCards = new Map();
  let currentNumber;
  for (const card of document.querySelectorAll(".dua-card")) {
    currentNumber = card.dataset.recitationNumber ?? currentNumber;
    if (currentNumber) {
      cardNumbers.set(card, currentNumber);
      lastCards.set(currentNumber, card);
    }
  }
  const placedCards = new Map(),
    insertionTails = new Map();
  const firstNumberedCard = document.querySelector(".dua-card[data-recitation-number]");
  const introductionCards = [...document.querySelectorAll(".dua-card")].filter(
    (card) => firstNumberedCard && card.compareDocumentPosition(firstNumberedCard) & 4,
  );
  for (const unit of extracted.units) {
    const bound = notes.filter((n) =>
      n.bindings.some(
        (b) => b.unitId === unit.id && b.resourceId === resource.id && b.packSha256 === resource.pack.sha256,
      ),
    );
    if (!bound.length) continue;
    const host =
      resource.id === "dalil-al-mutamir-full"
        ? document.getElementById(unit.id)
        : [...document.querySelectorAll(".page")]
            .filter((p) => Number(p.dataset.sourcePage) === unit.sourcePage)
            .at(-1)
            ?.querySelector(".book-flow");
    if (!host) throw Error("Missing source-note export host");
    for (const n of bound) {
      const boundPages = new Set(
        n.bindings.filter((b) => b.resourceId === resource.id).map((b) => Number(b.unitId.slice(2))),
      );
      if (resource.id !== "al-mukhtar" && boundPages.has(unit.sourcePage + 1)) continue;
      const continuationAnchor =
        resource.id !== "al-mukhtar" && boundPages.has(unit.sourcePage - 1) ? host.querySelector("p") : null;
      const cards = [
        ...new Set(
          replacements
            .filter(
              (r) =>
                (resource.id === "al-mukhtar" || r.unitId === unit.id) &&
                editorial.notes[r.noteIndex].id === n.id &&
                r.readingCard,
            )
            .map((r) => lastCards.get(cardNumbers.get(r.readingCard))),
        ),
      ].filter(Boolean);
      const introductionAnchor =
        resource.id === "al-mukhtar" &&
        firstNumberedCard &&
        unit.sourcePage < Number(firstNumberedCard.closest(".page").dataset.sourcePage)
          ? introductionCards.at(-1)
          : null;
      const targets = cards.length ? cards : [introductionAnchor ?? host];
      for (const target of targets) {
        if (cards.length && placedCards.get(target)?.has(n.id)) continue;
        const aside = document.createElement("aside");
        aside.className = "source-note corrected-source-references";
        aside.setAttribute("data-corrected-unit", unit.id);
        aside.setAttribute("data-source-note", n.id);
        aside.innerHTML = `<p class="corrected-source-ref-title">${escape(n.title.ar)} · توثيق الطبعة الرقمية</p><p>${escape(n.explanation.ar)}</p><p>${n.references.map((r) => `<a href="${escape(r.url)}">${escape(r.collection.ar)} <bdi dir="ltr">${escape(r.number)}</bdi></a>`).join("؛ ")}</p>`;
        if (cards.length) {
          const tail = insertionTails.get(target) ?? target;
          tail.after(aside);
          insertionTails.set(target, aside);
          if (!placedCards.has(target)) placedCards.set(target, new Set());
          placedCards.get(target).add(n.id);
        } else if (introductionAnchor) {
          const tail = insertionTails.get(target) ?? target;
          tail.after(aside);
          insertionTails.set(target, aside);
        } else if (continuationAnchor) {
          const tail = insertionTails.get(continuationAnchor) ?? continuationAnchor;
          tail.after(aside);
          insertionTails.set(continuationAnchor, aside);
        } else host.append(aside);
      }
    }
  }
  enhanceEditorialPdfDocument(document, { resourceId: resource.id, theme });
  for (const script of document.querySelectorAll("script")) script.remove();
  return {
    html: document.documentElement.outerHTML,
    corrections: replacements.map(({ unitId, nodePath, noteIndex }) => ({
      unitId,
      nodePath,
      sourceNoteId: editorial.notes[noteIndex].id,
    })),
    sourceNotes: notes.map((n) => n.id),
    packSha256: resource.pack.sha256,
  };
}

export async function buildCorrectedArabicPdfs() {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const output = path.join(root, "output/books-lessons-audit-2026-11-30/corrected-arabic-pdfs");
  fs.mkdirSync(output, { recursive: true });
  const resources = [];
  try {
    for (const resource of arabicPdfResources()) {
      const pdfs = {};
      const coverLegibility = [];
      let evidence;
      for (const theme of ["light", "dark", "navy"]) {
        const result = await correctedArabicDocument(resource, theme);
        evidence = result;
        const htmlFile = path.join(output, `${resource.id}-${theme}.html`),
          pdfFile = htmlFile.replace(/\.html$/, ".pdf");
        fs.writeFileSync(htmlFile, "<!doctype html>" + result.html);
        const page = await browser.newPage();
        await page.emulateMedia({ media: "print" });
        await page.goto(pathToFileURL(htmlFile).href);
        await page.evaluate(() => globalThis.document.fonts.ready);
        if (resource.id === "al-mukhtar" || resource.id === "al-wird-an-nabawi") {
          const cover = await page.evaluate(() => {
            const surface = document.querySelector(".book-cover");
            if (!surface) throw Error("Missing book cover");
            const luminance = (color) => {
              const channels = color
                .match(/[\d.]+/g)
                .slice(0, 3)
                .map(Number)
                .map((value) => {
                  const channel = value / 255;
                  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
                });
              return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
            };
            const background = luminance(getComputedStyle(surface).backgroundColor);
            const labels = [...surface.querySelectorAll(".source-note-meta")].map((label) => {
              const style = getComputedStyle(label);
              const foreground = luminance(style.color);
              return {
                contrast: (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05),
                fontSizePx: parseFloat(style.fontSize),
              };
            });
            if (!labels.length || labels.some((label) => label.contrast < 4.5 || label.fontSizePx < 13.3))
              throw Error("Book cover attribution is not legible");
            return {
              minimumContrast: Math.min(...labels.map((label) => label.contrast)),
              minimumFontSizePx: Math.min(...labels.map((label) => label.fontSizePx)),
            };
          });
          coverLegibility.push({ theme, ...cover });
        }
        if (resource.id !== "dalil-al-mutamir-full") {
          // Recombine same-source-page parts AND unite split hadiths/duas/verses
          // across source-page seams before paginating onto A5 print sheets.
          await page.evaluate(coalesceBookPresentationPagesInDocument);
          await page.evaluate(paginateBookDocument);
        } else {
          await page.addStyleTag({
            content:
              "@media print{article.source-unit,main>article{break-before:auto;break-after:auto;border:0;margin-block:0 3mm;padding:0}article#p-1,.review-head{break-after:page}.source-unit>header,h2,h3{break-after:avoid}.source-recitation,.source-correction,.source-footnote,.source-description,.source-labels,figure,p,blockquote,ul,ol,li{break-inside:avoid;page-break-inside:avoid}.print-continued-unit{break-before:auto!important}}",
          });
          await page.evaluate(coalesceArticlePrintUnitsInDocument);
        }
        const geometry = await page.evaluate(() =>
          [...document.querySelectorAll(".page")]
            .filter((p) => {
              const footer = p.querySelector(".page-footer");
              return (
                footer &&
                [...p.querySelector(".book-flow").children].some(
                  (c) => c.getBoundingClientRect().bottom > footer.getBoundingClientRect().top - 7,
                )
              );
            })
            .map((p) => p.dataset.sourcePage),
        );
        if (geometry.length) throw Error(`PDF reading overlaps footer: ${resource.id} ${geometry}`);
        const isFullUmrah = resource.id === "dalil-al-mutamir-full";
        const chromeColors = {
          light: { ink: "#5d5549", accent: "#7a5818", line: "rgba(122,88,24,0.22)" },
          dark: { ink: "#c2b9aa", accent: "#dfc176", line: "rgba(223,193,118,0.22)" },
          navy: { ink: "#b8c5db", accent: "#e8ce8a", line: "rgba(232,206,138,0.24)" },
        }[theme];
        await page.pdf({
          path: pdfFile,
          format: "A5",
          printBackground: true,
          preferCSSPageSize: true,
          tagged: true,
          outline: true,
          ...(isFullUmrah
            ? {
                margin: { top: "14mm", right: "12.5mm", bottom: "13.5mm", left: "12.5mm" },
                displayHeaderFooter: true,
                headerTemplate: `<div style="width:100%;margin:0 12.5mm;padding:0 0 1.4mm;border-bottom:0.5px solid ${chromeColors.line};display:flex;justify-content:space-between;align-items:baseline;direction:rtl;font:500 7.2pt 'IBM Plex Arabic',sans-serif;color:${chromeColors.ink}"><span>دليل المعتمر — النص الكامل المحقّق</span><span style="color:${chromeColors.accent}">طبعة رقمية موثّقة</span></div>`,
                footerTemplate: `<div style="width:100%;margin:0 12.5mm;padding:1.4mm 0 0;border-top:0.5px solid ${chromeColors.line};display:flex;justify-content:space-between;align-items:baseline;direction:rtl;font:600 8pt 'IBM Plex Arabic',sans-serif;color:${chromeColors.ink}"><span>دليل المعتمر</span><span style="color:${chromeColors.accent};font-variant-numeric:tabular-nums"><span class="pageNumber"></span> / <span class="totalPages"></span></span><span>النص الكامل</span></div>`,
              }
            : { margin: { top: 0, right: 0, bottom: 0, left: 0 } }),
        });
        execFileSync(process.env.BOOK_PYTHON || "python", [
          path.join(root, "docs/external-sources/finalize-book-pdf.py"),
          pdfFile,
        ]);
        if (resource.id === "dalil-al-mutamir-full")
          execFileSync(process.env.BOOK_PYTHON || "python", [
            path.join(root, "scripts/finalize-english-edition-pdf.py"),
            pdfFile,
            theme,
          ]);
        const bytes = fs.readFileSync(pdfFile);
        const asset = await storeAsset(bytes, "application/pdf", "pdf");
        fs.writeFileSync(path.join(assetDirectory, asset.path), bytes);
        pdfs[theme] = asset;
        fs.writeFileSync(htmlFile, await page.content());
        await page.close();
        console.log(
          `${resource.id}/${theme}: ${result.corrections.length} corrected occurrences, ${result.sourceNotes.length} notes, ${bytes.length} bytes`,
        );
      }
      resources.push({
        resourceId: resource.id,
        packSha256: evidence.packSha256,
        corrections: evidence.corrections,
        sourceNotes: evidence.sourceNotes,
        ...(coverLegibility.length ? { coverLegibility } : {}),
        pdfs,
      });
    }
  } finally {
    await browser.close();
  }
  const inputs = {};
  for (const f of [
    "src/app/learning/readingCorrections.json",
    "src/app/learning/editorialData.runtime.bin",
    "scripts/build-corrected-arabic-pdfs.mjs",
    "scripts/coalesce-print-passages.mjs",
    "src/app/learning/readingCallouts.ts",
    "scripts/pack-learning-books.mjs",
    "scripts/pack-umrah-source-edition.mjs",
    "docs/external-sources/book-presentation.css",
    "docs/external-sources/book-presentation.mjs",
    "docs/external-sources/corrected-publication.css",
    "scripts/pdf-editorial-graphics.mjs",
    "docs/external-sources/editorial-art/prompts.json",
    "docs/external-sources/editorial-art/dawn-courtyard.webp",
    "docs/external-sources/editorial-art/twilight-lantern.webp",
    "docs/external-sources/editorial-art/calm-courtyard-alcove.webp",
    "docs/external-sources/editorial-art/sanctuary-archway.webp",
    "docs/external-sources/fonts_base64.json",
    "docs/external-sources/assets/font-unicode-map.json",
  ])
    inputs[f] = hash(fs.readFileSync(path.join(root, f)));
  const manifest = {
    schema: 1,
    status: "owner-authorized-corrected-digital-editions-independent-review-pending",
    originalsUnchanged: true,
    inputs,
    resources,
  };
  fs.writeFileSync(
    path.join(root, correctedPdfManifestPath),
    await format(JSON.stringify(manifest), {
      ...(await resolveConfig(path.join(root, correctedPdfManifestPath))),
      parser: "json",
    }),
  );
  return manifest;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await buildCorrectedArabicPdfs();
