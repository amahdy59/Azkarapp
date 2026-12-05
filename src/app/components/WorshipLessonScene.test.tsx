import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorshipLessonScene } from "./WorshipLessonScene";
vi.mock("../hooks/useReaderImage", () => ({
  useReaderImage: (artwork?: { path: string }) => (artwork ? { url: `blob:${artwork.path}` } : undefined),
}));

describe("accessible image lesson", () => {
  it("offers only short action names and keeps full framing without image modes", () => {
    render(
      <WorshipLessonScene
        guide="prayer"
        stage="lesson-P-00"
        imageIds={["sitting-feet-detail", "tashahhud-pointing"]}
        language="en"
        reduceMotion
      />,
    );
    const choices = screen.getByRole("group", { name: "Views for this instruction" });
    expect(
      within(choices)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["Feet", "Hand"]);
    const hand = screen.getByRole("button", { name: "Hand", exact: true });
    fireEvent.click(hand);
    expect(hand).toHaveFocus();
    expect(hand).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img")).toHaveAttribute(
      "alt",
      "Close view of a hand resting on the thigh with the index finger extended for tashahhud.",
    );
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(screen.getByRole("img").style.transform).toBe("");
    expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");
    expect(screen.queryByRole("button", { name: /Full image|Look at the detail|Show all views|View \d/ })).toBeNull();
  });
  it("shows written-step recovery with no controls when no image is available", () => {
    render(<WorshipLessonScene guide="wudu" stage="w00" language="ar" reduceMotion />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("لا تتوفر صورة مناسبة");
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("shows a single image without redundant view or zoom controls", () => {
    render(<WorshipLessonScene guide="prayer" stage="p01" language="en" reduceMotion={false} />);
    fireEvent.load(screen.getByRole("img"));
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.getByRole("img").style.transform).toBe("");
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("offers retry only on an actual image error and restores the full still", () => {
    render(<WorshipLessonScene guide="prayer" stage="p01" language="en" reduceMotion />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("status")).toHaveTextContent(/complete step text/);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Reload illustration" }));
    expect(screen.getByRole("status")).toHaveTextContent("Preparing");
    fireEvent.load(screen.getByRole("img"));
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("resets loading/errors when changing views while preserving keyboard focus and direction", () => {
    render(<WorshipLessonScene guide="wudu" stage="w04" language="en" reduceMotion />);
    fireEvent.load(screen.getByRole("img"));
    const expel = screen.getByRole("button", { name: "Expel nose water" });
    fireEvent.click(expel);
    expect(expel).toHaveFocus();
    expect(expel).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img")).toHaveAttribute("alt", "A separate view of expelling nose water.");
    expect(screen.getByRole("img").style.transform).toBe("");
    fireEvent.error(screen.getByRole("img"));
    fireEvent.click(screen.getByRole("button", { name: "Draw water gently" }));
    expect(screen.getByRole("img")).toHaveAttribute("alt", "Bringing water gently toward the nostrils.");
    expect(screen.getByRole("status")).toHaveTextContent("Preparing");
    expect(screen.queryByRole("button", { name: "Reload illustration" })).toBeNull();
  });
});
