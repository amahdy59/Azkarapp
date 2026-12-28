import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { InlineReadingBenefit } from "./InlineReadingBenefit";

it("separates a multiline benefit title and explanation without decorative bullet markers", () => {
  render(
    <InlineReadingBenefit
      text={"دعاء النور\n• النور يشمل نور الإيمان والبصيرة والقرآن والهداية وصلاح الجوارح."}
      language="ar"
    />,
  );
  const benefit = screen.getByTestId("reader-inline-benefit");
  expect(benefit).toHaveTextContent("دعاء النور النور يشمل نور الإيمان والبصيرة والقرآن والهداية وصلاح الجوارح.");
  expect(benefit).not.toHaveTextContent("•");
  expect(benefit).toHaveAttribute("dir", "rtl");
  expect(screen.getByText("دعاء النور").parentElement).toHaveClass("items-center", "justify-center");
  expect(benefit.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
});

it("preserves a single English benefit as centered text with natural wrapping", () => {
  const text = "A concise benefit that can wrap when the reader enlarges the text.";
  render(<InlineReadingBenefit text={text} language="en" />);
  expect(screen.getByTestId("reader-inline-benefit")).toHaveTextContent(text);
  expect(screen.getByTestId("reader-inline-benefit")).toHaveClass("text-center", "max-w-full");
  expect(screen.getByTestId("reader-inline-benefit")).toHaveAttribute("dir", "ltr");
});
