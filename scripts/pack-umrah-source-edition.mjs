/* global document */
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { JSDOM } from "jsdom";
import { format, resolveConfig } from "prettier";
import { sourceReviewHtml } from "./render-umrah-source-review.mjs";

const root = path.resolve(import.meta.dirname, "..");
const assetDirectory = path.join(root, "docs/learning/assets");
const manifestFile = path.join(root, "docs/learning/source-editions/umrah-full-export-manifest.json");
const output = path.join(root, "output/books-audio-review-20261127/full-source-reader");
const sha = (value) => createHash("sha256").update(value).digest("hex");
const compact = (value) => value.replace(/\s+/g, " ").trim();
const resourceId = "dalil-al-mutamir-full";

/** Only known source-block markup is accepted; no executable HTML enters the pack. */
export function extractFullUmrahPack(html, { onNode, onDocument } = {}) {
  const document = new JSDOM(html).window.document;
  onDocument?.(document);
  const allowed = new Set([
    "p",
    "h2",
    "h3",
    "strong",
    "span",
    "aside",
    "figure",
    "figcaption",
    "ul",
    "ol",
    "li",
    "dl",
    "dt",
    "dd",
    "div",
    "a",
    "section",
    "details",
    "summary",
    "bdi",
    "table",
    "caption",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
  ]);
  const classes = {
    "source-footnote": "note",
    "source-description": "note",
    "source-correction": "panel",
    "source-artwork": "facsimile",
    "source-contents": "source-contents",
    "printed-page": "meta",
    "source-recitation": "recitation",
    "source-recitation-label": "recitation-label",
    "source-recitation-text": "recitation-text",
    "source-recitation-reference": "recitation-reference",
    "umrah-key-table": "key-table",
    "umrah-table-number": "table-number",
    "source-original-artwork": "original-artwork",
  };
  function node(element) {
    const result = readNode(element);
    onNode?.(result, element);
    return result;
  }
  function readNode(element) {
    if (element.nodeType === 3) return element.textContent;
    if (element.nodeType !== 1) return null;
    if (element.matches(".source-original,.source-page")) return null;
    if (element.matches("[data-source-teaching]")) {
      const kind = element.dataset.sourceTeaching;
      if (kind !== "tawaf-landmarks" && kind !== "sai-route") throw new Error("Unknown educational diagram");
      return {
        tag: "diagram",
        diagram: kind,
        label: element.dataset.diagramTitle,
        alt: element.dataset.diagramDescription,
        lang: "ar",
        children: [...element.querySelector("figcaption").childNodes].map(node).filter((value) => value !== null),
      };
    }
    if (element.tagName === "IMG") {
      if (!/^[a-f0-9]{64}\.png$/.test(element.dataset.asset ?? "")) throw new Error("Unknown source artwork");
      return { tag: "img", asset: element.dataset.asset, alt: element.alt, children: [] };
    }
    const originalTag = element.tagName.toLowerCase();
    if (!["header", "nav", ...allowed].includes(originalTag))
      throw new Error(`Unexpected source element ${originalTag}`);
    const result = {
      tag: originalTag === "nav" || originalTag === "header" ? "div" : originalTag,
      children: [...element.childNodes].map(node).filter((value) => value !== null),
    };
    const className = Object.entries(classes).find(([name]) => element.classList.contains(name))?.[1];
    if (className) result.className = className;
    if (element.classList.contains("quran")) result.className = "quote";
    if (originalTag === "bdi" && element.getAttribute("dir") === "ltr") result.dir = "ltr";
    if (originalTag === "th") {
      const scope = element.getAttribute("scope");
      if (scope !== "row" && scope !== "col") throw new Error("Source table header requires scope");
      result.scope = scope;
    }
    if (originalTag === "a") {
      if (!/^#p-[1-9]\d*$/.test(element.getAttribute("href") ?? "")) throw new Error("Invalid source contents link");
      result.target = element.getAttribute("href").slice(1);
    }
    return result;
  }
  const inlineTags = new Set(["span", "a", "strong"]);
  const textOf = (item) =>
    typeof item === "string"
      ? item
      : [item.label, item.alt, item.children.map(textOf).join("")].filter(Boolean).join(" ") +
        (inlineTags.has(item.tag) ? "" : " ");
  const units = [...document.querySelectorAll(".source-unit")].map((unit) => {
    const nodes = [...unit.childNodes].map(node).filter((value) => value !== null);
    return {
      id: unit.id,
      title: unit.querySelector("h2").textContent,
      sourcePage: Number(unit.dataset.sourcePage),
      nodes,
      text: compact(nodes.map(textOf).join(" ")),
    };
  });
  const contents = [
    { title: "الغلاف وبيانات الكتاب", unitId: "p-1" },
    { title: "مصادر الكتاب", unitId: "p-3" },
    { title: "معالم الطواف والسعي", unitId: "p-7" },
    ...[...document.querySelectorAll(".source-contents a")].map((link) => ({
      title: link.querySelector("span").textContent,
      unitId: link.hash.slice(1),
    })),
  ];
  if (units.length !== 138 || contents.some((entry) => !units.some((unit) => unit.id === entry.unitId)))
    throw new Error("Incomplete full-source pack");
  return { schema: 1, resourceId, language: "ar", units, contents };
}

export async function buildFullUmrahEdition() {
  const sourceBytes = await fs.readFile(path.join(root, "docs/learning/source-editions/umrah-full-source.ar.json"));
  const source = JSON.parse(sourceBytes);
  if (source.pages.length !== 138 || source.pages.some((page) => page.status !== "source-image-compared"))
    throw new Error("Source transcription is incomplete");
  const artwork = JSON.parse(
    await fs.readFile(path.join(root, "docs/learning/source-editions/umrah-source-artwork.json"), "utf8"),
  );
  const store = async (bytes, extension, mime) => {
    const sha256 = sha(bytes),
      name = `${sha256}.${extension}`;
    await fs.writeFile(path.join(assetDirectory, name), bytes);
    return { path: name, sha256, bytes: bytes.length, mime };
  };
  await fs.mkdir(output, { recursive: true });
  const html = sourceReviewHtml({ includeArtwork: true });
  const pack = extractFullUmrahPack(html);
  const packAsset = await store(gzipSync(JSON.stringify(pack), { level: 9 }), "bin", "application/gzip");
  const pdfs = {};
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  try {
    for (const theme of ["light", "dark", "navy"]) {
      const filename = path.join(output, `${resourceId}-${theme}.html`);
      await fs.writeFile(filename, sourceReviewHtml({ includeArtwork: true, theme }));
      const page = await browser.newPage();
      await page.goto(pathToFileURL(filename).href);
      await page.evaluate(() => document.fonts.ready);
      const pdfPath = path.join(output, `${resourceId}-${theme}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: "A5",
        printBackground: true,
        tagged: true,
        outline: true,
      });
      execFileSync(process.env.BOOK_PYTHON || "python", [
        path.join(root, "docs/external-sources/finalize-book-pdf.py"),
        pdfPath,
      ]);
      execFileSync(process.env.BOOK_PYTHON || "python", [
        path.join(root, "scripts/finalize-english-edition-pdf.py"),
        pdfPath,
        theme,
      ]);
      const bytes = await fs.readFile(pdfPath);
      pdfs[theme] = await store(bytes, "pdf", "application/pdf");
      await page.close();
      console.log(`${theme}: ${bytes.length} PDF bytes`);
    }
  } finally {
    await browser.close();
  }
  const resource = {
    id: resourceId,
    kind: "book",
    language: "ar",
    status: "draft-for-review",
    pack: packAsset,
    images: artwork.figures.map((figure) => figure.asset),
    pdfs,
  };
  const inputs = {};
  const compactAsset = (asset) => [asset.sha256, asset.bytes, asset.path.split(".").at(-1)];
  const runtime = {
    pack: compactAsset(resource.pack),
    images: resource.images.map(compactAsset),
    pdfs: Object.fromEntries(Object.entries(resource.pdfs).map(([key, asset]) => [key, compactAsset(asset)])),
  };
  await fs.writeFile(
    path.join(root, "docs/learning/source-editions/umrah-full-runtime.json"),
    await format(JSON.stringify(runtime), { ...(await resolveConfig(manifestFile)), parser: "json" }),
  );
  for (const filename of [
    "docs/learning/source-editions/umrah-full-source.ar.json",
    "docs/learning/source-editions/umrah-inline-quran.json",
    "docs/learning/source-editions/umrah-source-artwork.json",
    "scripts/render-umrah-source-review.mjs",
    "scripts/umrah-source-content.mjs",
    "scripts/pack-umrah-source-edition.mjs",
    "docs/external-sources/finalize-book-pdf.py",
    "scripts/finalize-english-edition-pdf.py",
    "scripts/umrah-teaching-diagrams.mjs",
    "src/app/learning/umrahDiagramGeometry.ts",
    "src/app/components/umrah-learning.css",
    "docs/learning/source-editions/umrah-reading-presentation.json",
  ])
    inputs[filename] = sha(await fs.readFile(path.join(root, filename)));
  await fs.writeFile(
    manifestFile,
    JSON.stringify(
      {
        schema: 1,
        status: "owner-authorized-draft-independent-review-pending",
        originalPdfSha256: source.originalPdfSha256,
        sourcePages: pack.units.length,
        contentsEntries: pack.contents.length,
        inputs,
        resource,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(
    `Packed ${pack.units.length} original source pages and ${pack.contents.length} contents entries under the independent ${resourceId} identity.`,
  );
  return resource;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildFullUmrahEdition();
