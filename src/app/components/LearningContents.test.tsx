import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { LearningContents } from "./LearningContents";
import type { LearningPack } from "../learning/types";

const pack: LearningPack = {
  schema: 1,
  resourceId: "al-mukhtar",
  language: "ar",
  units: [
    ["p-1", "Cover"],
    ["p-4", "Introduction"],
    ["p-8", "Middle"],
    ["p-18", "Morning"],
    ["p-20", "Closing"],
  ].map(([id, title]) => ({ id, title, sourcePage: Number(id.slice(2)), nodes: [], text: title })),
  contents: [
    { unitId: "p-4", title: "Introduction" },
    { unitId: "p-18", title: "Morning" },
    { unitId: "p-20", title: "Closing" },
  ],
};
const props = {
  language: "en" as const,
  direction: "ltr" as const,
  pack,
  bookmarks: ["p-8"],
  linkFor: (id: string) => `#${id}`,
  onNavigate: vi.fn(),
};

it("highlights the containing chapter through continuation pages and follows navigation", () => {
  const { rerender } = render(<LearningContents {...props} unitId="p-8" />);
  expect(screen.getByRole("link", { name: /Introduction/ })).toHaveAttribute("aria-current", "location");
  expect(screen.getAllByRole("link", { current: "location" })).toHaveLength(1);
  rerender(<LearningContents {...props} unitId="p-18" />);
  expect(screen.getByRole("link", { name: /Morning/ })).toHaveAttribute("aria-current", "location");
  expect(screen.getByRole("link", { name: /Introduction/ })).not.toHaveAttribute("aria-current");
});

it("does not claim a chapter for an unknown page or a cover before the first heading", () => {
  const { rerender } = render(<LearningContents {...props} unitId="missing" />);
  expect(screen.queryByRole("link", { current: "location" })).not.toBeInTheDocument();
  rerender(<LearningContents {...props} unitId="p-1" />);
  expect(screen.queryByRole("link", { current: "location" })).not.toBeInTheDocument();
});

it("highlights the exact unit in saved and search results without marking unrelated results", () => {
  render(<LearningContents {...props} unitId="p-8" />);
  fireEvent.click(screen.getByRole("tab", { name: "Bookmarks" }));
  expect(screen.getByRole("link", { current: "location" })).toHaveAttribute("href", "#p-8");
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Middle" } });
  expect(screen.getByRole("link", { current: "location" })).toHaveAttribute("href", "#p-8");
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Morning" } });
  expect(screen.queryByRole("link", { current: "location" })).not.toBeInTheDocument();
});

it("uses reading order and chooses one row when printed contents repeat a source page", () => {
  const mixed = {
    ...pack,
    units: ["p-1", "p-18", "p-8", "p-4", "p-20"].map((id) => pack.units.find((unit) => unit.id === id)!),
    contents: [
      { unitId: "p-4", title: "Introduction" },
      { unitId: "p-18", title: "Morning" },
      { unitId: "p-18", title: "Second heading on same page" },
    ],
  };
  render(<LearningContents {...props} pack={mixed} unitId="p-8" />);
  expect(screen.getByRole("link", { current: "location" })).toHaveAccessibleName(/Morning/);
  expect(screen.getAllByRole("link", { current: "location" })).toHaveLength(1);
});
