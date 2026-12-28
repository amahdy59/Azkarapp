import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ReaderScreen } from "./ReaderScreen";
import { getAzkarForMode } from "../content/azkar";
import { COMPREHENSIVE_DUAS } from "../content/comprehensiveDuas";

const props = {
  catId: "morning" as const,
  idx: 0,
  routineMode: "complete" as const,
  isArabic: false,
  direction: "ltr" as const,
  themeMode: "midnight" as const,
  isDone: false,
  collectionCompletedCount: 0,
  hapticFeedback: false,
  reduceMotion: true,
  showTranslation: false,
  showTransliteration: false,
  textSize: "medium" as const,
  onTextSizeChange: vi.fn(),
  savedZikrIds: new Set<string>(),
  onBack: vi.fn(),
  onComplete: vi.fn(),
  onAdvance: vi.fn(),
  onNext: vi.fn(),
  onPrev: vi.fn(),
  onToggleSaved: vi.fn(),
  audioAvailable: false,
};

it("renders the remembered meaning outside the text viewport and switches without counting", () => {
  const onChange = vi.fn();
  const { rerender } = render(<ReaderScreen {...props} readerMeaningOnly onReaderMeaningOnlyChange={onChange} />);
  expect(screen.getByTestId("reader-main-translation")).toHaveTextContent(
    getAzkarForMode("morning", "complete")[0].translation,
  );
  const button = screen.getByRole("button", { name: "Show Arabic" });
  const region = screen.getByRole("region", { name: "Zikr reading text" });
  expect(region).not.toContainElement(button);
  expect(button).toHaveAttribute("aria-controls", region.id);
  const count = screen.getByTestId("counter-surface").getAttribute("aria-label");
  region.scrollTop = 100;
  fireEvent.click(button);
  expect(onChange).toHaveBeenCalledWith(false);
  expect(region.scrollTop).toBe(0);
  expect(props.onComplete).not.toHaveBeenCalled();
  expect(screen.getByTestId("counter-surface")).toHaveAttribute("aria-label", count);
  rerender(<ReaderScreen {...props} readerMeaningOnly={false} onReaderMeaningOnlyChange={onChange} />);
  expect(screen.queryByTestId("reader-main-translation")).not.toBeInTheDocument();
  expect(screen.getByTestId("zikr-text")).toBeVisible();
});

it("falls back to original text without erasing the preference when a translation is unavailable", () => {
  const item = { ...getAzkarForMode("morning", "complete")[0], translation: "" };
  const onChange = vi.fn();
  render(<ReaderScreen {...props} azkarList={[item]} readerMeaningOnly onReaderMeaningOnlyChange={onChange} />);
  expect(screen.queryByTestId("reader-language-toggle")).not.toBeInTheDocument();
  expect(screen.queryByTestId("reader-main-translation")).not.toBeInTheDocument();
  expect(screen.getByTestId("zikr-text")).toHaveTextContent(item.arabicText);
  expect(onChange).not.toHaveBeenCalled();
});

it("places supporting benefit after the main zikr", () => {
  render(<ReaderScreen {...props} />);
  const text = screen.getByTestId("zikr-text");
  const benefit = screen.getByTestId("reader-inline-benefit");
  expect(text.compareDocumentPosition(benefit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(benefit).toHaveClass("rounded-2xl", "text-center");
  expect(benefit.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
});

it("keeps Quran word help without a duplicate meaning list", () => {
  const item = getAzkarForMode("before_sleep", "complete").find(
    (entry) => entry.isSurah && entry.canonicalKey.startsWith("quran-109"),
  )!;
  expect(item).toBeDefined();
  render(<ReaderScreen {...props} azkarList={[item]} />);
  expect(screen.queryByTestId("inline-difficult-words")).not.toBeInTheDocument();
  const benefit = screen.getByTestId("reader-inline-benefit");
  const passage = screen.getByTestId("canonical-surah-passage");
  expect(passage.compareDocumentPosition(benefit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(benefit).toHaveTextContent(item.benefit);
});

it("renders existing word definitions in compact pills below the Arabic benefit", () => {
  const item = COMPREHENSIVE_DUAS.find((entry) => entry.id === "friday-dua-02")!;
  render(<ReaderScreen {...props} isArabic direction="rtl" azkarList={[item]} />);
  const benefit = screen.getByTestId("reader-inline-benefit");
  const meanings = screen.getByTestId("inline-difficult-words");
  expect(benefit).toHaveTextContent("سيد الاستغفار");
  expect(benefit).not.toHaveTextContent("عهدك");
  expect(benefit.compareDocumentPosition(meanings) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(meanings.querySelectorAll('[role="listitem"]')).toHaveLength(3);
  expect(meanings).toHaveTextContent("أبوء");
  expect(meanings).toHaveTextContent("أُقر وأعترف.");
  expect(meanings.querySelector("button, details")).toBeNull();
});

it("keeps supporting benefits visible below meaning-only reading", () => {
  render(<ReaderScreen {...props} readerMeaningOnly />);
  const translation = screen.getByTestId("reader-main-translation");
  const benefit = screen.getByTestId("reader-inline-benefit");
  expect(translation.compareDocumentPosition(benefit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

it("translates definition pills and aligns support to the English reading direction", () => {
  const item = COMPREHENSIVE_DUAS.find((entry) => entry.id === "friday-dua-01")!;
  render(<ReaderScreen {...props} azkarList={[item]} readerMeaningOnly />);
  const meanings = screen.getByTestId("inline-difficult-words");
  expect(meanings).toHaveTextContent("Send blessings upon Muhammad");
  expect(meanings).toHaveTextContent("Bestow lasting goodness and increase it.");
  expect(meanings).not.toHaveTextContent("بارك");
  expect(meanings).toHaveAttribute("dir", "ltr");
  expect(meanings.querySelector('[role="list"]')).toHaveClass("justify-center");
  expect(screen.getByTestId("reader-inline-benefit")).toHaveClass("text-center");
});
