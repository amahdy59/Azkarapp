import { describe, expect, it } from "vitest";
import { planReadingCallouts } from "./readingCallouts";
import type { LearningNode } from "./types";

const paragraph = (value: string): LearningNode => ({ tag: "p", children: [value] });
const note = (value: string): LearningNode => ({
  tag: "aside",
  className: "note",
  children: [{ tag: "div", className: "title", children: ["التكرار كما ورد في النص"] }, value],
});
const panel = (paragraphs: LearningNode[], notes: LearningNode[]): LearningNode[] => [
  " ",
  { tag: "div", className: "panel", children: [{ tag: "div", className: "text", children: paragraphs }, ...notes] },
];

describe("reading callout placement", () => {
  it("keeps a previous reading's reward ahead of a following unfinished supplication", () => {
    const completed = paragraph("«مَنْ قَرَأَهُمَا فِي لَيْلَةٍ كَفَتَاهُ». متفق عليه.");
    const reward = note(" مَنْ قَرَأَهُمَا فِي لَيْلَةٍ كَفَتَاهُ ");
    const nodes = panel([completed, paragraph("«بِاسْمِكَ رَبِّ وَضَعْتُ جَنْبِي، وَإِنْ")], [reward]);
    const snapshot = JSON.stringify(nodes);
    expect(planReadingCallouts(nodes)).toEqual([{ note: reward, anchor: completed, before: false }]);
    expect(JSON.stringify(nodes)).toBe(snapshot);
  });
  it.each(["كَبَّرَ ثَلَاثًا، ثُمَّ قَالَ:", "«كَبَّرَ ثَلَاثًا ثم دعا"])(
    "puts a count before an introductory or unfinished passage: %s",
    (value) => {
      const introduction = paragraph(value);
      const count = note("كَبَّرَ ثَلَاثًا");
      expect(planReadingCallouts(panel([introduction], [count]))).toEqual([
        { note: count, anchor: introduction, before: true },
      ]);
    },
  );
  it("keeps a combined excerpt beside its last complete passage and ignores unknown furniture", () => {
    const final = paragraph("الثاني مكتمل.");
    const combined = note("الأول […] الثاني");
    const nodes = panel(
      [" ", paragraph("الأول مكتمل."), final, paragraph("دعاء آخر مستقل.")],
      [combined, note("غير مطابق"), note(" "), { tag: "aside", children: ["تعليق المؤلف"] }],
    );
    expect(planReadingCallouts(nodes)).toEqual([{ note: combined, anchor: final, before: false }]);
    expect(planReadingCallouts([{ tag: "div", className: "panel", children: [] }])).toEqual([]);
    expect(planReadingCallouts(panel([], [combined]))).toEqual([]);
  });
  it("keeps a narration and its source together and leaves an already trailing callout in place", () => {
    const reading = paragraph("«دعاء أول مكتمل».");
    const citation: LearningNode = { tag: "p", className: "meta", children: ["أَخْرَجَهُ مُسْلِمٌ."] };
    const callout = note("دعاء أول مكتمل");
    expect(planReadingCallouts(panel([reading, citation, paragraph("دعاء ثان.")], [callout]))).toEqual([
      { note: callout, anchor: citation, before: false },
    ]);
    expect(planReadingCallouts(panel([reading, citation], [callout]))).toEqual([]);
  });
});
