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
  it("keeps a plain full lesson heading and exposes optional context without title-triggered scrolling", () => {
    render(<WorshipCurriculumScreen {...props} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Wudu, step by step");
    expect(screen.queryByRole("button", { name: "About this lesson: Wudu, step by step" })).toBeNull();
    const details = document.getElementById("curriculum-about") as HTMLDetailsElement;
    fireEvent.click(details.querySelector("summary")!);
    expect(details.open).toBe(true);
    expect(details.querySelector(".font-semibold")).toHaveTextContent("Wudu, step by step");
    expect(details).toHaveTextContent("Lesson 1 of 10");
    expect(screen.getByRole("heading", { name: /Prepare, intend and wash hands — Step 1 of 5/ })).toBeVisible();
    expect(readLearningState()["guide-wudu"]?.position?.unitId).toBe("lesson-W-00");
  });
  it.each(["wudu", "prayer"] as const)(
    "offers one direct recovery from the final %s lesson without false completion",
    (guide) => {
      const lesson = curriculumLessons(guide).at(-1)!;
      render(<WorshipCurriculumScreen {...props} guide={guide} stageId={`lesson-${lesson.id}`} />);
      for (let index = 1; index < lesson.steps.length; index++) {
        fireEvent.click(screen.getByRole("button", { name: "Next step", exact: true }));
      }
      expect(screen.queryByRole("button", { name: "Complete lesson" })).toBeNull();
      expect(screen.queryByRole("button", { name: /^Next lesson:/ })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Return to all lessons", exact: true }));
      expect(props.onStageChange).toHaveBeenCalledWith("lessons");
      expect(readLearningState()[`guide-${guide}`]?.position?.offset).toBe(1);
      expect(readLearningState()[`guide-${guide}`]).not.toHaveProperty("completed");
    },
  );
  it("starts with the instruction and keeps secondary content optional", () => {
    render(<WorshipCurriculumScreen {...props} />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading.closest(".worship-navigation")).not.toBeNull();
    expect(document.querySelector(".worship-curriculum")!.firstElementChild).toHaveClass("curriculum-instruction");
    const save = screen.getByRole("button", { name: "Save this lesson" });
    expect(save).toBeVisible();
    expect(save.closest(".curriculum-resources")).not.toBeNull();
    expect(save.closest("details")).toBeNull();
    expect(screen.queryByText("Try it yourself")).toBeNull();
    expect(screen.queryByRole("button", { name: "Complete lesson" })).toBeNull();
    fireEvent.click(document.querySelector("#curriculum-about > summary")!);
    expect(screen.getByText(curriculum.lessons[0]!.objective.en)).toBeVisible();
    const together = screen.getByRole("button", { name: "Learn together" });
    fireEvent.click(together);
    expect(together).toHaveAttribute("aria-pressed", "true");
    expect(readLearningState()["guide-wudu"]?.audience).toBe("child");
    expect(screen.getByText(/Read one instruction together/)).toBeVisible();
  });
  it("always presents every relevant recitation without disclosure controls or changed text", () => {
    render(<WorshipCurriculumScreen {...props} guide="prayer" stageId="lesson-P-00" />);
    fireEvent.click(screen.getByRole("button", { name: "Next step", exact: true }));
    const entries = document.querySelectorAll<HTMLElement>("[data-recitation]");
    expect(entries).toHaveLength(5);
    for (const entry of entries) {
      const card = curriculum.cards.find((card) => card.id === entry.dataset.recitation)!;
      expect(entry.tagName).toBe("ARTICLE");
      expect(entry.querySelector("summary")).toBeNull();
      const arabic = entry.querySelector(".worship-supplication-arabic")!;
      expect(arabic).toBeVisible();
      expect(arabic.textContent).toBe(card.arabic);
      expect(within(entry).getByText(card.meaningEn, { exact: false })).toBeVisible();
    }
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
      fireEvent.click(screen.getByRole("button", { name: "Save this lesson" }));
      expect(
        screen.getByText("Your position is saved for this session only. Device storage is unavailable."),
      ).toBeVisible();
      expect(screen.queryByText("Lesson saved on this device.")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Next step", exact: true }));
      expect(screen.getByRole("heading", { name: /Rinse and wash face and arms — Step 2 of 5/ })).toBeVisible();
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
    fireEvent.click(screen.getByRole("button", { name: "Next step", exact: true }));
    expect(screen.getByRole("heading", { name: /Step 2 of 5/ })).toHaveFocus();
    expect(readLearningState()["guide-wudu"]?.position).toEqual({ unitId: "lesson-W-00", offset: 0.25 });
    expect(readLearningState()["guide-prayer"]?.position?.unitId).toBe("p05");
    expect(readLearningState()["al-mukhtar"]?.bookmarks).toEqual(["p-3"]);
    fireEvent.click(document.querySelector("#curriculum-about > summary")!);
    fireEvent.click(screen.getByRole("button", { name: "Save this lesson" }));
    expect(readLearningState()["guide-wudu"]?.bookmarks).toEqual(["lesson-W-00"]);
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: "Next step", exact: true }));
    expect(document.querySelector(".curriculum-practice-disclosure") as HTMLDetailsElement).not.toHaveAttribute("open");
    fireEvent.click(document.querySelector(".curriculum-practice-disclosure > summary")!);
    fireEvent.click(screen.getByRole("button", { name: "Show the explanation" }));
    expect(screen.getByText(curriculum.lessons[0]!.practice.answer.en)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Try the question again" }));
    expect(screen.getByText(curriculum.lessons[0]!.practice.answer.en)).not.toBeVisible();
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: "Previous", exact: true }));
    view.rerender(<WorshipCurriculumScreen {...props} stageId="lessons" />);
    view.rerender(<WorshipCurriculumScreen {...props} />);
    expect(screen.getByRole("heading", { name: /Step 2 of 5/ })).toBeVisible();
    view.rerender(<WorshipCurriculumScreen {...props} stageId="lesson-W-A" />);
    expect(screen.queryByText("Try it yourself")).toBeNull();
    for (let i = 0; i < 2; i++) fireEvent.click(screen.getByRole("button", { name: "Next step", exact: true }));
    fireEvent.click(document.querySelector(".curriculum-practice-disclosure > summary")!);
    expect(screen.getByRole("button", { name: "Show the explanation" })).toHaveAttribute("aria-expanded", "false");
    view.rerender(<WorshipCurriculumScreen {...props} />);
    expect(screen.getByRole("heading", { name: /Step 1 of 5/ })).toBeVisible();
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
    fireEvent.click(screen.getByRole("button", { name: "Next step", exact: true }));
    fireEvent.click(screen.getByRole("button", { name: "Next step", exact: true }));
    const card = document.querySelector('[data-recitation="funeral-muslim-963a"]') as HTMLElement;
    if (card.tagName === "DETAILS") fireEvent.click(card.querySelector("summary")!);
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
      const aboutSummary = document.querySelector("#curriculum-about > summary")!;
      fireEvent.click(aboutSummary);
      expect(screen.getByText(lesson.objective[language])).toBeVisible();
      for (let i = 0; i < lesson.steps.length; i++) {
        expect(document.querySelector(".curriculum-instruction-text")).toHaveTextContent(
          instructionText(lesson, i, language),
        );
        if (i < lesson.steps.length - 1)
          fireEvent.click(
            screen.getByRole("button", {
              name: language === "ar" ? "الخطوة التالية" : "Next step",
              exact: true,
            }),
          );
      }
      expect(screen.getByText(lesson.practice.answer[language])).not.toBeVisible();
      fireEvent.click(document.querySelector(".curriculum-practice-disclosure > summary")!);
      fireEvent.click(screen.getByRole("button", { name: language === "ar" ? "اعرض الشرح" : "Show the explanation" }));
      expect(screen.getByText(lesson.practice.answer[language])).toBeVisible();
    },
  );
  it("chunks non-intro lessons, tracks genuine step completion without marking skipped steps done, syncs views, and groups sources", () => {
    const first = render(<WorshipCurriculumScreen {...props} guide="prayer" stageId="lesson-P-G" />);
    expect(first.container.querySelectorAll("ul.curriculum-action-groups > li").length).toBeGreaterThan(1);
    expect(first.container.querySelector(".curriculum-step-preview")).toBeNull();
    first.unmount();

    const wudu = render(<WorshipCurriculumScreen {...props} guide="wudu" stageId="lesson-W-00" />);
    expect(wudu.container.querySelector(".curriculum-tip")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Next step", exact: true }));
    expect(screen.getByRole("button", { name: /^Instruction 1 of 5:/ })).toHaveAttribute("data-state", "visited");
    expect(screen.getByRole("button", { name: /^Instruction 2 of 5:/ })).toHaveAttribute("data-state", "current");
    const tip = wudu.container.querySelector(".curriculum-tip") as HTMLDetailsElement;
    expect(tip).toBeInTheDocument();
    expect(tip.querySelector("summary")).toBeVisible();
    fireEvent.click(tip.querySelector("summary")!);
    expect(tip).toHaveAttribute("open");
    const viewPicker = screen.getByRole("combobox");
    fireEvent.keyDown(viewPicker, { key: "Enter" });
    fireEvent.click(screen.getByRole("option", { name: "Wash the face", exact: true }));
    expect(viewPicker).toHaveAttribute("data-selected-value", "face");
    expect(wudu.container.querySelectorAll("ul.curriculum-action-groups > li")[1]).toHaveAttribute(
      "data-active-clause",
      "true",
    );
    expect(wudu.container.querySelector('[data-clause-kind="caution"]')).toHaveTextContent(
      /do not start at the wrists/,
    );
    fireEvent.click(screen.getByRole("button", { name: "Next step", exact: true }));
    expect(wudu.container.querySelector(".curriculum-tip")).not.toHaveAttribute("open");
    fireEvent.click(screen.getByRole("button", { name: "Sources and teaching detail" }));
    expect(screen.getByRole("heading", { name: "This step" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: /^Instruction 5 of 5:/ }));
    expect(screen.getByRole("heading", { name: /Wudu conclusion — Step 5 of 5/ })).toHaveFocus();
    expect(screen.getByRole("button", { name: /^Instruction 5 of 5:/ })).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("button", { name: /^Instruction 3 of 5:/ })).toHaveAttribute("data-state", "upcoming");
    expect(screen.getByRole("button", { name: /^Instruction 4 of 5:/ })).toHaveAttribute("data-state", "upcoming");
    expect(wudu.container.querySelector(".curriculum-step-preview")).toBeNull();
    expect(
      wudu.container.querySelector('article.worship-supplication-card[data-recitation="say-pur-ref-5"]'),
    ).toBeVisible();
    expect(wudu.container.querySelector('details[data-recitation="say-pur-ref-5"]')).toBeNull();
    expect(screen.queryByRole("button", { name: "Complete lesson" })).toBeNull();
    expect(screen.getByRole("button", { name: /^Next lesson:/ })).toBeVisible();
    fireEvent.click(document.querySelector("#curriculum-about > summary")!);
    fireEvent.click(screen.getByRole("button", { name: "Back to instruction" }));
    expect(screen.getByRole("heading", { name: /Step 5 of 5/ })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: /^Next lesson:/ }));
    expect(props.onStageChange).toHaveBeenCalledWith("lesson-W-A");
    expect(readLearningState()["guide-wudu"]?.position?.offset).toBe(1);
  });
  it("shows compact prayer preview tables for travel lessons and supports expanding all index groups", () => {
    const travel = render(<WorshipCurriculumScreen {...props} guide="prayer" stageId="lesson-P-H" />);
    expect(travel.container.querySelector(".curriculum-step-preview-table")).toBeVisible();
    expect(
      within(travel.container.querySelector(".curriculum-step-preview-table")!).getByText("Maghrib"),
    ).toBeVisible();
    travel.unmount();

    const late = render(<WorshipCurriculumScreen {...props} guide="prayer" stageId="lesson-P-E" />);
    for (let i = 0; i < 2; i++) fireEvent.click(screen.getByRole("button", { name: "Next step", exact: true }));
    expect(late.container.querySelectorAll("div.curriculum-action-groups > p").length).toBeGreaterThan(1);
    late.unmount();

    const indexView = render(<WorshipCurriculumScreen {...props} guide="prayer" stageId="lessons" />);
    expect(indexView.container.querySelectorAll(".curriculum-group[open]")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Expand all" }));
    expect(indexView.container.querySelectorAll(".curriculum-group[open]")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "Collapse all" }));
    expect(indexView.container.querySelectorAll(".curriculum-group[open]")).toHaveLength(1);
  });
});
