import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { LearningSourceNotes } from "./LearningSourceNotes";
import data from "../learning/sourceNotes.json";

it("shows the sourced correction and links with accessible bilingual context", () => {
  const note = data.find((entry) => entry.id === "wird-distress-greatness")!;
  const { rerender } = render(<LearningSourceNotes notes={[note]} language="ar" />);
  expect(screen.queryByRole("note")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "توضيح النص والمصدر" }));
  const aside = screen.getByRole("note", { name: "توضيح النص والمصدر" });
  expect(aside).toHaveAttribute("dir", "rtl");
  expect(within(aside).getByText(note.reading!)).toHaveAttribute("lang", "ar");
  expect(within(aside).getByRole("link", { name: /صحيح مسلم.*2730a/ })).toHaveAttribute(
    "href",
    "https://sunnah.com/muslim:2730a",
  );
  rerender(<LearningSourceNotes notes={[note]} language="en" />);
  expect(screen.getByRole("note", { name: "Text and source notes" })).toHaveAttribute("dir", "ltr");
  expect(screen.getByRole("link", { name: /Sahih Muslim.*2730a.*opens in a new tab/ })).toHaveAttribute(
    "rel",
    "noopener noreferrer",
  );
  expect(screen.getByText(note.reading!)).toHaveAttribute("dir", "rtl");
});

it("shows separate sources for alternate forms without inventing preferred wording for count notes", () => {
  const guidance = data.find((entry) => entry.id === "guidance-label-alternatives")!;
  const count = data.find((entry) => entry.id === "separate-count-evidence")!;
  const { rerender } = render(<LearningSourceNotes notes={[guidance]} language="en" />);
  fireEvent.click(screen.getByRole("button", { name: "Text and source notes" }));
  expect(screen.getByRole("link", { name: /2725a/ })).toHaveAttribute("href", "https://sunnah.com/muslim:2725a");
  expect(screen.getByRole("link", { name: /2725b/ })).toHaveAttribute("href", "https://sunnah.com/muslim:2725b");
  rerender(<LearningSourceNotes notes={[count]} language="en" />);
  expect(screen.queryByRole("figure")).not.toBeInTheDocument();
  expect(screen.getByText(count.explanation.en)).toBeVisible();
  rerender(<LearningSourceNotes notes={[]} language="en" />);
  expect(screen.queryByRole("note")).not.toBeInTheDocument();
});
it("omits an empty Info action when optional children contain only absent entries", () => {
  render(
    <LearningSourceNotes notes={[]} language="en">
      {undefined}
      {false}
      {null}
    </LearningSourceNotes>,
  );
  expect(screen.queryByRole("button", { name: "Text and source notes" })).not.toBeInTheDocument();
});
