import { createRef } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { LearningReaderHeader } from "./LearningReaderHeader";
import { LearningContentsToggle } from "./LearningContentsToggle";

it("keeps book language independent of chrome and consolidates bookmark/settings in the header", () => {
  const onOptions = vi.fn();
  const onBookmark = vi.fn();
  render(
    <LearningReaderHeader
      language="en"
      bookLanguage="ar"
      title="الورد النبوي الصغير"
      ready
      bookmarked={false}
      onBack={vi.fn()}
      onBookmark={onBookmark}
      onOptions={onOptions}
    />,
  );
  expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute("lang", "ar");
  expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute("dir", "rtl");
  const options = screen.getByRole("button", { name: "Reading options" });
  fireEvent.click(options);
  expect(onOptions).toHaveBeenCalledWith(options);
  fireEvent.click(screen.getByRole("button", { name: "Bookmark this section" }));
  expect(onBookmark).toHaveBeenCalledOnce();
  expect(screen.getByRole("button", { name: "Back to Learn" })).toBeInTheDocument();
  expect(screen.getAllByRole("button")).toHaveLength(3);
  expect(screen.queryByRole("button", { name: "Contents & search" })).not.toBeInTheDocument();
  expect(screen.queryByText("Review copy")).not.toBeInTheDocument();
});

it("exposes saved bookmark state and disables it until reading is ready", () => {
  const props = {
    language: "en" as const,
    bookLanguage: "en" as const,
    title: "Book",
    ready: false,
    bookmarked: true,
    onBack: vi.fn(),
    onBookmark: vi.fn(),
    onOptions: vi.fn(),
  };
  const { rerender } = render(<LearningReaderHeader {...props} />);
  expect(screen.getByRole("button", { name: "Remove this bookmark" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Remove this bookmark" })).toHaveAttribute("aria-pressed", "true");
  rerender(<LearningReaderHeader {...props} ready />);
  expect(screen.getByRole("button", { name: "Remove this bookmark" })).toBeEnabled();
});

it("uses a labelled contents pill with dialog state and the real focus-return target", () => {
  const onToggle = vi.fn();
  const ref = createRef<HTMLButtonElement>();
  render(<LearningContentsToggle language="en" ready expanded buttonRef={ref} onToggle={onToggle} />);
  const toggle = screen.getByRole("button", { name: "Contents & search" });
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(toggle).toHaveAttribute("aria-haspopup", "dialog");
  expect(toggle).toHaveTextContent("Contents");
  expect(ref.current).toBe(toggle);
  fireEvent.click(toggle);
  expect(onToggle).toHaveBeenCalledWith(toggle);
});

it("keeps the contents action unavailable until a real book has loaded", () => {
  render(<LearningContentsToggle language="ar" ready={false} onToggle={vi.fn()} />);
  const toggle = screen.getByRole("button", { name: "الفهرس والبحث" });
  expect(toggle).toBeDisabled();
  expect(toggle).toHaveAttribute("aria-expanded", "false");
});
