import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import AyahTajweedStudy, { studyRuns } from "./AyahTajweedStudy";

describe("optional word-level study presentation", () => {
  it("starts closed without preparing word content or storage", () => {
    render(<AyahTajweedStudy verseKey="1:1" pageNumber={1} language="en" />);
    expect(screen.getByTestId("ayah-tajweed")).not.toHaveAttribute("open");
    expect(screen.queryByTestId("tajweed-study-content")).not.toBeInTheDocument();
    expect(screen.getByText("Tajweed study")).toBeVisible();
  });
  it("preserves all code points while keeping a combining mark with its base", () => {
    const text = String.fromCodePoint(0x61, 0x301, 0x62);
    const runs = studyRuns(text, 1, 2);
    expect(runs.map((run) => run.text).join("")).toBe(text);
    expect(runs).toEqual([
      { text: String.fromCodePoint(0x61, 0x301), marked: true },
      { text: "b", marked: false },
    ]);
  });
});
