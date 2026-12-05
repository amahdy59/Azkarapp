import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KhatmahReaderScreen } from "./KhatmahReaderScreen";
import { getProgressDayKey } from "../progress";
import { __resetWordMeaningsCacheForTesting, loadSurahWordMeanings } from "../content/quranWordMeanings";

/** Two consecutive pages of the reference layout, with one reviewed difficult
 *  word (2:255 "ٱلۡقَيُّومُ") so the meanings switch has something to reveal. */
function pageFixture(page: number) {
  return [
    {
      k: "2:255",
      w: [
        [1, 1, 0, "ٱلۡقَيُّومُ"],
        [2, 1, 0, `صفحة${page}`],
        [3, 1, 1, "٢٥٥"],
      ],
    },
  ];
}

/**
 * jsdom opens at 1024x768 — landscape, so the reader stands its tools in the
 * rail. A test that means to exercise the horizontal bars has to say which
 * shape of screen it is talking about.
 */
function setViewport(width: number, height: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: height });
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
}

function renderReader(overrides: Partial<Parameters<typeof KhatmahReaderScreen>[0]> = {}) {
  const setKhatmahPage = vi.fn();
  render(
    <KhatmahReaderScreen
      progressDayStartHour={4}
      language="ar"
      direction="rtl"
      onBack={vi.fn()}
      khatmahPage={42}
      setKhatmahPage={setKhatmahPage}
      {...overrides}
    />,
  );
  return { setKhatmahPage };
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string) => {
      const urlStr = String(input);
      if (urlStr.includes("/translations/")) {
        return {
          ok: true,
          json: async () => ({
            "1": "Sample English translation for verse 1",
            "2": "Sample English translation for verse 2",
            "3": "Sample English translation for verse 3",
            "255": "Sample English translation for verse 255",
          }),
        };
      }
      const page = Number(urlStr.match(/(\d+)\.json(?:\?.*)?$/)?.[1] ?? 1);
      return new Response(JSON.stringify(pageFixture(page)));
    }),
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1024 });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 768 });
});

describe("KhatmahReaderScreen navigation", () => {
  it("exposes Baqarah recitation through the existing right toolbar controller", async () => {
    setViewport(1280, 720);
    const onToggle = vi.fn();
    renderReader({ baqarahAudio: { available: true, status: "paused", onToggle } });
    const listen = await screen.findByTestId("mushaf-rail-listen");
    expect(listen).toBeEnabled();
    fireEvent.click(listen);
    expect(onToggle).toHaveBeenCalledOnce();
    fireEvent.keyDown(document.body, { key: "l" });
    expect(onToggle).toHaveBeenCalledTimes(2);
  });
  it("keeps vertical swipes vertical even when the pointer drifts sideways", async () => {
    setViewport(390, 844);
    const { setKhatmahPage } = renderReader();
    await screen.findByRole("article", { name: /صفحة ٤٢/ });
    setKhatmahPage.mockClear();
    const paper = document.querySelector(".mushaf-paper")!;
    fireEvent.pointerDown(paper, { pointerId: 1, button: 0, clientX: 180, clientY: 400 });
    fireEvent.pointerMove(paper, { pointerId: 1, clientX: 185, clientY: 330 });
    fireEvent.pointerMove(paper, { pointerId: 1, clientX: 260, clientY: 270 });
    fireEvent.pointerUp(paper, { pointerId: 1, clientX: 260, clientY: 270 });
    expect(screen.getByTestId("mushaf-theme-hud")).toBeInTheDocument();
    expect(setKhatmahPage).not.toHaveBeenCalled();
  });

  it("cycles between the three themes on upward swipes", async () => {
    setViewport(390, 844);
    const setMushafTheme = vi.fn();
    renderReader({
      mushafTheme: "light",
      appTheme: "light",
      setMushafTheme,
    });
    const article = await screen.findByRole("article", { name: /صفحة ٤٢/ });
    expect(article).toHaveAttribute("data-theme", "light");

    const paper = document.querySelector(".mushaf-paper")!;
    // 1st swipe up: light -> midnight
    fireEvent.pointerDown(paper, { pointerId: 1, button: 0, clientX: 180, clientY: 400 });
    fireEvent.pointerMove(paper, { pointerId: 1, clientX: 180, clientY: 300 });
    fireEvent.pointerUp(paper, { pointerId: 1, clientX: 180, clientY: 300 });
    expect(setMushafTheme).toHaveBeenLastCalledWith("midnight");
    expect(screen.getByTestId("mushaf-theme-hud")).toBeInTheDocument();

    // 2nd swipe up: midnight -> dark
    fireEvent.pointerDown(paper, { pointerId: 2, button: 0, clientX: 180, clientY: 400 });
    fireEvent.pointerMove(paper, { pointerId: 2, clientX: 180, clientY: 300 });
    fireEvent.pointerUp(paper, { pointerId: 2, clientX: 180, clientY: 300 });
    expect(setMushafTheme).toHaveBeenLastCalledWith("dark");

    // 3rd swipe up: dark -> light
    fireEvent.pointerDown(paper, { pointerId: 3, button: 0, clientX: 180, clientY: 400 });
    fireEvent.pointerMove(paper, { pointerId: 3, clientX: 180, clientY: 300 });
    fireEvent.pointerUp(paper, { pointerId: 3, clientX: 180, clientY: 300 });
    expect(setMushafTheme).toHaveBeenLastCalledWith("light");
  });

  it("leaves colour unchanged when swipes are disabled while horizontal turns remain available", async () => {
    setViewport(390, 844);
    const setMushafTheme = vi.fn();
    const { setKhatmahPage } = renderReader({ colorGestures: false, mushafTheme: "light", setMushafTheme });
    await screen.findByRole("article", { name: /صفحة ٤٢/ });
    const paper = document.querySelector(".mushaf-paper")!;
    for (const [id, x, y] of [
      [11, 180, 300],
      [12, 180, 500],
      [13, 280, 400],
    ]) {
      fireEvent.pointerDown(paper, { pointerId: id, button: 0, clientX: 180, clientY: 400 });
      fireEvent.pointerMove(paper, { pointerId: id, clientX: x, clientY: y });
      fireEvent.pointerUp(paper, { pointerId: id, clientX: x, clientY: y });
    }
    expect(setMushafTheme).not.toHaveBeenCalled();
    expect(setKhatmahPage).toHaveBeenCalledWith(43);
    expect(screen.queryByTestId("mushaf-theme-hud")).not.toBeInTheDocument();
  });

  it("keeps semantic next and previous controls aligned with physical direction", async () => {
    const user = userEvent.setup();
    const { setKhatmahPage } = renderReader();

    await screen.findByRole("article", { name: "صفحة ٤٢" });

    await user.click(screen.getByRole("button", { name: "التالي" }));
    expect(setKhatmahPage).toHaveBeenLastCalledWith(43);

    await user.click(screen.getByRole("button", { name: "السابق" }));
    expect(setKhatmahPage).toHaveBeenLastCalledWith(41);
  });

  it("maps the arrow keys the same way, so the key and the button agree", async () => {
    const user = userEvent.setup();
    const { setKhatmahPage } = renderReader();
    await screen.findByRole("article", { name: "صفحة ٤٢" });

    await user.keyboard("{ArrowLeft}");
    expect(setKhatmahPage).toHaveBeenLastCalledWith(43);

    await user.keyboard("{ArrowRight}");
    expect(setKhatmahPage).toHaveBeenLastCalledWith(41);
  });

  it("keeps the physical page-turn contract invariant in an English UI", async () => {
    const user = userEvent.setup();
    const { setKhatmahPage } = renderReader({ language: "en", direction: "ltr" });
    const article = await screen.findByRole("article", { name: "Page 42" });

    expect(article).toHaveAttribute("dir", "rtl");
    // The page-turn group stays a named navigation landmark in either chrome,
    // and Previous always precedes Next in the document.
    screen.getByRole("navigation", { name: "Mushaf page navigation" });
    const next = screen.getByRole("button", { name: "Next" });
    const previous = screen.getByRole("button", { name: "Previous" });
    expect(previous.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await user.keyboard("{ArrowLeft}");
    expect(setKhatmahPage).toHaveBeenLastCalledWith(43);
    await user.keyboard("{ArrowRight}");
    expect(setKhatmahPage).toHaveBeenLastCalledWith(41);
  });

  it("supports Page Down, Home, End, and Escape without leaking through controls", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    const { setKhatmahPage } = renderReader({ language: "en", direction: "ltr", onBack });
    await screen.findByRole("article", { name: "Page 42" });

    await user.keyboard("{PageDown}");
    expect(setKhatmahPage).toHaveBeenLastCalledWith(43);
    await user.keyboard("{Home}");
    expect(setKhatmahPage).toHaveBeenLastCalledWith(1);
    await user.keyboard("{End}");
    expect(setKhatmahPage).toHaveBeenLastCalledWith(604);
    await user.keyboard("{Escape}");
    expect(onBack).toHaveBeenCalledOnce();
  });

  it("stops at both ends of the Mushaf", async () => {
    const user = userEvent.setup();
    const { setKhatmahPage } = renderReader({ khatmahPage: 1 });
    await screen.findByRole("article", { name: "صفحة ١" });

    expect(screen.getByRole("button", { name: "السابق" })).toBeDisabled();
    await user.keyboard("{ArrowRight}");
    expect(setKhatmahPage).not.toHaveBeenCalled();
  });
});

describe("KhatmahReaderScreen wird progress", () => {
  it("records the complete forward page event against the supplied devotional day", async () => {
    const user = userEvent.setup();
    const onRecordPages = vi.fn();
    renderReader({
      language: "en",
      direction: "ltr",
      quranWirdPlan: { kind: "daily", dailyPages: 4 },
      onRecordPages,
    });
    await screen.findByRole("article", { name: "Page 42" });

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onRecordPages).toHaveBeenCalledWith(getProgressDayKey(new Date(), 4), [42], 4);
  });

  it("saves navigation without recording progress in free reading", async () => {
    const user = userEvent.setup();
    const onRecordPages = vi.fn();
    const { setKhatmahPage } = renderReader({
      language: "en",
      direction: "ltr",
      quranWirdPlan: { kind: "free", dailyPages: 0 },
      onRecordPages,
    });
    await screen.findByRole("article", { name: "Page 42" });

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(setKhatmahPage).toHaveBeenLastCalledWith(43);
    expect(onRecordPages).not.toHaveBeenCalled();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("shows progress against the goal chosen on the overview", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 7, 10, 12));
    const today = getProgressDayKey();
    renderReader({ quranWirdPlan: { kind: "daily", dailyPages: 4 }, wirdHistory: { [today]: [41, 42] } });
    await screen.findByRole("article", { name: "صفحة ٤٢" });

    const progress = screen.getByRole("progressbar", { name: /أكملت ٢ من ٤/ });
    expect(progress).toHaveAttribute("aria-valuenow", "2");
    expect(progress).toHaveAttribute("aria-valuemax", "4");
  });

  it("uses an opaque completion notice and dismisses it automatically", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 7, 10, 12));
    const today = getProgressDayKey();
    renderReader({
      quranWirdPlan: { kind: "daily", dailyPages: 2 },
      wirdHistory: { [today]: [41, 42] },
    });
    await act(async () => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByRole("article", { name: "صفحة ٤٢" })).toBeInTheDocument();

    const notice = screen.getByTestId("mushaf-wird-complete");
    expect(notice.firstElementChild).toHaveClass("bg-popover");
    expect(notice.firstElementChild).not.toHaveClass("backdrop-blur");

    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByTestId("mushaf-wird-complete")).not.toBeInTheDocument();
  });

  it("uses semantic dark Mushaf clean chrome with corner controls", async () => {
    setViewport(820, 1180);
    renderReader({ mushafTheme: "dark" });
    const article = await screen.findByRole("article", { name: "صفحة ٤٢" });
    expect(article).toHaveAttribute("data-theme", "dark");
    expect(article).toHaveAttribute("data-mushaf-chrome-mode", "clean");
    // Corner controls placed cleanly over the page without border strokes
    const backBtn = screen.getByTestId("mushaf-top-left-back");
    const moreBtn = screen.getByTestId("mushaf-more-actions");
    const bookmarkBtn = screen.getByTestId("mushaf-page-bookmark");
    const wordsBtn = screen.getByTestId("mushaf-difficult-words-switch");

    expect(backBtn).toBeInTheDocument();
    expect(moreBtn).toBeInTheDocument();
    expect(bookmarkBtn).toBeInTheDocument();
    expect(wordsBtn).toBeInTheDocument();

    expect(backBtn.className).not.toMatch(/\bborder\b/);
    expect(moreBtn.className).not.toMatch(/\bborder\b/);
    expect(bookmarkBtn.className).not.toMatch(/\bborder\b/);
    expect(wordsBtn.className).not.toMatch(/\bborder\b/);

    const backSvg = backBtn.querySelector("svg");
    expect(backSvg).toBeInTheDocument();
    // Exit follows the interface Back convention; physical page-turn controls
    // retain their separate Quran navigation contract.
    expect(backSvg).not.toHaveAttribute("data-rtl-flip", "");
    expect(backBtn.closest("[data-testid='mushaf-corner-top-right']")).not.toBeNull();
    expect(moreBtn.closest("[data-testid='mushaf-corner-top-left']")).not.toBeNull();

    expect(screen.queryByTestId("mushaf-settings-trigger")).not.toBeInTheDocument();
  });

  it("follows the app theme by default", async () => {
    renderReader({ mushafTheme: "follow-app", appTheme: "light" });
    expect(await screen.findByRole("article", { name: "صفحة ٤٢" })).toHaveAttribute("data-theme", "light");
  });

  it("says nothing about a wird when no plan has been chosen", async () => {
    renderReader();
    await screen.findByRole("article", { name: "صفحة ٤٢" });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});

describe("KhatmahReaderScreen difficult words", () => {
  it("waits for the visible chapter meanings before turning study mode on", async () => {
    // Other suites in this worker may have already loaded this chapter.
    // This assertion intentionally exercises acquisition, not the warm path.
    __resetWordMeaningsCacheForTesting();
    let finishMeanings!: (value: { ok: true; json: () => Promise<Record<string, unknown>> }) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string) => {
        if (String(input).includes("word-meanings")) {
          return new Promise((resolve) => {
            finishMeanings = resolve;
          });
        }
        const page = Number(String(input).match(/(\d+)\.json(?:\?.*)?$/)?.[1] ?? 1);
        return { ok: true, json: async () => pageFixture(page) };
      }),
    );
    const user = userEvent.setup();
    renderReader();
    await screen.findByRole("article", { name: "صفحة ٤٢" });

    const toggle = screen.getByRole("switch", { name: "معاني الكلمات" });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-busy", "true");
    expect(toggle).toHaveAttribute("aria-checked", "false");

    finishMeanings({ ok: true, json: async () => ({}) });
    await waitFor(() => expect(toggle).toHaveAttribute("aria-checked", "true"));
    expect(toggle).toHaveAttribute("aria-busy", "false");
  });

  it("uses an already loaded chapter without reporting a pending acquisition", async () => {
    __resetWordMeaningsCacheForTesting();
    const pageFetch = fetch;
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
        String(input).includes("word-meanings") ? Promise.resolve(new Response("{}")) : pageFetch(input, init),
      ),
    );
    await loadSurahWordMeanings(2);
    renderReader();
    await screen.findByRole("article", { name: "صفحة ٤٢" });
    const toggle = screen.getByRole("switch", { name: "معاني الكلمات" });
    await userEvent.setup().click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(toggle).toHaveAttribute("aria-busy", "false");
    __resetWordMeaningsCacheForTesting();
  });

  it("exposes a switch that reveals the reviewed meanings", async () => {
    const user = userEvent.setup();
    renderReader();
    await screen.findByRole("article", { name: "صفحة ٤٢" });

    const toggle = screen.getByRole("switch", { name: "معاني الكلمات" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(screen.queryByRole("button", { name: /معنى كلمة/ })).not.toBeInTheDocument();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-checked", "true");
    const word = await screen.findByRole("button", { name: /معنى كلمة/ });
    await user.click(word);
    const popover = await screen.findByTestId("quran-word-popover");
    expect(popover).toHaveAccessibleName(/المعنى/);
    expect(popover).toHaveTextContent("آية ٢٥٥");
    expect(popover).not.toHaveTextContent("مجمع الملك فهد");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(screen.queryByRole("button", { name: /معنى كلمة/ })).not.toBeInTheDocument();
  });
});

describe("KhatmahReaderScreen responsive chrome contract", () => {
  afterEach(() => setViewport(1024, 768));

  it("keeps Automatic to one page when a technically fitting spread would be cramped", async () => {
    setViewport(1100, 700);
    renderReader({ khatmahPage: 50, mushafLayout: "auto" });
    const article = await screen.findByRole("article", { name: "صفحة ٥٠" });
    expect(article.querySelectorAll("[data-mushaf-rendering]")).toHaveLength(1);
  });

  it.each([
    [390, 844, false, 1],
    [834, 1112, false, 1],
    [1440, 900, true, 2],
  ] as const)(
    "fits the requested page layout and appropriate chrome at %i×%i",
    async (width, height, hasRail, pages) => {
      setViewport(width, height);
      renderReader({ khatmahPage: 50, mushafLayout: "spread" });
      const article = await screen.findByRole("article");
      expect(article).toHaveAttribute("data-mushaf-chrome-mode", hasRail ? "rail" : "clean");
      expect(article.querySelectorAll("[data-mushaf-rendering]")).toHaveLength(pages);
      if (hasRail) {
        expect(screen.getByTestId("mushaf-tool-rail")).toHaveAttribute("data-rail-side", "right");
        expect(screen.getByTestId("mushaf-rail-back")).toBeInTheDocument();
        expect(screen.getByTestId("mushaf-rail-page-bookmark")).toBeInTheDocument();
        expect(screen.getByTestId("mushaf-difficult-words-switch")).toBeInTheDocument();
        expect(screen.getByTestId("mushaf-focus-toggle")).toBeInTheDocument();
        expect(screen.getByTestId("mushaf-rail-more")).toBeInTheDocument();
      } else {
        expect(screen.queryByTestId("mushaf-tool-rail")).not.toBeInTheDocument();
        expect(screen.getByTestId("mushaf-top-left-back")).toBeInTheDocument();
        expect(screen.getByTestId("mushaf-more-actions")).toBeInTheDocument();
        expect(screen.getByTestId("mushaf-page-bookmark")).toBeInTheDocument();
        expect(screen.getByTestId("mushaf-difficult-words-switch")).toBeInTheDocument();
      }
    },
  );
});

describe("KhatmahReaderScreen settings menu", () => {
  const resize = (width: number, height: number) => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: height });
    window.dispatchEvent(new Event("resize"));
  };

  afterEach(() => resize(1024, 768));

  it("keeps mobile settings contextual and free of the alternate reader", async () => {
    const user = userEvent.setup();
    resize(390, 844);

    renderReader({ language: "en" });

    await screen.findByRole("article", { name: "Page 42" });
    expect(screen.getByRole("switch", { name: "Add to page bookmarks" })).toBeInTheDocument();
    await user.click(screen.getByTestId("mushaf-more-actions"));
    await user.click(await screen.findByTestId("mushaf-quick-settings"));
    // Scoped to the sheet: the quick menu that opened it names some of the same
    // actions, and Vaul keeps its drawer mounted through the close animation.
    const sheet = within(await screen.findByTestId("mushaf-settings-sheet"));

    expect(sheet.queryByText("Page Layout")).not.toBeInTheDocument();
    expect(sheet.queryByText("Comfort reading")).not.toBeInTheDocument();
    expect(sheet.queryByText("Keep controls visible")).not.toBeInTheDocument();
    // Reading settings only. Bookmarking a page is an action and lives in the
    // quick menu that opened this sheet — exercised by the quick-menu test.
    expect(sheet.queryByTestId("mushaf-bookmark-toggle")).not.toBeInTheDocument();
    expect(sheet.queryByTestId("mushaf-focus-mode-action")).not.toBeInTheDocument();
  });
});

describe("KhatmahReaderScreen quick menu", () => {
  afterEach(() => setViewport(1024, 768));

  it("uses the Surah name and printed folio as direct navigation buttons", async () => {
    const user = userEvent.setup();
    setViewport(390, 844);
    renderReader({ language: "en", direction: "ltr", setMushafLayout: vi.fn() });
    await screen.findByRole("article", { name: "Page 42" });

    const topPill = screen.getByTestId("mushaf-top-center-index");
    expect(topPill).toHaveTextContent("·");
    expect(topPill).toHaveTextContent(/Juz 3/i);

    await user.click(topPill);
    expect(await screen.findByRole("tab", { name: /Surahs/, selected: true })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close" }));

    await user.click(screen.getByTestId("mushaf-furniture-page-btn"));
    expect(await screen.findByRole("tab", { name: "Page", selected: true })).toBeInTheDocument();
  });

  it("renders a sleek textless progress bar at the top edge representing the active wird plan", async () => {
    setViewport(390, 844);
    renderReader({
      language: "en",
      direction: "ltr",
      quranWirdPlan: { kind: "daily", dailyPages: 4 },
      wirdHistory: { [getProgressDayKey(new Date(), 4)]: [42] },
    });
    await screen.findByRole("article", { name: "Page 42" });

    const progressBar = screen.getByTestId("mushaf-wird-progress");
    expect(progressBar).toBeInTheDocument();
    expect(progressBar.textContent?.trim()).toBe("");
    expect(progressBar).toHaveAttribute("aria-valuenow", "1");
    expect(progressBar).toHaveAttribute("aria-valuemax", "4");
  });

  it("keeps duplicated page tools out of the reading-options menu", async () => {
    const user = userEvent.setup();
    setViewport(390, 844);
    renderReader({ language: "en", direction: "ltr" });
    await screen.findByRole("article", { name: "Page 42" });

    await user.click(screen.getByTestId("mushaf-more-actions"));
    await screen.findByTestId("mushaf-quick-menu");
    expect(screen.queryByTestId("mushaf-quick-index")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-quick-page-bookmark")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-quick-word-meanings")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-quick-focus")).not.toBeInTheDocument();
    expect(screen.getByTestId("mushaf-quick-bookmarks")).toBeInTheDocument();
    expect(screen.getByTestId("mushaf-quick-settings")).toBeInTheDocument();
  });

  it("opens the index straight onto bookmarks when that is what was asked for", async () => {
    const user = userEvent.setup();
    setViewport(390, 844);
    renderReader({ language: "en", direction: "ltr", mushafBookmarks: [42] });
    await screen.findByRole("article", { name: "Page 42" });

    await user.click(screen.getByTestId("mushaf-more-actions"));
    await user.click(await screen.findByTestId("mushaf-quick-bookmarks"));
    expect(await screen.findByRole("tab", { name: /Bookmarks/, selected: true })).toBeInTheDocument();
  });
});

describe("KhatmahReaderScreen landscape phone", () => {
  afterEach(() => setViewport(1024, 768));

  it("uses clean mode on a phone held sideways, which cannot hold the rail without scrolling it", async () => {
    setViewport(844, 390);
    renderReader({ language: "en", direction: "ltr" });
    const article = await screen.findByRole("article", { name: "Page 42" });
    expect(article).toHaveAttribute("data-mushaf-chrome-mode", "clean");
  });

  it("uses the rail when a landscape tablet is tall enough to hold it", async () => {
    setViewport(900, 600);
    renderReader({ language: "en", direction: "ltr" });
    const article = await screen.findByRole("article", { name: "Page 42" });
    expect(article).toHaveAttribute("data-mushaf-chrome-mode", "rail");
    expect(article.querySelectorAll("[data-mushaf-rendering]")).toHaveLength(1);
    expect(screen.getByTestId("mushaf-tool-rail")).toHaveAttribute("data-rail-side", "right");
    expect(screen.getByTestId("mushaf-rail-index")).toHaveTextContent("Al-Baqarah");
  });
});

describe("KhatmahReaderScreen settings presentation", () => {
  afterEach(() => setViewport(1024, 768));

  it("keeps the reading settings in the same sheet on wide screens", async () => {
    const user = userEvent.setup();
    setViewport(1440, 900);
    renderReader({ language: "en", direction: "ltr", setMushafLayout: vi.fn() });
    await screen.findByRole("article", { name: "Page 42" });

    await user.click(screen.getByTestId("mushaf-rail-more"));
    await user.click(await screen.findByTestId("mushaf-quick-settings"));
    const sheet = await screen.findByTestId("mushaf-settings-sheet");
    expect(sheet).toHaveAttribute("data-side", "right");
    expect(screen.getByTestId("mushaf-layout-option-spread")).toBeInTheDocument();
  });

  it("keeps the centred sheet where there is no width to dock into", async () => {
    const user = userEvent.setup();
    setViewport(820, 1180);
    renderReader({ language: "en", direction: "ltr" });
    await screen.findByRole("article", { name: "Page 42" });

    await user.click(screen.getByTestId("mushaf-more-actions"));
    await user.click(await screen.findByTestId("mushaf-quick-settings"));
    const sheet = await screen.findByTestId("mushaf-settings-sheet");
    expect(sheet).not.toHaveAttribute("data-side");
  });
});

describe("KhatmahReaderScreen magnification and sizing", () => {
  afterEach(() => setViewport(1024, 768));

  it("omits the redundant 3-option text size control in favor of direct page magnification", async () => {
    const user = userEvent.setup();
    setViewport(390, 844);
    renderReader({ language: "en", direction: "ltr", setMushafTextScale: vi.fn() });
    await screen.findByRole("article", { name: "Page 42" });

    await user.click(screen.getByTestId("mushaf-more-actions"));
    await user.click(await screen.findByTestId("mushaf-quick-settings"));
    const sheet = within(await screen.findByTestId("mushaf-settings-sheet"));

    expect(sheet.queryByTestId("mushaf-text-size-group")).not.toBeInTheDocument();
    await user.click(sheet.getByText("Advanced display"));
    const zoom = sheet.getByRole("slider", { name: "Original page magnification" });
    fireEvent.change(zoom, { target: { value: "200" } });
    expect(document.querySelector(".mushaf-paper")).toHaveAttribute("data-magnified", "true");
    expect(document.querySelector(".mushaf-spread")).not.toBeInTheDocument();
    await user.click(sheet.getByRole("button", { name: "Fit page" }));
    expect(document.querySelector(".mushaf-paper")).toHaveAttribute("data-magnified", "false");
  });

  it("retains zero text size clutter on wide screens and controls zoom cleanly", async () => {
    const user = userEvent.setup();
    setViewport(834, 1112);
    renderReader({ language: "en", direction: "ltr", setMushafTextScale: vi.fn() });
    await screen.findByRole("article", { name: "Page 42" });

    await user.click(screen.getByTestId("mushaf-more-actions"));
    await user.click(await screen.findByTestId("mushaf-quick-settings"));
    const sheet = within(await screen.findByTestId("mushaf-settings-sheet"));

    expect(sheet.queryByTestId("mushaf-text-size-group")).not.toBeInTheDocument();
    await user.click(sheet.getByText("Advanced display"));
    expect(sheet.getByRole("slider", { name: "Original page magnification" })).toBeInTheDocument();
  });
});

describe("KhatmahReaderScreen wird completion notice", () => {
  const day = getProgressDayKey(new Date(), 4);

  function completedReader(overrides: Partial<Parameters<typeof KhatmahReaderScreen>[0]> = {}) {
    return renderReader({
      language: "en",
      direction: "ltr",
      quranWirdPlan: { kind: "daily", dailyPages: 2 },
      wirdHistory: { [day]: [40, 41] },
      ...overrides,
    });
  }

  it("congratulates the reader once, and records the day so a later visit does not repeat it", async () => {
    const onWirdCompletionAnnounced = vi.fn();
    completedReader({ onWirdCompletionAnnounced });

    expect(await screen.findByTestId("mushaf-wird-complete")).toBeInTheDocument();
    expect(onWirdCompletionAnnounced).toHaveBeenCalledWith(day);
    expect(onWirdCompletionAnnounced).toHaveBeenCalledTimes(1);
  });

  it("stays quiet on a later visit in the same day", async () => {
    // The notice used to live only in component state, so every return to the
    // Mushaf was a fresh mount that congratulated the reader all over again.
    completedReader({ wirdCompletionAnnouncedDayKey: day });
    await screen.findByRole("article", { name: /Page 42/ });
    expect(screen.queryByTestId("mushaf-wird-complete")).not.toBeInTheDocument();
  });

  it("toggles focus mode with f key and exits with Escape or focus handle", async () => {
    setViewport(820, 1180);
    renderReader({ mushafTheme: "dark" });
    await screen.findByRole("article", { name: "صفحة ٤٢" });

    expect(screen.getByTestId("mushaf-top-left-back")).toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-focus-exit")).toBeNull();

    // Press 'f' to toggle focus mode
    fireEvent.keyDown(document.body, { key: "f" });
    expect(screen.queryByTestId("mushaf-top-left-back")).toBeNull();
    expect(screen.getByTestId("mushaf-control-bottom-center").firstElementChild).toBe(
      screen.getByTestId("mushaf-focus-exit"),
    );

    // Click focus exit handle
    fireEvent.click(screen.getByTestId("mushaf-focus-exit"));
    expect(screen.getByTestId("mushaf-top-left-back")).toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-focus-exit")).toBeNull();

    // Press 'f' again and exit with Escape
    fireEvent.keyDown(document.body, { key: "f" });
    expect(screen.queryByTestId("mushaf-top-left-back")).toBeNull();
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.getByTestId("mushaf-top-left-back")).toBeInTheDocument();
  });

  it("toggles tools once per centre tap and reverses colours without changing focus mode", async () => {
    setViewport(390, 844);
    const setMushafTheme = vi.fn();
    renderReader({ mushafTheme: "light", appTheme: "light", setMushafTheme });
    await screen.findByRole("article", { name: "صفحة ٤٢" });
    const paper = document.querySelector<HTMLElement>(".mushaf-paper")!;
    vi.spyOn(paper, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 390,
      height: 700,
      right: 390,
      bottom: 700,
    } as DOMRect);
    const tap = () => {
      fireEvent.pointerDown(paper, { pointerId: 71, button: 0, clientX: 195, clientY: 350 });
      fireEvent.pointerUp(paper, { pointerId: 71, button: 0, clientX: 195, clientY: 350 });
    };
    tap();
    expect(screen.getByTestId("mushaf-focus-exit")).toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-top-left-back")).not.toBeInTheDocument();
    tap();
    expect(screen.getByTestId("mushaf-top-left-back")).toBeInTheDocument();
    for (const [id, from, to] of [
      [72, 450, 350],
      [73, 350, 450],
    ]) {
      fireEvent.pointerDown(paper, { pointerId: id, button: 0, clientX: 195, clientY: from });
      fireEvent.pointerMove(paper, { pointerId: id, clientX: 195, clientY: to });
      fireEvent.pointerUp(paper, { pointerId: id, clientX: 195, clientY: to });
    }
    expect(setMushafTheme).toHaveBeenNthCalledWith(1, "midnight");
    expect(setMushafTheme).toHaveBeenLastCalledWith("light");
    expect(screen.getByTestId("mushaf-top-left-back")).toBeInTheDocument();
  });

  it("respects OS reduced motion during a drag while still turning on release", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: true,
        media: "(prefers-reduced-motion: reduce)",
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    setViewport(390, 844);
    const { setKhatmahPage } = renderReader({ reduceMotion: false });
    await screen.findByRole("article", { name: "صفحة ٤٢" });
    const paper = document.querySelector<HTMLElement>(".mushaf-paper")!;
    fireEvent.pointerDown(paper, { pointerId: 81, button: 0, clientX: 100, clientY: 350 });
    fireEvent.pointerMove(paper, { pointerId: 81, clientX: 200, clientY: 350 });
    expect(paper.style.transform).toBe("");
    fireEvent.pointerUp(paper, { pointerId: 81, clientX: 200, clientY: 350 });
    expect(setKhatmahPage).toHaveBeenCalledWith(43);
  });

  it("toggles between mushaf page mode and bilingual stream view via the options menu", async () => {
    const user = userEvent.setup();
    setViewport(390, 844);
    renderReader({ language: "en", direction: "ltr" });
    await screen.findByRole("article", { name: "Page 42" });

    // Open more menu
    await user.click(screen.getByTestId("mushaf-more-actions"));
    await screen.findByTestId("mushaf-quick-menu");

    // Select bilingual mode
    const bilingualBtn = screen.getByTestId("quick-mode-bilingual");
    fireEvent.click(bilingualBtn);

    // Bilingual stream view should now be displayed
    const bilingualView = await screen.findByTestId("bilingual-stream-view");
    expect(bilingualView).toBeInTheDocument();

    // From bilingual view, open more menu and switch back to mushaf
    fireEvent.click(screen.getByTestId("bilingual-more-button"));
    await screen.findByTestId("mushaf-quick-menu");
    fireEvent.click(screen.getByTestId("quick-mode-mushaf"));

    // Mushaf page should be restored
    await screen.findByRole("article", { name: "Page 42" });
    expect(screen.queryByTestId("bilingual-stream-view")).not.toBeInTheDocument();
  });

  it("toggles paired page translation beside the mushaf page on desktop", async () => {
    const user = userEvent.setup();
    setViewport(1440, 900);
    renderReader({ language: "en", direction: "ltr", mushafLayout: "spread" });
    await screen.findByRole("article");

    // Open quick menu via tool rail more action
    await user.click(screen.getByTestId("mushaf-rail-more"));
    await screen.findByTestId("mushaf-quick-menu");

    // Toggle paired page translation
    const translationToggle = screen.getByTestId("quick-page-translation-switch");
    await user.click(translationToggle);

    // Translation panel should now be in the document
    expect(await screen.findByRole("region", { name: "Page translation" })).toBeInTheDocument();
  });

  it("replaces the compact index with languages and exits without changing the page", async () => {
    setViewport(390, 844);
    const { setKhatmahPage } = renderReader({ language: "en", direction: "ltr" });
    await screen.findByTestId("mushaf-top-center-index");
    fireEvent.click(screen.getByTestId("mushaf-more-actions"));
    fireEvent.click(screen.getByTestId("quick-page-translation-switch"));
    expect(screen.getByRole("radio", { name: "English", exact: true })).toBeChecked();
    expect(screen.queryByTestId("mushaf-top-center-index")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("mushaf-more-actions")).toHaveLength(1);
    const english = await screen.findByRole("region", { name: "Translation for page 42" });
    english.scrollTop = 85;
    fireEvent.click(screen.getByRole("radio", { name: "العربية", exact: true }));
    expect(screen.getByRole("article", { name: "Page 42" })).toBeVisible();
    fireEvent.click(screen.getByRole("radio", { name: "English", exact: true }));
    expect(english.scrollTop).toBe(85);
    setKhatmahPage.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Exit translation mode" }));
    expect(screen.queryByRole("radio", { name: "English", exact: true })).not.toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Page 42" })).toBeVisible();
    await waitFor(() => expect(screen.getByTestId("mushaf-top-center-index")).toHaveFocus());
    expect(setKhatmahPage).not.toHaveBeenCalled();
  });
});
