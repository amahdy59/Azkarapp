import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as timings from "../audio/quranTimings";
import type { PlaybackEntry } from "../audio/audioTypes";
import QuranListeningReader from "./QuranListeningReader";
import ContinuousReader from "./QuranSurahListeningReader";

const loader = vi.hoisted(() => ({ error: false }));

function selectPage(index: number) {
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
  fireEvent.click(screen.getAllByRole("option")[index]!);
}

vi.mock("../hooks/useListeningMushafPage", () => ({
  useListeningMushafPage: (page: number) => ({
    error: loader.error,
    result: loader.error
      ? null
      : {
          page,
          qcf: false,
          lines: [
            [
              { verseKey: page === 562 ? "67:1" : "67:13", position: 1, isEnd: 0, text: "fixture" },
              { verseKey: page === 562 ? "67:1" : "67:13", position: 2, isEnd: 1, text: "1" },
            ],
          ],
        },
  }),
}));
const entry = {
  entryId: "test",
  arabicText: Array.from({ length: 30 }, (_, index) => `fixture ﴿${index + 1}﴾`).join(" "),
  translation: Array.from({ length: 30 }, (_, index) => `Meaning ${index + 1} (${index + 1})`).join(" "),
  quranRange: { surah: 67, ayahStart: 1, ayahEnd: 30 },
  mushafPages: [
    { page: 562, startAyah: 1, endAyah: 12 },
    { page: 563, startAyah: 13, endAyah: 26 },
    { page: 564, startAyah: 27, endAyah: 30 },
  ],
} as PlaybackEntry;
const annotation: timings.QuranTimingAnnotation = {
  variantId: "test",
  sha256: "a".repeat(64),
  durationMs: 5000,
  unit: "milliseconds",
  source: "Synthetic test only",
  authoredBy: "Author",
  reviewedBy: "Reviewer",
  reviewedAt: "2026-10-08",
  reviewStatus: "approved",
  verses: [
    { verseKey: "67:1", startMs: 0, endMs: 2000, words: [{ position: 1, startMs: 0, endMs: 2000 }] },
    { verseKey: "67:13", startMs: 2000, endMs: 5000 },
  ],
};

describe("read-only listening controls", () => {
  beforeEach(() => {
    loader.error = false;
    vi.spyOn(timings, "resolveQuranTiming").mockReturnValue(null);
  });
  afterEach(() => vi.restoreAllMocks());
  it("reveals a cue above the reading viewport without reserving header space", () => {
    vi.mocked(timings.resolveQuranTiming).mockReturnValue(annotation);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function () {
      const top = this.matches(".audio-expanded-text") ? 100 : this.matches("[data-playback-word]") ? 80 : 0;
      const bottom = this.matches(".audio-expanded-text") ? 300 : top + 20;
      return { top, bottom, left: 0, right: 200, width: 200, height: bottom - top, x: 0, y: top, toJSON: () => {} };
    });
    const wrapper = document.createElement("div");
    wrapper.className = "floating-audio-player--expanded";
    const host = document.createElement("div");
    const viewport = document.createElement("div");
    viewport.className = "audio-expanded-text";
    viewport.scrollTop = 100;
    const scrollTo = vi.fn();
    viewport.scrollTo = scrollTo;
    wrapper.append(host, viewport);
    document.body.append(wrapper);
    const { unmount } = render(
      <QuranListeningReader entry={entry} segment={null} currentTime={1} language="en" recoveryHost={host} />,
      { container: viewport },
    );
    expect(scrollTo).toHaveBeenCalledWith({ top: 72, behavior: "instant" });
    unmount();
    wrapper.remove();
  });
  it("discloses following preferences in the shared options host without an Info button or resetting state", () => {
    vi.mocked(timings.resolveQuranTiming).mockReturnValue(annotation);
    const host = document.createElement("div");
    document.body.append(host);
    const show = (preferencesHost: HTMLElement | null) => (
      <QuranListeningReader
        entry={entry}
        segment={null}
        currentTime={1}
        language="en"
        preferencesHost={preferencesHost}
      />
    );
    const { container, rerender, unmount } = render(show(null));
    expect(screen.queryByRole("button", { name: "Listening options" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Follow recitation" })).toBeNull();
    rerender(show(host));
    const words = screen.getByRole("switch", { name: "Highlight words" });
    expect(host).toContainElement(words);
    expect(container.querySelector('[data-testid="quran-listening-preferences"]')).toBeNull();
    fireEvent.click(words);
    expect(words).toHaveAttribute("aria-checked", "false");
    rerender(show(null));
    expect(host).toBeEmptyDOMElement();
    rerender(show(host));
    expect(screen.getByRole("switch", { name: "Highlight words" })).toHaveAttribute("aria-checked", "false");
    unmount();
    expect(host).toBeEmptyDOMElement();
    host.remove();
  });
  it("keeps accessible page selection in reading options without a bottom navigation row", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const { container, unmount } = render(
      <QuranListeningReader entry={entry} segment={null} currentTime={0} language="en" recoveryHost={host} />,
    );
    expect(host).toBeEmptyDOMElement();
    expect(container.querySelector("nav")).toBeNull();
    expect(container.querySelector("[data-page-navigation]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Next", exact: true })).toBeNull();
    expect(
      container.querySelector("[data-testid=quran-listening-preferences] [data-listening-controls]"),
    ).not.toBeNull();
    const next = screen.getByRole("combobox");
    expect(host).not.toContainElement(next);
    selectPage(1);
    expect(container.querySelector('[data-mushaf-page="563"]')).not.toBeNull();
    expect(screen.getByRole("combobox", { name: /Browse page/ })).toHaveTextContent("563");
    unmount();
    expect(host).toBeEmptyDOMElement();
    host.remove();
  });
  it("offers Arabic following recovery after manual browsing and restores reading focus", () => {
    vi.mocked(timings.resolveQuranTiming).mockReturnValue(annotation);
    const { container } = render(
      <div className="audio-expanded-text" tabIndex={-1}>
        <QuranListeningReader entry={entry} segment={null} currentTime={3} language="ar" />
      </div>,
    );
    expect(screen.queryByRole("button", { name: "العودة للآية الحالية" })).toBeNull();
    selectPage(0);
    expect(container.querySelector('[data-mushaf-page="562"]')).not.toBeNull();
    const resume = screen.getByRole("button", { name: "العودة للآية الحالية" });
    resume.focus();
    fireEvent.click(resume);
    expect(container.querySelector('[data-mushaf-page="563"]')).not.toBeNull();
    expect(container.querySelector(".audio-expanded-text")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "العودة للآية الحالية" })).toBeNull();
  });
  it("fits enlarged Arabic into portions and restores the printed page without changing meaning", () => {
    const { container, rerender } = render(
      <QuranListeningReader entry={entry} segment={null} currentTime={0} language="en" magnification={150} />,
    );
    const body = container.querySelector(".audio-listening-body")!;
    const pane = screen.getByRole("region", { name: "Enlarged reading" });
    expect(body).toHaveAttribute("data-listening-magnified", "true");
    expect(pane).toHaveAttribute("tabindex", "0");
    expect(pane.querySelector("[data-zoom-word]")).not.toBeNull();
    expect(
      screen.getByTestId("quran-page-translation").querySelector('[data-translation-verse="67:1"]'),
    ).not.toBeNull();
    rerender(<QuranListeningReader entry={entry} segment={null} currentTime={0} language="en" magnification={100} />);
    expect(body).toHaveAttribute("data-listening-magnified", "false");
    expect(screen.queryByRole("region", { name: "Enlarged reading" })).toBeNull();
    expect(container.querySelector('[data-mushaf-page="562"]')).not.toBeNull();
  });
  it("retains the reviewed page text outside the live status when layout data is unavailable and recovers on retry", () => {
    loader.error = true;
    render(<QuranListeningReader entry={entry} segment={null} currentTime={0} language="en" magnification={200} />);
    const fallback = screen.getByTestId("audio-quran-fallback-text");
    expect(fallback.textContent).toBe(Array.from({ length: 12 }, (_, index) => `fixture ﴿${index + 1}﴾`).join(" "));
    expect(fallback.closest("[role=status]")).toBeNull();
    expect(fallback).toHaveAttribute("lang", "ar");
    const expectedSize = document.createElement("span");
    expectedSize.style.fontSize = "calc(1.5rem * 2)";
    expect(fallback.style.fontSize).toBe(expectedSize.style.fontSize);
    loader.error = false;
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(screen.queryByTestId("audio-quran-fallback-text")).toBeNull();
    expect(screen.getByRole("region", { name: "Enlarged reading" })).toBeInTheDocument();
  });
  it("allows manual browsing while explaining unavailable exact-recording alignment", () => {
    const { container } = render(<QuranListeningReader entry={entry} segment={null} currentTime={0} language="en" />);
    expect(screen.queryByRole("button", { name: "Follow recitation" })).toBeNull();
    expect(screen.getByText(/Following is not available/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Highlight words" })).toBeNull();
    expect(container.querySelector('[data-mushaf-page="562"]')).not.toBeNull();
    selectPage(1);
    expect(container.querySelector('[data-mushaf-page="563"]')).not.toBeNull();
    expect(container.querySelector('[aria-hidden="true"] button')).toBeNull();
  });
  it("follows verified verse changes, pauses on manual browsing and returns without moving focus", () => {
    vi.mocked(timings.resolveQuranTiming).mockReturnValue(annotation);
    const props = { entry, segment: null, language: "en" as const };
    const show = (currentTime: number) => (
      <div className="audio-expanded-text">
        <QuranListeningReader {...props} currentTime={currentTime} />
      </div>
    );
    const { container, rerender } = render(show(0.5));
    const follow = screen.getByRole("switch", { name: "Follow recitation" });
    expect(follow).toHaveAttribute("aria-checked", "true");
    follow.focus();
    rerender(show(3));
    expect(container.querySelector('[data-mushaf-page="563"]')).not.toBeNull();
    expect(follow).toHaveFocus();
    selectPage(0);
    expect(follow).toHaveAttribute("aria-checked", "false");
    expect(container.querySelector('[data-mushaf-page="562"]')).not.toBeNull();
    fireEvent.click(follow);
    expect(container.querySelector('[data-mushaf-page="563"]')).not.toBeNull();
    fireEvent.wheel(container.querySelector(".audio-expanded-text")!);
    expect(follow).toHaveAttribute("aria-checked", "false");
  });
  it("retains an English browsed page across translation gestures and playback updates until following resumes", () => {
    vi.mocked(timings.resolveQuranTiming).mockReturnValue(annotation);
    const show = (currentTime: number) => (
      <div className="audio-expanded-text" tabIndex={-1}>
        <QuranListeningReader entry={entry} segment={null} currentTime={currentTime} language="en" />
      </div>
    );
    const { container, rerender } = render(show(3));
    const follow = screen.getByRole("switch", { name: "Follow recitation" });
    selectPage(0);
    fireEvent.pointerDown(screen.getByTestId("quran-page-translation").querySelector("[role=region]")!);
    rerender(show(4));
    expect(container.querySelector('[data-mushaf-page="562"]')).not.toBeNull();
    expect(follow).toHaveAttribute("aria-checked", "false");
    fireEvent.click(follow);
    expect(container.querySelector('[data-mushaf-page="563"]')).not.toBeNull();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowUp" });
    expect(follow).toHaveAttribute("aria-checked", "true");
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
    fireEvent.keyDown(container.querySelector(".audio-expanded-text")!, { key: "PageUp" });
    expect(follow).toHaveAttribute("aria-checked", "false");
    fireEvent.click(follow);
    fireEvent.wheel(container.querySelector(".audio-expanded-text")!);
    expect(follow).toHaveAttribute("aria-checked", "false");
  });
  it("makes word emphasis optional and clears it after a recording loses approved alignment", () => {
    vi.mocked(timings.resolveQuranTiming).mockReturnValue(annotation);
    const { container, rerender } = render(
      <QuranListeningReader entry={entry} segment={null} currentTime={1} language="en" />,
    );
    const words = screen.getByRole("switch", { name: "Highlight words" });
    expect(words).toHaveAttribute("aria-checked", "true");
    expect(container.querySelector('[data-playback-word="true"]')).not.toBeNull();
    fireEvent.click(words);
    expect(container.querySelector('[data-playback-word="true"]')).toBeNull();
    fireEvent.click(words);
    expect(container.querySelector('[data-playback-word="true"]')).not.toBeNull();
    expect(container.querySelector("[data-playback-line]")).toBeNull();
    expect(container.querySelector('[data-current-ayah-marker="true"]')).not.toBeNull();
    expect(container.querySelector('[aria-current="true"]')).not.toBeNull();
    vi.mocked(timings.resolveQuranTiming).mockReturnValue(null);
    rerender(
      <QuranListeningReader
        entry={entry}
        segment={{ variantId: "different" } as never}
        currentTime={1}
        language="en"
      />,
    );
    expect(container.querySelector('[data-playback-word="true"]')).toBeNull();
  });
  it("pairs meaning with the actual visible verse keys and follows audio without retaining the previous page", () => {
    vi.mocked(timings.resolveQuranTiming).mockReturnValue(annotation);
    const toolbar = document.createElement("header");
    document.body.append(toolbar);
    const show = (currentTime: number) => (
      <QuranListeningReader
        entry={entry}
        segment={null}
        currentTime={currentTime}
        language="en"
        readingViewHost={toolbar}
      />
    );
    const { container, rerender } = render(show(1));
    const translation = screen.getByTestId("quran-page-translation");
    expect(translation).toHaveAttribute("hidden");
    const trigger = screen.getByRole("button", { name: "Reading view" });
    expect(toolbar).toContainElement(trigger);
    fireEvent.keyDown(trigger, { key: "Enter" });
    fireEvent.click(screen.getByRole("menuitemradio", { name: "English translation" }));
    expect(translation).not.toHaveAttribute("hidden");
    expect(translation.querySelector('[data-translation-verse="67:1"]')).toHaveAttribute("aria-current", "true");
    expect(translation.querySelector('[data-translation-verse="67:2"]')).toBeNull();
    expect(translation.closest("[aria-live]")).toBeNull();
    rerender(show(3));
    expect(container.querySelector('[data-mushaf-page="563"]')).not.toBeNull();
    expect(translation.querySelector('[data-translation-verse="67:1"]')).toBeNull();
    expect(translation.querySelector('[data-translation-verse="67:13"]')).toHaveAttribute("aria-current", "true");
    selectPage(0);
    expect(translation.querySelector('[data-translation-verse="67:1"]')).not.toBeNull();
    expect(translation.querySelector('[aria-current="true"]')).toBeNull();
    toolbar.remove();
  });
  it("keeps only the selected fallback page meanings offline and hides English in Arabic mode", () => {
    loader.error = true;
    const { rerender } = render(<QuranListeningReader entry={entry} segment={null} currentTime={0} language="en" />);
    expect(screen.getByTestId("quran-page-translation").querySelectorAll("[data-translation-verse]")).toHaveLength(12);
    selectPage(1);
    const verses = screen.getByTestId("quran-page-translation").querySelectorAll("[data-translation-verse]");
    expect(verses).toHaveLength(14);
    expect(verses[0]).toHaveAttribute("data-translation-verse", "67:13");
    rerender(<QuranListeningReader entry={entry} segment={null} currentTime={0} language="ar" />);
    expect(screen.queryByTestId("quran-page-translation")).toBeNull();
  });
});

describe("continuous surah listening", () => {
  it("keeps following when focus moves to controls but pauses for manual reading", () => {
    const { container } = render(
      <div>
        <button type="button">Audio options</button>
        <div className="audio-expanded-text" tabIndex={-1}>
          <ContinuousReader entry={entry} segment={null} currentTime={1} language="en" preferencesHost={null} />
        </div>
      </div>,
    );
    const viewport = container.querySelector<HTMLElement>(".audio-expanded-text")!;
    viewport.focus();
    screen.getByRole("button", { name: "Audio options" }).focus();
    expect(screen.queryByRole("button", { name: "Return to current verse" })).toBeNull();
    fireEvent.wheel(viewport);
    expect(screen.getByRole("button", { name: "Return to current verse" })).toBeInTheDocument();
  });

  it("honors End across late page fitting until the user browses elsewhere", () => {
    const callbacks: ResizeObserverCallback[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: ResizeObserverCallback) {
          callbacks.push(callback);
        }
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    const { container, unmount } = render(
      <div className="audio-expanded-text" tabIndex={-1} role="region" aria-label="Test reading">
        <ContinuousReader entry={entry} segment={null} currentTime={1} language="ar" preferencesHost={null} />
      </div>,
    );
    const viewport = container.querySelector<HTMLElement>(".audio-expanded-text")!;
    const scroll = vi.fn();
    viewport.scrollTo = scroll;
    Object.defineProperty(viewport, "scrollHeight", { configurable: true, value: 1000 });
    viewport.focus();
    fireEvent.keyDown(viewport, { key: "End" });
    expect(scroll).toHaveBeenLastCalledWith({ top: 1000, behavior: "instant" });
    Object.defineProperty(viewport, "scrollHeight", { configurable: true, value: 1600 });
    callbacks.forEach((callback) => callback([], {} as ResizeObserver));
    expect(scroll).toHaveBeenLastCalledWith({ top: 1600, behavior: "instant" });
    fireEvent.wheel(viewport);
    scroll.mockClear();
    callbacks.forEach((callback) => callback([], {} as ResizeObserver));
    expect(scroll).not.toHaveBeenCalled();
    unmount();
    vi.unstubAllGlobals();
  });
  beforeEach(() => {
    loader.error = false;
    vi.spyOn(timings, "resolveQuranTiming").mockReturnValue(annotation);
  });
  afterEach(() => vi.restoreAllMocks());
  it("retains fifteen canonical slots per passage and enlarges both page dimensions", () => {
    const { container, rerender } = render(
      <ContinuousReader
        entry={entry}
        segment={null}
        currentTime={0}
        language="ar"
        theme="light"
        textScale="medium"
        preferencesHost={null}
      />,
    );
    const pages = container.querySelectorAll(".audio-listening-page");
    expect(pages).toHaveLength(3);
    for (const page of pages) expect(page.querySelectorAll("[data-mushaf-column] > div")).toHaveLength(15);
    expect(pages[0]).toHaveStyle({ width: "calc(100% * 1)" });
    expect(container.querySelector('[data-mushaf-surah-number="68"]')).toBeNull();
    expect(container.querySelector(".audio-listening-stream")).toHaveClass("theme-light", "bg-background");
    rerender(
      <ContinuousReader
        entry={entry}
        segment={null}
        currentTime={0}
        language="ar"
        theme="midnight"
        textScale="large"
        magnification={150}
        preferencesHost={null}
      />,
    );
    expect(container.querySelectorAll(".audio-listening-zoom")).toHaveLength(3);
    expect(screen.getAllByRole("region", { name: "قراءة مكبّرة" })).toHaveLength(3);
    expect(container.querySelector(".audio-listening-stream")).toHaveClass("theme-midnight");
  });
  it("keeps every passage mounted without page controls and restores following after keyboard browsing", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const { container, unmount } = render(
      <div className="audio-expanded-reading">
        <div className="audio-expanded-text" tabIndex={-1} role="region" aria-label="Test reading">
          <ContinuousReader
            entry={entry}
            segment={null}
            currentTime={1}
            language="ar"
            preferencesHost={null}
            recoveryHost={host}
          />
        </div>
      </div>,
    );
    expect(container.querySelectorAll("[data-listening-passage]")).toHaveLength(3);
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("button", { name: "الصفحة التالية" })).toBeNull();
    const viewport = container.querySelector<HTMLElement>(".audio-expanded-text")!;
    fireEvent.keyDown(viewport, { key: "PageDown" });
    const resume = screen.getByRole("button", { name: "العودة للآية الحالية" });
    expect(host).toContainElement(resume);
    expect(container.querySelector(".audio-listening-resume")).toBeNull();
    fireEvent.click(resume);
    expect(viewport).toHaveFocus();
    expect(screen.queryByRole("button", { name: "العودة للآية الحالية" })).toBeNull();
    expect(container.querySelectorAll("[data-listening-passage]")).toHaveLength(3);
    unmount();
    expect(host).toBeEmptyDOMElement();
    host.remove();
  });
  it("retains the complete offline passage and meaning without a page picker", () => {
    loader.error = true;
    render(<ContinuousReader entry={entry} segment={null} currentTime={0} language="en" preferencesHost={null} />);
    expect(
      screen
        .getAllByTestId("audio-quran-fallback-text")
        .map((element) => element.textContent)
        .join(""),
    ).toBe(entry.arabicText);
    expect(screen.getByTestId("quran-page-translation").querySelectorAll("[data-translation-verse]")).toHaveLength(30);
    expect(screen.queryByRole("combobox")).toBeNull();
  });
});
