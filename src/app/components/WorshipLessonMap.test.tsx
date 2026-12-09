import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { curriculum } from "../learning/worshipCurriculum";
import { WorshipLessonMap } from "./WorshipLessonMap";

describe("source-bound native lesson routes", () => {
  for (const id of ["W-00", "P-00", "P-G"]) {
    for (const language of ["ar", "en"] as const) {
      it(`keeps ${id} ${language} labels and sequence/case distinction exact`, () => {
        const lesson = curriculum.lessons.find((entry) => entry.id === id)!;
        render(<WorshipLessonMap lesson={lesson} language={language} />);
        const list = screen.getByRole("list");
        expect(list.tagName).toBe(id === "P-G" ? "UL" : "OL");
        expect(list).toHaveAttribute("data-ordered", String(lesson.diagram.ordered));
        const items = within(list).getAllByRole("listitem");
        expect(items).toHaveLength(lesson.diagram.nodes.length);
        items.forEach((item, index) => {
          expect(within(item).getByText(lesson.diagram.nodes[index]![language])).toBeVisible();
        });
        expect(screen.getByText(lesson.diagram.caption[language])).toBeVisible();
        expect(screen.queryAllByRole("button")).toHaveLength(0);
        expect(list.querySelectorAll("[aria-hidden=true]")).toHaveLength(id === "P-G" ? 0 : items.length);
      });
    }
  }
  it("labels every rakah group visibly for both sighted and assistive-tech learners on P-C", () => {
    const rakahLesson = curriculum.lessons.find((entry) => entry.id === "P-C")!;
    render(<WorshipLessonMap lesson={rakahLesson} language="en" />);
    expect(screen.getByRole("list", { name: "Fajr · 2 rakahs" })).toBeVisible();
    expect(screen.getByRole("list", { name: "Maghrib · 3 rakahs" })).toBeVisible();
    expect(screen.getByRole("list", { name: "Zuhr, Asr & Isha · 4 rakahs" })).toBeVisible();
  });
});
