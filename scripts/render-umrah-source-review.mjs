import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { sourceQuotation, umrahSourceWords } from "./umrah-source-content.mjs";
import { createHash } from "node:crypto";
import { umrahTeachingDiagram } from "./umrah-teaching-diagrams.mjs";

const root = path.resolve(import.meta.dirname, "..");
const original = JSON.parse(
  fs.readFileSync(path.join(root, "docs/learning/source-editions/umrah-original-manifest.json"), "utf8"),
);
const pathToSourcePdf = (page) => `${pathToFileURL(path.join(root, original.original.path)).href}#page=${page}`;
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );
export function sourceReviewHtml({ includeArtwork = false, theme = "light" } = {}) {
  const source = JSON.parse(
    fs.readFileSync(path.join(root, "docs/learning/source-editions/umrah-full-source.ar.json"), "utf8"),
  );
  const fonts = JSON.parse(fs.readFileSync(path.join(root, "docs/external-sources/fonts_base64.json"), "utf8"));
  const words = umrahSourceWords(root);
  const reviewed = source.pages.filter((page) => page.status === "source-image-compared");
  const complete = reviewed.length === source.pages.length;
  const artwork = includeArtwork
    ? JSON.parse(fs.readFileSync(path.join(root, "docs/learning/source-editions/umrah-source-artwork.json"), "utf8"))
        .figures
    : [];
  const sourceArtwork = (page) => {
    const figure = artwork.find((item) => item.page === page);
    if (!figure) return "";
    const bytes = fs.readFileSync(path.join(root, "docs/learning/assets", figure.asset.path));
    if (bytes.length !== figure.asset.bytes || createHash("sha256").update(bytes).digest("hex") !== figure.asset.sha256)
      throw new Error(`Changed source artwork p${page}`);
    const image = `<figure class="source-artwork"><img data-asset="${figure.asset.path}" src="data:image/png;base64,${bytes.toString("base64")}" alt="${escape(figure.alt)}"><figcaption>${escape(figure.caption)}</figcaption></figure>`;
    return page === 7
      ? `<details class="source-original-artwork"><summary>عرض الرسم الأصلي للمقارنة</summary>${image}</details>`
      : image;
  };
  const inline = JSON.parse(
    fs.readFileSync(path.join(root, "docs/learning/source-editions/umrah-inline-quran.json"), "utf8"),
  );
  const digest = (text) => createHash("sha256").update(text).digest("hex");
  const presentation = JSON.parse(
    fs.readFileSync(path.join(root, "docs/learning/source-editions/umrah-reading-presentation.json"), "utf8"),
  );
  const recitation = (label, body, kind, references) =>
    `<section class="source-recitation" data-source-kind="${kind}"><span class="source-recitation-label">${escape(label)}${references ? ` · <bdi dir="ltr">${escape(references)}</bdi>` : ""}</span>${body}</section>`;
  const sourceText = (text, page, blockIndex, field) => {
    let occurrence = 0;
    return escape(text).replace(/﴿([^﴾]+)﴾/g, (match, quotation) => {
      const currentOccurrence = occurrence++;
      const binding = inline.entries.find(
        (entry) =>
          entry.page === page &&
          entry.blockIndex === blockIndex &&
          entry.field === field &&
          entry.occurrence === currentOccurrence,
      );
      if (
        !binding ||
        binding.quotation !== quotation ||
        binding.sourceTextSha256 !== digest(text) ||
        binding.canonicalTextSha256 !== digest(sourceQuotation(words, binding.ranges))
      )
        throw new Error(`Changed inline Quran quotation p${page}/${blockIndex}/${field}`);
      return `<span class="inline-quran" data-quran-ranges="${escape(JSON.stringify(binding.ranges))}">${match}</span>`;
    });
  };
  const blockHtml = (block, page, blockIndex) => {
    if (block.type === "paragraph") {
      const entry = presentation.entries.find((entry) => entry.page === page && entry.blockIndex === blockIndex);
      if (entry && entry.sourceTextSha256 !== digest(block.text))
        throw new Error(`Changed reported supplication p${page}/${blockIndex}`);
      const html = sourceText(block.text, page, blockIndex, "text");
      const reference = entry ? block.text.match(/\s+(\[[^\]]+\]\.)$/)?.[1] : undefined;
      const main = reference ? html.slice(0, -escape(reference).length).trimEnd() : html;
      const body = `<p${entry ? ' class="source-recitation-text"' : ""}>${main}</p>${reference ? `<p class="source-recitation-reference">${escape(reference)}</p>` : ""}`;
      return entry
        ? recitation(
            entry.kind === "reported-continuation" ? "دعاء مأثور · تتمة من الصفحة السابقة" : "دعاء أو ذكر مأثور",
            body,
            "reported",
          )
        : body;
    }
    if (block.type === "footnote")
      return `<aside class="source-footnote"><p>${sourceText(block.text, page, blockIndex, "text")}</p></aside>`;
    if (block.type === "heading") return `<h3>${escape(block.text)}</h3>`;
    if (block.type === "correction")
      return `<dl class="source-correction"><div><dt>الخطأ</dt><dd>${sourceText(block.error, page, blockIndex, "error")}</dd></div><div><dt>الصواب</dt><dd>${sourceText(block.correct, page, blockIndex, "correct")}</dd></div></dl>`;
    if (block.type === "list") return `<ol>${block.items.map((item) => `<li>${escape(item)}</li>`).join("")}</ol>`;
    if (block.type === "bullet-list")
      return `<ul>${block.items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>`;
    if (block.type === "source-contents")
      return `<nav aria-label="فهرس الموضوعات في المصدر"><ol class="source-contents">${block.entries
        .map((entry) => {
          if (!reviewed.some((page) => page.unitId === entry.targetUnitId))
            throw new Error(`Missing contents target ${entry.targetUnitId}`);
          return `<li><a href="#${escape(entry.targetUnitId)}"><span>${escape(entry.label)}</span> <span class="printed-page">صفحة ${entry.printedPage}</span></a></li>`;
        })
        .join("")}</ol></nav>`;
    if (block.type === "source-blank" || block.type === "source-artwork")
      return `<aside class="source-description"><strong>وصف تحريري للصفحة الأصلية</strong><p>${escape(block.description)}</p></aside>`;
    if (block.type === "source-diagram" && (block.kind === "tawaf-landmarks" || block.kind === "sai-route"))
      return umrahTeachingDiagram(block);
    if (block.type === "source-diagram")
      return `<figure class="source-labels"><figcaption>تسميات الرسم في المصدر</figcaption><ul>${block.labels.map((label) => `<li>${escape(label)}</li>`).join("")}</ul>${block.description ? `<p class="source-description">${escape(block.description)}</p>` : ""}</figure>`;
    if (block.type === "quran") {
      const references = [...new Set(block.ranges.map(([key]) => key))]
        .join("، ")
        .replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
      return recitation(
        "القرآن الكريم",
        `<p class="quran" data-quran-ranges="${escape(JSON.stringify(block.ranges))}">﴿${escape(sourceQuotation(words, block.ranges))}﴾</p>`,
        "quran",
        references,
      );
    }
    throw new Error(`Unknown source block ${block.type}`);
  };
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>دليل المعتمر — مراجعة استعادة الأصل</title><style>
.source-correction{margin:1.25rem 0;border:1px solid #b9b5a9;border-radius:.75rem;overflow:hidden}.source-correction>div{padding:1rem}.source-correction>div+div{border-block-start:1px solid #b9b5a9;background:#f0eade}.source-correction dt{font-weight:700;margin-block-end:.5rem}.source-correction dd{margin:0;overflow-wrap:anywhere}.source-footnote{font-size:.9em;border-block-start:1px solid #b9b5a9;margin-block-start:1.5rem;padding-block-start:.5rem}.source-contents{list-style:none;padding:0!important}.source-contents a{display:flex;flex-wrap:wrap;gap:.25rem 1rem;justify-content:space-between;width:100%;padding-block:.4rem;overflow-wrap:anywhere}.source-contents a>span:first-child{flex:1 1 14rem;min-width:0}.printed-page{font-size:.85em;white-space:nowrap}.source-description{padding:1rem;border-inline-start:3px solid #b9b5a9;font-size:.9em}.source-original{font-size:.85em}
.source-artwork{margin:1rem 0}.source-artwork img{display:block;width:100%;height:auto;object-fit:contain;max-height:75vh}.source-artwork figcaption{font-size:.85em;color:#53584f}.source-artwork{break-inside:avoid}
@font-face{font-family:Book;src:url(data:font/woff2;base64,${fonts.plex400}) format('woff2');font-weight:400}@font-face{font-family:Book;src:url(data:font/woff2;base64,${fonts.plex700}) format('woff2');font-weight:700}@font-face{font-family:Quran;src:url(data:font/woff2;base64,${fonts.amiri}) format('woff2')}
*{box-sizing:border-box}html{scroll-padding-block-start:1rem}body{margin:0;background:#efede8;color:#20211e;font:1.125rem/1.95 Book,sans-serif}.review-head,main{width:min(100% - 2rem,54rem);margin-inline:auto}.review-head{padding-block:1.5rem}.review-head p{margin:.25rem 0;color:#53584f}.review-head h1{font-size:1.55rem;margin:0}.review-state{display:block;padding:.75rem 1rem;background:#f0eade;border:1px solid #b9b5a9;border-radius:1rem}.source-unit{background:#fbf9f5;padding:clamp(1rem,4vw,2.5rem);margin-block:0 1.5rem;border:1px solid #b9b5a9;border-radius:1.25rem}.source-unit>header{border-block-end:1px solid #b9b5a9;padding-block-end:.75rem;margin-block-end:1.5rem}.source-unit h2{font-size:1.35rem;margin:.25rem 0}.source-unit h3{font-size:1.15em}.source-unit p{margin-block:.75em;overflow-wrap:anywhere}.source-unit ol,.source-unit ul{padding-inline-start:1.5rem}.source-unit li{margin-block:.5rem}.source-page{color:#53584f;font-size:.85em}.quran{font-family:Quran,serif;font-size:1.5em;line-height:2.2;padding:.75rem;background:#f0eade;border-radius:.75rem}.source-labels{margin:1rem 0;padding:1rem;border:1px solid #b9b5a9;border-radius:.75rem}a{display:inline-flex;min-height:44px;align-items:center;color:#72510b;text-underline-offset:.2em}a:focus-visible{outline:3px solid #72510b;outline-offset:4px}@media print{body{background:white}.review-head{break-after:page}.source-unit{break-after:page;border:0;margin:0;padding:1rem}.quran{background:white}}
</style>${themeStyle(theme)}<style>${fs.readFileSync(path.join(root, "src/app/components/umrah-learning.css"), "utf8")}</style></head><body><header class="review-head"><h1>دليل المعتمر · استعادة النص الكامل</h1><p class="review-state">نسخة مراجعة محلية${complete ? "" : " غير مكتملة"}: ${reviewed.length} من ١٣٨ صفحة قورنت بصور المصدر. لا تمثل نشرًا أو اعتمادًا مستقلًا.</p><p>النص العربي قابل للتحديد والتكبير وإعادة التدفق. مقارنة صور المصدر لا تعني اكتمال مراجعة المراجع أو إعادة بناء الرسوم أو الاعتماد العلمي المستقل.</p><a href="#p-8">انتقل إلى مقدمة الجامع</a> · <a href="#p-132">فهرس الموضوعات</a></header><main>${reviewed.map((page) => `<article class="source-unit" id="${page.unitId}" data-source-page="${page.page}"><header><span class="source-page">صفحة ملف المصدر ${page.page}</span><h2>${escape(page.title)}</h2><a class="source-original" href="${pathToSourcePdf(page.page)}">قارن بالصفحة الأصلية</a></header>${sourceArtwork(page.page)}${page.blocks.map((block, index) => blockHtml(block, page.page, index)).join("")}</article>`).join("")}</main></body></html>`;
}

function themeStyle(theme) {
  const palette = {
    light: ["#ffffff", "#20211e", "#f0eade", "#53584f", "#72510b"],
    dark: ["#171916", "#f0eee8", "#242a34", "#c2c6cf", "#f4cf8a"],
    navy: ["#101a2e", "#f2eee6", "#1c2c43", "#c1cbd9", "#f4cf8a"],
  }[theme];
  if (!palette) throw new Error(`Unknown source-review theme ${theme}`);
  const [background, foreground, surface, muted, link] = palette;
  return `<style>body{--foreground:${foreground};--card:${background};--muted:${surface};--primary:${link};--primary-foreground:${background};--muted-foreground:${muted};--border:#b9b5a9}body,.source-unit{background:${background};color:${foreground}}.review-head p,.source-page,.source-artwork figcaption{color:${muted}}.review-state,.quran,.source-correction>div+div{background:${surface}}a{color:${link}}a:focus-visible{outline-color:${link}}@media print{@page{size:A5;margin:12mm}body{font-size:11pt}.review-head,main{width:100%}.source-unit{padding:0}.source-original,.source-original-artwork{display:none}.source-artwork img{max-height:112mm;max-width:90mm;width:auto;margin-inline:auto}.source-artwork{break-inside:avoid}.source-unit>header{break-after:avoid}.source-unit h2,.source-unit h3{break-after:avoid}p,li{orphans:3;widows:3}.quran{background:${surface}}}</style>`;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = path.join(root, "output/books-audio-review-20261127/full-source-review");
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, "umrah-restored-review.html"), sourceReviewHtml());
  console.log("Rendered source-compared pages only; local review, not an activated edition.");
}
