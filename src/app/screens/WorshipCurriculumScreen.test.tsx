import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorshipCurriculumScreen } from "./WorshipCurriculumScreen";
import { curriculum, curriculumLessons, instructionText } from "../learning/worshipCurriculum";
import { LEARNING_STATE_KEY, readLearningState } from "../learning/learningState";
import type { WorshipGuideProps } from "./WorshipGuideScreen";

const props: WorshipGuideProps = {
  guide: "wudu",
  stageId: "lesson-W-00",
  language: "en",
  direction: "ltr",
  reduceMotion: true,
  onStageChange: vi.fn(),
  onBack: vi.fn(),
};
beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe("native comprehensive worship lessons", () => {
  it("reveals the full lesson title from the compact header without leaving the instruction", () => {
    render(<WorshipCurriculumScreen {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "About this lesson: Wudu, step by step" }));
    const details = document.getElementById("curriculum-about") as HTMLDetailsElement;
    expect(details.open).toBe(true);
    expect(details.querySelector("summary")).toHaveFocus();
    expect(details.querySelector(".font-semibold")).toHaveTextContent("Wudu, step by step");
    expect(screen.getByRole("heading", { name: "Instruction 1 of 5" })).toBeVisible();
    expect(readLearningState()["guide-wudu"]?.position?.unitId).toBe("lesson-W-00");
  });
  it("starts with the instruction and keeps secondary content optional", () => {
    render(<WorshipCurriculumScreen {...props} />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading.closest(".worship-navigation")).not.toBeNull();
    expect(document.querySelector(".worship-curriculum")!.firstElementChild).toHaveClass("curriculum-instruction");
    expect(screen.getByRole("button", { name: "Save this lesson" })).not.toBeVisible();
    expect(screen.queryByText("Try it yourself")).toBeNull();
    expect(screen.queryByRole("button", { name: "Next lesson" })).toBeNull();
    fireEvent.click(screen.getByText("About this lesson", { selector: "summary" }));
    expect(screen.getByText(curriculum.lessons[0]!.objective.en)).toBeVisible();
    const together = screen.getByRole("button", { name: "Learn together" });
    fireEvent.click(together);
    expect(together).toHaveAttribute("aria-pressed", "true");
    expect(readLearningState()["guide-wudu"]?.audience).toBe("child");
    expect(screen.getByText(/Read one instruction together/)).toBeVisible();
  });
  it("offers a first lesson without treating legacy or other-guide positions as curriculum continuation", () => {
    localStorage.setItem(
      LEARNING_STATE_KEY,
      JSON.stringify({ "guide-wudu": { position: { unitId: "w05", offset: 0 } } }),
    );
    render(<WorshipCurriculumScreen {...props} stageId="lessons" />);
    expect(screen.queryByRole("button", { name: "Continue learning" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Start learning" }));
    expect(props.onStageChange).toHaveBeenCalledWith("lesson-W-00");
    expect(readLearningState()["guide-wudu"]?.position?.unitId).toBe("w05");
  });
  it("continues the actual last instruction and marks its lesson without writing progress on index entry", () => {
    localStorage.setItem(
      LEARNING_STATE_KEY,
      JSON.stringify({ "guide-wudu": { position: { unitId: "lesson-W-00", offset: 0.5 } } }),
    );
    render(<WorshipCurriculumScreen {...props} stageId="lessons" />);
    expect(screen.getByText("Instruction 3 of 5")).toBeVisible();
    expect(screen.getByRole("button", { name: /Wudu, step by step/ })).toHaveAttribute("aria-current", "location");
    fireEvent.click(screen.getByRole("button", { name: "Continue learning" }));
    expect(props.onStageChange).toHaveBeenCalledWith("lesson-W-00");
    expect(readLearningState()["guide-wudu"]?.position?.offset).toBe(0.5);
  });
  it("opens matching topic groups for search and restores focus and all lessons from an empty saved filter", () => {
    render(<WorshipCurriculumScreen {...props} stageId="lessons" />);
    const search = screen.getByRole("searchbox");
    const group = screen.getByText("Purification in different situations").closest("details");
    expect(group).not.toHaveAttribute("open");
    fireEvent.change(search, { target: { value: "tayammum" } });
    expect(screen.getByText("Purification in different situations").closest("details")).toHaveAttribute("open");
    expect(screen.getByRole("status")).toHaveTextContent("Lessons found: 1");
    fireEvent.change(search, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Saved lessons" }));
    expect(screen.getByRole("status")).toHaveTextContent("No saved lessons yet");
    fireEvent.click(screen.getByRole("button", { name: "Show all lessons" }));
    expect(search).toHaveFocus();
    expect(screen.getByRole("button", { name: "All", exact: true })).toHaveAttribute("aria-pressed", "true");
    expect(document.querySelectorAll(".curriculum-index > li")).toHaveLength(10);
  });
  it("announces denied storage without blocking instruction or creating a false saved notice", () => {
    const save = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });
    try {
      render(<WorshipCurriculumScreen {...props} />);
      fireEvent.click(screen.getByText("About this lesson", { selector: "summary" }));
      fireEvent.click(screen.getByRole("button", { name: "Save this lesson" }));
      expect(
        screen.getByText("Your position is saved for this session only. Device storage is unavailable."),
      ).toBeVisible();
      expect(screen.queryByText("Lesson saved on this device.")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Next", exact: true }));
      expect(screen.getByRole("heading", { name: "Instruction 2 of 5" })).toBeVisible();
    } finally {
      save.mockRestore();
    }
  });
  it("reads in English, resumes the exact instruction, saves independently and resets practice for the next lesson", () => {
    localStorage.setItem(
      LEARNING_STATE_KEY,
      JSON.stringify({
        "al-mukhtar": { position: { unitId: "p-9", offset: 0.3 }, bookmarks: ["p-3"] },
        "guide-prayer": { position: { unitId: "p05", offset: 0 }, bookmarks: [] },
      }),
    );
    const view = render(<WorshipCurriculumScreen {...props} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Wudu, step by step");
    const actions = view.container.querySelector(".curriculum-instruction-text")!;
    expect(actions).toBeVisible();
    expect(actions.textContent).toBe(curriculum.lessons[0]!.steps[0]!.text.en);
    expect(actions.querySelectorAll("li").length).toBeGreaterThan(1);
    fireEvent.click(screen.getByRole("button", { name: "Next", exact: true }));
    expect(screen.getByRole("heading", { name: "Instruction 2 of 5" })).toHaveFocus();
    expect(readLearningState()["guide-wudu"]?.position).toEqual({ unitId: "lesson-W-00", offset: 0.25 });
    expect(readLearningState()["guide-prayer"]?.position?.unitId).toBe("p05");
    expect(readLearningState()["al-mukhtar"]?.bookmarks).toEqual(["p-3"]);
    fireEvent.click(screen.getByText("About this lesson", { selector: "summary" }));
    fireEvent.click(screen.getByRole("button", { name: "Save this lesson" }));
    expect(readLearningState()["guide-wudu"]?.bookmarks).toEqual(["lesson-W-00"]);
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: "Next", exact: true }));
    expect(screen.getByText("Try it yourself", { selector: "summary" }).closest("details")).not.toHaveAttribute("open");
    fireEvent.click(screen.getByText("Try it yourself", { selector: "summary" }));
    fireEvent.click(screen.getByRole("button", { name: "Show the explanation" }));
    expect(screen.getByText(curriculum.lessons[0]!.practice.answer.en)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Try the question again" }));
    expect(screen.getByText(curriculum.lessons[0]!.practice.answer.en)).not.toBeVisible();
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: "Previous", exact: true }));
    view.rerender(<WorshipCurriculumScreen {...props} stageId="lessons" />);
    view.rerender(<WorshipCurriculumScreen {...props} />);
    expect(screen.getByRole("heading", { name: "Instruction 2 of 5" })).toBeVisible();
    view.rerender(<WorshipCurriculumScreen {...props} stageId="lesson-W-A" />);
    expect(screen.queryByText("Try it yourself")).toBeNull();
    for (let i = 0; i < 2; i++) fireEvent.click(screen.getByRole("button", { name: "Next", exact: true }));
    fireEvent.click(screen.getByText("Try it yourself", { selector: "summary" }));
    expect(screen.getByRole("button", { name: "Show the explanation" })).toHaveAttribute("aria-expanded", "false");
    view.rerender(<WorshipCurriculumScreen {...props} />);
    expect(screen.getByRole("heading", { name: "Instruction 1 of 5" })).toBeVisible();
    expect(readLearningState()["guide-wudu"]).not.toHaveProperty("completed");
  });
  it("offers a searchable grouped index with saved-only recovery and correct cross-module lesson boundaries", () => {
    localStorage.setItem(LEARNING_STATE_KEY, JSON.stringify({ "guide-wudu": { bookmarks: ["lesson-W-E"] } }));
    render(<WorshipCurriculumScreen {...props} stageId="lessons" />);
    expect(screen.getByRole("heading", { name: "Start here" })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Other prayers" })).toBeNull();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "tayammum" } });
    const lesson = curriculumLessons("wudu").find((l) => l.id === "W-E")!;
    fireEvent.click(screen.getByRole("button", { name: new RegExp(lesson.title.en) }));
    expect(props.onStageChange).toHaveBeenCalledWith("lesson-W-E");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Saved lessons" }));
    expect(screen.queryByRole("button", { name: /Wudu, step by step/ })).toBeNull();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "no match" } });
    expect(screen.getByRole("status")).toHaveTextContent("No matching lessons");
  });
  it("preserves complete Arabic recitations with English meanings and omits nonexistent funeral recordings", () => {
    render(<WorshipCurriculumScreen {...props} guide="prayer" stageId="lesson-S-C" />);
    fireEvent.click(screen.getByRole("button", { name: "Next", exact: true }));
    fireEvent.click(screen.getByRole("button", { name: "Next", exact: true }));
    const card = document.querySelector('[data-recitation="funeral-muslim-963a"]') as HTMLElement;
    const original = curriculum.cards.find((c) => c.id === "funeral-muslim-963a")!;
    expect(within(card).getByText(original.arabic)).toHaveAttribute("lang", "ar");
    expect(within(card).getByText(original.meaningEn, { exact: false })).toBeVisible();
    expect(within(card).queryByRole("button", { name: /^Listen/ })).toBeNull();
  });
  it.each((["ar", "en"] as const).flatMap((language) => curriculum.lessons.map((lesson) => ({ language, lesson }))))(
    "keeps every instruction and practice answer reachable for $lesson.id in $language",
    ({ language, lesson }) => {
      localStorage.removeItem(LEARNING_STATE_KEY);
      render(
        <WorshipCurriculumScreen
          {...props}
          guide={lesson.guide as "wudu" | "prayer"}
          stageId={`lesson-${lesson.id}`}
          language={language}
          direction={language === "ar" ? "rtl" : "ltr"}
        />,
      );
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(lesson.title[language]);
      const about = screen.getByText(language === "ar" ? "عن هذا الدرس" : "About this lesson", { selector: "summary" });
      fireEvent.click(about);
      expect(screen.getByText(lesson.objective[language])).toBeVisible();
      for (let i = 0; i < lesson.steps.length; i++) {
        expect(document.querySelector(".curriculum-instruction-text")).toHaveTextContent(
          instructionText(lesson, i, language),
        );
        if (i < lesson.steps.length - 1)
          fireEvent.click(
            screen.getByRole("button", {
              name: language === "ar" ? "التالي" : "Next",
              exact: true,
            }),
          );
      }
      expect(screen.getByText(lesson.practice.answer[language])).not.toBeVisible();
      fireEvent.click(screen.getByText(language === "ar" ? "جرّب بنفسك" : "Try it yourself", { selector: "summary" }));
      fireEvent.click(screen.getByRole("button", { name: language === "ar" ? "اعرض الشرح" : "Show the explanation" }));
      expect(screen.getByText(lesson.practice.answer[language])).toBeVisible();
    },
  );
});
