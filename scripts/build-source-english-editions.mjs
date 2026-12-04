/* global document */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { format, resolveConfig } from "prettier";
import {
  sourceEnglishDefinitions,
  compileSourceEnglishEdition,
  sourceEnglishHtml,
  sourceEnglishHash,
  sourceEnglishManifestPath,
} from "./source-english-editions.mjs";

export async function buildSourceEnglishEditions() {
  const { chromium } = await import("playwright");
  const directory = path.resolve("output/pdf/complete-source-english-2026-11-30");
  const assets = path.resolve("docs/learning/assets");
  fs.mkdirSync(directory, { recursive: true });
  const store = (bytes, mime, extension) => {
    const sha256 = sourceEnglishHash(bytes),
      file = `${sha256}.${extension}`;
    fs.writeFileSync(path.join(assets, file), bytes);
    return { path: file, sha256, bytes: bytes.length, mime };
  };
  const resources = [];
  const browser = await chromium.launch();
  try {
    for (const definition of sourceEnglishDefinitions) {
      const edition = compileSourceEnglishEdition(definition);
      const pdfs = {};
      for (const appearance of ["light", "dark", "navy"]) {
        const html = sourceEnglishHtml(edition, appearance);
        const basename = `${definition.id}-en-${appearance}`;
        fs.writeFileSync(path.join(directory, `${basename}.html`), html);
        const page = await browser.newPage({ viewport: { width: 900, height: 1000 } });
        await page.setContent(html, { waitUntil: "load" });
        await page.evaluate(async () => document.fonts.ready);
        const overflow = await page.evaluate(
          () =>
            [...document.querySelectorAll("article,section,figure,img")].filter(
              (element) => element.scrollWidth > element.clientWidth + 2,
            ).length,
        );
        if (overflow) throw Error(`${definition.id}: English publication overflow`);
        const file = path.join(directory, `${basename}.pdf`);
        await page.pdf({
          path: file,
          printBackground: true,
          preferCSSPageSize: true,
          tagged: true,
          outline: true,
          displayHeaderFooter: true,
          headerTemplate: "<div></div>",
          footerTemplate: `<div style="width:100%;margin:0 11mm;font:11px Arial,sans-serif;color:${appearance === "light" ? "#655024" : "#e7cc91"};text-align:right;-webkit-print-color-adjust:exact">English source edition · Page <span class="pageNumber"></span> / <span class="totalPages"></span></div>`,
        });
        await page.close();
        execFileSync(process.env.BOOK_PYTHON || "python", ["docs/external-sources/finalize-book-pdf.py", file]);
        execFileSync(process.env.BOOK_PYTHON || "python", [
          "scripts/finalize-english-edition-pdf.py",
          file,
          appearance,
        ]);
        pdfs[appearance] = store(fs.readFileSync(file), "application/pdf", "pdf");
        console.log(`${definition.id}/${appearance}: ${pdfs[appearance].bytes} bytes`);
      }
      resources.push({
        id: definition.id,
        language: "en",
        kind: "book",
        status: "draft-for-review",
        reviewOnly: true,
        title: definition.title,
        author: definition.author,
        authoringFile: edition.file,
        authoringSha256: sourceEnglishHash(fs.readFileSync(edition.file)),
        originalPages: definition.pages,
        quranPairs: edition.report.quranPairs.length,
        pack: store(edition.bytes, "application/gzip", "bin"),
        images: edition.images,
        pdfs,
      });
    }
  } finally {
    await browser.close();
  }
  const inputPaths = [
    "docs/external-sources/source-english-reading.css",
    "src/app/learning/readingEndnotes.ts",
    "scripts/source-english-editions.mjs",
    "docs/learning/source-editions/english-reading-corrections.json",
    "src/app/learning/readingCorrections.json",
    "src/app/learning/sourceNotes.json",
    "docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json",
    "docs/learning/audit/primary-source-snapshots-2026-11-29.json",
    "docs/learning/audit/supplementary-primary-sources-2026-11-29.json",
    "docs/learning/audit/original-source-excerpts-2026-11-30.json",
    "scripts/build-source-english-editions.mjs",
    "scripts/validate-original-english-drafts.mjs",
    "scripts/validate-full-umrah-english.mjs",
    "docs/learning/audit/original-front-matter-review-2026-11-30.json",
    "docs/learning/audit/umrah-full-pages-28-46-review-2026-11-30.json",
    "docs/learning/source-editions/umrah-full-runtime.json",
    "docs/learning/source-editions/umrah-english-paragraph-quran.json",
    "docs/external-sources/fonts_base64.json",
    "docs/external-sources/assets/font-unicode-map.json",
  ];
  const manifest = {
    schema: 1,
    status: "complete-original-source-english-review-editions",
    independentReview: "pending",
    inputs: Object.fromEntries(inputPaths.map((file) => [file, sourceEnglishHash(fs.readFileSync(file))])),
    resources,
  };
  fs.writeFileSync(
    sourceEnglishManifestPath,
    await format(JSON.stringify(manifest), { ...(await resolveConfig(sourceEnglishManifestPath)), parser: "json" }),
  );
  return manifest;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await buildSourceEnglishEditions();
