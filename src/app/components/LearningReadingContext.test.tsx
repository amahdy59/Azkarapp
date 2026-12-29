import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { LearningReadingContext } from "./LearningReadingContext";

it("distinguishes existing Arabic section context from reader interface language", () => {
  render(<LearningReadingContext title="المقدمة" language="en" contentLanguage="ar" />);
  expect(screen.getByText("Section context")).toBeInTheDocument();
  const heading = screen.getByRole("heading", { name: "المقدمة" });
  expect(heading).toHaveAttribute("lang", "ar");
  expect(heading).toHaveAttribute("dir", "rtl");
});
