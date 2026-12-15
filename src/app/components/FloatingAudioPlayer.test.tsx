import { webcrypto } from "node:crypto";
import { Blob } from "node:buffer";
import { DecompressionStream } from "node:stream/web";
import { readFileSync } from "node:fs";
import { loadAudioWaveform } from "../audio/audioWaveform";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, beforeAll, describe, expect, it, vi } from "vitest";
import * as listeningTimings from "../audio/listeningTimings";
import type { AudioController } from "../audio/AudioProvider";
import { createInitialAudioState } from "../audio/audioReducer";
import type { PlaybackEntry, PlaybackPlan, ResolvedAudioSegment } from "../audio/audioTypes";
import { FloatingAudioPlayer } from "./FloatingAudioPlayer";
import { getReadingFontSizeRem } from "../screens/readingTypography";
import verifiedWaveforms from "../audio/audioWaveforms.json";
import { SURAHS } from "../content/surahInfo";
import { t } from "../i18n";

beforeAll(async () => {
  vi.stubGlobal("crypto", webcrypto);
  vi.stubGlobal("Blob", Blob);
  vi.stubGlobal("DecompressionStream", DecompressionStream);
  vi.stubGlobal(
    "fetch",
    async (url: string) => new Response(readFileSync(`docs/audio/timing-assets/${url.split("/").pop()}`)),
  );
  await loadAudioWaveform({
    url: `https://audio.test/file?sha256=${Object.keys(verifiedWaveforms)[0]}`,
  } as ResolvedAudioSegment);
  vi.unstubAllGlobals();
});

const segment: ResolvedAudioSegment = {
  id: "segment-1",
  variantId: "variant-1",
  voiceId: "voice-1",
  voiceName: "Test reciter",
  sourceName: "Test source",
  attribution: "Test attribution",
  url: "https://example.com/audio.mp3",
  durationMs: 600_000,
  mimeType: "audio/mpeg",
};

const entry: PlaybackEntry = {
  entryId: "entry-1",
  zikrId: "m-hm-75",
  canonicalKey: "quran-002-255",
  audioAssetId: "asset-1",
  titleArabic: "آية الكرسي",
  titleEnglish: "Ayat al-Kursi",
  contentKind: "quran",
  repetitions: 1,
  prescribedRepetitions: 1,
  repetitionUnit: "zikr",
  supportedModes: ["play-once"],
  defaultVoiceId: "voice-1",
  segmentsByVoice: { "voice-1": [segment] },
  availableVoiceIds: ["voice-1"],
};

const plan: PlaybackPlan = {
  id: "plan-1",
  context: { category: "morning", routineMode: "core", source: "single" },
  entries: [entry],
  createdAt: 1,
};

function createController(): AudioController {
  return {
    autoAdvance: true,
    setAutoAdvance: vi.fn(),
    state: {
      ...createInitialAudioState(),
      status: "playing",
      plan,
      currentTime: 120,
      duration: 600,
      currentVoiceId: "voice-1",
    },
    preferences: {
      quranReciterId: "voice-1",
      duaVoiceId: "voice-1",
      playbackRate: 1,
      volume: 1,
      muted: false,
      continueOnNavigation: true,
    },
    currentEntry: entry,
    currentSegment: segment,
    startPlan: vi.fn(() => true),
    selectEntry: vi.fn(() => true),
    play: vi.fn(),
    pause: vi.fn(),
    stop: vi.fn(),
    next: vi.fn(),
    previous: vi.fn(),
    replay: vi.fn(),
    retry: vi.fn(),
    skip: vi.fn(),
    seek: vi.fn(),
    setVolume: vi.fn(),
    toggleMuted: vi.fn(),
    setPlaybackRate: vi.fn(),
    setVoice: vi.fn(),
    setPreferredDuaVoice: vi.fn(),
    setContinueOnNavigation: vi.fn(),
    setPlaybackMode: vi.fn(),
  };
}

describe("FloatingAudioPlayer", () => {
  it("retains App-owned expansion across reader host remounts without restarting playback", () => {
    const controller = createController();
    const change = vi.fn();
    const props = { controller, language: "en" as const, expanded: true, onExpandedChange: change };
    const view = render(<FloatingAudioPlayer {...props} dockedInReader />);
    expect(screen.getByTestId("audio-reference-dock")).toBeVisible();
    view.unmount();
    render(<FloatingAudioPlayer {...props} />);
    expect(screen.getByTestId("audio-reference-dock")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Minimize player" }));
    expect(change).toHaveBeenCalledWith(false);
    expect(controller.state.currentTime).toBe(120);
    expect(controller.play).not.toHaveBeenCalled();
    expect(controller.stop).not.toHaveBeenCalled();
  });
  it("keeps five expanded Mushaf transport actions and compact track navigation", () => {
    const controller = createController();
    const quranEntry = {
      ...entry,
      quranRange: { surah: 67, ayahStart: 1, ayahEnd: 30 },
      mushafPages: [{ page: 562, startAyah: 1, endAyah: 12 }],
    };
    controller.currentEntry = quranEntry;
    controller.state.plan = { ...plan, entries: [quranEntry, { ...quranEntry, entryId: "next" }] };
    controller.surahNavigation = {
      tracks: SURAHS,
      index: 66,
      pendingIndex: null,
      errorIndex: null,
      select: vi.fn(() => true),
      retry: vi.fn(),
      dismissError: vi.fn(),
    };
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    expect(screen.getByRole("button", { name: "Next surah" })).toBeVisible();
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    expect(screen.getByRole("button", { name: "Previous surah" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Next surah" })).toBeVisible();
    const row = document.querySelector(".audio-expanded-transport")!;
    expect(row.querySelectorAll("button")).toHaveLength(5);
    fireEvent.click(screen.getByRole("button", { name: "Previous surah" }));
    expect(controller.previous).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Next surah" }));
    expect(controller.next).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Forward 10 seconds" }));
    expect(controller.seek).toHaveBeenCalledWith(130);
    fireEvent.click(screen.getByRole("button", { name: "Audio options", exact: true }));
    fireEvent.click(screen.getByRole("tab", { name: "Queue", exact: true }));
    expect(screen.getByTestId("audio-queue-sheet")).toBeVisible();
    expect(controller.stop).not.toHaveBeenCalled();
  });

  it.each(["ar", "en"] as const)("keeps metadata passive and view/options actions independent in %s", (language) => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language={language} />);
    const title = screen.getByTestId("audio-compact-title");
    expect(title.closest("button")).toBeNull();
    fireEvent.click(title);
    expect(screen.getByRole("region", { name: t(language, "audioPlayer.region") })).toHaveAttribute(
      "data-variant",
      "compact",
    );
    const open = screen.getByTestId("reader-audio-expand");
    expect(open).toHaveTextContent(t(language, "audioPlayer.openShort"));
    const options = screen.getByTestId("compact-audio-options");
    expect(options).toHaveTextContent(t(language, "audioPlayer.optionsShort"));
    fireEvent.click(options);
    expect(screen.getByRole("dialog", { name: t(language, "audioPlayer.options") })).toBeVisible();
    expect(screen.getByRole("button", { name: t(language, "common.close"), exact: true })).toHaveFocus();
    expect(screen.getByRole("region", { name: t(language, "audioPlayer.region") })).toHaveAttribute(
      "data-variant",
      "compact",
    );
    fireEvent.click(screen.getByRole("button", { name: t(language, "common.close"), exact: true }));
    fireEvent.click(open);
    expect(screen.getByRole("button", { name: t(language, "audioPlayer.collapse") })).toHaveTextContent(
      t(language, "audioPlayer.minimizeShort"),
    );
    expect(screen.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true })).toHaveTextContent(
      t(language, "audioPlayer.optionsShort"),
    );
    expect(controller.stop).not.toHaveBeenCalled();
    expect(controller.pause).not.toHaveBeenCalled();
  });

  it.each(["ar", "en"] as const)("stops playback when closing the compact player in %s", (language) => {
    const controller = createController();
    const onClose = vi.fn();
    render(<FloatingAudioPlayer controller={controller} language={language} onClose={onClose} />);
    const close = screen.getByRole("button", { name: t(language, "audioPlayer.stop"), exact: true });
    expect(close).toHaveAttribute("title", t(language, "audioPlayer.stop"));
    fireEvent.click(close);
    expect(controller.stop).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
    expect(controller.pause).not.toHaveBeenCalled();
  });

  it.each(["ar", "en"] as const)("names icon actions with localized hover hints in %s", (language) => {
    const controller = createController();
    const onClose = vi.fn();
    const view = render(<FloatingAudioPlayer controller={controller} language={language} onClose={onClose} />);
    const action = (key: Parameters<typeof t>[1]) =>
      (key === "audioPlayer.volume" && screen.queryByRole("dialog", { name: t(language, "audioPlayer.options") })
        ? within(screen.getByRole("dialog", { name: t(language, "audioPlayer.options") }))
        : screen
      ).getByRole("button", { name: t(language, key), exact: true });
    const expectHint = (key: Parameters<typeof t>[1]) => {
      expect(action(key)).toHaveAttribute("title", t(language, key));
    };

    expectHint("audioPlayer.stop");
    expectHint("audioPlayer.pause");
    fireEvent.click(action("audioPlayer.pause"));
    expect(controller.pause).toHaveBeenCalledOnce();
    expect(controller.stop).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    controller.state.status = "paused";
    view.rerender(<FloatingAudioPlayer controller={controller} language={language} onClose={onClose} />);
    expectHint("audioPlayer.play");
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    expectHint("audioPlayer.stop");
    expectHint("audioPlayer.play");
    fireEvent.click(action("audioPlayer.options"));
    expectHint("common.close");
    expectHint("audioPlayer.volume");
    fireEvent.click(action("audioPlayer.volume"));
    expectHint("audioPlayer.mute");
    controller.preferences.muted = true;
    view.rerender(<FloatingAudioPlayer controller={controller} language={language} onClose={onClose} />);
    expectHint("audioPlayer.unmute");
    fireEvent.keyDown(screen.getByRole("slider", { name: t(language, "audioPlayer.volume") }), { key: "Escape" });
    fireEvent.click(action("common.close"));
    fireEvent.click(action("audioPlayer.stop"));
    expect(controller.stop).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("reveals a distant current track on opening Queue and clearing search without moving focus or ancestors", () => {
    const controller = createController();
    const entries = Array.from({ length: 80 }, (_, i) => ({
      ...entry,
      entryId: `track-${i}`,
      titleEnglish: `Track ${i + 1}`,
    }));
    controller.state.plan = { ...plan, entries };
    controller.state.entryIndex = 60;
    controller.currentEntry = entries[60];
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const top = this.matches(".audio-unified-queue")
        ? 100
        : this.matches(".audio-queue-item[aria-current]")
          ? 500
          : 0;
      const height = this.matches(".audio-unified-queue") ? 200 : 48;
      return { x: 0, y: top, top, bottom: top + height, left: 0, right: 300, width: 300, height, toJSON: () => ({}) };
    });
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    fireEvent.click(screen.getByTestId("compact-audio-options"));
    const queue = screen.getByTestId("audio-queue-sheet");
    expect(queue.scrollTop).toBe(0);
    fireEvent.click(screen.getByRole("tab", { name: "Queue", exact: true }));
    expect(queue.scrollTop).toBe(248);
    const search = screen.getByRole("searchbox", { name: "Search tracks" });
    search.focus();
    fireEvent.change(search, { target: { value: "Track 2" } });
    queue.scrollTop = 0;
    fireEvent.change(search, { target: { value: "" } });
    expect(queue.scrollTop).toBe(248);
    expect(search).toHaveFocus();
    expect(queue.parentElement?.scrollTop).toBe(0);
    expect(controller.selectEntry).not.toHaveBeenCalled();
  });

  it("keeps the complete title in single-line labels, accessible expansion and the wrapping track list", () => {
    const controller = createController();
    const title = "A complete recording title that remains available when the narrow header needs an ellipsis";
    const titledEntry = { ...entry, titleEnglish: title };
    controller.currentEntry = titledEntry;
    controller.state.plan = { ...plan, entries: [titledEntry] };
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    expect(screen.getByTestId("audio-compact-title")).toHaveClass("audio-track-title");
    expect(screen.getByTestId("audio-compact-title")).toHaveAttribute("title", title);
    expect(screen.getByTestId("reader-audio-expand")).toHaveAccessibleName(`Open player: ${title} · Test reciter`);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    const heading = document.querySelector(".audio-desk-title");
    expect(heading).toHaveClass("audio-track-title");
    expect(heading).toHaveTextContent(title);
    expect(heading).toHaveAttribute("title", title);
    fireEvent.click(screen.getByRole("button", { name: "Audio options", exact: true }));
    fireEvent.click(screen.getByRole("tab", { name: "Queue", exact: true }));
    expect(screen.getByTestId("audio-queue-sheet")).toHaveTextContent(title);
    expect(screen.getByTestId("audio-queue-sheet").querySelector(".audio-track-title")).toBeNull();
  });

  it("carries the playback collection palette into the expanded portal and both options bodies", () => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language="en" dockedInReader />);
    fireEvent.click(screen.getByTestId("compact-audio-options"));
    expect(document.querySelector(".audio-options-context")).toHaveAttribute("data-reader-category", "morning");
    expect(
      screen.getByTestId("compact-audio-options-modal").querySelector(".audio-options-heading"),
    ).not.toHaveTextContent("Audio options");
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Audio options" }), { key: "Escape" });
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    expect(document.querySelector(".audio-player-surface")).toHaveAttribute("data-reader-category", "morning");
    fireEvent.click(screen.getByRole("button", { name: "Audio options", exact: true }));
    expect(document.querySelector(".audio-options-context")).toHaveAttribute("data-reader-category", "morning");
  });

  it("mounts the temporary reading counter only in a compact Reader dock", () => {
    const controller = createController();
    const dockSlots = { counter: <button type="button">Temporary reading count</button> };
    const view = render(
      <FloatingAudioPlayer controller={controller} language="en" dockedInReader dockSlots={dockSlots} />,
    );
    expect(screen.getByRole("button", { name: "Temporary reading count" })).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    expect(screen.queryByRole("button", { name: "Temporary reading count" })).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Temporary reading count" })).toBeInTheDocument();
    controller.state.status = "paused";
    view.rerender(<FloatingAudioPlayer controller={controller} language="en" dockedInReader dockSlots={dockSlots} />);
    expect(screen.getByRole("button", { name: "Temporary reading count" })).toBeInTheDocument();
    view.rerender(<FloatingAudioPlayer controller={controller} language="en" dockSlots={dockSlots} />);
    expect(screen.queryByRole("button", { name: "Temporary reading count" })).not.toBeInTheDocument();
  });
  it("keeps distinct track controls visible at queue boundaries and seeks from the actual media clock", () => {
    const controller = createController();
    controller.surahNavigation = {
      tracks: SURAHS,
      index: 0,
      pendingIndex: null,
      errorIndex: null,
      select: vi.fn(() => true),
      retry: vi.fn(),
      dismissError: vi.fn(),
    };
    let time = 125.5;
    controller.getPlaybackTime = () => time;
    const view = render(<FloatingAudioPlayer controller={controller} language="en" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    expect(screen.getByRole("button", { name: "Previous surah" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next surah" }));
    expect(controller.next).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Forward 10 seconds" }));
    expect(controller.seek).toHaveBeenLastCalledWith(135.5);
    time = 135.5;
    fireEvent.click(screen.getByRole("button", { name: "Forward 10 seconds" }));
    expect(controller.seek).toHaveBeenLastCalledWith(145.5);
    controller.surahNavigation = { ...controller.surahNavigation, index: 113 };
    view.rerender(<FloatingAudioPlayer controller={controller} language="en" />);
    expect(screen.getByRole("button", { name: "Next surah" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Previous surah" })).toBeEnabled();
  });
  it("announces buffering without adding a visible line above the zikr", () => {
    const controller = createController();
    controller.state.status = "buffering";
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    const player = screen.getByRole("region", { name: "Audio player" });
    expect(player.querySelector(".audio-expanded-reading [role=status]")).toBeNull();
    expect(screen.getByTestId("audio-track-notice")).toHaveTextContent("Buffering audio");
  });

  it("focuses the current reading without stopping audio and restores the shell and focus on Escape", async () => {
    const shell = document.createElement("div");
    const nav = document.createElement("nav");
    const main = document.createElement("main");
    main.id = "main-content";
    nav.innerHTML = "<button>Home</button>";
    shell.append(nav, main);
    document.body.append(shell);
    const controller = createController();
    const view = render(<FloatingAudioPlayer controller={controller} language="en" />, { container: main });
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    let focus = within(screen.getByRole("dialog", { name: "Audio options" })).getByTestId("audio-focus-toggle");
    const text = main.querySelector(".audio-expanded-text");
    fireEvent.click(focus);
    focus = screen.getByTestId("audio-focus-toggle");
    expect(focus).toHaveAttribute("aria-pressed", "true");
    await waitFor(() => expect(focus).toHaveFocus());
    expect(main.querySelector(".audio-player-surface")).toHaveAttribute("data-full-screen", "true");
    expect(nav).toHaveAttribute("inert");
    expect(nav).toHaveAttribute("aria-hidden", "true");
    expect(main.querySelector(".audio-expanded-text")).toBe(text);
    expect(controller.pause).not.toHaveBeenCalled();
    expect(controller.stop).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByTestId("audio-focus-toggle")).toHaveAttribute("aria-pressed", "false");
    await waitFor(() => expect(screen.getByRole("button", { name: "Audio options" })).toHaveFocus());
    expect(nav).not.toHaveAttribute("inert");
    expect(nav).not.toHaveAttribute("aria-hidden");
    expect(main.querySelector(".audio-expanded-text")).toBe(text);
    view.unmount();
    shell.remove();
  });
  it("hides the Mushaf overlay without stopping playback or reserving page height", async () => {
    const main = document.createElement("main");
    main.id = "main-content";
    document.body.append(main);
    const controller = createController();
    const view = render(
      <FloatingAudioPlayer controller={controller} language="en" overReadingSurface preferCompactReading />,
      { container: main },
    );
    fireEvent.click(screen.getByRole("button", { name: "Hide player" }));
    const show = screen.getByRole("button", { name: "Show player" });
    await waitFor(() => expect(show).toHaveFocus());
    expect(controller.stop).not.toHaveBeenCalled();
    expect(controller.pause).not.toHaveBeenCalled();
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    fireEvent.click(show);
    await waitFor(() => expect(screen.getByRole("button", { name: "Hide player" })).toHaveFocus());
    expect(screen.getByRole("slider", { name: "Seek audio" })).toBeVisible();
    view.unmount();
    main.remove();
  });
  beforeEach(() => {
    document.documentElement.classList.add("reduce-motion");
  });
  afterEach(() => {
    document.documentElement.classList.remove("reduce-motion");
    vi.restoreAllMocks();
  });
  it("preserves the compact clearance through expansion and releases it when playback closes", () => {
    const main = document.createElement("main");
    main.id = "main-content";
    document.body.append(main);
    const { unmount } = render(<FloatingAudioPlayer controller={createController()} language="en" />);
    const clearance = main.style.getPropertyValue("--floating-audio-clearance");
    expect(clearance).not.toBe("");
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    expect(main.style.getPropertyValue("--floating-audio-clearance")).toBe(clearance);
    fireEvent.click(screen.getByRole("button", { name: "Minimize player" }));
    expect(main.style.getPropertyValue("--floating-audio-clearance")).toBe(clearance);
    unmount();
    expect(main.style.getPropertyValue("--floating-audio-clearance")).toBe("");
    main.remove();
  });
  it("reveals reviewed Arabic cues in the English interface and respects an explicit hide choice", async () => {
    const controller = createController();
    const arabic = "اللَّهُ";
    controller.currentEntry = { ...entry, contentKind: "dua", arabicText: arabic, translation: "Allah" };
    const resolver = vi.spyOn(listeningTimings, "resolveListeningTiming").mockReturnValue(null);
    const { container, rerender } = render(<FloatingAudioPlayer controller={controller} language="en" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    expect(screen.getByTestId("audio-player-arabic-text")).not.toBeVisible();
    resolver.mockReturnValue({
      words: [{ startOffset: 0, endOffset: arabic.length, startMs: 0, endMs: 600000, occurrence: 0 }],
    } as listeningTimings.ListeningTimingAnnotation);
    controller.currentSegment = { ...segment };
    rerender(<FloatingAudioPlayer controller={controller} language="en" />);
    await waitFor(() => expect(screen.getByTestId("audio-player-arabic-text")).toBeVisible());
    await waitFor(() => expect(container.querySelector("[data-listening-word]")?.textContent).toBe(arabic));
    fireEvent.click(screen.getByRole("button", { name: "Hide Arabic" }));
    expect(screen.getByTestId("audio-player-arabic-text")).not.toBeVisible();
    controller.currentSegment = { ...segment };
    rerender(<FloatingAudioPlayer controller={controller} language="en" />);
    expect(screen.getByTestId("audio-player-arabic-text")).not.toBeVisible();
  });
  it("highlights the spoken language independent of interface language and clears cues between tracks", async () => {
    const controller = createController();
    const text = "Allah protects";
    controller.currentEntry = { ...entry, contentKind: "dua", translation: text, arabicText: "اللَّهُ" };
    controller.state.currentVoiceId = "english-george";
    vi.spyOn(listeningTimings, "resolveListeningTiming").mockImplementation((_segment, displayed, language) =>
      displayed === text && language === "en"
        ? ({
            words: [{ startOffset: 0, endOffset: 5, startMs: 0, endMs: 600000, occurrence: 0 }],
          } as listeningTimings.ListeningTimingAnnotation)
        : null,
    );
    const { container, rerender } = render(<FloatingAudioPlayer controller={controller} language="ar" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "خيارات الصوت" }));
    expect(container.querySelector("[data-listening-word]")?.textContent).toBe("Allah");
    expect(container.querySelector("[data-listening-word]")?.closest("p")).toHaveAttribute("lang", "en");
    expect(screen.getByTestId("audio-player-zikr-text").textContent).toBe(text);
    await waitFor(() => expect(screen.getByTestId("audio-player-arabic-text").textContent).toBe("اللَّهُ"), {
      timeout: 2000,
    });
    const highlight = screen.getByRole("switch", { name: "تمييز الكلمات" });
    expect(highlight).toHaveAttribute("aria-checked", "true");
    fireEvent.click(highlight);
    expect(container.querySelector("[data-listening-word]")).toBeNull();
    fireEvent.click(highlight);
    expect(container.querySelector("[data-listening-word]")?.textContent).toBe("Allah");
    controller.state.currentVoiceId = "voice-1";
    rerender(<FloatingAudioPlayer controller={controller} language="ar" />);
    expect(container.querySelector("[data-listening-word]")).toBeNull();
  });
  it("uses Quran typography for an explicitly reviewed Quran excerpt even when its audio category is dua", () => {
    const controller = createController();
    controller.currentEntry = { ...entry, contentKind: "dua", quranText: true, arabicText: "fixture" };
    render(<FloatingAudioPlayer controller={controller} language="ar" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    expect(screen.getByTestId("audio-player-zikr-text")).toHaveStyle({ fontFamily: "var(--font-mushaf)" });
  });
  beforeEach(() => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it("keeps one usable seek timeline in compact and expanded layouts", () => {
    render(<FloatingAudioPlayer controller={createController()} language="en" direction="ltr" />);

    expect(screen.getByRole("slider", { name: "Seek audio" })).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("reader-audio-expand"));

    expect(screen.queryByTestId("audio-compact-progress")).not.toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Seek audio" })).toBeInTheDocument();
  });

  it("starts the next expanded entry at the top without remounting the reading region", () => {
    const controller = createController();
    const { rerender } = render(<FloatingAudioPlayer controller={controller} language="en" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    const region = screen.getByRole("region", { name: "Now playing" });
    region.scrollTop = 240;
    controller.currentEntry = { ...entry, entryId: "second" };
    controller.state.entryIndex = 1;
    rerender(<FloatingAudioPlayer controller={controller} language="en" />);
    expect(screen.getByRole("region", { name: "Now playing" })).toBe(region);
    expect(region.scrollTop).toBe(0);
  });

  it("scrolls the focused reading region with Home/End without capturing keys from controls", () => {
    render(<FloatingAudioPlayer controller={createController()} language="en" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    const region = screen.getByRole("region", { name: "Now playing" });
    Object.defineProperty(region, "scrollHeight", { value: 900 });
    region.scrollTo = vi.fn();
    fireEvent.keyDown(region, { key: "End" });
    expect(region.scrollTo).toHaveBeenLastCalledWith({ top: 900, behavior: "instant" });
    fireEvent.keyDown(region, { key: "Home" });
    expect(region.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "instant" });
    vi.mocked(region.scrollTo).mockClear();
    fireEvent.keyDown(region, { key: "End", ctrlKey: true });
    fireEvent.keyDown(screen.getByRole("button", { name: "Minimize player" }), { key: "End" });
    expect(region.scrollTo).not.toHaveBeenCalled();
  });

  it("keeps one compact progress line tied to the current recording rather than queue progress", () => {
    const controller = createController();
    controller.currentSegment = {
      ...segment,
      url: `https://audio.test/file?sha256=${Object.keys(verifiedWaveforms)[0]}`,
    };
    controller.state.plan = { ...plan, entries: [entry, { ...entry, entryId: "second" }] };
    controller.state.entryIndex = 1;
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    const progress = screen.getByRole("slider", { name: "Seek audio" });
    expect(progress).toHaveValue("120");
    expect(progress).toHaveAttribute("max", "600");
    expect(progress).toHaveStyle({
      "--audio-range-fill": "linear-gradient(to right, var(--primary) 20%, var(--muted-foreground) 20%)",
    });
    expect(screen.getAllByRole("slider")).toHaveLength(1);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    expect(screen.queryByTestId("audio-compact-waveform")).not.toBeInTheDocument();
    expect(screen.getByTestId("audio-seek-waveform")).toBeInTheDocument();
  });

  it.each(["ar", "en"] as const)("seeks directly from the compact player in %s without expanding", (language) => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language={language} />);
    const seek = screen.getByRole("slider");
    fireEvent.change(seek, { target: { value: "300" } });
    expect(controller.seek).toHaveBeenLastCalledWith(300);
    fireEvent.keyDown(seek, { key: language === "ar" ? "ArrowLeft" : "ArrowRight" });
    expect(controller.seek).toHaveBeenLastCalledWith(125);
    fireEvent.keyDown(seek, { key: "End" });
    expect(controller.seek).toHaveBeenLastCalledWith(600);
    expect(document.querySelector('[data-variant="compact"]')).toBeInTheDocument();
  });

  it.each(["ar", "en"] as const)("keeps elapsed time, progress and native seeking synchronized in %s", (language) => {
    const controller = createController();
    const view = render(<FloatingAudioPlayer controller={controller} language={language} />);
    for (const expanded of [false, true]) {
      if (expanded) fireEvent.click(screen.getByTestId("reader-audio-expand"));
      for (const percent of [0, 25, 50, 100]) {
        controller.state.currentTime = percent * 6;
        view.rerender(<FloatingAudioPlayer controller={controller} language={language} />);
        const slider = screen.getByRole("slider", { name: t(language, "audioPlayer.seek") });
        expect(slider).toHaveValue(String(percent * 6));
        expect(slider.style.getPropertyValue("--audio-range-fill")).toContain(
          "to " + (language === "ar" ? "left" : "right") + ", var(--primary) " + percent + "%",
        );
        expect(slider).toHaveAttribute("aria-keyshortcuts", "PageUp PageDown Home End");
        expect(slider.getAttribute("aria-valuetext")).toContain(language === "ar" ? "من" : "of");
      }
      controller.state.duration = Infinity;
      view.rerender(<FloatingAudioPlayer controller={controller} language={language} />);
      const unavailable = screen.getByRole("slider", { name: t(language, "audioPlayer.seek") });
      expect(unavailable).toBeDisabled();
      expect(unavailable).toHaveAttribute("aria-valuetext", t(language, "audioPlayer.durationUnknown"));
      controller.state.duration = 600;
    }
  });
  it("offers the same single playback failure alert and retry in both sizes", () => {
    const controller = createController();
    controller.state.status = "error";
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    for (const expanded of [true, false]) {
      if (!expanded) fireEvent.click(screen.getByRole("button", { name: t("en", "audioPlayer.collapse") }));
      expect(screen.getByRole("alert")).toHaveTextContent(t("en", "audioPlayer.errorUnavailable"));
      fireEvent.click(screen.getByRole("button", { name: t("en", "audioPlayer.retry") }));
    }
    expect(controller.retry).toHaveBeenCalledTimes(2);
  });
  it("disables compact seeking until the recording duration is known", () => {
    const controller = createController();
    controller.state.duration = 0;
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    expect(screen.getByRole("slider", { name: "Seek audio" })).toBeDisabled();
  });

  it("offers keyboard expansion from compact context and keeps Play independent", () => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual([
      "Stop audio and close player",
      "Audio options",
      "Open player: Ayat al-Kursi · Test reciter",
      "Pause audio",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Pause audio" }));
    expect(controller.pause).toHaveBeenCalledOnce();
    expect(screen.getByRole("region", { name: "Audio player" })).toHaveAttribute("data-variant", "compact");
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    expect(screen.getByRole("region", { name: "Audio player" })).toHaveAttribute("data-variant", "expanded");
    expect(screen.getByRole("button", { name: "Minimize player" })).toHaveFocus();
  });

  it.each(["ar", "en"] as const)(
    "keeps compact track navigation separate from seeking and expansion in %s",
    (language) => {
      const controller = createController();
      controller.state.plan = { ...plan, entries: [entry, { ...entry, entryId: "entry-2" }] };
      const view = render(<FloatingAudioPlayer controller={controller} language={language} />);
      const previousName = language === "ar" ? "الذكر السابق" : "Previous item";
      const nextName = language === "ar" ? "الذكر التالي" : "Next item";
      expect(screen.getByRole("button", { name: previousName })).toBeDisabled();
      fireEvent.click(screen.getByRole("button", { name: nextName }));
      expect(controller.next).toHaveBeenCalledOnce();
      expect(controller.seek).not.toHaveBeenCalled();
      expect(screen.getByRole("region")).toHaveAttribute("data-variant", "compact");
      controller.state.entryIndex = 1;
      controller.state.status = "paused";
      view.rerender(<FloatingAudioPlayer controller={controller} language={language} />);
      expect(screen.getByRole("button", { name: nextName })).toBeDisabled();
      fireEvent.click(screen.getByRole("button", { name: previousName }));
      expect(controller.previous).toHaveBeenCalledOnce();
      expect(controller.play).not.toHaveBeenCalled();
    },
  );

  it("keeps a preparing surah queue disabled while leaving compact playback and Stop available", () => {
    const controller = createController();
    controller.surahNavigation = {
      tracks: SURAHS,
      index: 66,
      pendingIndex: 67,
      errorIndex: null,
      select: vi.fn(() => true),
      retry: vi.fn(),
      dismissError: vi.fn(),
    };
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    expect(screen.getByRole("button", { name: "Previous surah" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next surah" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Pause audio" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Stop audio and close player" })).toBeEnabled();
    expect(screen.getAllByText("2:00")).toHaveLength(1);
    expect(screen.getAllByTestId("reader-audio-expand")).toHaveLength(1);
  });

  it("seeks by thirty seconds with Page Up and Page Down", () => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));

    const timeline = screen.getByRole("slider", { name: "Seek audio" });
    expect(timeline).toHaveAttribute("aria-keyshortcuts", "PageUp PageDown Home End");

    fireEvent.keyDown(timeline, { key: "PageUp" });
    expect(controller.seek).toHaveBeenLastCalledWith(150);

    fireEvent.keyDown(timeline, { key: "PageDown" });
    expect(controller.seek).toHaveBeenLastCalledWith(90);
  });

  it("maintains fluid circular play button styling across compact and expanded states", () => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);

    // Compact mode: size-12 button
    const compactPlay = screen.getByRole("button", { name: "Pause audio" });
    expect(compactPlay).toHaveClass("size-12", "rounded-full");
    expect(compactPlay).toHaveStyle({ borderRadius: "9999px" });

    // Expand
    fireEvent.click(screen.getByTestId("reader-audio-expand"));

    // Expanded mode: size-16 button with circular radius preserved for fluid scaling
    const expandedPlay = screen.getByRole("button", { name: "Pause audio" });
    expect(expandedPlay).toHaveClass("size-16", "rounded-full");
    expect(expandedPlay).toHaveStyle({ borderRadius: "9999px" });
  });

  it("reveals one vertical volume control by click and restores focus after Escape", () => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    expect(screen.queryByRole("button", { name: "Volume" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    const trigger = within(screen.getByRole("dialog", { name: "Audio options" })).getByRole("button", {
      name: "Volume",
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    const slider = screen.getByRole("slider", { name: "Volume" });
    expect(screen.getByTestId("audio-volume-popover")).toHaveAttribute("data-dropdown-surface", "");
    expect(slider).toHaveAttribute("aria-orientation", "vertical");
    fireEvent.change(slider, { target: { value: "0.4" } });
    expect(controller.setVolume).toHaveBeenCalledWith(0.4);
    fireEvent.keyDown(slider, { key: "Home" });
    expect(controller.setVolume).toHaveBeenLastCalledWith(0);
    fireEvent.keyDown(slider, { key: "End" });
    expect(controller.setVolume).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Mute audio" }));
    expect(controller.toggleMuted).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(slider, { key: "Escape" });
    expect(screen.queryByRole("slider", { name: "Volume" })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Audio player" })).toHaveAttribute("data-variant", "expanded");
  });

  it("omits unavailable voices and displays a selection only after the controller accepts it", () => {
    const controller = createController();
    controller.state.currentVoiceId = "abdullah-muhammad";
    controller.currentEntry = {
      ...entry,
      availableVoiceIds: ["abdullah-muhammad", "english-george"],
      contentKind: "dua",
      defaultVoiceId: "abdullah-muhammad",
      segmentsByVoice: { "abdullah-muhammad": [segment], "english-george": [segment] },
    };
    const { rerender } = render(<FloatingAudioPlayer controller={controller} language="ar" direction="rtl" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "خيارات الصوت" }));

    const reciterTrigger = screen.getByTestId("audio-reciter-select");
    expect(reciterTrigger).toHaveTextContent("عبد الله محمد");

    fireEvent.click(reciterTrigger);
    expect(screen.getByRole("option", { name: "عبد الله محمد" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "الترجمة الإنجليزية" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "محمد شرعي" })).not.toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "محمد معتز" })).not.toBeInTheDocument();
    expect(screen.getByRole("option", { name: "الترجمة الإنجليزية" })).not.toHaveAttribute("data-disabled");

    fireEvent.click(screen.getByRole("option", { name: "الترجمة الإنجليزية" }));
    expect(controller.setVoice).toHaveBeenCalledWith("english-george");
    expect(screen.getByTestId("audio-reciter-select")).toHaveTextContent("عبد الله محمد");
    controller.state.currentVoiceId = "english-george";
    rerender(<FloatingAudioPlayer controller={controller} language="ar" direction="rtl" />);
    expect(screen.getByTestId("audio-reciter-select")).toHaveTextContent("الترجمة الإنجليزية");
  });

  it("shows only actual Quran recordings and excludes unrelated dua or translation choices", () => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    expect(screen.getByTestId("audio-reciter-select")).toHaveTextContent("Test reciter");
    for (const name of ["English Translation", "Abdullah Muhammad"]) {
      expect(screen.queryByRole("option", { name })).not.toBeInTheDocument();
    }
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(controller.setVoice).not.toHaveBeenCalled();
    expect(screen.getByTestId("audio-reciter-select")).toHaveTextContent("Test reciter");
  });

  it("keeps native seeking continuous with an exact left-to-right progress fill", () => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));

    const timeline = screen.getByRole("slider", { name: "Seek audio" });
    expect(timeline).toHaveAttribute("step", "any");
    expect(timeline.getAttribute("style")).toContain(
      "linear-gradient(to right, var(--primary) 20%, var(--muted-foreground) 20%)",
    );
  });

  it("applies floating-audio-player--docked class when dockedInReader is set for both compact and expanded states", () => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" dockedInReader />);

    const compactRegion = screen.getByRole("region", { name: "Audio player" });
    expect(compactRegion).toHaveClass("floating-audio-player--docked");

    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    const expandedRegion = screen.getByRole("region", { name: "Audio player" });
    expect(expandedRegion).toHaveClass("floating-audio-player--docked");
    expect(expandedRegion).toHaveClass("floating-audio-player--expanded");
    // Unified controls: speed button and volume slider are present beside transport controls
    expect(
      within(screen.getByRole("dialog", { name: "Audio options" })).getByRole("combobox", { name: /Speed: 1×/ }),
    ).toBeInTheDocument();
    fireEvent.click(
      within(screen.getByRole("dialog", { name: "Audio options" })).getByRole("button", { name: "Volume" }),
    );
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveAttribute("aria-orientation", "vertical");
    expect(screen.getByRole("button", { name: "Pause audio" })).toBeInTheDocument();
  });

  it("keeps repeat progress concise and opens its prescribed-repeat control from the footer", () => {
    const controller = createController();
    const repeatableEntry: PlaybackEntry = {
      ...entry,
      supportedModes: ["play-once", "repeat-prescribed-count"],
      repetitions: 3,
      prescribedRepetitions: 3,
    };
    controller.currentEntry = repeatableEntry;

    render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));

    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    expect(screen.getByTestId("audio-repetition-progress")).toHaveTextContent("1 / 3");
    fireEvent.click(screen.getByTestId("audio-repetition-progress"));
    const repeatBtn = within(screen.getByRole("dialog", { name: "Audio options" })).getByRole("switch", {
      name: "Repeat 3 times",
    });
    expect(repeatBtn).toBeInTheDocument();
    expect(repeatBtn).toHaveAttribute("aria-checked", "true");

    fireEvent.click(repeatBtn);
    expect(controller.setPlaybackMode).toHaveBeenCalledWith("play-once");
  });

  it("shows the repetition count in a high-count queue without track position in the expanded header", () => {
    const controller = createController();
    controller.currentEntry = { ...entry, repetitions: 100, prescribedRepetitions: 100 };
    controller.state.plan = { ...plan, entries: [controller.currentEntry, entry] };
    controller.state.repetitionIndex = 48;
    render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    expect(screen.getByTestId("audio-expanded-identity")).not.toHaveTextContent("1 / 2");
    expect(screen.getByTestId("audio-expanded-identity")).not.toHaveTextContent("Track");
    expect(screen.queryByTestId("audio-queue-position")).toBeNull();
    expect(screen.getByRole("dialog", { name: "Audio options" })).toHaveTextContent("49 / 100");
    const progress = screen.getByTestId("audio-repetition-progress");
    expect(progress.closest(".audio-options-scroll")).not.toBeNull();
    expect(screen.getByTestId("audio-expanded-identity")).not.toHaveTextContent("49 / 100");
  });

  it("scales repetition display for embedded 3-count recordings so final number reaches the exact prescribed count", () => {
    const controller = createController();
    // SubhanAllah: 33 prescribed, 3 embedded, 11 audio loops
    controller.currentEntry = {
      ...entry,
      repetitions: 11,
      prescribedRepetitions: 33,
      embeddedRepetitions: 3,
    };
    controller.state.plan = { ...plan, entries: [controller.currentEntry] };
    controller.state.repetitionIndex = 0; // First audio loop
    const { unmount } = render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    // First loop plays 3 recitations
    expect(screen.getByRole("dialog", { name: "Audio options" })).toHaveTextContent("3 / 33");
    unmount();

    // On the 11th (final) loop: repetitionIndex = 10
    controller.state.repetitionIndex = 10;
    render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    // Final loop reaches exactly the recommended 33
    expect(screen.getByRole("dialog", { name: "Audio options" })).toHaveTextContent("33 / 33");
  });

  it("renders Quranic verses with ornamental ayah badges in expanded zikr text", async () => {
    const controller = createController();
    const quranEntry: PlaybackEntry = {
      ...entry,
      // This synthetic partial passage exercises the Unicode badge renderer,
      // not Ayat al-Kursi's separately loaded canonical Mushaf excerpt.
      canonicalKey: "test-quran-verse-markers",
      arabicText: "﴿تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ ﴿١﴾ الَّذِي خَلَقَ الْمَوْتَ ﴿٢﴾",
    };
    controller.currentEntry = quranEntry;

    render(<FloatingAudioPlayer controller={controller} language="ar" direction="rtl" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));

    const zikrText = screen.getByTestId("audio-player-zikr-text");
    await waitFor(() => expect(zikrText).toHaveTextContent("تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ"), { timeout: 2000 });
    expect(zikrText).toHaveTextContent("١");
    expect(zikrText).toHaveTextContent("الَّذِي خَلَقَ الْمَوْتَ");
    expect(zikrText).toHaveTextContent("٢");
    expect(zikrText.querySelector('[data-quran-ayah="1"]')).not.toBeNull();
    expect(zikrText.querySelector('[data-quran-ayah="2"]')).not.toBeNull();
  });

  it("maintains symmetric transport layout with jump controls around the central play button", () => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));

    const back10 = screen.getByRole("button", { name: "Rewind 10 seconds" });
    const forward10 = screen.getByRole("button", { name: "Forward 10 seconds" });
    const playPause = screen.getByRole("button", { name: "Pause audio" });

    expect(back10).toBeInTheDocument();
    expect(playPause).toBeInTheDocument();
    expect(forward10).toBeInTheDocument();
  });

  it("keeps reciter selection in options and removes the duplicated header identity", () => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language="ar" direction="rtl" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "خيارات الصوت" }));

    const reciterSelect = screen.getByTestId("audio-reciter-select");
    const identity = screen.getByTestId("audio-expanded-identity");
    expect(identity).not.toContainElement(reciterSelect);
    expect(identity).toHaveTextContent("Test reciter");
    expect(reciterSelect).toHaveTextContent("Test reciter");
    expect(identity).toHaveClass("audio-expanded-identity");
    expect(reciterSelect).toHaveClass("min-h-12", "rounded-xl");
    expect(identity.querySelector(".audio-desk-title")).toHaveTextContent(entry.titleArabic);
    const header = identity.closest(".audio-expanded-header")!;
    const endActions = header.querySelector(".audio-expanded-end-actions")!;
    const optionsButton = screen.getByRole("button", { name: "خيارات الصوت" });
    expect(endActions).toContainElement(optionsButton);
    expect(endActions).toContainElement(screen.getByRole("button", { name: "تصغير المشغل" }));
    expect(
      within(screen.getByRole("dialog", { name: "خيارات الصوت" })).getByTestId("audio-lock-controls"),
    ).toHaveTextContent("قفل");
    expect(screen.getByRole("region", { name: "مشغل الصوت" })).toHaveTextContent(entry.titleArabic);
    expect(identity).not.toHaveTextContent("المقطع");
  });

  it("exposes visible Lock and Quran expanded timestamps across EN and AR", () => {
    const controller = createController({
      plan: {
        ...createController().state.plan,
        entries: [
          {
            ...entry,
            contentKind: "quran",
            quranRange: { surahNumber: 1, startAyah: 1, endAyah: 7 },
            mushafPages: [1],
          },
        ],
      },
    });
    render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    const seekRow = screen.getByRole("slider", { name: "Seek audio" }).closest(".audio-seek-row")!;
    const timeSpans = Array.from(seekRow.querySelectorAll(":scope > span"));
    expect(timeSpans).toHaveLength(2);
    for (const span of timeSpans) expect(span).not.toHaveClass("sr-only");
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    const lockBtn = within(screen.getByRole("dialog", { name: "Audio options" })).getByTestId("audio-lock-controls");
    expect(lockBtn).toHaveAccessibleName("Lock controls");
    expect(lockBtn).toHaveTextContent("Lock");
  });

  it("keeps exact devotional text on the scalable reading type scale", () => {
    const controller = createController();
    const shortEntry: PlaybackEntry = {
      ...entry,
      contentKind: "dua",
      canonicalKey: "test-dhikr",
      arabicText: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    };
    controller.currentEntry = shortEntry;

    render(<FloatingAudioPlayer controller={controller} language="ar" direction="rtl" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));

    const zikrText = screen.getByTestId("audio-player-zikr-text");
    expect(zikrText).toHaveClass("zikr-text");
    expect(zikrText.style.fontSize).toBe(
      getReadingFontSizeRem({ textSize: "medium", arabicLength: shortEntry.arabicText!.length, longSurah: false }),
    );
    expect(zikrText.textContent).toBe(shortEntry.arabicText);
  });

  it("shows reciter names without recording attribution in the player", () => {
    render(<FloatingAudioPlayer controller={createController()} language="ar" direction="rtl" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "خيارات الصوت" }));
    expect(screen.queryByTestId("audio-attribution-trigger")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "خيارات الصوت" })).toBeVisible();
    expect(screen.queryByTestId("audio-recording-source")).not.toBeInTheDocument();
    expect(screen.getByTestId("audio-reciter-select")).toHaveTextContent("Test reciter");
  });

  it("prioritizes English and reveals Arabic without changing playback", async () => {
    const controller = createController();
    controller.currentEntry = { ...entry, arabicText: "سُبْحَانَ اللَّهِ", translation: "Glory be to Allah." };
    const { rerender } = render(<FloatingAudioPlayer controller={controller} language="en" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    expect(screen.getByTestId("audio-player-zikr-text")).toHaveTextContent("Glory be to Allah.");
    expect(screen.getByRole("dialog", { name: "Audio options" })).toHaveTextContent("Speed");
    expect(screen.getByRole("dialog", { name: "Audio options" })).toHaveTextContent("Volume");
    expect(screen.getByTestId("audio-player-zikr-text")).toHaveAttribute("lang", "en");
    await waitFor(() => expect(screen.getByText("Arabic recitation")).toBeVisible());
    const arabic = screen.getByTestId("audio-player-arabic-text");
    expect(arabic).not.toBeVisible();
    const toggle = screen.getByRole("button", { name: "Show Arabic" });
    expect(toggle).toHaveAttribute("aria-controls", arabic.id);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    await waitFor(() => expect(arabic).toBeVisible());
    expect(arabic).toHaveAttribute("lang", "ar");
    expect(arabic).toHaveAttribute("dir", "rtl");
    expect(toggle).toHaveAccessibleName("Hide Arabic");
    controller.currentEntry = { ...controller.currentEntry, entryId: "next", translation: "Next translation." };
    rerender(<FloatingAudioPlayer controller={controller} language="en" />);
    await waitFor(() => expect(screen.getByTestId("audio-player-arabic-text")).toBeVisible());
    fireEvent.click(await screen.findByRole("button", { name: "Hide Arabic" }));
    await waitFor(() => expect(screen.getByTestId("audio-player-arabic-text")).not.toBeVisible());
    expect(controller.setVoice).not.toHaveBeenCalled();
    expect(controller.play).not.toHaveBeenCalled();
    expect(controller.pause).not.toHaveBeenCalled();
  });

  it("keeps Arabic primary in Arabic mode and explains missing English translations", async () => {
    const controller = createController();
    controller.currentEntry = { ...entry, arabicText: "سُبْحَانَ اللَّهِ", translation: "Glory be to Allah." };
    const { rerender } = render(<FloatingAudioPlayer controller={controller} language="ar" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    expect(screen.getByTestId("audio-player-zikr-text")).toHaveAttribute("lang", "ar");
    expect(screen.queryByRole("button", { name: "إظهار العربية" })).not.toBeInTheDocument();
    controller.currentEntry = { ...controller.currentEntry, translation: "  " };
    rerender(<FloatingAudioPlayer controller={controller} language="en" />);
    await waitFor(() => expect(screen.getByText(/English translation is not available/)).toBeVisible());
    expect(screen.getByTestId("audio-player-zikr-text")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Show Arabic" })).not.toBeInTheDocument();
  });

  it("keeps speed inside Audio options instead of the expanded dock while preserving repeat, timer, and queue", () => {
    const controller = createController();
    controller.setSleepTimer = vi.fn();
    controller.currentEntry = {
      ...entry,
      supportedModes: ["play-once", "repeat-prescribed-count"],
      repetitions: 3,
      prescribedRepetitions: 3,
    };
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    const dock = screen.getByTestId("audio-reference-dock");
    expect(within(dock).queryByRole("combobox", { name: /Speed/i })).toBeNull();
    expect(within(dock).getByRole("switch", { name: "Repeat 3 times" })).toBeInTheDocument();
    expect(within(dock).getByRole("combobox", { name: "Sleep timer" })).toBeInTheDocument();
    expect(within(dock).getByRole("button", { name: "Queue" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    const dialog = screen.getByRole("dialog", { name: "Audio options" });
    expect(within(dialog).getByRole("combobox", { name: "Speed: 1×" })).toBeInTheDocument();
  });

  it("selects a playback rate directly instead of cycling through intermediate speeds", () => {
    const controller = createController();
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    fireEvent.click(
      within(screen.getByRole("dialog", { name: "Audio options" })).getByRole("combobox", { name: "Speed: 1×" }),
    );
    expect(screen.getAllByRole("option")).toHaveLength(6);
    fireEvent.click(screen.getByRole("option", { name: "1.5×" }));
    expect(controller.setPlaybackRate).toHaveBeenCalledExactlyOnceWith(1.5);
  });

  it("updates listening typography when the app text-size setting changes", async () => {
    const controller = createController();
    controller.currentEntry = { ...entry, arabicText: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ." };
    const { rerender } = render(<FloatingAudioPlayer controller={controller} language="ar" textSize="small" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    const text = screen.getByTestId("audio-player-zikr-text");
    expect(text).toHaveStyle({
      fontSize: getReadingFontSizeRem({
        isSurah: true,
        textSize: "small",
        arabicLength: controller.currentEntry.arabicText!.length,
        longSurah: false,
      }),
    });
    rerender(<FloatingAudioPlayer controller={controller} language="ar" textSize="large" />);
    expect(text).toHaveStyle({
      fontSize: getReadingFontSizeRem({
        isSurah: true,
        textSize: "large",
        arabicLength: controller.currentEntry.arabicText!.length,
        longSurah: false,
      }),
    });
    await waitFor(() => expect(text.textContent).toBe(controller.currentEntry.arabicText), { timeout: 2000 });
  });

  it("covers the session header and restores covered controls and focus on collapse", () => {
    render(
      <div id="main-content">
        <div>
          <button type="button">Reader header</button>
        </div>
        <div data-testid="reader-card">
          <div data-testid="reading-content">
            <button type="button">Reading action</button>
          </div>
          <div>
            <FloatingAudioPlayer controller={createController()} language="en" direction="ltr" dockedInReader />
          </div>
        </div>
      </div>,
    );
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    expect(screen.getByTestId("reading-content").closest('[data-testid="reader-card"]')).toHaveAttribute("inert");
    expect(screen.getByTestId("reader-card")).toHaveAttribute("data-audio-covered");
    expect(screen.queryByRole("button", { name: "Reading action" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reader header" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Minimize player" })).toHaveFocus();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByTestId("reader-card")).not.toHaveAttribute("data-audio-covered");
    expect(screen.getByTestId("reading-content")).not.toHaveAttribute("inert");
    expect(screen.getByRole("button", { name: "Reading action" })).toBeInTheDocument();
    expect(screen.getByTestId("reader-audio-expand")).toHaveFocus();
  });

  it("keeps reading Benefit outside the player without duplicate compact navigation actions", () => {
    const controller = createController();
    const onClose = vi.fn();
    render(
      <FloatingAudioPlayer
        controller={controller}
        language="ar"
        direction="rtl"
        dockSlots={{
          benefit: <button type="button">الفائدة</button>,
        }}
        onClose={onClose}
      />,
    );

    expect(screen.queryByRole("button", { name: "السابق" })).not.toBeInTheDocument();
    expect(screen.getByTestId("reader-audio-expand")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "الفائدة" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "التالي" })).not.toBeInTheDocument();

    const closeBtn = screen.getByRole("button", { name: "إيقاف الصوت وإغلاق المشغل" });
    expect(closeBtn).toBeInTheDocument();
    fireEvent.click(closeBtn);
    expect(controller.stop).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it("expands from compact dock and collapses back when collapse is clicked or Escape is pressed", () => {
    const controller = createController();
    render(
      <FloatingAudioPlayer
        controller={controller}
        language="ar"
        direction="rtl"
        dockSlots={{
          benefit: <button type="button">الفائدة</button>,
        }}
      />,
    );

    const expandBtn = screen.getByTestId("reader-audio-expand");
    fireEvent.click(expandBtn);

    // Expanded state
    const region = screen.getByRole("region", { name: "مشغل الصوت" });
    expect(region).toHaveAttribute("data-variant", "expanded");
    expect(screen.queryByRole("button", { name: "الفائدة" })).not.toBeInTheDocument();

    // Press Escape to collapse
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("region", { name: "مشغل الصوت" })).toHaveAttribute("data-variant", "compact");
  });

  it("keeps manual navigation available with auto-advance off and uses logical media keys in Arabic", () => {
    const controller = createController();
    controller.autoAdvance = false;
    controller.state.plan = { ...plan, entries: [entry, { ...entry, entryId: "entry-2" }] };
    render(<FloatingAudioPlayer controller={controller} language="ar" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    const next = screen.getByRole("button", { name: "الذكر التالي" });
    expect(next).toBeEnabled();
    fireEvent.click(next);
    expect(controller.next).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "خيارات الصوت" }));
    const toggle = screen.getByRole("switch", { name: "تشغيل التالي تلقائيًا" });
    expect(toggle).toHaveTextContent("تشغيل التالي تلقائيًا");
    expect(toggle).toHaveAttribute("aria-checked", "false");
    fireEvent.click(toggle);
    expect(controller.setAutoAdvance).toHaveBeenCalledWith(true);
    const slider = screen.getByRole("slider", { name: "تقديم أو تأخير الصوت" });
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(controller.seek).toHaveBeenLastCalledWith(115);
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(controller.seek).toHaveBeenLastCalledWith(125);
    expect(slider.closest(".audio-seek-row")).toHaveAttribute("dir", "rtl");
  });

  it("hides software volume control on iOS devices", () => {
    const controller = createController();
    const originalUserAgent = navigator.userAgent;
    try {
      Object.defineProperty(navigator, "userAgent", {
        value: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15",
        configurable: true,
      });
      render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);
      fireEvent.click(screen.getByTestId("reader-audio-expand"));
      expect(screen.queryByRole("slider", { name: "Volume" })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
      expect(screen.queryByText("Volume", { exact: true })).not.toBeInTheDocument();
    } finally {
      Object.defineProperty(navigator, "userAgent", {
        value: originalUserAgent,
        configurable: true,
      });
    }
  });

  it("keeps an approved Quran reciter enabled even when unavailable for adhkar", () => {
    const controller = createController();
    controller.currentEntry = {
      ...entry,
      availableVoiceIds: ["muhammad-alshara"],
      defaultVoiceId: "muhammad-alshara",
      segmentsByVoice: { "muhammad-alshara": [segment] },
    };
    render(<FloatingAudioPlayer controller={controller} language="en" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
    fireEvent.click(screen.getByTestId("audio-reciter-select"));
    expect(screen.getByRole("option", { name: "Muhammad Shari" })).not.toHaveAttribute("data-disabled");
  });

  it("seeks and fills from right to left in Arabic, including verified waveforms", () => {
    const controller = createController();
    controller.currentSegment = {
      ...segment,
      url: `https://audio.test/file?sha256=${Object.keys(verifiedWaveforms)[0]}`,
    };
    render(<FloatingAudioPlayer controller={controller} language="ar" direction="rtl" />);
    expect(screen.getByTestId("audio-compact-progress")).toHaveAttribute("dir", "rtl");
    expect(screen.getByRole("slider")).toHaveStyle({
      "--audio-range-fill": "linear-gradient(to left, var(--primary) 20%, var(--muted-foreground) 20%)",
    });
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    const timeline = screen.getByRole("slider", { name: "تقديم أو تأخير الصوت" });
    expect(timeline.closest(".audio-seek-row")).toHaveAttribute("dir", "rtl");
    expect(timeline.getAttribute("style")).toContain("linear-gradient(to left");
    fireEvent.keyDown(timeline, { key: "ArrowLeft" });
    expect(controller.seek).toHaveBeenLastCalledWith(125);
    fireEvent.keyDown(timeline, { key: "ArrowRight" });
    expect(controller.seek).toHaveBeenLastCalledWith(115);
    expect(screen.getByTestId("audio-seek-waveform").querySelector(".audio-seek-waveform-played")).toHaveStyle({
      clipPath: "inset(0 0 0 80%)",
    });
    expect(screen.getByTestId("audio-seek-waveform-playhead")).toHaveStyle({
      insetInlineStart: "clamp(1px, 20%, calc(100% - 1px))",
    });
  });

  it("shows recording progress in compact and a seek needle when expanded", () => {
    const controller = createController();
    controller.currentSegment = {
      ...segment,
      url: `https://audio.test/file?sha256=${Object.keys(verifiedWaveforms)[0]}`,
    };
    render(<FloatingAudioPlayer controller={controller} language="ar" direction="rtl" />);

    expect(screen.getByRole("slider")).toHaveStyle({
      "--audio-range-fill": "linear-gradient(to left, var(--primary) 20%, var(--muted-foreground) 20%)",
    });
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    const seekPlayhead = screen.getByTestId("audio-seek-waveform-playhead");
    expect(seekPlayhead).toBeInTheDocument();
    expect(seekPlayhead).toHaveStyle({
      insetInlineStart: "clamp(1px, 20%, calc(100% - 1px))",
    });
  });

  it("mirrors transport controls and seeking in RTL mode", () => {
    const controller = createController();
    controller.state.plan = { ...plan, entries: [entry, { ...entry, entryId: "entry-2" }] };
    const { unmount } = render(<FloatingAudioPlayer controller={controller} language="ar" direction="rtl" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));

    const transportRtl = screen.getByRole("button", { name: "الذكر التالي" }).closest(".audio-expanded-transport");
    expect(transportRtl).toHaveAttribute("dir", "rtl");
    expect(screen.getByRole("button", { name: "الذكر التالي" }).querySelector("[data-rtl-flip]")).not.toBeNull();
    expect(screen.getByRole("button", { name: "الذكر السابق" }).querySelector("[data-rtl-flip]")).not.toBeNull();

    unmount();

    render(<FloatingAudioPlayer controller={controller} language="en" direction="ltr" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));

    const transportLtr = screen.getByRole("button", { name: "Next item" }).closest(".audio-expanded-transport");
    expect(transportLtr).toHaveAttribute("dir", "ltr");
  });

  it("exposes elapsed and total time as text without invalid span labels or live tick announcements", () => {
    render(<FloatingAudioPlayer controller={createController()} language="en" direction="ltr" />);
    fireEvent.click(screen.getByTestId("reader-audio-expand"));
    const row = screen.getByRole("slider", { name: "Seek audio" }).closest(".audio-seek-row")!;
    expect(row.querySelectorAll("span[aria-label]")).toHaveLength(0);
    expect(row.querySelectorAll(".sr-only")).toHaveLength(2);
    expect(row.querySelector('[aria-live="polite"], [aria-live="assertive"]')).toBeNull();
  });
});

it("shows a current queue entry and selects another recording without forcing autoplay", async () => {
  const controller = createController();
  controller.state.plan = {
    ...plan,
    entries: [entry, { ...entry, entryId: "entry-2", titleEnglish: "Second recording" }],
  };
  render(<FloatingAudioPlayer controller={controller} language="en" />);
  fireEvent.click(screen.getByTestId("reader-audio-expand"));
  fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
  const toggle = screen.getByRole("switch", { name: "Auto-play next" });
  expect(toggle).toHaveAttribute("aria-checked", "true");
  fireEvent.click(toggle);
  expect(controller.setAutoAdvance).toHaveBeenCalledWith(false);
  expect(controller.play).not.toHaveBeenCalled();
  const queueTrigger = screen.getByRole("button", { name: "Audio options" });
  fireEvent.click(screen.getByRole("tab", { name: "Queue" }));
  expect(screen.getByTestId("audio-queue-sheet").querySelector('[aria-current="true"]')).toHaveTextContent(
    "Current recording",
  );
  fireEvent.click(screen.getByRole("button", { name: /Second recording/ }));
  expect(controller.selectEntry).toHaveBeenCalledWith(1);
  await waitFor(() => expect(screen.queryByTestId("audio-queue-sheet")).not.toBeInTheDocument());
  await waitFor(() => expect(queueTrigger).toHaveFocus());
});

it("keeps compact preparation and recovery actionable without replacing current playback", () => {
  const controller = createController();
  controller.surahNavigation = {
    tracks: SURAHS,
    index: 66,
    pendingIndex: 67,
    errorIndex: null,
    select: vi.fn(() => true),
    retry: vi.fn(),
    dismissError: vi.fn(),
    cancelPending: vi.fn(),
  };
  const view = render(<FloatingAudioPlayer controller={controller} language="en" />);
  expect(screen.getByTestId("audio-track-notice")).toHaveTextContent("Preparing Al-Qalam");
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(controller.surahNavigation.cancelPending).toHaveBeenCalledOnce();
  controller.surahNavigation = { ...controller.surahNavigation, pendingIndex: null, errorIndex: 67 };
  view.rerender(<FloatingAudioPlayer controller={controller} language="en" />);
  expect(screen.getByRole("status")).toHaveTextContent("Your current track is still available");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(controller.surahNavigation.retry).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: "Keep listening" }));
  expect(controller.surahNavigation.dismissError).toHaveBeenCalledOnce();
  expect(controller.stop).not.toHaveBeenCalled();
  expect(controller.pause).not.toHaveBeenCalled();
  expect(screen.getByRole("region", { name: "Audio player" })).toHaveAttribute("data-variant", "compact");
});

it("includes visible metadata in the expansion name and keeps non-default state inspectable in both sizes", () => {
  const controller = createController();
  controller.state.playbackRate = 1.25;
  controller.sleepDeadline = Date.now() + 15 * 60_000;
  render(<FloatingAudioPlayer controller={controller} language="en" />);
  const expand = screen.getByTestId("reader-audio-expand");
  expect(expand).toHaveAccessibleName("Open player: Ayat al-Kursi · Test reciter");
  expect(screen.getByTestId("audio-active-settings")).toHaveTextContent("1.25×");
  expect(screen.getByTestId("audio-active-settings")).not.toHaveAttribute("aria-live");
  fireEvent.click(expand);
  expect(screen.getByTestId("audio-active-settings")).toHaveTextContent("1.25×");
  fireEvent.click(screen.getByRole("button", { name: "Audio options" }));
  expect(screen.getByRole("radio", { name: "High visibility" })).toBeChecked();
  fireEvent.click(screen.getByRole("radio", { name: "Subtle" }));
  expect(screen.getByRole("region", { name: "Audio player" })).toHaveAttribute("data-word-emphasis", "subtle");
  fireEvent.click(screen.getByRole("radio", { name: "High visibility" }));
  expect(screen.getByRole("region", { name: "Audio player" })).toHaveAttribute("data-word-emphasis", "high");
  fireEvent.keyDown(window, { key: "Escape" });
  fireEvent.click(screen.getByRole("button", { name: "Minimize player" }));
  fireEvent.click(screen.getByTestId("reader-audio-expand"));
  expect(screen.getByRole("region", { name: "Audio player" })).toHaveAttribute("data-word-emphasis", "high");
  expect(controller.seek).not.toHaveBeenCalled();
});

it("returns to the current devotional word after manual browsing without seeking or losing reading focus", () => {
  const controller = createController();
  controller.currentEntry = { ...entry, contentKind: "dua", arabicText: "اللَّهُ" };
  vi.spyOn(listeningTimings, "resolveListeningTiming").mockReturnValue({
    words: [{ startOffset: 0, endOffset: 7, startMs: 0, endMs: 600000, occurrence: 0 }],
  } as listeningTimings.ListeningTimingAnnotation);
  render(<FloatingAudioPlayer controller={controller} language="en" />);
  fireEvent.click(screen.getByTestId("reader-audio-expand"));
  const reading = screen.getByRole("region", { name: "Now playing" });
  fireEvent.wheel(reading);
  fireEvent.click(screen.getByRole("button", { name: "Return to current word" }));
  expect(reading).toHaveFocus();
  expect(screen.queryByRole("button", { name: "Return to current word" })).not.toBeInTheDocument();
  expect(controller.seek).not.toHaveBeenCalled();
  expect(controller.play).not.toHaveBeenCalled();
});
