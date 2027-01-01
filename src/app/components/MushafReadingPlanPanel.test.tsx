import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { MushafReadingPlanPanel } from "./MushafReadingPlanPanel";
import { getProgressDayKey } from "../progress";
import type { ComponentProps } from "react";

function setup(overrides: Partial<ComponentProps<typeof MushafReadingPlanPanel>> = {}) {
  const now = new Date();
  const todayKey = getProgressDayKey(now, 4);
  const props: ComponentProps<typeof MushafReadingPlanPanel> = {
    language: "en",
    direction: "ltr",
    plan: { kind: "daily", dailyPages: 4 },
    position: { page: 42 },
    history: { [todayKey]: [40, 41] },
    dailyGoals: {},
    todayKey,
    now,
    calendarType: "gregorian",
    progressDayStartHour: 4,
    onPlanChange: vi.fn(),
    onClose: vi.fn(),
    onRecordPages: vi.fn(),
    onUndo: vi.fn(),
    ...overrides,
  };
  render(<MushafReadingPlanPanel {...props} />);
  return props;
}

describe("MushafReadingPlanPanel", () => {
  afterEach(() => vi.useRealTimers());

  it("opens with accurate progress and hides the draft until explicitly edited", () => {
    const props = setup();
    const today = screen.getByRole("progressbar", { name: "Today", exact: true });
    expect(today).toHaveAttribute("aria-valuenow", "2");
    expect(today).toHaveAttribute("aria-valuetext", "2 of 4 pages");
    expect(screen.getByText("2 pages left today")).toBeVisible();
    expect(screen.getAllByRole("listitem")).toHaveLength(7);
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Return to reading" }));
    expect(props.onClose).toHaveBeenCalledOnce();
  });

  it("retains the actual above-goal count with a bounded ring", () => {
    const todayKey = getProgressDayKey(new Date(), 4);
    setup({ history: { [todayKey]: [1, 2, 3, 4, 5, 6] } });
    const today = screen.getByRole("progressbar", { name: "Today", exact: true });
    expect(today).toHaveAttribute("aria-valuenow", "4");
    expect(today).toHaveAttribute("aria-valuetext", "6 of 4 pages");
    expect(screen.getByText("Today's goal is complete")).toBeVisible();
  });

  it("keeps free reading free of goal, chart and recording controls", () => {
    setup({ plan: { kind: "free", dailyPages: 0 } });
    expect(screen.getByText("Your reading position is saved automatically")).toBeVisible();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(screen.queryByText("Add a page read today")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit plan" })).toBeVisible();
  });

  it("counts unique pages within the current dated plan rather than lifetime history", () => {
    const todayKey = getProgressDayKey(new Date(), 4);
    setup({
      plan: { kind: "custom", dailyPages: 2, startPage: 40, targetPage: 49, durationDays: 5, startedDayKey: todayKey },
      history: { "2000-01-01": [40, 41, 42], [todayKey]: [40, 40, 41, 50] },
    });
    const scope = screen.getByRole("progressbar", { name: "Plan progress" });
    expect(scope).toHaveAttribute("aria-valuenow", "2");
    expect(scope).toHaveAttribute("aria-valuemax", "10");
  });

  it("uses saved historical daily goals and labels future days without false zero results", () => {
    setup({
      now: new Date("2026-12-09T12:00:00"),
      todayKey: "2026-12-09",
      plan: { kind: "daily", dailyPages: 4, startedDayKey: "2026-12-01" },
      history: { "2026-12-08": [1, 2, 3] },
      dailyGoals: { "2026-12-08": 8 },
    });
    expect(screen.getByRole("listitem", { name: "Tue: 3 of 8 pages" })).toBeVisible();
    expect(screen.getByRole("listitem", { name: "Thu: upcoming" })).toBeVisible();
    expect(screen.getByRole("listitem", { name: "Wed: 0 of 4 pages" })).toHaveAttribute("aria-current", "date");
  });

  it("shows expired plans without claiming that a zero target has been completed", () => {
    setup({
      plan: {
        kind: "custom",
        dailyPages: 4,
        startPage: 1,
        targetPage: 20,
        durationDays: 1,
        startedDayKey: "2000-01-01",
      },
    });
    expect(screen.getByText("Your plan has ended. Choose a new completion date.")).toBeVisible();
    expect(screen.queryByRole("progressbar", { name: "Today", exact: true })).not.toBeInTheDocument();
    expect(screen.queryByText("Today's goal is complete")).not.toBeInTheDocument();
  });

  it("cancels draft changes without saving and restores focus to Edit", async () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] });
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: "Edit plan" }));
    const user = userEvent.setup();
    await user.click(screen.getByRole("combobox", { name: "Plan type", exact: true }));
    await user.click(screen.getByRole("option", { name: "Read freely", exact: true }));
    expect(props.onPlanChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel", exact: true }));
    act(() => vi.advanceTimersToNextFrame());
    expect(screen.getByRole("button", { name: "Edit plan" })).toHaveFocus();
    expect(props.onPlanChange).not.toHaveBeenCalled();
    expect(props.onClose).not.toHaveBeenCalled();
  });

  it("saves a half-Juz pace through the existing plan boundary and returns to progress", async () => {
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: "Edit plan" }));
    const user = userEvent.setup();
    await user.click(screen.getByRole("combobox", { name: "Daily reading goal", exact: true }));
    await user.click(screen.getByRole("option", { name: "Half a Juz (1 Hizb)", exact: true }));
    const form = screen.getByRole("form", { name: "Reading plan", exact: true });
    fireEvent.click(within(form).getByRole("button", { name: "Save plan", exact: true }));
    expect(props.onPlanChange).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "daily", dailyUnit: "hizb", dailyUnits: 1 }),
    );
    expect(screen.getByTestId("mushaf-plan-overview")).toBeVisible();
    expect(props.onClose).not.toHaveBeenCalled();
  });

  it("records only a valid unrecorded page and exposes undo for today's event", () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] });
    const todayKey = getProgressDayKey(new Date(), 4);
    const props = setup({ lastReadingEvent: { dayKey: todayKey, pages: [40, 41] } });
    fireEvent.click(screen.getByText("Add a page read today"));
    const input = screen.getByRole("spinbutton", { name: "Page number (1–604)" });
    fireEvent.change(input, { target: { value: "40" } });
    fireEvent.submit(input.closest("form")!);
    expect(props.onRecordPages).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "42" } });
    fireEvent.submit(input.closest("form")!);
    expect(props.onRecordPages).toHaveBeenCalledWith(todayKey, [42], 4);
    expect(screen.getByRole("status")).toHaveTextContent("Page 42 added");
    fireEvent.click(screen.getByRole("button", { name: /Undo pages/ }));
    expect(props.onUndo).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("The last reading entry was undone");
    act(() => vi.advanceTimersToNextFrame());
    expect(screen.getByRole("button", { name: "Return to reading" })).toHaveFocus();
  });
});
