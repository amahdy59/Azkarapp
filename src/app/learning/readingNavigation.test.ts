import { describe, expect, it } from "vitest";
import { findLearningReadingTarget, learningHeadingTarget, learningPageTarget } from "./readingNavigation";
import type { LearningPack } from "./types";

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
