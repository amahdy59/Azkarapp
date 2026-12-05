import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AyahInteractionSheet } from "./AyahInteractionSheet";
import { t } from "../i18n";
import { __resetQuranTranslationsCacheForTesting } from "../content/quranTranslations";
import { loadSurahWordMeanings } from "../content/quranWordMeanings";

describe("AyahInteractionSheet", () => {
  it("does not announce a saved bookmark when no bookmark owner is available", async () => {
    const user = userEvent.setup();
    render(
      <AyahInteractionSheet
        isOpen
        onClose={vi.fn()}
        verseKey="2:255"
        text="ٱللَّهُ"
        language="en"
        isBookmarked={false}
      />,
    );
    const bookmark = screen.getByRole("button", { name: "Bookmark ayah" });
    expect(bookmark).toBeDisabled();
    await user.click(bookmark);
    expect(screen.queryByText("Ayah bookmarked.")).not.toBeInTheDocument();
  });

  it("puts the emphasized image action before text sharing while keeping both available", () => {
    render(
      <AyahInteractionSheet
        isOpen
        onClose={vi.fn()}
        verseKey="2:255"
        text="ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ"
        language="en"
        isBookmarked={false}
        onBookmark={vi.fn()}
      />,
    );
    const image = screen.getByRole("button", { name: t("en", "reader.shareAyahImage"), exact: true });
    const text = screen.getByRole("button", { name: t("en", "reader.shareAyah"), exact: true });
    expect(image.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(image.style.backgroundColor).toBe("var(--primary)");
    expect(image.style.color).toBe("var(--primary-foreground)");
    expect(
      image.compareDocumentPosition(screen.getByTestId("ayah-sheet-text")) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(image).toBeEnabled();
    expect(text).toBeEnabled();
  });
  beforeEach(() => {
    __resetQuranTranslationsCacheForTesting();
  });
  afterEach(() => vi.restoreAllMocks());

  it("copies the supplied canonical Unicode text and toggles the verse bookmark", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const onBookmark = vi.fn();

    render(
      <AyahInteractionSheet
        isOpen
        onClose={vi.fn()}
        verseKey="2:255"
        text="ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ"
        language="en"
        isBookmarked={false}
        onBookmark={onBookmark}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Copy ayah" }));
    expect(writeText).toHaveBeenCalledWith("ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ");
    expect(screen.getByRole("status")).toHaveTextContent("Ayah copied to clipboard.");

    await user.click(screen.getByRole("button", { name: "Bookmark ayah" }));
    expect(onBookmark).toHaveBeenCalledOnce();
  });

  it("centers the ayah preview and keeps action icon-label pairs at logical start", () => {
    render(
      <AyahInteractionSheet
        isOpen
        onClose={vi.fn()}
        verseKey="2:255"
        text="ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ"
        language="ar"
        isBookmarked={false}
        onBookmark={vi.fn()}
      />,
    );

    const ayah = screen.getByTestId("ayah-sheet-text");
    expect(ayah).toHaveClass("text-center");
    expect(ayah).not.toHaveClass("text-end");

    const copy = screen.getByRole("button", { name: "نسخ الآية" });
    expect(copy).toHaveClass("justify-start");
    expect(copy.firstElementChild).toHaveClass("rounded-full");
  });

  it("disables text actions until canonical text has loaded", () => {
    render(
      <AyahInteractionSheet
        isOpen
        onClose={vi.fn()}
        verseKey="2:255"
        text={null}
        language="en"
        isBookmarked={false}
        onBookmark={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Copy ayah" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Share ayah" })).toBeDisabled();
    expect(screen.getByText("Preparing the canonical Quran text…")).toBeInTheDocument();
  });

  it("renders word meanings when available for the verse", async () => {
    render(
      <AyahInteractionSheet
        isOpen
        onClose={vi.fn()}
        verseKey="2:255"
        text="ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌۭ وَلَا نَوْمٌۭ"
        language="ar"
        isBookmarked={false}
        onBookmark={vi.fn()}
      />,
    );

    // Await the actual shared data boundary instead of racing the default DOM polling deadline.
    await act(async () => {
      await loadSurahWordMeanings(2);
    });
    expect(screen.getByTestId("ayah-meanings-container")).toBeInTheDocument();
    expect(screen.getByText(t("ar", "reader.wordMeaningsTitle"))).toBeInTheDocument();
  });

  it("renders English translation when available and copies both Arabic and English", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

    vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      if (String(url).includes("2.json")) {
        return {
          ok: true,
          json: async () => ({
            "255": "Allah - there is no deity except Him, the Ever-Living, the Sustainer of all existence.",
          }),
        } as Response;
      }
      return { ok: false } as Response;
    });

    render(
      <AyahInteractionSheet
        isOpen
        onClose={vi.fn()}
        verseKey="2:255"
        text="ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ"
        language="en"
        isBookmarked={false}
        onBookmark={vi.fn()}
      />,
    );

    const translation = await screen.findByTestId("ayah-sheet-translation");
    expect(translation).toHaveTextContent(
      "Allah - there is no deity except Him, the Ever-Living, the Sustainer of all existence.",
    );

    await user.click(screen.getByRole("button", { name: "Copy ayah" }));
    expect(writeText).toHaveBeenCalledWith(
      "ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ\n\nAllah - there is no deity except Him, the Ever-Living, the Sustainer of all existence.\n— Saheeh International",
    );
  });
});
