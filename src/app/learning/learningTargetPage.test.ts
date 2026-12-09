import { expect, it } from "vitest";
import { learningTargetPage } from "./learningTargetPage";
import type { LearningPagePlan, LearningReadingPage } from "./readingPages";
import type { LearningNode } from "./types";

const page = (id: string, nodes: LearningNode[]): LearningReadingPage => ({
  id,
  unitId: "p-4",
  unitIds: ["p-4"],
  sourcePage: 4,
  endSourcePage: 4,
  title: id,
  isCover: false,
  isContents: false,
  segments: [{ originUnitId: "p-4", sourcePage: 4, unitIds: ["p-4"], nodes }],
});
const plan: LearningPagePlan = {
  pages: [
    page("p-4", [{ tag: "h2", children: ["First chapter"] }]),
    page("p-4:2", [
      " ",
      {
        tag: "section",
        children: [
          { tag: "h3", children: ["Second chapter:"] },
          { tag: "p", children: ["آدَابُ القِرَاءَةِ"] },
        ],
      },
    ]),
  ],
  pageIndexByUnitId: new Map([["p-4", 0]]),
};

it("opens the later reading page for an exact heading, trailing punctuation heading, or normalized search", () => {
  expect(learningTargetPage(plan, "p-4", { kind: "heading", text: "Second chapter" })).toBe(1);
  expect(learningTargetPage(plan, "p-4", { kind: "heading", text: "Second chapter:" })).toBe(1);
  expect(learningTargetPage(plan, "p-4", { kind: "search", text: "اداب القراءة" })).toBe(1);
});

it("preserves original source-page recovery for absent, empty and nonmatching intents", () => {
  expect(learningTargetPage(plan, "p-4")).toBe(0);
  expect(learningTargetPage(plan, "p-4", { kind: "page" })).toBe(0);
  expect(learningTargetPage(plan, "p-4", { kind: "passage" })).toBe(0);
  expect(learningTargetPage(plan, "p-4", { kind: "heading", text: " " })).toBe(0);
  expect(learningTargetPage(plan, "p-4", { kind: "heading", text: "Missing" })).toBe(0);
  expect(learningTargetPage(plan, "p-99", { kind: "heading", text: "Second chapter" })).toBe(0);
});
