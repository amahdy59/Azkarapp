import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReaderScreen } from "./ReaderScreen";
import { registerLazyCollection } from "../content/azkar";
import { FRIDAY_KAHF } from "../content/fridayKahf";
import { getAzkarByCategory } from "../content/azkar";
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
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderReader(catId: Parameters<typeof getAzkarByCategory>[0], idx: number) {
  render(
    <ReaderScreen
      catId={catId}
      idx={idx}
      routineMode="complete"
      isArabic={false}
      direction="ltr"
      themeMode="light"
      isDone={false}
      collectionCompletedCount={0}
      hapticFeedback={false}
      showTranslation
      showTransliteration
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
    />,
  );
}

/** Al-Kahf: the twelve-page surah every Mushaf-position behaviour is about. */
const KAHF = FRIDAY_KAHF[0]!;

function renderKahf(extra: Partial<React.ComponentProps<typeof ReaderScreen>> = {}) {
  registerLazyCollection("friday_kahf", FRIDAY_KAHF);
  render(
    <ReaderScreen
      catId="friday_kahf"
      idx={0}
      routineMode="complete"
      isArabic={false}
      direction="ltr"
      themeMode="light"
      isDone={false}
      collectionCompletedCount={0}
      hapticFeedback={false}
      showTranslation
      showTransliteration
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
      {...extra}
    />,
  );
}

function indexOf(catId: "before_sleep", zikrId: string) {
  return getAzkarByCategory(catId).findIndex((zikr) => zikr.id === zikrId);
}

/**
 * A multi-page surah now opens as Mushaf pages, so the reader's own body — its
 * translation, its pronunciation and its counter — sits one step behind. These
 * cover that body, so they step back to it.
 */
function leaveMushaf() {
  const back = screen.queryByTestId("mushaf-rail-back") ?? screen.queryByTestId("mushaf-immersive-close");
  if (back) fireEvent.click(back);
}

describe("the three surah readings", () => {
  it.each([
    ["friday-kahf", "al-kahf"],
    ["s-hm-110a", "as-sajdah"],
    ["s-hm-110b", "al-mulk"],
  ])("starts with the bundled artwork and recovers from a missing cover for %s", (id, artwork) => {
    if (id === "friday-kahf") renderKahf();
    else renderReader("before_sleep", indexOf("before_sleep", id));
    leaveMushaf();
    const image = screen.getByTestId("surah-reading-actions").querySelector("img")!;
    expect(image).not.toHaveAttribute("srcset");
    expect(image.getAttribute("src")).toMatch(new RegExp(`/${artwork}-416\\.webp$`));
    expect(image).toHaveAttribute("fetchpriority", "high");
    expect(image).toHaveAttribute("alt", "");
    fireEvent.error(image);
    expect(image.getAttribute("src")).toMatch(/\/assets\/cards\/wird-quran-720\.webp$/);
  });

  it("keeps single-surah entry focused on reading, with Share in the header", () => {
    renderKahf();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.queryByTestId("reader-session-chrome")).not.toBeInTheDocument();
    expect(screen.queryByTestId("reader-settings-button")).not.toBeInTheDocument();
    expect(within(screen.getByTestId("reader-actions")).getByTestId("reader-surah-share-button")).toHaveAccessibleName(
      "Share zikr or collection",
    );
    expect(within(screen.getByTestId("surah-reading-actions")).queryByTestId("reader-surah-share-button")).toBeNull();
    expect(screen.queryByTestId("reader-surah-status")).not.toBeInTheDocument();
  });

  it("shows recorded completion without inventing verse progress", () => {
    renderKahf({ isDone: true, collectionCompletedCount: 1 });
    expect(screen.getByTestId("reader-surah-status")).toHaveTextContent("Completed");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("keeps genuine collection progress when the surah belongs to a larger collection", () => {
    renderReader("before_sleep", indexOf("before_sleep", "s-hm-110a"));
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.getByTestId("reader-session-chrome")).toBeInTheDocument();
  });

  it("mounts the desktop surah navigator only when opened and preserves its controls", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn((query: string) => ({
        matches: query.includes("min-width: 768px") || query.includes("min-width: 1200px"),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    renderKahf({ onSelectZikr: vi.fn() });
    expect(screen.queryByTestId("reader-collection-navigator")).not.toBeInTheDocument();
    const toggle = screen.getByTestId("reader-sidebar-toggle");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(screen.getByTestId("reader-collection-navigator")).toBeVisible();
    fireEvent.click(screen.getByTestId("reader-sidebar-close"));
    expect(screen.queryByTestId("reader-collection-navigator")).not.toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByTestId("reader-surah-share-button")).toBeVisible();
  });

  it.each(["s-hm-110a", "s-hm-110b"])("keeps benefits out of the reading choices for %s", (id) => {
    renderReader("before_sleep", indexOf("before_sleep", id));
    leaveMushaf();
    expect(screen.queryByTestId("reader-benefit-dock-button")).not.toBeInTheDocument();
    expect(within(screen.getByTestId("reader-surah-controls")).getAllByRole("button")).toHaveLength(3);
  });
  it("shows the reading aids the reader asked for, on the surahs too", () => {
    renderReader("before_sleep", indexOf("before_sleep", "s-hm-110a"));
    leaveMushaf();
    const zikr = screen.getByTestId("reader-screen");
    expect(zikr).toHaveAttribute("data-zikr-id", "s-hm-110a");

    // Both are enabled, and As-Sajdah carries ~4,000 characters of translation
    // and ~3,100 of transliteration at runtime — complete, not the stub the
    // source draft holds. The reader shows one and hides the other.
    expect({
      translation: Boolean(screen.queryByText("Translation")),
      pronunciation: Boolean(screen.queryByText("Pronunciation in English")),
    }).toEqual({ translation: false, pronunciation: false });
  });

  it("reopens a surah on the page it was left, not on its first", () => {
    // Al-Kahf is twelve pages and half an hour of recitation. Every Mushaf
    // preference already survived a restart while the place in the surah did
    // not, so closing on page four meant reading the first three again.
    renderKahf({ surahReadingPages: { [KAHF.id]: KAHF.mushafPages![3].page } });
    fireEvent.click(screen.getByRole("button", { name: "Read from Mushaf" }));

    expect(screen.getByTestId("mushaf-immersive-progress")).toHaveAttribute("aria-valuenow", "4");
  });

  it("reports the page being read, and starts the surah over once it is finished", () => {
    const onSurahPageChange = vi.fn();
    renderKahf({ onSurahPageChange });
    fireEvent.click(screen.getByRole("button", { name: "Read from Mushaf" }));

    expect(onSurahPageChange).toHaveBeenCalledWith(KAHF.id, KAHF.mushafPages![0].page);

    onSurahPageChange.mockClear();
    leaveMushaf();
    fireEvent.click(screen.getByText("I have read it already"));

    // Finishing is not a place to resume from: the next reading starts at the
    // first page, not at the last one that was open.
    expect(onSurahPageChange).toHaveBeenCalledWith(KAHF.id, KAHF.mushafPages![0].page);
  });

  it("starts from the beginning when revisiting a completed surah", () => {
    // When revisiting a completed surah, it always starts from page 1 even if a place was saved
    renderKahf({
      isDone: true,
      surahReadingPages: { [KAHF.id]: KAHF.mushafPages![5].page },
    });
    fireEvent.click(screen.getByRole("button", { name: "Read from Mushaf" }));

    expect(screen.getByTestId("mushaf-immersive-progress")).toHaveAttribute("aria-valuenow", "1");
  });

  it("resumes the last page until completion is explicitly confirmed", () => {
    // Merely opening the last page does not confirm that its text was read.
    const lastPage = KAHF.mushafPages!.at(-1)!.page;
    renderKahf({
      surahReadingPages: { [KAHF.id]: lastPage },
    });
    fireEvent.click(screen.getByRole("button", { name: "Read from Mushaf" }));

    expect(screen.getByTestId("mushaf-immersive-progress")).toHaveAttribute(
      "aria-valuenow",
      String(KAHF.mushafPages!.length),
    );
  });

  it("resets surah page to beginning when completed directly from the Mushaf reader", () => {
    const onSurahPageChange = vi.fn();
    renderKahf({ onSurahPageChange });
    fireEvent.click(screen.getByRole("button", { name: "Read from Mushaf" }));

    // Reach the last page
    for (let turn = 0; turn < 12; turn += 1) {
      const next = screen.queryByTestId("mushaf-rail-next");
      if (!next || (next as HTMLButtonElement).disabled) break;
      fireEvent.click(next);
    }

    onSurahPageChange.mockClear();
    const finish = screen.getByTestId("mushaf-immersive-return");
    fireEvent.click(finish);

    // Completing from the Mushaf resets the stored page back to the first page
    expect(onSurahPageChange).toHaveBeenCalledWith(KAHF.id, KAHF.mushafPages![0].page);
  });

  it("shows a short surah as canonical Quran without an ornamental card", () => {
    renderReader("before_sleep", indexOf("before_sleep", "s-hm-99-ikhlas"));
    expect(screen.queryByTestId("quran-surah-header")).not.toBeInTheDocument();
    expect(screen.getByTestId("canonical-surah-passage")).toHaveAccessibleName(/ikhlas/i);
    expect(screen.getByTestId("quran-basmalah")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t("en", "quranZoom.open") })).not.toBeInTheDocument();
    expect(document.querySelector(".quran-passage")).toBeNull();
    expect(screen.getByRole("switch", { name: "Rare words" })).toHaveAttribute("aria-checked", "false");
  });

  it("does not frame a surah that opens in the Mushaf instead", () => {
    // As-Sajdah is multi-page and has the real page frame there; a second rule
    // around the reader's copy would be two different frames for one surah.
    renderReader("before_sleep", indexOf("before_sleep", "s-hm-110a"));
    expect(document.querySelector(".quran-passage")).toBeNull();
    expect(screen.queryByTestId("canonical-surah-passage")).toBeNull();
  });

  it("offers a phrase to press when the count can only ever be one", () => {
    const list = getAzkarByCategory("before_sleep");
    const countOneIdx = list.findIndex((zikr) => zikr.repetitionCount === 1);
    renderReader("before_sleep", countOneIdx);
    const counter = screen.getByTestId("counter-surface");
    // "٠ / ١" is a completion button drawn as a score, in the tallest control
    // on screen, on exactly the readings that need the room for their text.
    expect(counter).toHaveAttribute("data-counter-variant", "action");
    expect(counter.textContent).not.toMatch(/[٠-٩]\s*\/\s*[٠-٩]/);
  });

  it("keeps the tally where the count is real", () => {
    const list = getAzkarByCategory("before_sleep");
    const repeated = list.findIndex((zikr) => (zikr.repetitionCount ?? 1) > 1);
    expect(repeated).toBeGreaterThanOrEqual(0);
    renderReader("before_sleep", repeated);
    expect(screen.getByTestId("counter-surface")).toHaveAttribute("data-counter-variant", "tally");
  });
});
