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
  ].map(([id, title]) => ({
    id,
    title,
    sourcePage: Number(id.slice(2)),
    nodes: [{ tag: "h2", children: [title] }],
    text: title,
  })),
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

it("binds contents links to their existing source unit and page", () => {
  render(<LearningContents {...props} unitId="p-8" />);
  const link = screen.getByRole("link", { name: /Introduction/ });
  expect(link).toHaveAttribute("data-source-unit", "p-4");
  expect(link).toHaveAttribute("data-source-page", "4");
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

it("passes distinct heading and search intent, leaving bookmark recovery untouched", () => {
  const navigate = vi.fn();
  render(<LearningContents {...props} onNavigate={navigate} />);
  fireEvent.click(screen.getByRole("link", { name: /Introduction/ }));
  expect(navigate).toHaveBeenLastCalledWith("p-4", { kind: "heading", text: "Introduction" });
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Middle" } });
  fireEvent.click(screen.getByRole("link", { name: /Middle/ }));
  expect(navigate).toHaveBeenLastCalledWith("p-8", { kind: "search", text: "Middle" });
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "" } });
  fireEvent.click(screen.getByRole("tab", { name: "Bookmarks" }));
  fireEvent.click(screen.getByRole("link", { name: /Middle/ }));
  expect(navigate).toHaveBeenLastCalledWith("p-8", undefined);
});

it("announces invalid source pages and accepts Arabic digits using the actual page identity", () => {
  const navigate = vi.fn();
  render(<LearningContents {...props} onNavigate={navigate} />);
  fireEvent.click(screen.getByText("Go to source page"));
  const field = screen.getByRole("textbox", { name: "Source page number" });
  fireEvent.change(field, { target: { value: "9" } });
  fireEvent.click(screen.getByRole("button", { name: "Go", exact: true }));
  expect(navigate).not.toHaveBeenCalled();
  expect(field).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByRole("alert")).toHaveTextContent("not in this edition");
  fireEvent.change(field, { target: { value: "١٨" } });
  expect(field).not.toHaveAttribute("aria-invalid");
  fireEvent.click(screen.getByRole("button", { name: "Go", exact: true }));
  expect(navigate).toHaveBeenLastCalledWith("p-18", { kind: "page" });
});

it("omits nonexistent, blank and duplicate index targets while retaining a real page fallback", () => {
  const navigate = vi.fn();
  const edition = {
    ...pack,
    units: pack.units.map((unit) => (unit.id === "p-8" ? { ...unit, nodes: [] } : unit)),
    contents: [
      ...pack.contents,
      { unitId: "p-999", title: "Missing" },
      { unitId: "p-4", title: "Introduction" },
      { unitId: "p-4", title: " " },
      { unitId: "p-8", title: "Printed title differs" },
    ],
  };
  render(<LearningContents {...props} pack={edition} onNavigate={navigate} />);
  expect(screen.queryByRole("link", { name: /Missing/ })).not.toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: /Introduction/ })).toHaveLength(1);
  fireEvent.click(screen.getByRole("link", { name: /Printed title differs/ }));
  expect(navigate).toHaveBeenLastCalledWith("p-8", { kind: "page" });
});

it("locates an exact source subheading without guessing a different heading", () => {
  const navigate = vi.fn();
  const edition = {
    ...pack,
    units: pack.units.map((unit) =>
      unit.id === "p-4" ? { ...unit, nodes: [{ tag: "h3", children: ["Introduction"] }] } : unit,
    ),
  };
  render(<LearningContents {...props} pack={edition} onNavigate={navigate} />);
  fireEvent.click(screen.getByRole("link", { name: /Introduction/ }));
  expect(navigate).toHaveBeenLastCalledWith("p-4", { kind: "heading", text: "Introduction" });
});

it("groups full Umrah by existing stages, opens the current stage and retains native nested links", () => {
  const edition = { ...pack, resourceId: "dalil-al-mutamir-full" as const };
  render(
    <LearningContents
      {...props}
      pack={edition}
      unitId="p-18"
      passageBookmarks={[
        { id: "stale", unitId: "p-999", title: "Unavailable saved section", preview: "Missing", sourcePage: 999 },
      ]}
    />,
  );
  const current = screen.getByRole("link", { current: "location" });
  expect(current.closest("details")).toHaveAttribute("open");
  expect(current.closest("ol")?.parentElement?.tagName).toBe("DETAILS");
  expect(current).toHaveTextContent("Current");
  expect(current.closest("details")?.querySelector(".learn-contents-group-count")).toHaveTextContent("2");
  fireEvent.click(screen.getByRole("tab", { name: "Bookmarks" }));
  expect(screen.queryByRole("link", { name: /Unavailable saved section/ })).not.toBeInTheDocument();
});

it("provides an accessible clear-search button that resets the query and restores focus", () => {
  const onSearchQueryChange = vi.fn();
  render(<LearningContents {...props} onSearchQueryChange={onSearchQueryChange} />);
  const field = screen.getByRole("searchbox");
  expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  fireEvent.change(field, { target: { value: "Middle" } });
  const clear = screen.getByRole("button", { name: "Clear search" });
  expect(clear).toBeInTheDocument();
  fireEvent.click(clear);
  expect(onSearchQueryChange).toHaveBeenLastCalledWith("");
  expect(field).toHaveValue("");
  expect(field).toHaveFocus();
  expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
});
