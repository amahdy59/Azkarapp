import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { IslamicContentCard } from "./IslamicContentCard";

it("provides shared semantic card anatomy and variant styling hooks", () => {
  render(
    <IslamicContentCard as="section" variant="reading" aria-label="Hadith">
      <p>Verified devotional text</p>
    </IslamicContentCard>,
  );

  const card = screen.getByRole("region", { name: "Hadith" });
  expect(card).toHaveAttribute("data-content-card", "reading");
  expect(card).toHaveClass("islamic-content-card");
  expect(card).toHaveTextContent("Verified devotional text");
});

it("keeps media cards as a single rounded surface", () => {
  render(
    <IslamicContentCard as="figure" variant="media">
      <img src="/test.png" alt="Instruction" />
      <figcaption>Instruction</figcaption>
    </IslamicContentCard>,
  );

  expect(screen.getByRole("figure")).toHaveAttribute("data-content-card", "media");
  expect(screen.getByRole("img", { name: "Instruction" })).toBeInTheDocument();
});
