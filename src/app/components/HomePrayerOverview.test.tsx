import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { buildPrayerCardModels } from "../prayerCardModels";
import { DEFAULT_LOCATION } from "../content/prayerCalculation";
import { HomePrayerOverview, HomePrayerSummary } from "./HomePrayerOverview";
import type { PrayerTrackingRecord } from "../types";

const models = buildPrayerCardModels(new Date("2026-11-24T12:30:00+02:00"), "en", DEFAULT_LOCATION);
const props = { models, language: "en" as const, dayKey: "2026-11-24", selectedPrayer: null };

describe("Home prayer overview", () => {
  it("opens a dialog without changing availability or recording", () => {
    const onOpen = vi.fn();
    const { container } = render(<HomePrayerOverview {...props} onOpen={onOpen} />);
    expect(container.querySelectorAll("[data-prayer-icon]")).toHaveLength(5);
    expect(container.querySelector("[data-prayer-chevron]")).toBeNull();
    const future = screen.getByRole("button", { name: "Open Isha" });
    expect(future).toBeDisabled();
    expect(future).toHaveAccessibleDescription(/30 minutes/);
    fireEvent.click(future);
    expect(onOpen).not.toHaveBeenCalled();
    const current = screen.getByRole("button", { name: "Open Dhuhr" });
    expect(current).toHaveAttribute("aria-haspopup", "dialog");
    expect(current).not.toHaveAttribute("aria-expanded");
    fireEvent.click(current);
    expect(onOpen).toHaveBeenCalledWith("dhuhr");
    expect(current).toHaveFocus();
    expect(container.querySelector("input")).toBeNull();
  });

  it("can hide the five timetable cards while keeping the surrounding overview available", () => {
    render(<HomePrayerOverview {...props} onOpen={vi.fn()} showPrayerCards={false} />);
    expect(screen.queryByTestId("home-all-prayers-row")).toBeNull();
    expect(screen.getByTestId("prayer-tracker-cards")).toBeInTheDocument();
  });

  it("keeps selection and temporal state independent", () => {
    render(<HomePrayerOverview {...props} selectedPrayer="dhuhr" onOpen={vi.fn()} />);
    expect(screen.getByTestId("prayer-card-dhuhr")).toHaveAttribute("data-selected", "true");
    expect(screen.getByTestId("prayer-card-asr")).toHaveAttribute("data-prayer-state", "next");
    expect(screen.getByTestId("prayer-card-asr")).not.toHaveAttribute("data-selected");
  });

  it.each([
    [{ mosque: true }, true],
    [{ mosque: false, location: "home" }, true],
    [{ mosque: false, adhkar: true, sunnah: true }, false],
    [{ mosque: false, location: "mosque" }, true],
  ] as const)("derives recorded state from the prayer itself: %j", (record, expected) => {
    const records: PrayerTrackingRecord[] = [{ dayKey: props.dayKey, prayer: "dhuhr", adhkar: false, ...record }];
    render(<HomePrayerOverview {...props} records={records} onOpen={vi.fn()} />);
    const badge = screen.queryByTestId("prayer-recorded-dhuhr");
    if (expected) {
      expect(badge!.querySelector("svg")).not.toBeNull();
      expect(badge).toHaveTextContent("");
      expect(screen.getByRole("button", { name: "Open Dhuhr" })).toHaveAccessibleDescription(/Now.*Recorded/);
    } else expect(badge).toBeNull();
  });

  it("does not borrow another date's recorded check", () => {
    render(
      <HomePrayerOverview
        {...props}
        records={[{ dayKey: "2026-11-23", prayer: "dhuhr", mosque: true, adhkar: true }]}
        onOpen={vi.fn()}
      />,
    );
    expect(screen.queryByTestId("prayer-recorded-dhuhr")).toBeNull();
    expect(screen.getByRole("button", { name: "Open Dhuhr" })).toHaveAccessibleDescription(/Not recorded/);
  });

  it("keeps location after all five timings", () => {
    render(<HomePrayerOverview {...props} onOpen={vi.fn()} location={<button>Change prayer location</button>} />);
    const location = screen.getByRole("button", { name: "Change prayer location" });
    expect(
      screen.getByTestId("home-all-prayers-row").compareDocumentPosition(location) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("uses blank future status slots without losing their accessible explanation", () => {
    const { container } = render(<HomePrayerOverview {...props} onOpen={vi.fn()} />);
    for (const prayer of ["maghrib", "isha"]) {
      const card = screen.getByTestId(`prayer-card-${prayer}`);
      expect(card.querySelector(".home-prayer-status-badge")).toBeNull();
      expect(within(card).getByRole("button")).toHaveAccessibleDescription(/Not yet due/);
    }
    expect(screen.getByRole("button", { name: "Open Dhuhr" })).toHaveAccessibleDescription(/Now.*Not recorded/);
    expect(screen.getByTestId("prayer-card-dhuhr").querySelector(".home-prayer-status-badge")).toBeNull();
    expect(screen.getByRole("button", { name: "Open Asr" })).toHaveAccessibleDescription(/Next/);
    expect(container.querySelector(".home-prayer-desktop-status")).toBeNull();
    expect(container.querySelector("[aria-live]")).toBeNull();
  });
});

describe("Persistent prayer summary", () => {
  it("updates the desktop countdown from its dated deadline and resynchronizes after visibility returns", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-11-24T12:30:00+02:00"));
      const deadline = Date.now() + 65_000;
      const { container, unmount } = render(
        <HomePrayerSummary
          {...props}
          elapsedPercent={60}
          nextPrayerAt={deadline}
          expanded
          onToggleExpanded={vi.fn()}
        />,
      );
      const countdown = container.querySelector("#home-prayer-countdown");
      expect(countdown).toHaveTextContent("00:01:05");
      expect(countdown).toHaveAccessibleName(/Time remaining until Asr: 00:01:05/);
      expect(container.querySelector("[aria-live]")).toBeNull();
      act(() => vi.advanceTimersByTime(2000));
      expect(countdown).toHaveTextContent("00:01:03");
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      act(() => document.dispatchEvent(new Event("visibilitychange")));
      act(() => vi.advanceTimersByTime(10_000));
      Object.defineProperty(document, "hidden", { configurable: true, value: false });
      act(() => document.dispatchEvent(new Event("visibilitychange")));
      expect(countdown).toHaveTextContent("00:00:53");
      unmount();
    } finally {
      Object.defineProperty(document, "hidden", { configurable: true, value: false });
      vi.useRealTimers();
    }
  });
  it("keeps mobile countdown, Qiblah and city in semantic order without repeating prayer identity", () => {
    const toggle = vi.fn();
    render(
      <HomePrayerSummary
        {...props}
        compactMobile
        elapsedPercent={60}
        expanded
        onToggleExpanded={toggle}
        qibla={<button>Qiblah guidance</button>}
        location={<button>Change city</button>}
      />,
    );
    const summary = screen.getByTestId("home-prayer-interval");
    const disclosure = screen.getByRole("button", { name: "Hide timings" });
    const qibla = screen.getByRole("button", { name: "Qiblah guidance" });
    const city = screen.getByRole("button", { name: "Change city" });
    expect(summary.querySelector(".home-prayer-identity")).toBeNull();
    expect(summary.querySelector(".home-prayer-summary-time")).toBeNull();
    expect(disclosure).not.toContainElement(summary.querySelector("#home-prayer-countdown"));
    expect(summary.querySelector(".home-prayer-summary-context")).not.toContainElement(disclosure);
    expect(disclosure).toHaveAccessibleDescription(models.find((model) => model.state === "next")!.countdownCompact!);
    expect(disclosure.compareDocumentPosition(qibla) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(qibla.compareDocumentPosition(city) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(summary.querySelectorAll("[role=progressbar]")).toHaveLength(1);
    fireEvent.click(disclosure);
    expect(toggle).toHaveBeenCalledOnce();
  });

  it("keeps next prayer, its time/icon and full accessible countdown with one labelled disclosure", () => {
    const toggle = vi.fn();
    render(<HomePrayerSummary {...props} elapsedPercent={60} expanded={false} onToggleExpanded={toggle} />);
    const summary = screen.getByTestId("home-prayer-interval");
    const next = summary.querySelector('[data-prayer-summary-state="next"]') as HTMLElement;
    const nextModel = models.find((model) => model.state === "next")!;
    expect(within(next).getByText("Next prayer")).toHaveClass("sr-only");
    expect(next.querySelector('[data-summary-prayer-icon="asr"]')).not.toBeNull();
    const iconFrame = next.querySelector(".home-prayer-summary-icon-frame");
    expect(iconFrame).toHaveAttribute("aria-hidden", "true");
    expect(iconFrame).toContainElement(next.querySelector('[data-summary-prayer-icon="asr"]'));
    expect(summary.querySelector("#home-prayer-countdown")).toHaveAttribute("role", "timer");
    expect(summary.querySelector("#home-prayer-countdown")).toHaveAccessibleName(nextModel.countdown);
    expect(summary.querySelector("#home-prayer-countdown")).toHaveTextContent(nextModel.countdownCompact!);
    expect(next.querySelector(".home-prayer-summary-time")).toHaveTextContent(/PM/);
    expect(summary.closest("[aria-live]")).toBeNull();
    const progress = screen.getByRole("progressbar", { name: "Prayer interval elapsed" });
    expect(progress).toHaveAttribute("aria-valuenow", "60");
    expect(summary).toContainElement(progress);
    expect(progress.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(summary.querySelectorAll("[role=progressbar]")).toHaveLength(1);
    const button = screen.getByRole("button", { name: "Show timings" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("aria-controls", "home-prayer-timings");
    fireEvent.click(button);
    expect(toggle).toHaveBeenCalledOnce();
  });
  it.each([-10, 0, 20, 100, 120, Number.NaN])("bounds the elapsed-time progress for %s", (elapsedPercent) => {
    render(<HomePrayerSummary {...props} elapsedPercent={elapsedPercent} expanded onToggleExpanded={vi.fn()} />);
    const expected = Number.isFinite(elapsedPercent) ? Math.max(0, Math.min(100, elapsedPercent)) : 0;
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(expected));
  });
  it("shows the supporting moment’s own compact deadline and accessible name", () => {
    render(
      <HomePrayerSummary
        {...props}
        compactMobile
        elapsedPercent={60}
        compactMinutes={5}
        countdownTarget={{ kind: "shrouk", at: 0, time: "06:23" }}
        expanded
        onToggleExpanded={vi.fn()}
      />,
    );
    const timer = screen.getByRole("timer");
    expect(timer).toHaveTextContent("00:05");
    expect(timer).toHaveAccessibleName("5 minutes remaining until Sunrise");
    expect(screen.queryByRole("progressbar")).toBeNull();
  });
  it("mounts compact Qiblah once inside the strip only when the host supplies it", () => {
    const { rerender } = render(
      <HomePrayerSummary
        {...props}
        elapsedPercent={20}
        expanded
        onToggleExpanded={vi.fn()}
        qibla={<button>Qiblah guidance</button>}
      />,
    );
    expect(screen.getByTestId("home-prayer-interval")).toContainElement(
      screen.getByRole("button", { name: "Qiblah guidance" }),
    );
    rerender(<HomePrayerSummary {...props} elapsedPercent={20} expanded onToggleExpanded={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Qiblah guidance" })).toBeNull();
  });
  it.each(["fajr", "dhuhr", "asr", "maghrib", "isha"] as const)(
    "uses the existing %s graphic for the displayed prayer",
    (prayer) => {
      const nextModels = models.map((model) => ({
        ...model,
        state: model.prayer === prayer ? ("next" as const) : ("past" as const),
      }));
      const { container } = render(
        <HomePrayerSummary {...props} models={nextModels} elapsedPercent={20} expanded onToggleExpanded={vi.fn()} />,
      );
      expect(container.querySelector(`[data-summary-prayer-icon="${prayer}"]`)).toHaveAttribute("aria-hidden", "true");
    },
  );
  it("holds the disclosure while location recovery needs its opener", () => {
    const toggle = vi.fn();
    render(<HomePrayerSummary {...props} elapsedPercent={60} expanded disclosureDisabled onToggleExpanded={toggle} />);
    const button = screen.getByRole("button", { name: "Hide timings" });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(toggle).not.toHaveBeenCalled();
  });
});

it.each([
  { language: "en" as const, minutes: 25, duration: "25 minutes" },
  { language: "ar" as const, minutes: 25, duration: "٢٥ دقيقة" },
  { language: "en" as const, minutes: 61, duration: "1 hour and 1 minute" },
  { language: "en" as const, minutes: 120, duration: "2 hours" },
  { language: "en" as const, minutes: 0, duration: "Under 1 min" },
])("describes the desktop countdown in $language for $minutes minutes", ({ language, minutes, duration }) => {
  render(
    <HomePrayerSummary
      {...props}
      language={language}
      desktopMinutes={minutes}
      elapsedPercent={20}
      expanded
      onToggleExpanded={vi.fn()}
    />,
  );
  const timer = screen.getByRole("timer");
  expect(timer).toHaveTextContent(duration);
  expect(timer).toHaveAccessibleName(language === "ar" ? /متبق.*على/u : /remaining until/u);
  expect(screen.getByTestId("home-prayer-interval")).toHaveAttribute("data-desktop-summary", "true");
});
