import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { getAzkarForMode } from "../content/azkar";
import { FRIDAY_KAHF } from "../content/fridayKahf";
import { prefixZikrId } from "../progress";
import { ReaderScreen } from "./ReaderScreen";

const props = {
  catId: "evening" as const,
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
  audioAvailable: true,
};
const repeated = getAzkarForMode("evening", "complete").filter((zikr) => zikr.repetitionCount >= 10);
const audioPlayer = (_onClose: () => void, slots: { counter?: ReactNode }) => (
  <div>
    {slots.counter}
    <button type="button">Audio fixture</button>
  </div>
);

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("temporary Reader counter", () => {
  it("uses a floating host only while the ordinary counter is geometrically covered", () => {
    const player = document.createElement("section");
    player.dataset.variant = "compact";
    const host = document.createElement("div");
    player.append(host);
    document.body.append(player);
    let dockLeft = 0;
    let frame: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frame = callback;
      return 1;
    });
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const left = this === player ? dockLeft : 20;
      const top = this === player ? 500 : 720;
      const height = this === player ? 344 : 80;
      return { left, top, right: left + 300, bottom: top + height, x: left, y: top, width: 300, height, toJSON() {} };
    });
    const options = { ...props, azkarList: repeated, floatingCounterHost: host };
    try {
      const view = render(<ReaderScreen {...options} />);
      expect(host).toContainElement(screen.getByTestId("temporary-counter-surface"));
      expect(screen.getByTestId("reader-counter-stack")).toHaveAttribute("inert");
      fireEvent.click(screen.getByTestId("temporary-counter-surface"));
      dockLeft = 600;
      fireEvent(window, new Event("resize"));
      act(() => frame?.(0));
      expect(screen.queryByTestId("temporary-counter-surface")).not.toBeInTheDocument();
      expect(screen.getByTestId("reader-counter-stack")).not.toHaveAttribute("inert");
      expect(screen.getByTestId("counter-surface")).toHaveAccessibleName(
        new RegExp(`1 / ${repeated[0].repetitionCount}$`),
      );
      view.rerender(<ReaderScreen {...options} floatingCounterHost={null} />);
      expect(screen.queryByTestId("temporary-counter-surface")).not.toBeInTheDocument();
    } finally {
      player.remove();
    }
  });
  it("shares the displayed zikr's partial tally across audio entry, keyboard counting and stop", () => {
    const onPartialZikrCountChange = vi.fn();
    const current = repeated[0];
    const options = { ...props, azkarList: repeated, audioPlayer, onPartialZikrCountChange };
    const view = render(<ReaderScreen {...options} />);
    expect(screen.queryByTestId("temporary-counter-surface")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("counter-surface"));
    view.rerender(<ReaderScreen {...options} audioModeActive />);
    const counter = screen.getByTestId("temporary-counter-surface");
    expect(screen.queryByTestId("counter-surface")).not.toBeInTheDocument();
    expect(counter).toHaveAccessibleName(`Count the displayed dhikr 1 / ${current.repetitionCount}`);
    fireEvent.click(counter);
    fireEvent.keyDown(counter, { key: "Enter" });
    fireEvent.keyDown(counter, { key: " " });
    expect(onPartialZikrCountChange).toHaveBeenLastCalledWith(prefixZikrId("evening", current.id), 4);
    expect(counter).toHaveAccessibleName(`Count the displayed dhikr 4 / ${current.repetitionCount}`);
    view.rerender(<ReaderScreen {...options} audioModeActive={false} />);
    expect(screen.queryByTestId("temporary-counter-surface")).not.toBeInTheDocument();
    expect(screen.getByTestId("counter-surface")).toHaveAccessibleName(new RegExp(`4 / ${current.repetitionCount}$`));
  });

  it("follows the displayed zikr and completes once through the existing boundary", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const onAdvance = vi.fn();
    const current = repeated[1];
    const options = {
      ...props,
      azkarList: repeated,
      audioPlayer,
      audioModeActive: true,
      onComplete,
      onAdvance,
      partialZikrCounts: { [prefixZikrId("evening", current.id)]: current.repetitionCount - 1 },
    };
    const view = render(<ReaderScreen {...options} />);
    fireEvent.click(screen.getByTestId("temporary-counter-surface"));
    view.rerender(<ReaderScreen {...options} idx={1} />);
    const counter = screen.getByTestId("temporary-counter-surface");
    expect(counter).toHaveAccessibleName(
      `Count the displayed dhikr ${current.repetitionCount - 1} / ${current.repetitionCount}`,
    );
    fireEvent.click(counter);
    fireEvent.click(counter);
    fireEvent.keyDown(counter, { key: " " });
    expect(onComplete).toHaveBeenCalledExactlyOnceWith(1);
    expect(counter).toHaveAttribute("aria-disabled", "true");
    act(() => vi.runAllTimers());
    expect(onAdvance).toHaveBeenCalledExactlyOnceWith(1);
  });

  it("keeps a one-recitation action and omits the pill for canonical long-surah reading", () => {
    const single = getAzkarForMode("evening", "complete").find((zikr) => zikr.repetitionCount === 1)!;
    const view = render(<ReaderScreen {...props} azkarList={[single]} audioPlayer={audioPlayer} audioModeActive />);
    expect(screen.getByTestId("temporary-counter-surface")).toHaveTextContent("Finish");
    expect(screen.getByTestId("temporary-counter-surface")).toHaveAttribute("data-counter-variant", "action");
    view.rerender(<ReaderScreen {...props} azkarList={FRIDAY_KAHF} audioPlayer={audioPlayer} audioModeActive />);
    expect(screen.queryByTestId("temporary-counter-surface")).not.toBeInTheDocument();
    // No audio presentation means no temporary control, even during a pending player mount.
    view.rerender(<ReaderScreen {...props} audioModeActive />);
    expect(screen.queryByTestId("temporary-counter-surface")).not.toBeInTheDocument();
  });
});
