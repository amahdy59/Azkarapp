import fs from "node:fs";

/** Print-only composition. Source packs, words and reader identities are untouched. */
export function composeDevotionalCards(document, resourceId) {
  if (!["al-mukhtar", "al-wird-an-nabawi"].includes(resourceId)) return;
  document.body.dataset.devotionalPublication = "true";
  const text = (element) => element.textContent.replace(/\s+/gu, " ").trim();
  const words = () =>
    [...document.querySelectorAll(".book-flow")].flatMap((flow) => {
      const walker = document.createTreeWalker(flow, 4);
      const result = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const value = node.nodeValue.replace(/\s+/gu, " ").trim();
        if (value) result.push(value);
      }
      return result;
    });
  const before = words();
  const pages = new Map();
  for (const page of [...document.querySelectorAll(".page")]) {
    const source = page.dataset.sourcePage;
    if (!pages.has(source)) pages.set(source, page);
    else {
      pages
        .get(source)
        .querySelector(".book-flow")
        .append(...page.querySelector(".book-flow").childNodes);
      page.remove();
    }
  }
  if (resourceId === "al-wird-an-nabawi") {
    const continuationPages = new Set();
    let previousQuran;
    for (const page of JSON.parse(
      fs.readFileSync("docs/learning/source-editions/al-wird-an-nabawi-english-draft.json", "utf8"),
    ).pages) {
      const quran = page.blocks.filter((block) => block.type === "quran");
      const first = quran[0]?.ranges[0];
      const last = previousQuran?.ranges.at(-1);
      if (
        first &&
        last &&
        previousQuran.page === page.sourcePage - 1 &&
        first[0] === last[0] &&
        first[1] === last[2] + 1
      )
        continuationPages.add(page.sourcePage);
      if (quran.length) previousQuran = { ...quran.at(-1), page: page.sourcePage };
    }
    let current;
    let quotationDepth = 0;
    let hasReading = false;
    for (const [source, page] of pages) {
      if (+source < 18 || +source > 133) continue;
      const flow = page.querySelector(".book-flow");
      for (const panel of [...flow.querySelectorAll(":scope > .hadith-flow")]) {
        const reading = panel.querySelector(".hadith-text");
        if (!reading) throw Error(`Missing Wird reading body p${source}`);
        reading.replaceWith(...reading.childNodes);
        for (const wrapper of [...panel.querySelectorAll("div")].reverse())
          if (!wrapper.matches(".source-note,.vocab-panel") && wrapper.querySelector("p,h2,h3,aside"))
            wrapper.replaceWith(...wrapper.childNodes);
        panel.replaceWith(...panel.childNodes);
      }
      const items = [...flow.children];
      if (!items.length) continue;
      const anchor = document.createElement("span");
      anchor.id = page.id;
      anchor.dataset.originalSourcePage = source;
      anchor.setAttribute("aria-hidden", "true");
      page.id = `source-sheet-${source}`;
      let first = true;
      let firstQuran = true;
      for (const item of items) {
        if (item.matches(".chapter-banner,h2,h3,figure,.teaching-diagram")) {
          current = undefined;
          hasReading = false;
          if (first) item.before(anchor);
        } else if (item.matches(".source-note")) {
          current = undefined;
          hasReading = false;
          if (first) item.before(anchor);
        } else {
          const words = text(item)
            .normalize("NFC")
            .replace(/[\u064b-\u065f\u0670ـ]/gu, "");
          // Existing authored passage markers and explicit narrator paragraph
          // openings are boundaries; punctuation/line lengths are never used.
          const explicitStart = item.matches(".source-passage-start") || /^(?:عن |وعن )/u.test(words);
          const quranStart =
            hasReading &&
            quotationDepth === 0 &&
            item.matches(".quran-quote") &&
            current?.lastElementChild?.matches(".source-note-meta,.takhrij") &&
            !(firstQuran && continuationPages.has(+source));
          if (item.matches(".quran-quote")) firstQuran = false;
          const starts =
            explicitStart ||
            quranStart ||
            (quotationDepth === 0 &&
              (/^(?:وفي رواية |فالأمر |والأمر |ويقترح المصنف |أو يقال:)/u.test(words) ||
                (hasReading &&
                  item.matches(".body-text,.quran-quote") &&
                  words.startsWith("«") &&
                  !/وفي رواية (?:له)?\s*[:：]$/u.test(text(current)))));
          if (!current || starts) {
            current = document.createElement("section");
            current.className = "publication-dua-card";
            current.dataset.sourceStart = source;
            item.before(current);
            hasReading = false;
            if (explicitStart || quranStart) quotationDepth = 0;
          }
          if (first) current.append(anchor);
          current.append(item);
          current.dataset.sourceEnd = source;
          if (item.matches(".body-text,.quran-quote")) hasReading = true;
          quotationDepth += (item.textContent.match(/«/gu) ?? []).length - (item.textContent.match(/»/gu) ?? []).length;
          quotationDepth = Math.max(0, quotationDepth);
        }
        first = false;
      }
      // Retain chapter/source destinations inside the complete card when a
      // source page consisted entirely of a continuation.
      if (!flow.children.length) page.remove();
    }
  } else {
    let current;
    let number;
    for (const card of [...document.querySelectorAll(".book-flow > *")]) {
      if (!card.matches(".dua-card")) {
        if (card.matches(".corrected-source-references") && current) current.append(card);
        else {
          current = undefined;
          number = undefined;
        }
        continue;
      }
      const next = card.dataset.recitationNumber;
      if (next && next !== number) {
        current = card;
        number = next;
      } else if (current) {
        for (const id of card.querySelectorAll("[id]")) {
          if (document.getElementById(id.id) !== id) throw Error("Duplicate publication destination");
        }
        current.append(...card.childNodes);
        card.remove();
      }
    }
  }
  const after = words();
  if (JSON.stringify(before) !== JSON.stringify(after)) {
    const index = before.findIndex((word, i) => word !== after[i]);
    throw Error(
      `Print card composition changed source words/order: ${resourceId} at ${index}: ${before.slice(index, index + 3)} / ${after.slice(index, index + 3)}`,
    );
  }
  for (const card of document.querySelectorAll(".publication-dua-card,.dua-card")) {
    card.dataset.completeReading = "true";
    // Grouping prevents a split; it does not require a visible container.
    // Reserve the surface for authored quotations/numbered recitations, leaving
    // introductory prose and compiler explanations in the ordinary text flow.
    const compilerRecommendation = /^ويقترح المصنف/u.test(text(card));
    card.dataset.readingSurface = String(
      !compilerRecommendation &&
        Boolean(card.dataset.recitationNumber || card.querySelector(".quran-quote") || card.textContent.includes("«")),
    );
  }
}
