import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorshipLessonScene } from "./WorshipLessonScene";
vi.mock("../hooks/useReaderImage", () => ({
  useReaderImage: (artwork?: { path: string }) => (artwork ? { url: `blob:${artwork.path}` } : undefined),
}));

describe("accessible image lesson", () => {
  it("shows a written-step fallback without retry or detail controls when no suitable image exists", () => {
    render(<WorshipLessonScene guide="wudu" stage="w00" language="ar" reduceMotion />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("لا تتوفر صورة مناسبة");
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("preserves the full image until explicit detail selection and restores it by keyboard-equivalent action", () => {
    render(<WorshipLessonScene guide="prayer" stage="p02" language="en" reduceMotion={false} />);
    const image = screen.getByRole("img");
    fireEvent.load(image);
    const detail = screen.getByRole("button", { name: "Look at the detail" });
    expect(detail).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(detail);
    expect(detail).toHaveAttribute("aria-pressed", "true");
    expect(image.style.transform).toContain("scale");
    fireEvent.click(screen.getByRole("button", { name: "Full image" }));
    expect(image.style.transform).toBe("");
  });
  it("offers retry with readable text recovery and never marks missing media as ready", () => {
    render(<WorshipLessonScene guide="prayer" stage="p01" language="en" reduceMotion />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("status")).toHaveTextContent(/complete step text/);
    expect(screen.getByRole("button", { name: "Look at the detail" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Reload illustration" }));
    expect(screen.getByRole("status")).toHaveTextContent("Preparing");
    fireEvent.load(screen.getByRole("img"));
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("button", { name: "Look at the detail" })).toBeEnabled();
  });
  it("selects useful alternate views explicitly and resets zoom/loading without changing the step", () => {
    render(<WorshipLessonScene guide="wudu" stage="w04" language="en" reduceMotion />);
    fireEvent.load(screen.getByRole("img"));
    fireEvent.click(screen.getByRole("button", { name: "Look at the detail" }));
    fireEvent.click(screen.getByRole("button", { name: /^View 2 of 2/ }));
    expect(screen.getByRole("img")).toHaveAttribute("alt", "A separate view of expelling nose water.");
    expect(screen.getByRole("img").style.transform).toBe("");
    expect(screen.getByRole("button", { name: "Look at the detail" })).toBeDisabled();
    expect(screen.getByRole("button", { name: /^View 2 of 2/ })).toHaveAttribute("aria-pressed", "true");
    fireEvent.error(screen.getByRole("img"));
    fireEvent.click(screen.getByRole("button", { name: /^View 1 of 2/ }));
    expect(screen.getByRole("img")).toHaveAttribute("alt", "Bringing water gently toward the nostrils.");
    expect(screen.getByRole("status")).toHaveTextContent("Preparing");
  });
});
