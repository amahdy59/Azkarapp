import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { LearningReaderOptionsContent } from "./LearningReaderOptionsContent";
import { learningEditions } from "../learning/catalogue";
import { DEFAULT_LEARNING_READER_PREFERENCES } from "../learning/learningState";

function options() {
  const editions = learningEditions("en").filter((edition) => edition.id === "dalil-al-mutamir");
  return {
    idPrefix: "test-book",
    language: "en" as const,
    direction: "ltr" as const,
    resource: editions.find((edition) => edition.language === "ar")!,
    editions,
    pack: null,
    textSize: "medium" as const,
    onTextSizeChange: vi.fn(),
    prefs: DEFAULT_LEARNING_READER_PREFERENCES,
    onUpdatePrefs: vi.fn(),
    onChangeLanguage: vi.fn(),
    downloadJob: null,
    onSaveOffline: vi.fn(),
    onCancelDownload: vi.fn(),
    pdf: { edition: "light" as const, setEdition: vi.fn(), phase: "idle" as const, download: vi.fn() },
    onGoToCover: vi.fn(),
  };
}

it("keeps existing supported reading groups separate from edition and file tools", () => {
  const props = options();
  render(<LearningReaderOptionsContent {...props} />);
  expect(screen.getByRole("tab", { name: "Reading" })).toHaveAttribute("aria-selected", "true");
  expect(
    screen
      .getAllByRole("group")
      .filter((group) => group.tagName === "FIELDSET")
      .map((group) => group.querySelector("legend")?.textContent),
  ).toEqual(["Book text size", "Line spacing", "Reading paper", "Reading view"]);
  expect(screen.getByRole("radio", { name: "App theme" })).toBeChecked();
  expect(screen.queryByText("Downloads & PDF", { exact: true })).not.toBeInTheDocument();
  fireEvent.keyDown(screen.getByRole("combobox", { name: "Book text size" }), { key: "Enter" });
  fireEvent.click(screen.getByRole("option", { name: "120%" }));
  expect(props.onUpdatePrefs).toHaveBeenLastCalledWith({ readerTextStep: 3 });
  fireEvent.click(screen.getByRole("radio", { name: "Warm paper" }));
  expect(props.onUpdatePrefs).toHaveBeenLastCalledWith({ readerTheme: "paper" });
  fireEvent.click(screen.getByRole("radio", { name: "Continuous scrolling" }));
  expect(props.onUpdatePrefs).toHaveBeenLastCalledWith({ readingMode: "continuous" });
});

it("retains explicit app text-size controls and all normalized override values", () => {
  const props = options();
  const { rerender } = render(<LearningReaderOptionsContent {...props} />);
  expect(screen.getByRole("combobox")).toHaveAttribute("data-selected-value", "0");
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
  expect(screen.getAllByRole("option")).toHaveLength(7);
  fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
  fireEvent.click(screen.getByText("Reading text size", { exact: true }));
  fireEvent.click(screen.getByRole("radio", { name: "Large" }));
  expect(props.onTextSizeChange).toHaveBeenCalledWith("large");
  rerender(<LearningReaderOptionsContent {...props} prefs={{ ...props.prefs, readerTextStep: 6 }} />);
  expect(screen.getByRole("combobox")).toHaveAttribute("data-selected-value", "6");
  expect(screen.queryByRole("radio", { name: "Large" })).not.toBeInTheDocument();
});

it("retains language, offline acquisition and PDF appearance behind the About tab", () => {
  const props = options();
  render(<LearningReaderOptionsContent {...props} />);
  fireEvent.click(screen.getByRole("tab", { name: "About this book" }));
  fireEvent.click(screen.getByRole("radio", { name: "English", exact: true }));
  expect(props.onChangeLanguage).toHaveBeenCalledWith("en");
  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  const files = screen.getByTestId("learning-file-tools");
  expect(files).not.toHaveAttribute("open");
  fireEvent.click(files.querySelector("summary")!);
  expect(screen.getByRole("button", { name: /Save.*offline/i })).toBeInTheDocument();
  expect(screen.getByText("Other PDF appearances")).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveClass("sr-only");
});

it("keeps visible reading-paper names aligned with accessible names, renders swatches, and formats Arabic percent", () => {
  const arProps = {
    ...options(),
    language: "ar" as const,
    direction: "rtl" as const,
  };
  const { rerender } = render(<LearningReaderOptionsContent {...options()} />);
  for (const label of ["App theme", "Light", "Warm paper", "Dark", "Midnight ink"]) {
    const radio = screen.getByRole("radio", { name: label });
    const tile = radio.closest("label")!;
    expect(tile).toHaveTextContent(label);
    expect(tile.querySelector(".learn-theme-swatch")).toBeInTheDocument();
  }
  rerender(<LearningReaderOptionsContent {...arProps} />);
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
  expect(screen.getByRole("option", { name: /١٢٠٪/ })).toBeInTheDocument();
});
