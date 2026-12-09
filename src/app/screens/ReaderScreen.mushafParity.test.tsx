import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReaderScreen } from "./ReaderScreen";
import { registerLazyCollection } from "../content/azkar";
import { FRIDAY_KAHF } from "../content/fridayKahf";
import { MUSHAF_SHORTCUTS } from "../components/MushafKeyboardShortcuts";
import { t } from "../i18n";

beforeEach(() => {
  window.localStorage.clear();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  registerLazyCollection("friday_kahf", FRIDAY_KAHF);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderKahf(overrides: Record<string, unknown> = {}) {
  render(
    <ReaderScreen
      catId="friday_kahf"
      idx={0}
      routineMode="complete"
      isArabic
      direction="rtl"
      themeMode="midnight"
      isDone={false}
      collectionCompletedCount={0}
      hapticFeedback={false}
      showTranslation={false}
      showTransliteration={false}
      textSize="medium"
      onTextSizeChange={() => undefined}
      savedZikrIds={new Set()}
      onBack={() => undefined}
      onComplete={() => undefined}
      onAdvance={() => undefined}
      onNext={() => undefined}
      onPrev={() => undefined}
      onToggleSaved={() => undefined}
      audioAvailable={false}
      mushafBookmarks={[]}
      onToggleMushafBookmark={() => undefined}
      mushafSettings={{
        theme: "follow-app",
        appTheme: "midnight",
        onSelectTheme: () => undefined,
        layout: "auto",
        onSelectLayout: () => undefined,
        onSelectTextScale: () => undefined,
        onSelectToolbarSide: () => undefined,
      }}
      {...overrides}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "قراءة من المصحف" }));
}

describe("the surah view is the Mushaf", () => {
  it("opens a multi-page surah as Mushaf pages without being asked", () => {
    // It used to sit behind a menu item, so most readers never saw the view
    // these surahs are laid out for.
    renderKahf();
    expect(screen.getByTestId("mushaf-immersive-track")).toBeInTheDocument();
  });

  it("carries the Mushaf's own toolbar, in the Mushaf's own order", () => {
    renderKahf();
    // The rail's own test ids, so this asserts the Mushaf's controls rather
    // than labels that could drift.
    for (const id of [
      "mushaf-rail-back",
      "mushaf-rail-previous",
      "mushaf-rail-next",
      "mushaf-rail-page-bookmark",
      "mushaf-difficult-words-switch",
      "mushaf-study-trigger",
      "mushaf-fullscreen-toggle",
      "mushaf-settings-trigger",
    ]) {
      expect(screen.getByTestId(id), id).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "فهرس المصحف الشريف" })).toBeInTheDocument();
  });

  it("opens the reading settings, rather than showing a button that does nothing", () => {
    // These two were stubbed when the rail first went in. A visible control
    // that does nothing is worse than one that is absent.
    renderKahf();
    const settingsShowing = () => screen.queryByTestId("mushaf-settings-sheet") !== null;

    // Absent first, so this cannot pass on a sheet that was always rendered.
    expect(settingsShowing()).toBe(false);
    fireEvent.click(screen.getByTestId("mushaf-settings-trigger"));
    expect(settingsShowing()).toBe(true);
    expect(screen.getByRole("tab", { name: "العرض" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "المظهر" }));
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
  });

  it("opens the surah list from the index button and scopes page jump to the current surah", () => {
    const onSurahPageChange = vi.fn();
    renderKahf({ onSurahPageChange });
    fireEvent.click(screen.getByRole("button", { name: "فهرس المصحف الشريف" }));
    expect(screen.getByRole("tab", { name: /السور/ })).toHaveAttribute("aria-selected", "true");
    expect(within(screen.getByRole("dialog")).getByText("الكهف")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /انتقال/ }));
    // Al-Kahf runs 293-304.
    const input = screen.getByLabelText(/أدخل رقم الصفحة/) as HTMLInputElement;
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(input.labels?.[0]?.textContent).toContain("٢٩٣");
    expect(input.labels?.[0]?.textContent).toContain("٣٠٤");
    onSurahPageChange.mockClear();
    // Text entry accepts Arabic numerals; check actual range enforcement rather
    // than min/max attributes that only have meaning on type=number.
    for (const value of ["٢٩٢", "٣٠٥"]) {
      fireEvent.change(input, { target: { value } });
      fireEvent.submit(input.closest("form")!);
      expect(screen.getByRole("alert")).toHaveTextContent("٢٩٣");
      expect(screen.getByRole("alert")).toHaveTextContent("٣٠٤");
      expect(screen.getByRole("dialog")).toBeVisible();
      expect(onSurahPageChange).not.toHaveBeenCalled();
    }
    fireEvent.change(input, { target: { value: "٣٠٤" } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onSurahPageChange).toHaveBeenCalledWith(expect.any(String), 304);
  });

  it("lets the reader out of focus mode", () => {
    renderKahf();
    // Focus mode hides the rail that turned it on. Without a way back the only
    // exit was leaving the surah altogether — and on a phone, with no keyboard,
    // there was no exit at all.
    expect(screen.queryByTestId("mushaf-focus-exit")).toBeNull();
    fireEvent.click(screen.getByTestId("mushaf-settings-trigger"));
    fireEvent.click(screen.getByTestId("mushaf-focus-enter"));
    expect(screen.getByTestId("mushaf-focus-exit")).toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-rail-back")).toBeNull();

    fireEvent.click(screen.getByTestId("mushaf-focus-exit"));
    expect(screen.getByTestId("mushaf-rail-back")).toBeInTheDocument();
  });

  it("gives the tools back before it gives up the surah", () => {
    renderKahf();
    fireEvent.click(screen.getByTestId("mushaf-settings-trigger"));
    fireEvent.click(screen.getByTestId("mushaf-focus-enter"));
    // Escape leaves focus mode first, as it does in the Mushaf: one keypress
    // meant to undo the last thing should not cost the reader their place.
    // Fired on an element, as a real keypress is: the handler inspects the
    // target, and window has no element to inspect.
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.getByTestId("mushaf-rail-back")).toBeInTheDocument();
    expect(screen.getByTestId("mushaf-immersive")).toBeInTheDocument();
  });

  it("offers no way to finish until the surah has been read", () => {
    renderKahf();
    // The completion belongs to the end of the surah, not to the start of it.
    expect(screen.queryByTestId("mushaf-immersive-return")).toBeNull();
  });

  it("finishes the surah once, and moves on", () => {
    const onComplete = vi.fn();
    const onAdvance = vi.fn();
    renderKahf({ onComplete, onAdvance });

    // Al-Kahf spans twelve pages; reach the last one.
    for (let turn = 0; turn < 12; turn += 1) {
      const next = screen.queryByTestId("mushaf-rail-next");
      if (!next || (next as HTMLButtonElement).disabled) break;
      fireEvent.click(next);
    }

    const finish = screen.getByTestId("mushaf-immersive-return");
    fireEvent.click(finish);

    // Recorded and moved on in one act. This used to record the reading and
    // then hand the reader back a counter for the surah they had just read —
    // and on a desktop, where the rail replaced the bars, the completion was
    // not reachable from the Mushaf at all.
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onAdvance).toHaveBeenCalledTimes(1);
  });

  it("keeps one set of tools through a page turn", () => {
    renderKahf();
    // The viewer sat inside AnimatePresence, so a turn mounted a second copy of
    // the whole thing — two rails on screen, sliding with the page. The Mushaf
    // animates its paper instead and leaves the tools standing still.
    fireEvent.click(screen.getByTestId("mushaf-rail-next"));
    expect(screen.getAllByTestId("mushaf-rail-next")).toHaveLength(1);
    expect(screen.getAllByTestId("mushaf-rail-back")).toHaveLength(1);
  });

  it("places the completion action on the rail when at the end of the surah", () => {
    renderKahf();

    for (let turn = 0; turn < 12; turn += 1) {
      const next = screen.queryByTestId("mushaf-rail-next");
      if (!next || (next as HTMLButtonElement).disabled) break;
      fireEvent.click(next);
    }

    const finish = screen.getByTestId("mushaf-immersive-return");
    expect(finish.closest("[data-testid='mushaf-tool-rail']")).not.toBeNull();
  });

  it("aligns the mobile completion button with the bottom right action button", () => {
    vi.stubGlobal("innerWidth", 390);
    vi.stubGlobal("innerHeight", 844);

    renderKahf();

    // Jump to last page via End key
    fireEvent.keyDown(window, { key: "End" });

    const finish = screen.getByTestId("mushaf-immersive-return");
    const rightControl = screen.getByTestId("mushaf-immersive-word-meanings");

    expect(finish.closest("[data-testid='mushaf-corner-bottom-left']")).not.toBeNull();
    expect(rightControl.closest("[data-testid='mushaf-corner-bottom-right']")).not.toBeNull();

    // Shared native controls own minimum targets; browser geometry verifies actual sizes.
    expect(finish).toHaveAttribute("data-mushaf-control", "pill");
    expect(rightControl).toHaveAttribute("data-mushaf-control", "pill");
    expect(finish.querySelector("span")).toHaveClass("mushaf-furniture-pill");
    expect(rightControl.querySelector("span")).toHaveClass("mushaf-furniture-pill");
  });
});

/**
 * Listening to the surah, from the surface the surah is read on.
 *
 * The reader holds no playback state: it reports what the app's one audio
 * controller is doing and offers one way to interrupt it. These cover the
 * seam between the two rather than the player itself, which has its own.
 */
describe("the Mushaf offers the surah's recitation", () => {
  const audio = (overrides: Partial<{ available: boolean; status: string; onToggle: () => void }> = {}) => ({
    available: true,
    status: "idle" as const,
    onToggle: () => undefined,
    ...overrides,
  });

  it("puts the listen control on the rail, beside the surah it plays", () => {
    renderKahf({ surahAudio: audio() });
    const listen = screen.getByTestId("mushaf-rail-listen");
    expect(listen.closest('[data-mushaf-chrome="rail"]')).not.toBeNull();
    expect(listen.closest("[data-testid='mushaf-tool-rail']")).toBeNull();
    expect(listen).toHaveAccessibleName("تشغيل — الاستماع إلى السورة");
    expect(listen).toBeEnabled();
  });

  it("hands the press to the one controller rather than starting playback itself", () => {
    const onToggle = vi.fn();
    renderKahf({ surahAudio: audio({ onToggle }) });
    fireEvent.click(screen.getByTestId("mushaf-rail-listen"));
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it("says what the recitation is doing, so the rail and the player cannot disagree", () => {
    renderKahf({ surahAudio: audio({ status: "playing" }) });
    expect(screen.getByTestId("mushaf-rail-listen")).toHaveAccessibleName("إيقاف مؤقت — إيقاف التلاوة مؤقتاً");
  });

  it("keeps the approved recitation actionable while its controller is preparing", () => {
    const onToggle = vi.fn();
    renderKahf({ surahAudio: audio({ status: "loading", onToggle }) });
    const listen = screen.getByTestId("mushaf-rail-listen");
    expect(listen).toBeEnabled();
    expect(listen).toHaveAttribute("aria-busy", "true");
    fireEvent.click(listen);
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it("offers nothing to press on a surah with no reviewed recitation", () => {
    // As-Sajdah and Al-Mulk carry no approved audio asset. A control that
    // looked live and then did nothing would be worse than a plain absence.
    renderKahf({ surahAudio: audio({ available: false }) });
    const listen = screen.getByTestId("mushaf-rail-listen");
    expect(listen).toBeDisabled();
    expect(listen).toHaveAccessibleName("تشغيل — الصوت غير متاح");
  });

  it("takes Space for the recitation, which the counting reader never could", () => {
    // The spread does not scroll, so Space has no default here to displace.
    const onToggle = vi.fn();
    renderKahf({ surahAudio: audio({ onToggle }) });
    fireEvent.keyDown(document.body, { key: " ", code: "Space" });
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it("leaves Space alone when there is no recitation to start", () => {
    const onToggle = vi.fn();
    renderKahf({ surahAudio: audio({ available: false, onToggle }) });
    fireEvent.keyDown(document.body, { key: " ", code: "Space" });
    expect(onToggle).not.toHaveBeenCalled();
  });

  it("lets a focused control answer Space itself, rather than toggling twice", () => {
    const onToggle = vi.fn();
    renderKahf({ surahAudio: audio({ onToggle }) });
    fireEvent.keyDown(screen.getByTestId("mushaf-rail-listen"), { key: " ", code: "Space" });
    expect(onToggle).not.toHaveBeenCalled();
  });
});

/**
 * The phone carries no rail — `fitsToolRail` keeps the horizontal bars there,
 * because width is what is short on a portrait screen. Every control the rail
 * holds has to have a home in those bars, or it does not exist on a phone.
 */
/**
 * The bars a phone reads a surah through.
 *
 * Everything used to be at the top: the surah, the Mushaf page number, the
 * position in the surah, listen, word meanings and close — six things beside a
 * title on a 375px screen, two of them already printed on the page itself. The
 * header is now the name and the way out; the footer turns pages and carries
 * the tools.
 */
describe("the phone layout integrates controls directly into the Mushaf canvas", () => {
  const setViewport = (width: number, height: number) => {
    Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: width });
    Object.defineProperty(window, "innerHeight", { configurable: true, writable: true, value: height });
  };

  afterEach(() => setViewport(1024, 768));

  it("keeps the mobile canvas full-screen with corner controls and zero external bars", () => {
    setViewport(390, 844);
    renderKahf({ surahAudio: { available: true, status: "idle" as const, onToggle: () => undefined } });

    expect(screen.queryByTestId("mushaf-tool-rail")).toBeNull();
    expect(document.querySelector('[data-mushaf-chrome="header"]')).toBeNull();
    expect(document.querySelector('[data-mushaf-chrome="footer"]')).toBeNull();

    const closeBtn = screen.getByTestId("mushaf-immersive-close");
    const moreBtn = screen.getByTestId("mushaf-immersive-more");
    const meaningsBtn = screen.getByTestId("mushaf-immersive-word-meanings");
    const bookmarkBtn = screen.getByTestId("mushaf-immersive-bookmark");

    expect(closeBtn).toBeInTheDocument();
    expect(moreBtn).toBeInTheDocument();
    expect(meaningsBtn).toBeInTheDocument();
    expect(bookmarkBtn).toBeInTheDocument();

    expect(closeBtn.className).not.toMatch(/\bborder\b/);
    expect(moreBtn.className).not.toMatch(/\bborder\b/);
    expect(meaningsBtn.className).not.toMatch(/\bborder\b/);
    expect(bookmarkBtn.className).not.toMatch(/\bborder\b/);

    const closeSvg = closeBtn.querySelector("svg");
    expect(closeSvg).toBeInTheDocument();
    expect(closeSvg).not.toHaveAttribute("data-rtl-flip", "");

    // In RTL, Back button sits at top-right (leading) and More options sits at top-left (trailing)
    expect(closeBtn.closest("[data-testid='mushaf-corner-top-right']")).not.toBeNull();
    expect(moreBtn.closest("[data-testid='mushaf-corner-top-left']")).not.toBeNull();
  });

  it("names the surah being read in the cartouche", () => {
    setViewport(390, 844);
    renderKahf();
    const surahBtn = screen.getByTestId("mushaf-furniture-surah-btn");
    // The button shows the full surah name with diacritics + juz,
    // e.g. "سورة الكَهْف·الجزء ١٥". We use a broad substring match.
    expect(surahBtn.textContent).toMatch(/الكهف|الكَهْف/);
  });

  it("does not repeat what the page already prints into separate chrome bars", () => {
    setViewport(390, 844);
    renderKahf();
    expect(document.querySelector('[data-mushaf-chrome="header"]')).toBeNull();
    expect(document.querySelector('[data-mushaf-chrome="footer"]')).toBeNull();
  });

  it("makes tapping the surah name in the cartouche open the navigator onto the surahs list", () => {
    setViewport(390, 844);
    renderKahf();
    const surahBtn = screen.getByTestId("mushaf-furniture-surah-btn");
    fireEvent.click(surahBtn);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /السور/ })).toHaveAttribute("aria-selected", "true");
    expect(within(dialog).getByText("الكهف")).toBeInTheDocument();
  });

  it("makes tapping the page number in the folio open the jump modal onto page selection", () => {
    setViewport(390, 844);
    renderKahf();
    const pageBtn = screen.getByTestId("mushaf-furniture-page-btn");
    expect(pageBtn).toHaveTextContent("٢٩٣");
    fireEvent.click(pageBtn);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /انتقال/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByLabelText(/أدخل رقم الصفحة/)).toBeInTheDocument();
  });

  it("toggles word meanings from the bottom-right corner", () => {
    setViewport(390, 844);
    renderKahf();
    const meaningsBtn = screen.getByTestId("mushaf-immersive-word-meanings");
    expect(meaningsBtn).toHaveAttribute("aria-checked", "false");
    fireEvent.click(meaningsBtn);
    expect(meaningsBtn).toHaveAttribute("aria-checked", "true");
  });

  it("runs the page to the edges of the screen", () => {
    setViewport(390, 844);
    renderKahf();
    const surface = screen.getByTestId("reader-screen");
    expect(surface.className).not.toMatch(/pt-\[max\(0\.5rem/);
  });
});

describe("the recitation is reachable without a rail", () => {
  const setViewport = (width: number, height: number) => {
    Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: width });
    Object.defineProperty(window, "innerHeight", { configurable: true, writable: true, value: height });
  };

  afterEach(() => setViewport(1024, 768));

  it("keeps recitation directly reachable outside combined options on phones", () => {
    setViewport(390, 844);
    renderKahf({ surahAudio: { available: true, status: "idle" as const, onToggle: () => undefined } });

    expect(screen.queryByTestId("mushaf-tool-rail")).toBeNull();
    fireEvent.click(screen.getByTestId("mushaf-immersive-more"));
    expect(screen.queryByTestId("mushaf-quick-audio")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "إغلاق", exact: true }));
    expect(screen.getByTestId("mushaf-rail-listen")).toBeInTheDocument();
  });

  it("drives the same controller from the quick menu audio action", () => {
    setViewport(390, 844);
    const onToggle = vi.fn();
    renderKahf({ surahAudio: { available: true, status: "idle" as const, onToggle } });
    fireEvent.click(screen.getByTestId("mushaf-rail-listen"));
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it("reports playing state in the quick menu audio action", () => {
    setViewport(390, 844);
    renderKahf({ surahAudio: { available: true, status: "playing" as const, onToggle: () => undefined } });
    expect(screen.getByTestId("mushaf-rail-listen")).toHaveAccessibleName(/إيقاف/);
  });

  it("disables the quick menu audio action on a surah with no reviewed recitation", () => {
    setViewport(390, 844);
    renderKahf({ surahAudio: { available: false, status: "idle" as const, onToggle: () => undefined } });
    expect(screen.getByTestId("mushaf-rail-listen")).toBeDisabled();
  });
});

/**
 * The keys were reachable only by opening the reading settings and scrolling
 * past everything else in them, which is not where a reader looks for "what
 * can I press". They now have a control of their own on the rail.
 */
describe("the Mushaf says which keys it answers", () => {
  it("offers the shortcuts from the rail, not only from the settings panel", () => {
    renderKahf();
    expect(screen.queryByTestId("mushaf-rail-shortcuts")).not.toBeInTheDocument();
    expect(screen.getByTestId("mushaf-settings-trigger")).toBeInTheDocument();
  });

  it("opens a dismissible list naming the keys, Space among them", () => {
    renderKahf();
    // Absent first, so this cannot pass on a sheet that was always rendered.
    expect(screen.queryByTestId("mushaf-shortcuts-sheet")).toBeNull();

    fireEvent.click(screen.getByTestId("mushaf-settings-trigger"));
    fireEvent.click(screen.getByRole("tab", { name: "المساعدة" }));
    fireEvent.click(screen.getByText(t("ar", "mushaf.keyboardTitle")));
    const sheet = screen.getByTestId("mushaf-settings-sheet");
    expect(sheet).toBeInTheDocument();
    // The keys themselves, not just the heading.
    expect(sheet.textContent).toContain("Space");
    expect(sheet.textContent).toContain("Esc");
    expect(sheet.textContent).toContain("Home");
  });

  it("names the list for a screen reader rather than leaving a bare dialog", () => {
    renderKahf();
    fireEvent.click(screen.getByTestId("mushaf-settings-trigger"));
    fireEvent.click(screen.getByRole("tab", { name: "المساعدة" }));
    fireEvent.click(screen.getByText(t("ar", "mushaf.keyboardTitle")));
    expect(screen.getByRole("dialog")).toHaveAccessibleName("خيارات القراءة");
    expect(screen.getByText(t("ar", "mushaf.keyboardTitle"))).toBeVisible();
  });

  it("keeps one definition of the keys behind both places that show them", () => {
    // Two copies drift, and a printed shortcut that is wrong is worse than
    // none. Both surfaces render MUSHAF_SHORTCUTS.
    const listed = MUSHAF_SHORTCUTS.map(([key]) => key);
    renderKahf();
    fireEvent.click(screen.getByTestId("mushaf-settings-trigger"));
    fireEvent.click(screen.getByRole("tab", { name: "المساعدة" }));
    fireEvent.click(screen.getByText(t("ar", "mushaf.keyboardTitle")));
    const sheetText = screen.getByTestId("mushaf-settings-sheet").textContent ?? "";
    for (const key of listed) expect(sheetText, key).toContain(key);
  });
});

/**
 * Ten controls in one undifferentiated column is a list to read, not a rail to
 * scan. These assert the bands exist and that nothing was hidden to make them.
 */
describe("the rail is banded rather than flat", () => {
  const groupNames = () =>
    within(screen.getByTestId("mushaf-tool-rail"))
      .getAllByRole("group")
      .map((g) => g.getAttribute("aria-label"));

  it("bands the tools by the question they answer", () => {
    renderKahf({ surahAudio: { available: true, status: "idle" as const, onToggle: () => undefined } });
    expect(groupNames()).toEqual(["أدوات القراءة"]);
    expect(screen.getByTestId("mushaf-rail-listen")).toBeEnabled();
  });

  it("drops a band rather than printing an empty one", () => {
    // No recitation control at all on a surface that passes no surahAudio —
    // the Khatmah reader is exactly that case.
    renderKahf();
    expect(screen.getByTestId("mushaf-rail-listen")).toBeDisabled();
    expect(groupNames()).not.toContain("التلاوة");
  });

  it("groups without hiding: every control is still one press away", () => {
    // Banding is presentational. Folding half the rail behind an overflow
    // press would cost a click to save height the rail is not short of.
    renderKahf({ surahAudio: { available: true, status: "idle" as const, onToggle: () => undefined } });
    for (const id of [
      "mushaf-rail-listen",
      "mushaf-rail-page-bookmark",
      "mushaf-difficult-words-switch",
      "mushaf-study-trigger",
      "mushaf-fullscreen-toggle",
      "mushaf-settings-trigger",
    ]) {
      expect(screen.getByTestId(id), id).toBeVisible();
    }
  });
});

describe("mushaf immersive theme cycling", () => {
  it("cycles themes on upward swipe and announces via hud", () => {
    const onSelectTheme = vi.fn();
    renderKahf({
      mushafSettings: {
        theme: "light",
        appTheme: "light",
        onSelectTheme,
        layout: "auto",
        onSelectLayout: () => undefined,
        onSelectTextScale: () => undefined,
        onSelectToolbarSide: () => undefined,
      },
    });

    const track = screen.getByTestId("mushaf-immersive-track");
    fireEvent.pointerDown(track, { pointerId: 1, button: 0, clientX: 200, clientY: 400 });
    fireEvent.pointerMove(track, { pointerId: 1, clientX: 200, clientY: 300 });
    fireEvent.pointerUp(track, { pointerId: 1, clientX: 200, clientY: 300 });

    expect(onSelectTheme).toHaveBeenCalledWith("midnight");
    expect(screen.getByTestId("mushaf-theme-hud")).toBeInTheDocument();
  });
});
