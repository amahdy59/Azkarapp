import fs from "node:fs";
import path from "node:path";

const EDITORIAL_ART_ROOT = "docs/external-sources/editorial-art";
let cachedMetadata = null;

function readArtMetadata() {
  if (!cachedMetadata) {
    cachedMetadata = JSON.parse(fs.readFileSync(path.join(EDITORIAL_ART_ROOT, "prompts.json"), "utf8"));
  }
  return cachedMetadata;
}

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );

/** Load a generated editorial plate as a self-contained WebP data URI for offline PDF rendering. */
export function editorialPlateDataUri(plateId) {
  const meta = readArtMetadata().assets[plateId];
  if (!meta) throw new Error(`Unknown editorial art plate: ${plateId}`);
  const bytes = fs.readFileSync(path.join(EDITORIAL_ART_ROOT, meta.file));
  return `data:image/webp;base64,${bytes.toString("base64")}`;
}

/** Accessible editorial chapter-opener plate; uses CSS background canvas when strict <img> count must stay unchanged. */
export function editorialPlateFigure(plateId, language = "ar", options = {}) {
  const meta = readArtMetadata().assets[plateId];
  if (!meta) throw new Error(`Unknown editorial art plate: ${plateId}`);
  const uri = editorialPlateDataUri(plateId);
  const alt = meta.alt[language] ?? meta.alt.en;
  const caption = meta.caption[language] ?? meta.caption.en;
  if (options.cssCanvas) {
    return `<figure class="editorial-art-figure" data-editorial-plate="${escape(plateId)}">
  <div class="editorial-art-canvas" role="img" aria-label="${escape(alt)}" style="background-image:url('${uri}')"></div>
  <figcaption>${escape(caption)}</figcaption>
</figure>`;
  }
  return `<figure class="editorial-art-figure" data-editorial-plate="${escape(plateId)}">
  <img src="${uri}" alt="${escape(alt)}" loading="eager" decoding="sync"/>
  <figcaption>${escape(caption)}</figcaption>
</figure>`;
}

/** Eight-point Rub el Hizb geometric cover seal rendered strictly in currentColor. */
export function editorialSealSvg(className = "editorial-seal-svg") {
  return `<svg class="${escape(className)}" viewBox="0 0 64 64" width="52" height="52" aria-hidden="true" focusable="false">
  <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="0.9" opacity="0.45"/>
  <rect x="13" y="13" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.15"/>
  <rect x="13" y="13" width="38" height="38" transform="rotate(45 32 32)" fill="none" stroke="currentColor" stroke-width="1.15"/>
  <circle cx="32" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="1"/>
  <circle cx="32" cy="32" r="3" fill="currentColor" opacity="0.85"/>
</svg>`;
}

/** Delicate centered geometric divider rule for chapter openers and colophon headings. */
export function chapterDividerSvg(className = "editorial-divider-svg") {
  return `<svg class="${escape(className)}" viewBox="0 0 200 16" width="160" height="14" aria-hidden="true" focusable="false">
  <line x1="8" y1="8" x2="86" y2="8" stroke="currentColor" stroke-width="0.7" opacity="0.48"/>
  <rect x="95" y="3" width="10" height="10" transform="rotate(45 100 8)" fill="none" stroke="currentColor" stroke-width="0.9"/>
  <circle cx="100" cy="8" r="1.6" fill="currentColor"/>
  <line x1="114" y1="8" x2="192" y2="8" stroke="currentColor" stroke-width="0.7" opacity="0.48"/>
</svg>`;
}

/** Monochrome manuscript citation glyph replacing cartoon book emoji in takhrij lines. */
export function takhrijOrnamentSvg() {
  return `<svg class="editorial-inline-ornament takhrij-ornament" viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" focusable="false">
  <path d="M2.5 3.2c2.2-.9 4-.7 5.5.4 1.5-1.1 3.3-1.3 5.5-.4v9.4c-2.1-.8-3.9-.6-5.5.4-1.6-1-3.4-1.2-5.5-.4V3.2Zm5.5.4v9.4" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/>
</svg>`;
}

/** Monochrome circular repeat glyph replacing flat arrow emoji in wird repetition notes. */
export function repeatOrnamentSvg() {
  return `<svg class="editorial-inline-ornament repeat-ornament" viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" focusable="false">
  <path d="M3.2 5.5h8.2L9.6 3.7M12.8 10.5H4.6l1.8 1.8" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

/** Monochrome alert triangle glyph replacing bright OS warning emoji. */
export function warningOrnamentSvg() {
  return `<svg class="editorial-inline-ornament warning-ornament" viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" focusable="false">
  <path d="M8 2.4 14 13H2L8 2.4ZM8 6.4v3.2M8 11.4v.3" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

/** Monochrome insight diamond-lamp glyph replacing bright OS lightbulb emoji. */
export function insightOrnamentSvg() {
  return `<svg class="editorial-inline-ornament insight-ornament" viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" focusable="false">
  <path d="M8 2v2M3.8 3.8l1.4 1.4M12.2 3.8l-1.4 1.4M8 5.2a3.3 3.3 0 0 0-2 5.9v1.5h4v-1.5a3.3 3.3 0 0 0-2-5.9ZM6.5 14h3" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

/** Concise 4-stage Umrah ritual sequence schematic with selectable caption and alt description. */
export function umrahFlowDiagram(language = "ar") {
  const isAr = language === "ar";
  const steps = isAr
    ? [
        { num: "١", title: "الإحرام", sub: "من الميقات" },
        { num: "٢", title: "الطواف", sub: "٧ أشواط بالكعبة" },
        { num: "٣", title: "السعي", sub: "٧ بين الصفا والمروة" },
        { num: "٤", title: "التحلل", sub: "الحلق أو التقصير" },
      ]
    : [
        { num: "1", title: "Ihram", sub: "At the Miqat" },
        { num: "2", title: "Tawaf", sub: "7 circuits" },
        { num: "3", title: "Sa'i", sub: "7 laps Safa–Marwah" },
        { num: "4", title: "Completion", sub: "Shaving or trimming" },
      ];
  const xs = isAr ? [350, 250, 150, 50] : [50, 150, 250, 350];
  const arrowDir = isAr ? -1 : 1;
  const caption = isAr
    ? "رسم توضيحي لمسار أركان العمرة وواجباتها الأربعة المتسلسلة؛ لا يغني عن قراءة الأحكام التفصيلية."
    : "Editorial schematic summarizing the four sequential pillars and obligations of Umrah; see full rulings in text.";
  const title = isAr ? "تسلسل مناسك العمرة" : "Sequential Overview of Umrah Rites";
  const desc = isAr
    ? "أربع خطوات متتالية: الإحرام من الميقات، ثم الطواف سبعة أشواط، ثم السعي سبعة أشواط، ثم الحلق أو التقصير."
    : "Four sequential steps: Ihram at the Miqat, seven circuits of Tawaf, seven laps of Sa'i, and shaving or trimming the hair.";

  const arrows = [0, 1, 2]
    .map((index) => {
      const startX = xs[index] + arrowDir * 24;
      const endX = xs[index + 1] - arrowDir * 24;
      const tip = endX - arrowDir * 4;
      return `<line x1="${startX}" y1="36" x2="${endX}" y2="36" stroke="currentColor" stroke-width="1.2" opacity="0.55"/>
      <polygon points="${endX},36 ${tip},33 ${tip},39" fill="currentColor" opacity="0.7"/>`;
    })
    .join("");

  const nodes = steps
    .map((step, index) => {
      const cx = xs[index];
      return `<g>
        <circle cx="${cx}" cy="36" r="15" class="diagram-step-ring"/>
        <text x="${cx}" y="40.5" text-anchor="middle" class="diagram-step-num">${escape(step.num)}</text>
        <text x="${cx}" y="68" text-anchor="middle" class="diagram-step-title">${escape(step.title)}</text>
        <text x="${cx}" y="84" text-anchor="middle" class="diagram-step-sub">${escape(step.sub)}</text>
      </g>`;
    })
    .join("");

  return `<figure class="editorial-vector-figure" lang="${escape(language)}" dir="${isAr ? "rtl" : "ltr"}" data-editorial-diagram="umrah-sequence">
  <h4 class="editorial-diagram-title">${escape(title)}</h4>
  <svg viewBox="-12 0 424 98" role="img" aria-label="${escape(title)}" focusable="false">
    <desc>${escape(desc)}</desc>
    ${arrows}
    ${nodes}
  </svg>
  <figcaption>${escape(caption)}</figcaption>
</figure>`;
}

/** Quiet frontmatter rhythm strip indexing daily Wird chapters across day and night. */
export function wirdCycleDiagram(language = "ar") {
  const isAr = language === "ar";
  const stations = isAr
    ? [
        { label: "الصباح", sub: "بعد الفجر", icon: "sunrise" },
        { label: "الصلوات", sub: "أدبار المكتوبات", icon: "sun" },
        { label: "المساء", sub: "بعد العصر", icon: "dusk" },
        { label: "النوم", sub: "عند الإيواء", icon: "moon" },
        { label: "اليوم", sub: "المنزل والسفر", icon: "star" },
      ]
    : [
        { label: "Morning", sub: "After Fajr", icon: "sunrise" },
        { label: "Prayers", sub: "After Fard", icon: "sun" },
        { label: "Evening", sub: "Late afternoon", icon: "dusk" },
        { label: "Night", sub: "Before sleep", icon: "moon" },
        { label: "Daily", sub: "Home & travel", icon: "star" },
      ];
  const xs = isAr ? [360, 280, 200, 120, 40] : [40, 120, 200, 280, 360];
  const glyph = (kind, cx) => {
    if (kind === "sunrise") {
      return `<path d="M${cx - 8} 32h16M${cx - 5} 32a5 5 0 0 1 10 0M${cx} 22v3" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>`;
    }
    if (kind === "sun") {
      return `<circle cx="${cx}" cy="29" r="4.5" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M${cx} 21v2M${cx} 35v2M${cx - 8} 29h2M${cx + 6} 29h2" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>`;
    }
    if (kind === "dusk") {
      return `<path d="M${cx - 8} 31h16M${cx - 4} 28a4.5 4.5 0 0 1 8 0" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>`;
    }
    if (kind === "moon") {
      return `<path d="M${cx + 2} 23a6.5 6.5 0 1 0 4.5 10.5 5.2 5.2 0 0 1-4.5-10.5Z" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
    }
    return `<rect x="${cx - 4.5}" y="24.5" width="9" height="9" transform="rotate(45 ${cx} 29)" fill="none" stroke="currentColor" stroke-width="1.15"/>`;
  };
  const title = isAr ? "مواقيت الأوراد اليومية في الكتاب" : "Daily Rhythm of Remembrances";
  const desc = isAr
    ? "خمس محطات لترتيب الأذكار في اليوم والليلة: أذكار الصباح، وأذكار أدبار الصلوات، وأذكار المساء، وأذكار النوم، وأدعية المنزل والسفر."
    : "Five daily remembrance chapters ordered through day and night: morning, post-prayer, evening, sleep, and home/travel.";
  const caption = isAr
    ? "خارطة إرشادية لترتيب أبواب الوِرد حسب الوقت والحال."
    : "Editorial orientation indexing chapters across times of day.";

  const items = stations
    .map((station, index) => {
      const cx = xs[index];
      return `<g>
        <circle cx="${cx}" cy="29" r="14" class="diagram-step-ring"/>
        ${glyph(station.icon, cx)}
        <text x="${cx}" y="58" text-anchor="middle" class="diagram-step-title">${escape(station.label)}</text>
        <text x="${cx}" y="73" text-anchor="middle" class="diagram-step-sub">${escape(station.sub)}</text>
      </g>`;
    })
    .join("");

  return `<figure class="editorial-vector-figure" lang="${escape(language)}" dir="${isAr ? "rtl" : "ltr"}" data-editorial-diagram="wird-cycle">
  <h4 class="editorial-diagram-title">${escape(title)}</h4>
  <svg viewBox="-12 0 424 86" role="img" aria-label="${escape(title)}" focusable="false">
    <desc>${escape(desc)}</desc>
    <line x1="40" y1="29" x2="360" y2="29" stroke="currentColor" stroke-width="0.9" opacity="0.3"/>
    ${items}
  </svg>
  <figcaption>${escape(caption)}</figcaption>
</figure>`;
}

const EMOJI_SWAPS = [
  { pattern: /\u{1F4DA}\s*/gu, svg: takhrijOrnamentSvg },
  { pattern: /\u{1F501}\s*/gu, svg: repeatOrnamentSvg },
  { pattern: /\u26A0\uFE0F?\s*/gu, svg: warningOrnamentSvg },
  { pattern: /\u{1F4A1}\s*/gu, svg: insightOrnamentSvg },
];

function replaceEmojiTextNodes(document) {
  const roots = document.querySelectorAll(
    ".takhrij, .takhrij-inline, .takhrij-micro, .source-note-title, .advisory-header, .mistake-title, .callout-box, .vocab-title, .section-box",
  );
  const visited = new Set();
  for (const root of roots) {
    const walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
    const textNodes = [];
    let current;
    while ((current = walker.nextNode())) {
      if (visited.has(current)) continue;
      if (current.parentElement?.closest(".source-original, svg, script, style")) continue;
      visited.add(current);
      if (EMOJI_SWAPS.some((rule) => rule.pattern.test(current.nodeValue))) {
        textNodes.push(current);
      }
      for (const rule of EMOJI_SWAPS) rule.pattern.lastIndex = 0;
    }
    for (const textNode of textNodes) {
      let value = textNode.nodeValue;
      const replacements = [];
      const combined = /(\u{1F4DA}|\u{1F501}|\u26A0\uFE0F?|\u{1F4A1})\s*/gu;
      let lastIndex = 0;
      let match;
      while ((match = combined.exec(value)) !== null) {
        if (match.index > lastIndex) {
          replacements.push(document.createTextNode(value.slice(lastIndex, match.index)));
        }
        const token = match[1];
        const svgMarkup = token.startsWith("\u{1F4DA}")
          ? takhrijOrnamentSvg()
          : token.startsWith("\u{1F501}")
            ? repeatOrnamentSvg()
            : token.startsWith("\u26A0")
              ? warningOrnamentSvg()
              : insightOrnamentSvg();
        const span = document.createElement("span");
        span.className = "editorial-ornament-wrap";
        span.setAttribute("aria-hidden", "true");
        span.innerHTML = svgMarkup;
        replacements.push(span);
        lastIndex = combined.lastIndex;
      }
      if (!replacements.length) continue;
      if (lastIndex < value.length) {
        replacements.push(document.createTextNode(value.slice(lastIndex)));
      }
      const parent = textNode.parentNode;
      for (const node of replacements) parent.insertBefore(node, textNode);
      parent.removeChild(textNode);
    }
  }
}

function insertHtmlAfterBanner(document, pageId, markerKey, html) {
  if (document.querySelector(`[data-editorial-marker="${markerKey}"]`)) return;
  const page = document.getElementById(pageId);
  if (!page) return;
  const banner = page.querySelector(".chapter-banner");
  const holder = document.createElement("div");
  holder.innerHTML = html.trim();
  const element = holder.firstElementChild;
  if (!element) return;
  element.setAttribute("data-editorial-marker", markerKey);
  if (banner && banner.parentElement) {
    banner.parentElement.insertBefore(element, banner.nextSibling);
  } else {
    const flow = page.querySelector(".book-flow, .editorial-flow") ?? page;
    const heading = flow.querySelector("h2.chapter-title, h2.source-heading");
    if (heading && heading.parentElement === flow) {
      flow.insertBefore(element, heading.nextSibling);
    } else {
      flow.appendChild(element);
    }
  }
}

function decorateChapterBanners(document) {
  for (const banner of document.querySelectorAll(".chapter-banner")) {
    if (banner.closest(".contents-flow") || banner.querySelector(".editorial-divider-svg")) continue;
    const holder = document.createElement("div");
    holder.innerHTML = chapterDividerSvg().trim();
    if (holder.firstElementChild) banner.appendChild(holder.firstElementChild);
  }
}

/**
 * Enrich corrected Arabic book documents with bespoke vector ornaments, plates,
 * ligature widow guards, and colophon grouping without mutating devotional text.
 */
export function enhanceEditorialPdfDocument(document, { resourceId }) {
  replaceEmojiTextNodes(document);
  decorateChapterBanners(document);

  if (resourceId === "al-mukhtar") {
    insertHtmlAfterBanner(document, "p-34", "mukhtar-alcove", editorialPlateFigure("calm-courtyard-alcove", "ar"));
  } else if (resourceId === "dalil-al-mutamir") {
    insertHtmlAfterBanner(document, "p-4", "dalil-flow", umrahFlowDiagram("ar"));
    insertHtmlAfterBanner(document, "p-14", "dalil-archway", editorialPlateFigure("sanctuary-archway", "ar"));
  } else if (resourceId === "al-wird-an-nabawi") {
    insertHtmlAfterBanner(document, "p-4", "wird-cycle", wirdCycleDiagram("ar"));
    insertHtmlAfterBanner(document, "p-18", "wird-dawn", editorialPlateFigure("dawn-courtyard", "ar"));
    insertHtmlAfterBanner(document, "p-54", "wird-twilight", editorialPlateFigure("twilight-lantern", "ar"));
    insertHtmlAfterBanner(document, "p-60", "wird-archway", editorialPlateFigure("sanctuary-archway", "ar"));
    const p137 = document.getElementById("p-137");
    if (p137) {
      const notes = [...p137.querySelectorAll(".corrected-source-references")];
      notes.forEach((note, index) => {
        note.classList.add("apparatus-entry");
        if (index > 0) note.classList.add("apparatus-followup");
        if (index === notes.length - 1) note.classList.add("apparatus-last");
      });
    }
  } else if (resourceId === "dalil-al-mutamir-full") {
    if (!document.querySelector('[data-editorial-marker="full-flow"]')) {
      const p5 = document.getElementById("p-5");
      if (p5) {
        const holder = document.createElement("div");
        holder.innerHTML = umrahFlowDiagram("ar");
        const el = holder.firstElementChild;
        if (el) {
          el.setAttribute("data-editorial-marker", "full-flow");
          p5.appendChild(el);
        }
      }
    }
    if (!document.querySelector('[data-editorial-marker="full-archway"]')) {
      const madinahArticle = [...document.querySelectorAll("article")].find((article) =>
        article.querySelector("h2")?.textContent?.includes("فضل المدينة"),
      );
      if (madinahArticle) {
        const heading = madinahArticle.querySelector("h2");
        const holder = document.createElement("div");
        holder.innerHTML = editorialPlateFigure("sanctuary-archway", "ar");
        const el = holder.firstElementChild;
        if (el && heading?.parentElement) {
          el.setAttribute("data-editorial-marker", "full-archway");
          heading.parentElement.insertBefore(el, heading.nextSibling);
        }
      }
    }
  }
}
