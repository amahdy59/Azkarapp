import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { gzipSync, gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";
import { validateOriginalEnglishDraft } from "./validate-original-english-drafts.mjs";
import { validateFullUmrahEnglish, fullArabicSourcePath } from "./validate-full-umrah-english.mjs";
import {
  chapterDividerSvg,
  editorialPlateFigure,
  editorialSealSvg,
  umrahFlowDiagram,
  wirdCycleDiagram,
} from "./pdf-editorial-graphics.mjs";
import { publicationDiagram } from "./publication-diagrams.mjs";

export const sourceEnglishDefinitions = [
  {
    id: "al-mukhtar",
    file: "al-mukhtar-english-draft.json",
    title: "Selected Authentic Supplications",
    author: "Abu Muhammad Yusuf ibn Zabn Allah al-Utayr",
    pages: 64,
  },
  {
    id: "al-wird-an-nabawi",
    file: "al-wird-an-nabawi-english-draft.json",
    title: "The Prophetic Wird",
    author: "Ali ibn Abd al-Rahman ibn Abd Allah al-Uwayshiz",
    pages: 137,
  },
  {
    id: "dalil-al-mutamir-full",
    file: "umrah-full-english-draft.json",
    title: "The Umrah Guide — Full Original",
    author: "Abu Muhammad Yusuf ibn Zabn Allah al-Utayr",
    pages: 138,
  },
];
export const sourceEnglishManifestPath = "docs/learning/source-editions/english-source-export-manifest.json";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
export const sourceEnglishHash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const node = (tag, children, extra = {}) => ({
  tag,
  ...extra,
  children: Array.isArray(children) ? children : [children],
});
const textOf = (value) => (typeof value === "string" ? value : value.children.map(textOf).join(" "));
const clean = (value) => value.replace(/\s+/gu, " ").trim();
export const sourceEnglishNotice =
  "English reading based on the complete original source, with explicitly identified source-supported corrections. The original-source translation is preserved separately. Compiler rulings and named assessments remain attributed; independent language and religious review remain pending.";

export const englishReadingCorrectionsPath = "docs/learning/source-editions/english-reading-corrections.json";

/** A translation-only clarification must bind the unchanged original Arabic page/image. */
function translationReference(change) {
  const binding = change.translationSource;
  const source = read(fullArabicSourcePath);
  const page = source.pages.find((page) => page.page === change.sourcePage);
  const block = Number.isInteger(binding?.block) ? page?.blocks[binding.block] : undefined;
  if (
    change.resourceId !== "dalil-al-mutamir-full" ||
    !binding ||
    !block ||
    source.originalPdfSha256 !== binding.originalPdfSha256 ||
    page.sourceImageSha256 !== binding.sourceImageSha256 ||
    sourceEnglishHash(JSON.stringify(block)) !== binding.blockSha256 ||
    JSON.stringify(change.sourceIds) !== JSON.stringify([`umrah-original:${change.sourcePage}`]) ||
    change.arabicCorrectionIds?.length
  )
    throw Error(`Stale original-Arabic translation witness: ${change.id}`);
  return {
    id: change.sourceIds[0],
    collection: { ar: "دليل المعتمر — الأصل", en: "Original Umrah book" },
    number: String(change.sourcePage),
    url: `https://raw.githubusercontent.com/amahdy59/Azkarapp/main/docs/learning/assets/${source.originalPdfSha256}.pdf#page=${change.sourcePage}`,
  };
}

function correctionReferences(change) {
  if (change.translationSource) return [translationReference(change)];
  const registry = new Map(Object.entries(read("docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json")));
  for (const file of [
    "docs/learning/audit/primary-source-snapshots-2026-11-29.json",
    "docs/learning/audit/supplementary-primary-sources-2026-11-29.json",
    "docs/learning/audit/original-source-excerpts-2026-11-30.json",
  ])
    for (const source of read(file).records) registry.set(source.id, source);
  const notes = read("src/app/learning/sourceNotes.json");
  return change.sourceIds.map((id) => {
    const source = registry.get(id);
    const reference = notes.flatMap((note) => note.references).find((item) => item.url === source?.url);
    if (!source || !reference) throw Error(`Missing English correction reference: ${change.id}`);
    return { id, ...reference };
  });
}

/** Correct a derived reading only after exact original-English and Arabic-source bindings agree. */
export function correctedEnglishDraft(original, changes = read(englishReadingCorrectionsPath).changes) {
  const draft = globalThis.structuredClone(original);
  const arabic = read("src/app/learning/readingCorrections.json").changes;
  const targets = new Set();
  for (const change of changes.filter((change) => change.resourceId === original.resourceId)) {
    const key = `${change.sourcePage}:${change.block}`;
    const block = draft.pages.find((page) => page.sourcePage === change.sourcePage)?.blocks[change.block];
    const listItem = Object.hasOwn(change, "item");
    const before = listItem
      ? block && ["list", "bullet-list"].includes(block.type) && Number.isInteger(change.item) && change.item >= 0
        ? block.items[change.item]
        : undefined
      : block?.type === "paragraph"
        ? block.text
        : undefined;
    if (
      targets.has(key) ||
      !block ||
      typeof before !== "string" ||
      before !== change.before ||
      sourceEnglishHash(before) !== change.beforeSha256 ||
      !change.after?.trim()
    )
      throw Error(`Stale or duplicate English reading correction: ${change.id}`);
    if (change.translationSource) {
      translationReference(change);
    } else {
      if (!change.arabicCorrectionIds?.length || !change.sourceIds?.length)
        throw Error(`Missing matching Arabic correction: ${change.id}`);
      const sources = new Set();
      for (const id of change.arabicCorrectionIds) {
        const edits = arabic.filter(
          (edit) => edit.resourceId === change.resourceId && (edit.id === id || edit.sourceNoteId === id),
        );
        if (
          !edits.length ||
          !edits.every(
            (edit) =>
              edit.resourceId === change.resourceId &&
              change.sourceIds.some((source) => edit.sourceIds.includes(source)),
          )
        )
          throw Error(`Missing matching Arabic correction: ${change.id}`);
        for (const edit of edits) for (const source of edit.sourceIds) sources.add(source);
      }
      if (!change.sourceIds.every((id) => sources.has(id)))
        throw Error(`Mismatched English correction source: ${change.id}`);
      correctionReferences(change);
    }
    if (change.annotationAfter) {
      const target = original.pages.find((page) => page.sourcePage === change.annotationAfter.sourcePage)?.blocks[
        change.annotationAfter.block
      ];
      if (
        !target ||
        target.type !== "paragraph" ||
        target.text !== change.annotationAfter.before ||
        sourceEnglishHash(target.text) !== change.annotationAfter.beforeSha256 ||
        change.annotationAfter.sourcePage < change.sourcePage ||
        (change.annotationAfter.sourcePage === change.sourcePage && change.annotationAfter.block < change.block)
      )
        throw Error(`Stale English annotation continuation: ${change.id}`);
    }
    targets.add(key);
    if (listItem) block.items[change.item] = change.after;
    else block.text = change.after;
    if (change.translationNote) {
      if (
        block.translationNote !== change.translationNote.before ||
        sourceEnglishHash(block.translationNote) !== change.translationNote.beforeSha256 ||
        !change.translationNote.after?.trim()
      )
        throw Error(`Stale English translation note: ${change.id}`);
      block.translationNote = change.translationNote.after;
    }
  }
  return draft;
}

/** Convert only validated authoring into the existing safe, offline reader schema. */
export function compileSourceEnglishEdition(definition) {
  const file = `docs/learning/source-editions/${definition.file}`;
  const draft = read(file);
  if (draft.resourceId !== definition.id) throw Error("English source identity mismatch");
  const report =
    definition.id === "dalil-al-mutamir-full"
      ? validateFullUmrahEnglish(draft, read(fullArabicSourcePath))
      : validateOriginalEnglishDraft(draft);
  if (report.missingPages.length || draft.pages.length !== definition.pages) throw Error("Incomplete English edition");
  const readingDraft = correctedEnglishDraft(draft);
  const readingChanges = read(englishReadingCorrectionsPath).changes.filter(
    (change) => change.resourceId === definition.id,
  );
  const fullRuntime = read("docs/learning/source-editions/umrah-full-runtime.json");
  const sourcePack =
    definition.id === "dalil-al-mutamir-full"
      ? JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${fullRuntime.pack[0]}.bin`)))
      : undefined;
  const findImages = (item) =>
    typeof item === "string" ? [] : [...(item.tag === "img" ? [item] : []), ...item.children.flatMap(findImages)];
  const images = [];
  const contents = [];
  const numberedEnds = new Map();
  for (const page of readingDraft.pages)
    for (const [block, value] of page.blocks.entries())
      if (value.number) numberedEnds.set(value.number, { sourcePage: page.sourcePage, block });
  const annotations = new Map();
  const annotationPlacements = [];
  for (const page of readingDraft.pages) {
    for (const [index, block] of page.blocks.entries()) {
      const correction = readingChanges.find(
        (change) => change.sourcePage === page.sourcePage && change.block === index,
      );
      const target = correction?.annotationAfter ??
        numberedEnds.get(block.number) ?? { sourcePage: page.sourcePage, block: index };
      const key = `${target.sourcePage}:${target.block}`;
      const notes = annotations.get(key) ?? [];
      if (block.translationNote) notes.push(node("aside", block.translationNote, { className: "note" }));
      if (correction)
        notes.push(
          node(
            "aside",
            [
              node("p", correction.explanation),
              ...correctionReferences(correction).map((reference) =>
                node("p", node("a", `${reference.collection.en} ${reference.number}`, { href: reference.url })),
              ),
            ],
            { className: "note" },
          ),
        );
      if (block.translationNote || correction) {
        annotationPlacements.push({
          sourcePage: page.sourcePage,
          block: index,
          afterSourcePage: target.sourcePage,
          afterBlock: target.block,
        });
        // Several exact edits can repair one numbered reading across source
        // pages. Keep one copy of an identical explanation at its common end;
        // notes at another reading/destination remain independent.
        annotations.set(key, [...new Map(notes.map((note) => [JSON.stringify(note), note])).values()]);
      }
    }
  }
  const units = readingDraft.pages.map((page) => {
    const pageTitle = page.blocks.find((block) => block.type === "heading")?.text ?? `Original page ${page.sourcePage}`;
    const nodes = [];
    if (page.sourcePage === 1) nodes.push(node("aside", sourceEnglishNotice, { className: "note" }));
    for (const [index, block] of page.blocks.entries()) {
      const parts = [];
      if (block.number) parts.push(node("p", `Item ${block.number}`, { className: "metadata" }));
      switch (block.type) {
        case "heading":
          parts.push(node("h2", block.text));
          break;
        case "paragraph":
        case "footnote":
          parts.push(node("p", block.text));
          break;
        case "list":
        case "bullet-list":
          parts.push(
            node(
              block.type === "list" ? "ol" : "ul",
              block.items.map((item) => node("li", item)),
            ),
          );
          break;
        case "correction":
          parts.push(
            node("dl", [
              node("dt", "Mistake described by the source"),
              node("dd", block.error),
              node("dt", "Source’s correction"),
              node("dd", block.correct),
            ]),
          );
          break;
        case "source-contents":
        case "contents":
          parts.push(
            node(
              "ol",
              block.entries.map((entry) => {
                // Printed source references remain faithful; navigation resolves the actual heading.
                const heading = draft.pages.find((candidate) =>
                  candidate.blocks.some((b) => b.type === "heading" && b.text === entry.label),
                );
                const target =
                  entry.targetUnitId ??
                  `p-${heading?.sourcePage ?? entry.printedPage + (definition.id === "al-wird-an-nabawi" ? 1 : 0)}`;
                if (!draft.pages.some((candidate) => `p-${candidate.sourcePage}` === target))
                  throw Error("Invalid English contents target");
                contents.push({ title: entry.label, unitId: target });
                return node("li", node("a", `${entry.label} · printed p. ${entry.printedPage}`, { target }));
              }),
            ),
          );
          break;
        case "source-diagram":
          parts.push(
            node("figure", [
              node("figcaption", "Original diagram — translated labels"),
              node(
                "ul",
                block.labels.map((label) => node("li", label)),
              ),
              ...(block.description ? [node("p", block.description)] : []),
            ]),
          );
          break;
        case "source-blank":
        case "source-artwork":
          parts.push(node("aside", block.description, { className: "meta" }));
          break;
        case "quran":
          break;
        default:
          throw Error(`Unsupported English source block ${block.type}`);
      }
      const pairs = report.quranPairs.filter((pair) => pair.sourcePage === page.sourcePage && pair.block === index);
      for (const pair of pairs)
        parts.push(
          node(
            "figure",
            [
              node("figcaption", `Quran ${pair.ref}`),
              node("blockquote", pair.arabic, { lang: "ar", dir: "rtl", className: "quote" }),
              node("blockquote", pair.english, { lang: "en", dir: "ltr", className: "meaning" }),
              node("p", `Translation of meaning: ${pair.translator}`, { className: "metadata" }),
            ],
            { className: "quran" },
          ),
        );
      parts.push(...(annotations.get(`${page.sourcePage}:${index}`) ?? []));
      nodes.push(node("section", parts));
    }
    const originals =
      sourcePack?.units.find((unit) => unit.sourcePage === page.sourcePage)?.nodes.flatMap(findImages) ?? [];
    for (const image of originals) {
      const asset = fullRuntime.images.find(([digest]) => image.asset.startsWith(digest));
      if (!asset) throw Error("Missing original English illustration asset");
      images.push({ path: image.asset, sha256: asset[0], bytes: asset[1], mime: "image/png" });
      nodes.push(
        node("figure", [
          node("img", [], {
            asset: image.asset,
            alt: `Original source artwork for page ${page.sourcePage}; translated text and labels appear alongside.`,
          }),
          node("figcaption", "Original source artwork; its Arabic lettering is preserved."),
        ]),
      );
    }
    const result = { id: `p-${page.sourcePage}`, sourcePage: page.sourcePage, title: pageTitle, nodes };
    return { ...result, text: clean(nodes.map(textOf).join(" ")) };
  });
  if (!contents.length)
    for (const unit of units)
      if (!unit.title.startsWith("Original page")) contents.push({ title: unit.title, unitId: unit.id });
  if (definition.id === "dalil-al-mutamir-full") {
    const orientation = [
      { title: "Cover and publication details", unitId: "p-1" },
      { title: "Book sources", unitId: "p-3" },
      { title: "Tawaf and sa‘i landmarks", unitId: "p-7" },
    ];
    if (orientation.some((entry) => !units.some((unit) => unit.id === entry.unitId)))
      throw Error("Missing English orientation unit");
    contents.unshift(...orientation);
  }
  const pack = { schema: 1, resourceId: definition.id, language: "en", units, contents };
  const bytes = gzipSync(JSON.stringify(pack), { level: 9 });
  // RFC 1952 OS=255 (unknown): zlib otherwise emits the host OS here, making
  // identical publication text acquire different addressed hashes in CI.
  bytes[9] = 255;
  return { definition, file, draft, readingDraft, readingChanges, annotationPlacements, report, pack, images, bytes };
}

const escape = (value) =>
  String(value).replace(
    /[&<>"']/gu,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
export function sourceEnglishHtml(edition, appearance = "light", options = {}) {
  if (!["light", "dark", "navy"].includes(appearance)) throw Error("Unknown English appearance");
  const { includeFallbackDiagrams = true } = options;
  const fonts = read("docs/external-sources/fonts_base64.json");
  const colors = {
    light: ["#fcfaf6", "#221d17", "#7a5818", "rgba(122,88,24,0.22)", "#f5efe3", "#5d5549"],
    dark: ["#11100f", "#f4efe6", "#dfc176", "rgba(223,193,118,0.22)", "#1d1a16", "#c2b9aa"],
    navy: ["#0b1326", "#f4efe4", "#e8ce8a", "rgba(232,206,138,0.24)", "#13203d", "#b8c5db"],
  }[appearance];
  const endnotes = loadTypeScriptModule("src/app/learning/readingEndnotes.ts").planLearningEndnotes(edition.pack);
  const plainText = (node) => (typeof node === "string" ? node : (node.children ?? []).map(plainText).join(" "));
  const fallbackSvgMarkup = (item) => {
    if (!includeFallbackDiagrams || item.tag !== "figure") return "";
    const firstCaption = item.children?.[0];
    const captionText = typeof firstCaption !== "string" ? plainText(firstCaption).trim() : "";
    if (captionText !== "Original diagram — translated labels") return "";
    const allText = plainText(item).toLowerCase();
    if (allText.includes("black stone") || allText.includes("ka'bah")) {
      const html = publicationDiagram({
        kind: "tawaf",
        language: "en",
        sourcePage: 7,
        title: "Path of Tawaf",
        description: "Seven anticlockwise circuits around the Ka'bah starting at the Black Stone.",
        caption: "",
      });
      return html.match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? "";
    }
    if (allText.includes("al-safa") || allText.includes("marwah")) {
      const html = publicationDiagram({
        kind: "sai",
        language: "en",
        sourcePage: 7,
        title: "Seven Laps Between al-Safa and al-Marwah",
        description: "Seven alternating crossings between al-Safa and al-Marwah.",
        caption: "",
      });
      return html.match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? "";
    }
    return "";
  };
  const render = (item, includeNotes = false, pageContext = 0) => {
    if (typeof item === "string") return escape(item).replaceAll("\n", "<br>");
    if (!includeNotes && endnotes.omitted.has(item)) return "";
    const isCoverNoticeRepeat =
      pageContext === 1 &&
      item.tag === "aside" &&
      item.className === "note" &&
      plainText(item).trim() === sourceEnglishNotice.trim();
    const isNumericHeading =
      item.tag === "h2" &&
      Array.isArray(item.children) &&
      item.children.length === 1 &&
      typeof item.children[0] === "string" &&
      /^\d+$/.test(item.children[0].trim());
    const combinedClass = [
      item.className || "",
      isCoverNoticeRepeat ? "cover-notice-repeat" : "",
      isNumericHeading ? "numeric-part-heading" : "",
    ]
      .filter(Boolean)
      .join(" ");
    const attrs = [
      item.lang ? `lang="${item.lang}"` : "",
      item.dir ? `dir="${item.dir}"` : "",
      combinedClass ? `class="${combinedClass}"` : "",
      item.target ? `href="#${escape(item.target)}"` : "",
      item.href ? `href="${escape(item.href)}"` : "",
    ]
      .filter(Boolean)
      .join(" ");
    if (item.tag === "img")
      return `<img src="data:image/png;base64,${fs.readFileSync(`docs/learning/assets/${item.asset}`).toString("base64")}" alt="${escape(item.alt)}">`;
    const markers = (endnotes.after.get(item) ?? [])
      .map(
        (note) =>
          `<a class="endnote-marker" id="passage-note-${note.number}" href="#editorial-note-${note.number}" aria-label="Source note ${note.number}"><sup>${note.number}</sup></a>`,
      )
      .join("");
    const diagramSvg = fallbackSvgMarkup(item);
    const diagramBanner = diagramSvg ? `<div class="editorial-diagram-fallback">${diagramSvg}</div>` : "";
    return `<${item.tag}${attrs ? " " + attrs : ""}>${diagramBanner}${item.children.map((child) => render(child, includeNotes, pageContext)).join("")}</${item.tag}>${markers}`;
  };
  const unitVisuals = (unit) => {
    const id = edition.definition.id;
    const p = unit.sourcePage;
    if (id === "al-mukhtar") {
      if (p === 34) return editorialPlateFigure("calm-courtyard-alcove", "en", { cssCanvas: true });
      if (p === 61) return editorialPlateFigure("sanctuary-archway", "en", { cssCanvas: true });
    } else if (id === "al-wird-an-nabawi") {
      if (p === 4) return wirdCycleDiagram("en");
      if (p === 18) return editorialPlateFigure("dawn-courtyard", "en", { cssCanvas: true });
      if (p === 54) return editorialPlateFigure("twilight-lantern", "en", { cssCanvas: true });
      if (p === 60) return editorialPlateFigure("sanctuary-archway", "en", { cssCanvas: true });
    } else if (id === "dalil-al-mutamir-full") {
      if (p === 5) return umrahFlowDiagram("en");
      if (p === 15) return editorialPlateFigure("sanctuary-archway", "en", { cssCanvas: true });
    }
    return "";
  };
  const hasLeadingHeadingMatch = (unit) => {
    const firstNonAside = (unit.nodes ?? []).find(
      (node) => typeof node !== "string" && !(node.tag === "aside" && node.className === "note"),
    );
    if (!firstNonAside || typeof firstNonAside === "string") return false;
    const h2 =
      firstNonAside.tag === "h2"
        ? firstNonAside
        : firstNonAside.children?.find?.((c) => typeof c !== "string" && c.tag === "h2");
    return h2 ? plainText(h2).trim() === unit.title.trim() : false;
  };
  const renderedEndnotes = endnotes.notes.length
    ? `<section class="publication-endnotes" aria-labelledby="editorial-notes-title"><h2 id="editorial-notes-title">Source and editorial notes</h2><ol>${endnotes.notes.map((note) => `<li id="editorial-note-${note.number}"><h3>${note.number} · Original source page ${note.sourcePage}</h3>${render(note.node, true)}<a href="#passage-note-${note.number}">Return to the passage</a></li>`).join("")}</ol></section>`
    : "";
  return `<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(edition.definition.title)}</title><style>
@font-face{font-family:SourceUI;src:url(data:font/woff2;base64,${fonts.plex400});font-weight:400}@font-face{font-family:SourceUI;src:url(data:font/woff2;base64,${fonts.plex700});font-weight:700}@font-face{font-family:SourceQuran;src:url(data:font/woff2;base64,${fonts.amiri})}
:root{color-scheme:${appearance === "light" ? "light" : "dark"};--paper:${colors[0]};--ink:${colors[1]};--accent:${colors[2]};--line:${colors[3]};--soft:${colors[4]};--muted:${colors[5]}}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.8 SourceUI,system-ui,sans-serif}main,.intro{width:min(100% - 2rem,54rem);margin:auto}.intro{padding-block:2rem}h1,h2,h3{line-height:1.45}h1{font-size:2rem}h2{font-size:1.4rem}h3{font-size:1.2rem;break-after:avoid}article{border-block-start:1px solid var(--line);padding-block:1.5rem}article>header{margin-block-end:1.5rem}section{margin-block:1.1rem;overflow-wrap:anywhere}p{margin-block:.8rem}figure{margin:1rem 0}figure.quran{border:1px solid var(--line);border-radius:.65rem;padding:1rem;break-inside:avoid}blockquote{margin:1rem 0}blockquote[lang=ar]{font:1.5rem/2.1 SourceQuran,serif}img{display:block;max-width:100%;max-height:80vh;object-fit:contain;margin:auto}.note{background:var(--soft);border-inline-start:3px solid var(--accent);padding:.8rem 1rem}.metadata,.meta,figcaption{font-size:.85rem}.metadata,figcaption{color:var(--accent)}a{color:var(--accent);text-underline-offset:.2em;min-height:44px;display:inline-flex;align-items:center}a:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.intro nav ul{columns:2;padding-inline-start:1.2rem}dt{font-weight:700}dd{margin-inline-start:1rem;margin-block-end:1rem}li{margin-block:.35rem}header p{font-size:.85rem}article footer{margin-block-start:1.5rem}
@page{size:A5;margin:13mm 12.5mm 14.5mm} @media print{:root{color-scheme:only light}body{font-size:10.5pt;line-height:1.68}.intro,main{width:100%}.intro{break-after:page}.intro nav,article footer{display:none}article{break-before:auto;break-after:auto;border:0;padding:0;margin-block:0 3mm}article#p-1{break-after:page}article>header{margin-block-end:2.5mm;break-after:avoid}.print-continued-unit{break-before:auto!important}h1{font-size:21pt}h2{font-size:13.5pt;break-after:avoid}h3{font-size:11.5pt;break-after:avoid}.metadata,.meta,figcaption,header p{font-size:8.2pt;color:var(--muted)}blockquote[lang=ar]{font-size:15.5pt}.note{padding:2.8mm 3.6mm}figure.quran{padding:3.2mm 4mm}img{max-height:155mm}p{orphans:3;widows:3}section,figure,figure.quran,.note,blockquote,dl,li{break-inside:avoid;page-break-inside:avoid}a{min-height:0;display:inline}section{margin-block:3.5mm}}
${fs.readFileSync("docs/external-sources/source-english-reading.css", "utf8")}</style></head><body><div class="intro" id="top"><a href="#reading">Skip to reading</a><div class="cover-seal">${editorialSealSvg()}</div><h1>${escape(edition.definition.title)}</h1><div class="cover-divider">${chapterDividerSvg()}</div><p>Compiled by ${escape(edition.definition.author)}.</p><aside class="note">${escape(sourceEnglishNotice)}</aside><p>${edition.pack.units.length} original pages · ${edition.report.quranPairs.length} Arabic/English Quran meaning pairings.</p><nav aria-label="Book contents"><ul>${edition.pack.contents.map((entry) => `<li><a href="#${entry.unitId}">${escape(entry.title)}</a></li>`).join("")}</ul></nav></div><main id="reading">${edition.pack.units.map((unit) => `<article id="${unit.id}" aria-labelledby="heading-${unit.id}"><header><p>Original PDF page ${unit.sourcePage} of ${edition.definition.pages}</p><p id="heading-${unit.id}" class="metadata${hasLeadingHeadingMatch(unit) ? " duplicate-print-heading" : ""}">${escape(unit.title)}</p></header>${unit.nodes.map((item) => render(item, false, unit.sourcePage)).join("")}${unitVisuals(unit)}<footer><a href="#top">Back to contents</a></footer></article>`).join("")}</main>${renderedEndnotes}</body></html>`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const directory = path.resolve("output/pdf/complete-source-english-2026-11-30");
  fs.mkdirSync(directory, { recursive: true });
  for (const definition of sourceEnglishDefinitions) {
    const edition = compileSourceEnglishEdition(definition);
    fs.writeFileSync(path.join(directory, `${definition.id}-en.bin`), edition.bytes);
    fs.writeFileSync(path.join(directory, `${definition.id}-en.html`), sourceEnglishHtml(edition));
    console.log(`${definition.id}: ${edition.pack.units.length} complete English units`);
  }
}
