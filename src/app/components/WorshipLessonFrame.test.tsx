import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorshipLessonFrame } from "./WorshipLessonFrame";

describe("shared lesson viewport", () => {
  it.each(["rtl", "ltr"] as const)("keeps one navigation instance and guarded %s keyboard actions", (direction) => {
    const next = vi.fn(),
      previous = vi.fn();
    render(
      <WorshipLessonFrame
        title="Lesson"
        language="en"
        direction={direction}
        onBack={() => {}}
        onLessons={() => {}}
        previous={{ label: "Previous", onClick: previous }}
        next={{ label: "Next step", shortLabel: "Next", onClick: next }}
      >
        <p>Instructions</p>
        <input aria-label="Search" />
        <div data-lesson-keyboard="ignore">
          <button>Audio</button>
        </div>
      </WorshipLessonFrame>,
    );
    const pane = screen.getByRole("group", { name: "Lesson content" });
    fireEvent.keyDown(pane, { key: direction === "rtl" ? "ArrowLeft" : "ArrowRight" });
    fireEvent.keyDown(pane, { key: direction === "rtl" ? "ArrowRight" : "ArrowLeft" });
    expect(next).toHaveBeenCalledOnce();
    expect(previous).toHaveBeenCalledOnce();
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowLeft" });
    fireEvent.keyDown(screen.getByRole("button", { name: "Audio" }), { key: "ArrowRight" });
    expect(next).toHaveBeenCalledOnce();
    expect(previous).toHaveBeenCalledOnce();
    expect(screen.getAllByRole("button", { name: "Next step" })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Next step" })).toHaveAttribute(
      "aria-keyshortcuts",
      direction === "rtl" ? "ArrowLeft" : "ArrowRight",
    );
  });
  it("retains disabled Previous without invoking a boundary action", () => {
    const previous = vi.fn();
    render(
      <WorshipLessonFrame
        title="Lesson"
        language="en"
        direction="ltr"
        onBack={() => {}}
        onLessons={() => {}}
        previous={{ label: "Previous", disabled: true, onClick: previous }}
        next={{ label: "Next step", onClick: () => {} }}
      >
        Text
      </WorshipLessonFrame>,
    );
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    fireEvent.keyDown(screen.getByRole("group", { name: "Lesson content" }), { key: "ArrowLeft" });
    expect(previous).not.toHaveBeenCalled();
  });
});
