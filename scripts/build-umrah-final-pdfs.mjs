/* global document */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { JSDOM } from "jsdom";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";
import { format, resolveConfig } from "prettier";
import { correctedArabicDocument, arabicPdfResources } from "./build-corrected-arabic-pdfs.mjs";
import {
  compileSourceEnglishEdition,
  sourceEnglishDefinitions,
  sourceEnglishHtml,
} from "./source-english-editions.mjs";
import { coalesceArticlePrintUnitsInDocument } from "./coalesce-print-passages.mjs";
const directory = "output/pdf/umrah-final-2026-12-02";
fs.mkdirSync(directory, { recursive: true });
const sha = (data) => createHash("sha256").update(data).digest("hex");
const inputs = [
  "docs/external-sources/source-english-reading.css",
  "src/app/learning/readingEndnotes.ts",
  "scripts/build-umrah-final-pdfs.mjs",
  "scripts/coalesce-print-passages.mjs",
  "scripts/pdf-editorial-graphics.mjs",
  "scripts/publication-diagrams.mjs",
  "docs/external-sources/editorial-art/prompts.json",
  "docs/external-sources/editorial-art/dawn-courtyard.webp",
  "docs/external-sources/editorial-art/twilight-lantern.webp",
  "docs/external-sources/editorial-art/calm-courtyard-alcove.webp",
  "docs/external-sources/editorial-art/sanctuary-archway.webp",
  "scripts/build-corrected-arabic-pdfs.mjs",
  "scripts/source-english-editions.mjs",
  "src/app/learning/readingCorrections.json",
  "src/app/learning/sourceNotes.json",
  "src/app/learning/umrahReaderReferences.json",
  "docs/learning/source-editions/english-reading-corrections.json",
  "docs/learning/source-editions/umrah-full-source.ar.json",
  "src/app/components/UmrahReaderGuide.tsx",
  "src/app/components/LearningDiagram.tsx",
  "src/app/components/UmrahSourceDiagram.tsx",
  "src/app/learning/umrahReader.ts",
  "src/app/i18n/learning.ts",
  "src/app/components/umrah-learning.css",
  "docs/external-sources/corrected-publication.css",
  "docs/external-sources/fonts_base64.json",
];
const inputHashes = Object.fromEntries(inputs.map((p) => [p, sha(fs.readFileSync(p))]));
const references = JSON.parse(fs.readFileSync("src/app/learning/umrahReaderReferences.json", "utf8"));
const english = compileSourceEnglishEdition(sourceEnglishDefinitions.find((d) => d.id === "dalil-al-mutamir-full"));
const arabic = arabicPdfResources().find((r) => r.id === "dalil-al-mutamir-full");
const results = [];
const { UmrahReaderDiagram } = loadTypeScriptModule("src/app/components/UmrahReaderGuide.tsx");
const browser = await chromium.launch();
try {
  for (const language of ["ar", "en"])
    for (const theme of ["light", "dark", "navy"]) {
      const corrected = language === "ar" ? await correctedArabicDocument(arabic, theme) : null;
      const dom = new JSDOM(
        corrected ? corrected.html : sourceEnglishHtml(english, theme, { includeFallbackDiagrams: false }),
      );
      const doc = dom.window.document;
      const reviewHeader = doc.querySelector(".review-head");
      if (reviewHeader) {
        reviewHeader.remove();
        const sourceTitle = doc.querySelector("article#p-1 > header h2");
        const title = doc.createElement("h1");
        title.textContent = sourceTitle.textContent;
        title.style.cssText = "font-size:1.6rem;line-height:1.4;margin:.4rem 0";
        sourceTitle.replaceWith(title);
      }
      for (const article of doc.querySelectorAll("article")) {
        const number = Number(article.id?.slice(2));
        if (!number || number > 138) continue;
        if ([35, 43, 59, 66].includes(number)) {
          article.insertAdjacentHTML(
            "beforeend",
            renderToStaticMarkup(createElement(UmrahReaderDiagram, { page: number, language }), {
              identifierPrefix: `umrah-${number}-${language}-`,
            }),
          );
        }
        const aside = doc.createElement("aside");
        aside.className = "publication-references";
        const heading = doc.createElement("h3");
        heading.textContent = language === "ar" ? "المراجع" : "References";
        aside.append(heading);
        const links = [
          [
            language === "ar" ? `صفحة المصدر ${number}` : `Original page ${number}`,
            `${references.original}#page=${number}`,
          ],
          ...references.pages
            .find(([n]) => n === number)[1]
            .map((index) => {
              const entry = references.links[index];
              if (Array.isArray(entry)) return entry;
              return [
                entry,
                entry.startsWith("quran:")
                  ? `https://quran.com/${entry.slice(6).replace(":", "/")}`
                  : `https://sunnah.com/${entry}`,
              ];
            }),
        ];
        for (const [index, [label, url]] of links.entries()) {
          const a = doc.createElement("a");
          a.textContent = label;
          a.href = url;
          aside.append(a);
          if (index < links.length - 1) aside.append(doc.createTextNode(" · "));
        }
        article.append(aside);
      }
      for (const a of doc.querySelectorAll('a[href^="file:"]')) a.href = references.original + (a.hash || "");
      const style = doc.createElement("style");
      style.textContent =
        ".publication-references{font-size:8.2pt;line-height:1.65;border-top:0.5px solid color-mix(in srgb,var(--line, #99865c) 55%,transparent);margin-top:4mm;padding-top:2mm;overflow-wrap:anywhere;break-before:avoid}.publication-references h3{font-size:8.8pt;margin:0 0 0.8mm;break-after:avoid}.publication-references a{display:inline;min-height:0;text-decoration:underline;text-decoration-thickness:0.5px;text-underline-offset:0.24em;text-decoration-color:color-mix(in srgb,currentColor 45%,transparent)}";
      doc.head.append(style);
      const diagrams = doc.createElement("style");
      diagrams.textContent = `.learn-diagram{margin:4mm 0;border:0;border-block:0.75px solid ${theme === "light" ? "rgba(122,88,24,0.24)" : theme === "dark" ? "rgba(223,193,118,0.22)" : "rgba(232,206,138,0.24)"};border-radius:0;background:${theme === "light" ? "#f5efe3" : theme === "dark" ? "#1d1a16" : "#13203d"};padding:3mm 3.5mm;break-inside:avoid}.learn-diagram h3{font-size:11.5pt}.learn-diagram svg{display:block;width:100%;height:auto;max-height:90mm;direction:ltr;color:${theme === "light" ? "#7a5818" : theme === "dark" ? "#dfc176" : "#e8ce8a"};font:15px sans-serif}.learn-diagram text{fill:${theme === "light" ? "#221d17" : "#f4efe4"}}.learn-diagram-route,.learn-diagram-house,.learn-diagram-detail{fill:none;stroke:currentColor;stroke-width:2}.learn-diagram-count{fill:${theme === "light" ? "#ffffff" : "#11100f"};stroke:currentColor}.learn-diagram-point{fill:currentColor}.learn-diagram-description,.learn-diagram figcaption{font-size:8.5pt;line-height:1.65}`;
      doc.head.append(diagrams);
      const flow = doc.createElement("style");
      flow.textContent = `@media print{article.source-unit,main>article{break-before:auto;break-after:auto;margin-block:0 5mm;padding-block:3mm 0}article>header{break-inside:avoid;break-after:avoid}article#p-1{break-after:page}${[7, 17, 35, 43, 46, 52, 70, 91, 118, 132].map((n) => `article#p-${n}{break-before:page}`).join("")}h2,h3{break-after:avoid}p,li{orphans:3;widows:3}}`;
      flow.textContent +=
        "@media print{article#p-138{break-before:page;break-inside:avoid}article#p-138 img{max-height:100mm;width:auto;max-width:100%;margin-inline:auto}article#p-138 figure{break-inside:avoid}}";
      flow.textContent +=
        "@media print{html[lang=ar] article#p-138{font-size:10pt;line-height:1.5}html[lang=ar] article#p-138 img{max-height:70mm}html[lang=ar] article#p-138 figure{margin:2mm 0}html[lang=ar] article#p-138 p{margin-block:2mm}html[lang=ar] article#p-138 h2{font-size:12pt;margin-block:2mm}html[lang=ar] article#p-138 blockquote{font-size:9pt;margin:2mm 0;padding:2mm}}";
      doc.head.append(flow);
      const html = "<!doctype html>" + doc.documentElement.outerHTML;
      const basename = `${directory}/umrah-${language}-${theme}`;
      fs.writeFileSync(basename + ".html", html);
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: "load" });
      await page.emulateMedia({ media: "print" });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(coalesceArticlePrintUnitsInDocument);
      const overflow = await page.evaluate(
        () =>
          [...document.querySelectorAll("article,figure,aside")].filter((e) => e.scrollWidth > e.clientWidth + 2)
            .length,
      );
      if (overflow) throw Error(`Publication overflow ${language}/${theme}: ${overflow}`);
      await page.pdf({
        path: basename + ".pdf",
        format: "A5",
        preferCSSPageSize: true,
        printBackground: true,
        tagged: true,
        outline: true,
        displayHeaderFooter: true,
        headerTemplate: `<div style="width:100%;margin:0 12.5mm;padding:0 0 1.4mm;border-bottom:0.5px solid ${theme === "light" ? "rgba(122,88,24,0.22)" : theme === "dark" ? "rgba(223,193,118,0.22)" : "rgba(232,206,138,0.24)"};display:flex;justify-content:space-between;direction:${language === "ar" ? "rtl" : "ltr"};font:500 7.2pt 'IBM Plex Arabic',sans-serif;color:${theme === "light" ? "#5d5549" : theme === "dark" ? "#c2b9aa" : "#b8c5db"};-webkit-print-color-adjust:exact"><span>${language === "ar" ? "دليل المعتمر — النص الكامل" : "The Umrah Guide — Full Original"}</span><span style="color:${theme === "light" ? "#7a5818" : theme === "dark" ? "#dfc176" : "#e8ce8a"}">${language === "ar" ? "طبعة موثّقة" : "Verified Digital Edition"}</span></div>`,
        footerTemplate: `<div style="width:100%;margin:0 12.5mm;padding:1.4mm 0 0;border-top:0.5px solid ${theme === "light" ? "rgba(122,88,24,0.22)" : theme === "dark" ? "rgba(223,193,118,0.22)" : "rgba(232,206,138,0.24)"};text-align:center;font:600 8pt 'IBM Plex Arabic',Georgia,sans-serif;font-variant-numeric:tabular-nums;color:${theme === "light" ? "#7a5818" : theme === "dark" ? "#dfc176" : "#e8ce8a"};-webkit-print-color-adjust:exact"><span class="pageNumber"></span> / <span class="totalPages"></span></div>`,
      });
      await page.close();
      execFileSync(process.env.BOOK_PYTHON || "python", [
        "docs/external-sources/finalize-book-pdf.py",
        basename + ".pdf",
      ]);
      execFileSync(process.env.BOOK_PYTHON || "python", [
        "scripts/finalize-english-edition-pdf.py",
        basename + ".pdf",
        theme,
      ]);
      const bytes = fs.readFileSync(basename + ".pdf"),
        digest = sha(bytes);
      const asset = { path: digest + ".pdf", sha256: digest, bytes: bytes.length, mime: "application/pdf" };
      fs.writeFileSync("docs/learning/assets/" + asset.path, bytes);
      results.push({ language, theme, file: basename + ".pdf", asset, corrections: corrected?.corrections ?? [] });
      console.log(`${language}/${theme}: ${bytes.length} bytes`);
    }
} finally {
  await browser.close();
}
for (const p of inputs)
  if (sha(fs.readFileSync(p)) !== inputHashes[p]) throw Error(`Export input changed during build: ${p}`);
const manifest = {
  schema: 1,
  status: "generated-awaiting-saved-file-verification",
  inputs: inputHashes,
  editions: results,
};
const file = `${directory}/manifest.json`;
fs.writeFileSync(file, await format(JSON.stringify(manifest), { ...(await resolveConfig(file)), parser: "json" }));
