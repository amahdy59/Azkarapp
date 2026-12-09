import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QuranTranslationText } from "./QuranTranslationText";

describe("translation selection and manual scrolling", () => {
  it("preserves the source marker in non-selectable listening text", () => {
    render(
      <QuranTranslationText
        verses={[{ verseKey: "2:187", marker: "(187)", text: "Listening fixture" }]}
        activeVerseKey={null}
        pageNumber={29}
        follow={false}
        label="Listening translation"
      />,
    );
    expect(screen.getByText("(187)")).toHaveClass("audio-translation-marker");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it.each([
    ["en", "187"],
    ["ar", "187"],
  ] as const)(
    "uses English ayah digits with the %s interface and retains the full selection reference",
    (language, digits) => {
      const select = vi.fn();
      render(
        <QuranTranslationText
          verses={[{ verseKey: "2:187", marker: "(187)", text: "Translation fixture" }]}
          activeVerseKey="2:187"
          pageNumber={29}
          follow={false}
          label="Study translation"
          language={language}
          onSelectVerse={select}
          referenceLabel={(key) => `Select ayah ${key}`}
        />,
      );
      const badge = screen.getByRole("button", { name: "Select ayah 2:187" });
      expect(badge).toHaveClass("tafsir-page-reference");
      expect(badge).toHaveTextContent(digits);
      expect(badge).not.toHaveTextContent("2:");
      expect(badge).toHaveAttribute("aria-pressed", "true");
      fireEvent.click(badge);
      expect(select).toHaveBeenCalledWith("2:187");
    },
  );

  it("does not reveal the previous verse when pointer-down pauses following before a selection click", () => {
    const props = {
      verses: [
        { verseKey: "1:1", marker: "1", text: "First fixture" },
        { verseKey: "1:2", marker: "2", text: "Second fixture" },
      ],
      activeVerseKey: "1:1",
      pageNumber: 1,
      label: "Study translation",
      onSelectVerse: vi.fn(),
    };
    const { rerender } = render(<QuranTranslationText {...props} follow />);
    const region = screen.getByRole("region");
    region.scrollTop = 240;
    const previous = screen.getByText("First fixture").closest("p")!;
    vi.spyOn(region, "getBoundingClientRect").mockReturnValue({ top: 0, bottom: 100 } as DOMRect);
    vi.spyOn(previous, "getBoundingClientRect").mockReturnValue({ top: -200, bottom: -100 } as DOMRect);
    rerender(<QuranTranslationText {...props} follow={false} />);
    expect(region.scrollTop).toBe(240);
    const next = screen.getByText("Second fixture").closest("p")!;
    vi.spyOn(next, "getBoundingClientRect").mockReturnValue({ top: 150, bottom: 220 } as DOMRect);
    rerender(<QuranTranslationText {...props} follow={false} activeVerseKey="1:2" />);
    expect(region.scrollTop).toBe(390);
    region.scrollTop = 410;
    rerender(<QuranTranslationText {...props} follow={false} activeVerseKey="1:2" />);
    expect(region.scrollTop).toBe(410);
  });
});
