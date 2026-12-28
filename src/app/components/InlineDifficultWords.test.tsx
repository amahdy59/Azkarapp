import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InlineDifficultWords } from "./InlineDifficultWords";

const meaning = {
  id: "112:1:0",
  surahNumber: 112,
  ayahNumber: 1,
  word: "الصَّمَدُ",
  explanationArabic: "الذي يُقصد في الحوائج ويُعتمد عليه.",
};

describe("InlineDifficultWords", () => {
  it("hides the area when the reviewed passage has no difficult words", () => {
    render(<InlineDifficultWords meanings={[]} language="ar" />);
    expect(screen.queryByTestId("inline-difficult-words")).not.toBeInTheDocument();
  });

  it("keeps each reviewed word and definition together in one pill", () => {
    render(<InlineDifficultWords meanings={[meaning]} language="ar" />);
    expect(screen.getByTestId("inline-difficult-words")).toBeInTheDocument();
    expect(screen.getByText("معاني كلمات صعبة")).toBeInTheDocument();
    expect(screen.getByText("الصَّمَدُ")).toBeInTheDocument();
    expect(screen.getByText("الذي يُقصد في الحوائج ويُعتمد عليه.")).toBeInTheDocument();
  });

  it("renders translated English pills aligned to the start of the English reading direction", () => {
    render(
      <InlineDifficultWords
        meanings={[
          { ...meaning, wordEnglish: "The Self-Sufficient Master", explanationEnglish: "The One sought in need." },
        ]}
        language="en"
        alignment="start"
      />,
    );
    const region = screen.getByTestId("inline-difficult-words");
    expect(region).toHaveAttribute("dir", "ltr");
    expect(screen.getByRole("list")).toHaveClass("justify-start");
    expect(screen.getByText("The One sought in need.")).toHaveAttribute("lang", "en");
    expect(screen.queryByText(meaning.word)).not.toBeInTheDocument();
  });
});
