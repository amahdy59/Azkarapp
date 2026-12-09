import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor, within, act } from "@testing-library/react";
import { MushafNavigationModal } from "./MushafNavigationModal";
import * as ayahDestinations from "../content/mushafAyahDestination";
import { JUZS, getHizbsForJuz, getSurahMeta } from "../content/surahInfo";

import { formatNumerals } from "../formatting";
import { t } from "../i18n";

describe("MushafNavigationModal", () => {
  it("cancels a pending ayah lookup when customizing and restores a usable lookup after Cancel", async () => {
    let finish!: (page: number) => void;
    let signal!: AbortSignal;
    const lookup = vi
      .spyOn(ayahDestinations, "resolveMushafAyahPage")
      .mockImplementation((_surah, _ayah, requestSignal) => {
        signal = requestSignal;
        return new Promise<number>((resolve) => {
          finish = resolve;
        });
      });
    const navigate = vi.fn();
    try {
      render(
        <MushafNavigationModal
          isOpen
          initialTab="jump"
          currentPage={385}
          language="en"
          direction="ltr"
          onClose={vi.fn()}
          onSelectPage={navigate}
        />,
      );
      const openLookup = () => {
        const details = screen.getByText("Surah and ayah").closest("details")!;
        details.open = true;
        fireEvent(details, new Event("toggle", { bubbles: true }));
      };
      openLookup();
      const ayah = screen.getByRole("textbox", { name: "Ayah number" });
      fireEvent.change(ayah, { target: { value: "1" } });
      fireEvent.submit(ayah.closest("form")!);
      expect(screen.getByRole("button", { name: "Find ayah" })).toBeDisabled();
      fireEvent.click(screen.getByRole("button", { name: "Customize", exact: true }));
      expect(signal.aborted).toBe(true);
      fireEvent.click(screen.getByRole("button", { name: "Cancel", exact: true }));
      openLookup();
      expect(screen.getByRole("button", { name: "Find ayah" })).toBeEnabled();
      await act(async () => finish(1));
      expect(navigate).not.toHaveBeenCalled();
      expect(screen.getByRole("button", { name: "Go", exact: true })).toBeDisabled();
    } finally {
      lookup.mockRestore();
    }
  });
  it("groups 17 default destinations and previews page positions without moving reading", () => {
    const navigate = vi.fn();
    const close = vi.fn();
    render(
      <MushafNavigationModal
        isOpen
        initialTab="jump"
        currentPage={385}
        language="en"
        direction="ltr"
        onClose={close}
        onSelectPage={navigate}
      />,
    );
    expect(document.querySelectorAll("[data-quick-destination]")).toHaveLength(17);
    fireEvent.click(screen.getByRole("button", { name: "Middle · 50%" }));
    expect(navigate).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Middle · 50%" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Go", exact: true }));
    expect(navigate).toHaveBeenCalledExactlyOnceWith(303);
  });
  it("keeps shortcut edits staged, supports cancellation and saves reordered identities only", async () => {
    const save = vi.fn();
    const navigate = vi.fn();
    const close = vi.fn();
    render(
      <MushafNavigationModal
        isOpen
        initialTab="jump"
        currentPage={385}
        language="en"
        direction="ltr"
        onClose={close}
        onSelectPage={navigate}
        onSaveQuickShortcuts={save}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Customize", exact: true }));
    expect(screen.getAllByRole("checkbox").filter((item) => (item as HTMLInputElement).checked)).toHaveLength(5);
    fireEvent.click(screen.getByRole("checkbox", { name: "Al-Fatihah" }));
    fireEvent.keyDown(document, { key: "Escape" });
    // Native Radix keyboard recovery is exercised by browser tests; explicit Cancel is native here.
    if (screen.queryByRole("button", { name: "Cancel", exact: true }))
      fireEvent.click(screen.getByRole("button", { name: "Cancel", exact: true }));
    expect(save).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Customize", exact: true }));
    fireEvent.click(screen.getByText("Shortcut order", { selector: "summary" }));
    fireEvent.click(screen.getByRole("button", { name: "Move Al-Baqarah earlier" }));
    fireEvent.click(screen.getByRole("button", { name: "Save shortcuts" }));
    expect(save).toHaveBeenCalledExactlyOnceWith(["surah:2", "surah:1", "surah:18", "surah:36", "surah:67", "juz:30"]);
    expect(navigate).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByRole("button", { name: "Customize", exact: true })).toHaveFocus());
  });
  it("preserves a pinned surah's identity when several surahs share page 604", () => {
    const select = vi.fn(),
      navigate = vi.fn();
    render(
      <MushafNavigationModal
        isOpen
        initialTab="jump"
        currentPage={1}
        language="en"
        direction="ltr"
        onClose={vi.fn()}
        onSelectPage={navigate}
        onSelectSurah={select}
        quickShortcuts={["surah:114"]}
      />,
    );
    fireEvent.click(
      within(screen.getByRole("region", { name: "My shortcuts" })).getByRole("button", { name: "An-Nas" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Go", exact: true }));
    expect(select).toHaveBeenCalledExactlyOnceWith(114);
    expect(navigate).toHaveBeenCalledExactlyOnceWith(604);
  });
  it.each(["light", "dark", "midnight", "oled"] as const)(
    "projects the resolved %s reading palette into its protected portal",
    (theme) => {
      render(
        <MushafNavigationModal
          isOpen
          theme={theme}
          currentPage={385}
          onClose={vi.fn()}
          onSelectPage={vi.fn()}
          language="ar"
          direction="rtl"
        />,
      );
      expect(screen.getByRole("dialog")).toHaveClass(`theme-${theme}`);
      expect(screen.getByRole("dialog")).toHaveAttribute("data-mushaf-index-theme", theme);
      expect(screen.getByRole("dialog")).toHaveAttribute("data-dropdown-surface");
      expect(screen.getByRole("tablist")).toHaveClass("choice-pill--tonal");
    },
  );
  it("carries the same explicit reading palette into the inline phone index", () => {
    render(
      <MushafNavigationModal
        isOpen
        inline
        theme="light"
        currentPage={385}
        onClose={vi.fn()}
        onSelectPage={vi.fn()}
        language="en"
        direction="ltr"
      />,
    );
    expect(screen.getByTestId("mushaf-index-inline")).toHaveClass("theme-light");
    expect(screen.getByTestId("mushaf-index-inline")).toHaveAttribute("data-mushaf-index-theme", "light");
    expect(screen.getByRole("heading", { name: "Holy Quran Index" })).toBeInTheDocument();
  });
  it("updates the reading palette without resetting the Juz preview or navigating", () => {
    const navigate = vi.fn();
    const close = vi.fn();
    const props = {
      isOpen: true,
      currentPage: 385,
      onClose: close,
      onSelectPage: navigate,
      language: "en" as const,
      direction: "ltr" as const,
      initialTab: "juzs" as const,
    };
    const { rerender } = render(<MushafNavigationModal {...props} theme="dark" />);
    fireEvent.click(screen.getByRole("button", { name: "Juz 21 · 21", exact: true }));
    rerender(<MushafNavigationModal {...props} theme="light" />);
    expect(screen.getByRole("dialog")).toHaveClass("theme-light");
    expect(screen.getByRole("dialog")).not.toHaveClass("theme-dark");
    expect(screen.getByRole("button", { name: "Juz 21 · 21", exact: true })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Juz 20 · 20 · Reading location", exact: true })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(navigate).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
  });
  it.each(["ar", "en"] as const)("prefills page entry with the interface's numeral style in %s", (language) => {
    render(
      <MushafNavigationModal
        isOpen
        onClose={vi.fn()}
        currentPage={385}
        onSelectPage={vi.fn()}
        language={language}
        direction={language === "ar" ? "rtl" : "ltr"}
        initialTab="jump"
      />,
    );
    expect(screen.getByRole("textbox")).toHaveValue(language === "ar" ? "٣٨٥" : "385");
  });
  it("seeds the selected footer page without changing reading until the jump is submitted", () => {
    const select = vi.fn();
    render(
      <MushafNavigationModal
        isOpen
        onClose={vi.fn()}
        currentPage={561}
        initialTab="jump"
        initialJumpPage={562}
        onSelectPage={select}
        language="en"
        direction="ltr"
      />,
    );
    expect(screen.getByRole("textbox", { name: /Enter page/ })).toHaveValue("562");
    expect(select).not.toHaveBeenCalled();
    fireEvent.submit(screen.getByRole("textbox", { name: /Enter page/ }).closest("form")!);
    expect(select).toHaveBeenCalledExactlyOnceWith(562);
  });
  it.each(["ar", "en"] as const)(
    "keeps focused index Home/End local without intercepting child controls in %s",
    (language) => {
      render(
        <MushafNavigationModal
          isOpen
          onClose={vi.fn()}
          currentPage={42}
          onSelectPage={vi.fn()}
          language={language}
          direction={language === "ar" ? "rtl" : "ltr"}
        />,
      );
      const panel = screen.getByRole("tabpanel");
      Object.defineProperty(panel, "scrollHeight", { configurable: true, value: 2000 });
      panel.focus();
      expect(fireEvent.keyDown(panel, { key: "End" })).toBe(false);
      expect(panel.scrollTop).toBe(2000);
      expect(fireEvent.keyDown(panel, { key: "Home" })).toBe(false);
      expect(panel.scrollTop).toBe(0);
      for (const modifier of ["altKey", "ctrlKey", "metaKey", "shiftKey"]) {
        expect(fireEvent.keyDown(panel, { key: "End", [modifier]: true })).toBe(true);
        expect(panel.scrollTop).toBe(0);
      }
      const child = panel.querySelector("button")!;
      expect(fireEvent.keyDown(child, { key: "End" })).toBe(true);
      expect(panel.scrollTop).toBe(0);
      expect(child).toHaveAttribute("type", "button");
    },
  );

  it.each([112, 113, 114])("preserves surah %s when multiple surahs share page 604", (surah) => {
    const onSelectSurah = vi.fn();
    const onSelectPage = vi.fn();
    render(
      <MushafNavigationModal
        isOpen
        onClose={vi.fn()}
        currentPage={604}
        selectedSurah={surah}
        onSelectSurah={onSelectSurah}
        onSelectPage={onSelectPage}
        language="ar"
        direction="rtl"
      />,
    );
    const button = screen.getByText(getSurahMeta(surah)!.nameArabic).closest("button")!;
    expect(button).toHaveAttribute("aria-current", "true");
    fireEvent.click(button);
    expect(onSelectSurah).toHaveBeenCalledExactlyOnceWith(surah);
    expect(onSelectPage).toHaveBeenCalledExactlyOnceWith(604);
  });
  it("renders tabs and surah list when opened", () => {
    const handleSelectPage = vi.fn();
    const handleClose = vi.fn();

    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={handleClose}
        currentPage={1}
        onSelectPage={handleSelectPage}
        language="ar"
        direction="rtl"
        bookmarks={[1, 293]}
      />,
    );

    expect(screen.getByRole("heading", { name: "فهرس المصحف الشريف" })).toBeInTheDocument();
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAccessibleName("فهرس المصحف الشريف");
    expect(document.getElementById(dialog.getAttribute("aria-labelledby")!)).toHaveTextContent("فهرس المصحف الشريف");
    expect(screen.getByText("السور")).toBeInTheDocument();
    expect(screen.getByText("الأجزاء")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "انتقال" })).toBeInTheDocument();
    expect(screen.getByText("العلامات")).toBeInTheDocument();

    // Verify first surah
    expect(screen.getByText("الفاتحة")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /السور/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveAccessibleName(/السور/);
  });

  it("navigates to and highlights a bookmarked verse", () => {
    const handleSelectPage = vi.fn();
    const handleSelectVerseBookmark = vi.fn();
    const handleClose = vi.fn();
    const bookmark = { verseKey: "2:255", page: 42 };

    render(
      <MushafNavigationModal
        isOpen
        onClose={handleClose}
        currentPage={1}
        onSelectPage={handleSelectPage}
        onSelectVerseBookmark={handleSelectVerseBookmark}
        language="en"
        direction="ltr"
        verseBookmarks={[bookmark]}
      />,
    );

    fireEvent.click(screen.getByRole("tab", { name: /Bookmarks/ }));
    fireEvent.click(screen.getByRole("button", { name: /Al-Baqarah.*255/ }));

    expect(handleSelectVerseBookmark).toHaveBeenCalledWith(bookmark);
    expect(handleSelectPage).toHaveBeenCalledWith(42);
    expect(handleClose).toHaveBeenCalled();
  });

  it("filters surahs by search query", () => {
    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={vi.fn()}
        currentPage={1}
        onSelectPage={vi.fn()}
        language="ar"
        direction="rtl"
      />,
    );

    const searchInput = screen.getByPlaceholderText("ابحث عن سورة بالاسم أو الرقم...");
    fireEvent.change(searchInput, { target: { value: "الكهف" } });

    expect(screen.getByText("الكهف")).toBeInTheDocument();
    expect(screen.queryByText("الفاتحة")).not.toBeInTheDocument();
  });

  it("selects a surah and navigates to its starting page", () => {
    const handleSelectPage = vi.fn();
    const handleClose = vi.fn();

    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={handleClose}
        currentPage={1}
        onSelectPage={handleSelectPage}
        language="ar"
        direction="rtl"
      />,
    );

    const fatihahBtn = screen.getByText("الفاتحة").closest("button");
    expect(fatihahBtn).toBeInTheDocument();
    fireEvent.click(fatihahBtn!);

    expect(handleSelectPage).toHaveBeenCalledWith(1);
    expect(handleClose).toHaveBeenCalled();
  });

  it("switches to Ajza tab and allows jumping to a Juz", () => {
    const handleSelectPage = vi.fn();
    const handleClose = vi.fn();

    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={handleClose}
        currentPage={1}
        onSelectPage={handleSelectPage}
        language="ar"
        direction="rtl"
      />,
    );

    const juzTabBtn = screen.getByText("الأجزاء");
    fireEvent.click(juzTabBtn);

    const juz30Btn = screen.getByRole("button", { name: "الجزء الثلاثون · ٣٠", exact: true });
    expect(juz30Btn).toBeInTheDocument();
    fireEvent.click(juz30Btn!);
    expect(handleSelectPage).not.toHaveBeenCalled();
    expect(handleClose).not.toHaveBeenCalled();
    expect(juz30Btn).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "الانتقال إلى الجزء ٣٠" }));
    expect(handleSelectPage).toHaveBeenCalledExactlyOnceWith(582);
    expect(handleClose).toHaveBeenCalled();
  });

  it("renders bookmarks and allows jumping to a bookmarked page", () => {
    const handleSelectPage = vi.fn();
    const handleClose = vi.fn();

    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={handleClose}
        currentPage={1}
        onSelectPage={handleSelectPage}
        language="ar"
        direction="rtl"
        bookmarks={[293]}
      />,
    );

    const bookmarksTabBtn = screen.getByText("العلامات");
    fireEvent.click(bookmarksTabBtn);

    const bookmarkBtn = screen.getByText("صفحة ٢٩٣").closest("button");
    expect(bookmarkBtn).toBeInTheDocument();
    fireEvent.click(bookmarkBtn!);

    expect(handleSelectPage).toHaveBeenCalledWith(293);
    expect(handleClose).toHaveBeenCalled();
  });

  it("allows selecting a page number directly from the Page tab grid using multiples of 15", () => {
    const handleSelectPage = vi.fn();
    const handleClose = vi.fn();

    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={handleClose}
        currentPage={562}
        onSelectPage={handleSelectPage}
        language="ar"
        direction="rtl"
        initialTab="jump"
      />,
    );

    // Keep shortcuts alongside the exact current page.
    const page1Btn = screen.getByRole("button", { name: "١" });
    const page15Btn = screen.getByRole("button", { name: "١٥" });
    const page570Btn = screen.getByRole("button", { name: "٥٧٠" });
    const page604Btn = screen.getByRole("button", { name: "٦٠٤" });

    expect(page1Btn).toBeInTheDocument();
    expect(page15Btn).toBeInTheDocument();
    expect(page570Btn).toBeInTheDocument();
    expect(page604Btn).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "٥٦٢" })).toHaveAttribute("aria-current", "page");

    // Verify 565 is no longer in the grid (which was multiples of 5), but 570 is
    expect(screen.queryByRole("button", { name: "٥٦٥" })).not.toBeInTheDocument();

    fireEvent.click(page570Btn);
    expect(handleSelectPage).toHaveBeenCalledWith(570);
    expect(handleClose).toHaveBeenCalled();
  });

  it.each([1, 9, 562, 604])("marks exact page %i in the English page grid without duplicate buttons", (currentPage) => {
    render(
      <MushafNavigationModal
        isOpen
        onClose={vi.fn()}
        currentPage={currentPage}
        onSelectPage={vi.fn()}
        language="en"
        direction="ltr"
        initialTab="jump"
      />,
    );
    expect(screen.getAllByRole("button", { name: String(currentPage), exact: true })).toHaveLength(1);
    expect(screen.getByRole("button", { name: String(currentPage), exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("scales quick jump step when viewing a constrained pageRange", () => {
    const handleSelectPage = vi.fn();
    const handleClose = vi.fn();

    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={handleClose}
        currentPage={10}
        onSelectPage={handleSelectPage}
        language="ar"
        direction="rtl"
        initialTab="jump"
        pageRange={{ first: 2, last: 49 }}
      />,
    );

    // For a 48-page surah, step scales down to 5: 2, 5, 10, ..., 45, 49
    expect(screen.getByRole("button", { name: "٢" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "٥" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "٤٩" })).toBeInTheDocument();
  });

  it("renders responsive surah results with compact page tags", () => {
    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={vi.fn()}
        currentPage={1}
        onSelectPage={vi.fn()}
        language="ar"
        direction="rtl"
      />,
    );

    const fatihahBtn = screen.getByText("الفاتحة").closest("button");
    expect(fatihahBtn).toBeInTheDocument();
    expect(fatihahBtn?.parentElement).toHaveClass("mushaf-index-surahs");
    // Verify compact page tag
    expect(screen.getByText("ص ١")).toBeInTheDocument();
    expect(screen.getByText("ص ٢")).toBeInTheDocument();
  });

  it("expands current juz by default, displays hizbs/quarters and navigates to quarter page", () => {
    const handleSelectPage = vi.fn();
    const handleClose = vi.fn();

    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={handleClose}
        currentPage={1} // Juz 1
        onSelectPage={handleSelectPage}
        language="ar"
        direction="rtl"
        initialTab="juzs"
      />,
    );

    // Juz 1 is active and expanded by default
    expect(screen.getByText("الحزب ١")).toBeInTheDocument();
    expect(screen.getByText("الحزب ٢")).toBeInTheDocument();

    // Quarters within Hizb 1 (pages 1, 5, 7, 9) include their first words
    expect(screen.getByText("الحمد لله")).toBeInTheDocument();
    expect(screen.getByText("إِنَّ اللَّهَ")).toBeInTheDocument();
    expect(screen.getByTitle(/الربع ١.*الحمد لله.*صفحة ١/)).toBeInTheDocument();
    const q2Btn = screen.getByTitle(/الربع ٢.*إِنَّ اللَّهَ.*صفحة ٥/);
    expect(q2Btn).toBeInTheDocument();

    // Clicking a quarter jumps to its page and closes modal
    fireEvent.click(q2Btn);
    expect(handleSelectPage).toHaveBeenCalledWith(5);
    expect(handleClose).toHaveBeenCalled();
  });

  it("keeps current reading distinct from a different preview and dismisses without navigation", () => {
    const navigate = vi.fn();
    const close = vi.fn();
    render(
      <MushafNavigationModal
        isOpen
        onClose={close}
        currentPage={385}
        onSelectPage={navigate}
        language="en"
        direction="ltr"
        initialTab="juzs"
      />,
    );
    const current = screen.getByRole("button", { name: "Juz 20 · 20 · Reading location" });
    const preview = screen.getByRole("button", { name: "Juz 21 · 21", exact: true });
    expect(current).toHaveAttribute("aria-current", "true");
    expect(current).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(preview);
    expect(current).toHaveAttribute("aria-current", "true");
    expect(current).toHaveAttribute("aria-pressed", "false");
    expect(preview).toHaveAttribute("aria-pressed", "true");
    expect(preview).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("heading", { name: "Juz 21" })).toBeVisible();
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Close", exact: true }));
    expect(close).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("exposes every juz in canonical order and every selected quarter with unchanged words/pages", () => {
    render(
      <MushafNavigationModal
        isOpen
        onClose={vi.fn()}
        currentPage={385}
        onSelectPage={vi.fn()}
        language="ar"
        direction="rtl"
        initialTab="juzs"
      />,
    );
    const choices = [...document.querySelectorAll(".mushaf-juz-choice")];
    expect(choices).toHaveLength(30);
    expect(choices.map((node) => node.querySelector(".mushaf-juz-number")?.textContent)).toEqual(
      JUZS.map((juz) => formatNumerals(juz.number, "ar")),
    );
    for (const juz of JUZS) {
      fireEvent.click(choices[juz.number - 1]!);
      const quarters = getHizbsForJuz(juz.number).flatMap((hizb) => hizb.quarters);
      expect(document.querySelectorAll(".mushaf-quarter")).toHaveLength(8);
      for (const quarter of quarters) {
        const title = `${t("ar", "mushaf.quarterLabel", { number: formatNumerals(quarter.quarterNumber, "ar") })} - ${quarter.firstWord} - ${t("ar", "mushaf.pageLabel", { page: formatNumerals(quarter.startPage, "ar") })}`;
        expect(screen.getByTitle(title)).toHaveTextContent(quarter.firstWord);
      }
    }
  });

  it.each(["385", "٣٨٥", "۳۸۵", " ٣٨٥ "])("accepts a complete localized page number %s", (value) => {
    const navigate = vi.fn();
    render(
      <MushafNavigationModal
        isOpen
        onClose={vi.fn()}
        currentPage={1}
        onSelectPage={navigate}
        language="en"
        direction="ltr"
        initialTab="jump"
      />,
    );
    const input = screen.getByRole("textbox", { name: /Enter page/ });
    fireEvent.change(input, { target: { value } });
    fireEvent.submit(input.closest("form")!);
    expect(navigate).toHaveBeenCalledExactlyOnceWith(385);
  });

  it.each(["", "0", "605", "-1", "3.5", "3e2", "42oops", "NaN"])(
    "rejects invalid page %s with an associated error and no navigation",
    (value) => {
      const navigate = vi.fn();
      const close = vi.fn();
      render(
        <MushafNavigationModal
          isOpen
          onClose={close}
          currentPage={42}
          onSelectPage={navigate}
          language="en"
          direction="ltr"
          initialTab="jump"
        />,
      );
      const input = screen.getByRole("textbox", { name: /Enter page/ });
      fireEvent.change(input, { target: { value } });
      fireEvent.submit(input.closest("form")!);
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(input).toHaveAttribute("aria-describedby", screen.getByRole("alert").id);
      expect(navigate).not.toHaveBeenCalled();
      expect(close).not.toHaveBeenCalled();
    },
  );

  it.each(["٢٨", "۲۸"])("searches localized surah numbers %s and recovers from empty results", (query) => {
    render(
      <MushafNavigationModal
        isOpen
        onClose={vi.fn()}
        currentPage={385}
        onSelectPage={vi.fn()}
        language="en"
        direction="ltr"
      />,
    );
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: query } });
    expect(document.querySelectorAll(".mushaf-index-surah")).toHaveLength(1);
    expect(screen.getByText("Al-Qasas")).toBeVisible();
    fireEvent.change(search, { target: { value: "nonexistent" } });
    expect(screen.getByText(/No matching surahs/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Clear", exact: true }));
    expect(search).toHaveFocus();
    expect(document.querySelectorAll(".mushaf-index-surah")).toHaveLength(114);
  });

  it("navigates directly to the selected Hizb without moving during preview", () => {
    const navigate = vi.fn();
    const close = vi.fn();
    render(
      <MushafNavigationModal
        isOpen
        onClose={close}
        currentPage={385}
        onSelectPage={navigate}
        language="en"
        direction="ltr"
        initialTab="juzs"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Juz 21 · 21", exact: true }));
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Hizb 42/ }));
    expect(navigate).toHaveBeenCalledExactlyOnceWith(413);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("restores each tab scroll position within the open index", async () => {
    render(
      <MushafNavigationModal
        isOpen
        onClose={vi.fn()}
        currentPage={385}
        onSelectPage={vi.fn()}
        language="en"
        direction="ltr"
      />,
    );
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const panel = screen.getByRole("tabpanel");
    panel.scrollTop = 320;
    fireEvent.click(screen.getByRole("tab", { name: "Ajza'", exact: true }));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    panel.scrollTop = 140;
    fireEvent.click(screen.getByRole("tab", { name: "Surahs", exact: true }));
    await waitFor(() => expect(panel.scrollTop).toBe(320));
    fireEvent.click(screen.getByRole("tab", { name: "Ajza'", exact: true }));
    await waitFor(() => expect(panel.scrollTop).toBe(140));
  });

  it("shares the 48px overlay close target", () => {
    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={vi.fn()}
        currentPage={1}
        onSelectPage={vi.fn()}
        language="ar"
        direction="rtl"
      />,
    );

    const closeBtn = screen.getByTestId("modal-close-button");
    expect(closeBtn).toHaveClass("min-h-[48px]", "min-w-[48px]");
  });

  it("enforces 44px minimum target sizes for search clear button", () => {
    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={vi.fn()}
        currentPage={1}
        onSelectPage={vi.fn()}
        language="ar"
        direction="rtl"
        initialTab="surahs"
      />,
    );

    const searchInput = screen.getByPlaceholderText(/ابحث عن سورة/);
    fireEvent.change(searchInput, { target: { value: "البقرة" } });

    const clearBtn = screen.getByRole("button", { name: "مسح" });
    expect(clearBtn).toHaveClass("min-h-[44px]", "min-w-[44px]");
  });

  it("marks the current juz header with aria-current='true'", () => {
    render(
      <MushafNavigationModal
        isOpen={true}
        onClose={vi.fn()}
        currentPage={562} // Juz 29
        onSelectPage={vi.fn()}
        language="ar"
        direction="rtl"
        initialTab="juzs"
      />,
    );

    const juz29Btn = screen.getByTitle("صفحة ٥٦٢");
    expect(juz29Btn).toHaveAttribute("aria-current", "true");
    expect(juz29Btn).toHaveAccessibleName(/الجزء التاسع والعشرون/);
  });
});
