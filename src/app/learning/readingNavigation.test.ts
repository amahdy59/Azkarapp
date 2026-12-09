import { describe, expect, it } from "vitest";
import {
  findLearningPassageStart,
  findLearningReadingTarget,
  learningHeadingTarget,
  learningPageTarget,
  learningNumberedContinuations,
  learningRepeatedItemLabels,
  adjacentLearningReading,
} from "./readingNavigation";
import type { LearningPack } from "./types";

it("navigates between actual reading starts rather than source continuation seams", () => {
  const region = document.createElement("section");
  region.innerHTML =
    '<div class="learn-prose"><section><p class="learn-metadata">Item 167</p><p>Beginning</p></section></div><div class="learn-prose"><section><p class="learn-metadata" hidden>Item 167</p><p>Continuation</p></section><section><p class="learn-metadata">Item 168</p><p>Next complete reading</p></section></div>';
  region.getBoundingClientRect = () => ({ top: 0 }) as DOMRect;
  const sections = region.querySelectorAll<HTMLElement>(".learn-prose > section");
  sections.forEach((section, index) => {
    section.getBoundingClientRect = () => ({ top: [-100, 100, 250][index] }) as DOMRect;
  });
  expect(adjacentLearningReading(region, 1)).toBe(sections[2]);
  expect(adjacentLearningReading(region, -1)).toBe(sections[0]);
});

it("keeps one English item identity across a source-page continuation without hiding a later chapter item", () => {
  const label = () => ({ tag: "p", className: "metadata", children: ["Item 167"] });
  const first = label(),
    continued = label(),
    newChapter = label();
  const pack: LearningPack = {
    schema: 1,
    resourceId: "al-mukhtar",
    language: "en",
    contents: [],
    units: [[first], [continued], [{ tag: "h2", children: ["Chapter"] }, newChapter]].map((nodes, index) => ({
      id: `p-${index + 1}`,
      title: "",
      sourcePage: index + 1,
      text: "",
      nodes,
    })),
  };
  expect([...learningRepeatedItemLabels(pack)]).toEqual([continued]);
  const book = document.createElement("div");
  book.innerHTML =
    '<div data-learning-unit="p-1"><section><p class="learn-metadata">Item 167</p><p>Beginning</p></section></div><div data-learning-unit="p-2"><section><p class="learn-metadata" hidden>Item 167</p><p>Continuation</p></section></div>';
  expect(findLearningPassageStart(book.children[1] as HTMLElement)).toBe(book.querySelector("section"));
});

it("marks only structural numbered continuations, preserving every original node", () => {
  const paragraph = { tag: "p", className: "text", children: ["Exact unchanged words"] };
  const panel = (number: boolean, cited: boolean) => ({
    tag: "div",
    className: "panel",
    children: [
      ...(number ? [{ tag: "span", className: "number", children: ["1"] }] : []),
      paragraph,
      ...(cited ? [{ tag: "div", className: "meta", children: ["Source"] }] : []),
    ],
  });
  const pack: LearningPack = {
    schema: 1,
    resourceId: "al-mukhtar",
    language: "ar",
    contents: [],
    units: [
      [panel(true, false)],
      [panel(false, false)],
      [panel(false, true)],
      [panel(true, true)],
      [panel(false, false)],
      [{ tag: "h2", children: ["New chapter"] }, panel(false, false)],
    ].map((nodes, index) => ({
      id: `p-${index + 1}`,
      title: "Source",
      sourcePage: index + 1,
      text: "Exact unchanged words",
      nodes,
    })),
  };
  const original = JSON.stringify(pack);
  expect([...learningNumberedContinuations(pack)]).toEqual(["p-2", "p-3"]);
  expect(JSON.stringify(pack)).toBe(original);
});

describe("complete numbered reading arrivals", () => {
  it("finds a prayer's beginning before a source boundary and a following chapter without changing words", () => {
    const book = document.createElement("div");
    book.innerHTML =
      '<article data-learning-unit="p-47"><div class="learn-panel"><span class="learn-number">165</span><p class="learn-text">Beginning of the prayer</p></div></article><article data-learning-unit="p-48"><div class="learn-panel"><p class="learn-text">continuation</p><div class="learn-meta">Reference</div></div><h2>Following chapter</h2><div class="learn-panel"><span class="learn-number">166</span><p class="learn-text">Another prayer</p></div></article>';
    const original = book.innerHTML;
    expect(findLearningPassageStart(book.children[1] as HTMLElement)).toBe(book.querySelector(".learn-panel"));
    expect(book.innerHTML).toBe(original);
  });
  it("keeps cited endings, new numbers and chapter starts independent", () => {
    for (const first of ['<span class="learn-number">2</span>', "<h2>Chapter</h2>"]) {
      const book = document.createElement("div");
      book.innerHTML = `<article data-learning-unit="p-1"><div class="learn-panel"><p class="learn-text">Reading</p><div class="learn-meta">Its reference</div></div></article><article data-learning-unit="p-2"><div class="learn-panel">${first}<p class="learn-text">New reading</p></div></article>`;
      expect(findLearningPassageStart(book.children[1] as HTMLElement)).toBe(book.children[1]);
    }
  });
});

describe("source-page navigation", () => {
  const pack: LearningPack = {
    schema: 1,
    resourceId: "al-wird-an-nabawi",
    language: "ar",
    contents: [],
    units: [4, 18, 137].map((sourcePage, index) => ({
      id: `stable-${index}`,
      sourcePage,
      nodes: [],
      title: "Page",
      text: "",
    })),
  };
  it("uses actual source-page metadata and accepts Arabic, Persian and Western digits", () => {
    for (const value of ["18", " ١٨ ", "۱۸", "018"]) expect(learningPageTarget(pack, value)?.id).toBe("stable-1");
    expect(learningPageTarget(pack, "137")?.id).toBe("stable-2");
  });
  it("rejects absent pages and malformed entries without rounding or guessing", () => {
    for (const value of ["", "0", "5", "138", "18.0", "-18", "1e2", "page18", "18 4", "Infinity"])
      expect(learningPageTarget(pack, value)).toBeUndefined();
  });
});

describe("transient passage targets", () => {
  const article = document.createElement("article");
  article.innerHTML =
    "<h2>أَدْعِيَةُ الرِّيحِ</h2><p>Earlier text</p><h2>دعاءُ الاستخارة</h2><ul><li><p>اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ</p></li></ul><p>Later text</p>";
  it("distinguishes two chapter headings sharing one source page", () => {
    expect(findLearningReadingTarget(article, { kind: "heading", text: "دعاء الاستخارة" })).toBe(
      article.querySelectorAll("h2")[1],
    );
    expect(findLearningReadingTarget(article, { kind: "heading", text: "الاستخارة" })).toBeUndefined();
  });
  it("locates complete vocalized paragraphs without modifying their text or Arabic shaping", () => {
    const original = article.innerHTML;
    const target = findLearningReadingTarget(article, { kind: "search", text: "استخيرك بعلمك" });
    expect(target?.tagName).toBe("P");
    expect(target?.textContent).toBe("اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ");
    expect(article.innerHTML).toBe(original);
  });
  it("handles empty, absent and explicit page targets without choosing unrelated text", () => {
    expect(findLearningReadingTarget(article, { kind: "search", text: " " })).toBeUndefined();
    expect(findLearningReadingTarget(article, { kind: "search", text: "missing" })).toBeUndefined();
    expect(findLearningReadingTarget(article, { kind: "page" })).toBe(article);
  });
});

it("maps differently worded printed contents only through complete unambiguous chapter order", () => {
  const entries = [
    { unitId: "p-47", title: "Supplications concerning wind and thunder" },
    { unitId: "p-47", title: "The supplication for seeking guidance in a decision" },
  ];
  const pack: LearningPack = {
    schema: 1,
    resourceId: "al-mukhtar",
    language: "en",
    contents: entries,
    units: [
      {
        id: "p-47",
        sourcePage: 47,
        title: "Wind",
        text: "",
        nodes: [
          { tag: "h2", children: ["Supplications for wind and thunder"] },
          { tag: "h2", children: ["The supplication for seeking Allah’s choice"] },
        ],
      },
    ],
  };
  expect(learningHeadingTarget(pack, entries[1])).toBe("The supplication for seeking Allah’s choice");
  const ambiguous = { ...pack, contents: [entries[1]] };
  expect(learningHeadingTarget(ambiguous, entries[1])).toBeUndefined();
  const exact = { unitId: "p-47", title: "Supplications for wind and thunder" };
  expect(learningHeadingTarget({ ...pack, contents: [exact] }, exact)).toBe(exact.title);
});

it("matches headings when body text adds trailing punctuation such as a colon", () => {
  const pack: LearningPack = {
    schema: 1,
    resourceId: "dalil-al-mutamir-full",
    language: "ar",
    contents: [{ unitId: "p-12", title: "صفة العمرة" }],
    units: [
      {
        id: "p-12",
        sourcePage: 12,
        title: "صفة العمرة",
        text: "",
        nodes: [{ tag: "h3", children: ["صفة العمرة:"] }],
      },
    ],
  };
  expect(learningHeadingTarget(pack, pack.contents[0]!)).toBe("صفة العمرة:");
  const node = document.createElement("article");
  node.innerHTML = "<h3>صفة العمرة:</h3><p>نص</p>";
  expect(findLearningReadingTarget(node, { kind: "heading", text: "صفة العمرة" })).toBe(node.querySelector("h3"));
});
