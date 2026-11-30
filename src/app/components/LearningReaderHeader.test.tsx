import { createRef } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { LearningReaderHeader } from "./LearningReaderHeader";

it("keeps book language independent of English chrome and names the consolidated actions", () => {
  const onOptions = vi.fn();
  render(
    <LearningReaderHeader
      language="en"
      bookLanguage="ar"
      title="الورد النبوي الصغير"
      ready
      hasReview
      wide={false}
      contentsExpanded
      contentsRef={createRef()}
      onBack={vi.fn()}
      onContents={vi.fn()}
      onOptions={onOptions}
    />,
  );
  expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute("lang", "ar");
  expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute("dir", "rtl");
  const options = screen.getByRole("button", { name: "Reading options" });
  fireEvent.click(options);
  expect(onOptions).toHaveBeenCalledWith(options);
  expect(screen.getByText("Review copy")).toBeVisible();
  expect(screen.getByRole("button", { name: "Back to Learn" })).toBeInTheDocument();
  expect(screen.getAllByRole("button")).toHaveLength(3);
  expect(screen.getByRole("button", { name: "Contents & search" })).toHaveAttribute("aria-haspopup", "dialog");
  expect(screen.getByRole("button", { name: "Contents & search" })).toHaveTextContent("");
});

it("exposes desktop panel state and disables contents until text is ready", () => {
  render(
    <LearningReaderHeader
      language="ar"
      bookLanguage="ar"
      title="كتاب"
      ready={false}
      hasReview={false}
      wide
      contentsExpanded={false}
      contentsRef={createRef()}
      onBack={vi.fn()}
      onContents={vi.fn()}
      onOptions={vi.fn()}
    />,
  );
  const contents = screen.getByRole("button", { name: "توسيع الفهرس" });
  expect(contents).toBeDisabled();
  expect(contents).toHaveAttribute("aria-expanded", "false");
  expect(contents).not.toHaveAttribute("aria-haspopup");
  expect(screen.queryByText("مراجعة", { exact: true })).not.toBeInTheDocument();
});

it("names the expanded icon action and sends its real focus-return target", () => {
  const onContents = vi.fn();
  render(
    <LearningReaderHeader
      language="en"
      bookLanguage="ar"
      title="Book"
      ready
      hasReview={false}
      wide
      contentsExpanded
      contentsRef={createRef()}
      onBack={vi.fn()}
      onContents={onContents}
      onOptions={vi.fn()}
    />,
  );
  const toggle = screen.getByRole("button", { name: "Collapse contents" });
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(toggle).toHaveAttribute("title", "Collapse contents");
  expect(toggle).toHaveTextContent("");
  fireEvent.click(toggle);
  expect(onContents).toHaveBeenCalledWith(toggle);
});
