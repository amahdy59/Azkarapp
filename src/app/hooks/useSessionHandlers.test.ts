import { act, renderHook } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAzkarForMode, getAzkarForPrayer } from "../content/azkar";
import type { GrowthEvent } from "../progress";
import { DEFAULT_APP_STATE, MAX_STORED_SESSIONS, toCompletedSets, type StoredSession } from "../state";
import type { CategoryId, DailyCollectionCompletion, NavTab, RoutineMode, View } from "../types";
import { useSessionHandlers } from "./useSessionHandlers";

const FIXED_NOW = new Date("2026-08-12T09:00:00.000Z");

function createCompleted(overrides: Partial<Record<CategoryId, Set<string>>> = {}) {
  return { ...toCompletedSets(DEFAULT_APP_STATE.completed), ...overrides };
}

function renderSessionHarness({
  activeCat = "morning",
  activeSubCategory,
  activeRoutineMode,
  savedMorningMode = DEFAULT_APP_STATE.settings.routineModes.morning,
  completed = createCompleted(),
  dailyCompletions = [],
  sessions = [],
  initialView = "reader",
}: {
  activeCat?: CategoryId;
  activeSubCategory?: string;
  activeRoutineMode?: RoutineMode;
  savedMorningMode?: RoutineMode;
  completed?: Record<CategoryId, Set<string>>;
  dailyCompletions?: DailyCollectionCompletion[];
  sessions?: StoredSession[];
  initialView?: View;
} = {}) {
  const push = vi.fn<(view: View) => void>();
  const pop = vi.fn();
  const replace = vi.fn<(view: View) => void>();
  const onResetPartialCounts = vi.fn();
  const onResetSurahPages = vi.fn();
  const onRecordZikrDay = vi.fn();
  const showConfirm = vi.fn((_: string, __: string, ___: string, ____: string, onConfirm: () => void) => onConfirm());

  const hook = renderHook(
    ({ readingMode }) => {
      const [category, setCategory] = useState<CategoryId>(activeCat);
      const [subCategory, setSubCategory] = useState<string | undefined>(activeSubCategory);
      const [index, setIndex] = useState(0);
      const [completionState, setCompletionState] = useState(completed);
      const [completionRecords, setCompletionRecords] = useState(dailyCompletions);
      const [growthEvent, setGrowthEvent] = useState<GrowthEvent | null>(null);
      const [sessionState, setSessionState] = useState(sessions);
      const [savedIds, setSavedIds] = useState(new Set<string>());
      const [routineModes, setRoutineModes] = useState({
        ...DEFAULT_APP_STATE.settings.routineModes,
        morning: savedMorningMode,
      });
      const [view, setView] = useState<View>(initialView);
      const [activeTab, setActiveTab] = useState<NavTab>("azkar");
      const handlers = useSessionHandlers({
        activeCat: category,
        activeRoutineMode: readingMode,
        setActiveCat: setCategory,
        activeSubCategory: subCategory,
        setActiveSubCategory: setSubCategory,
        activeIdx: index,
        setActiveIdx: setIndex,
        completed: completionState,
        setCompleted: setCompletionState,
        dailyCompletions: completionRecords,
        setDailyCompletions: setCompletionRecords,
        setLastGrowthEvent: setGrowthEvent,
        setSessions: setSessionState,
        setSavedZikrIds: setSavedIds,
        progressDayStartHour: 4,
        selectedLang: "en",
        routineModes,
        setRoutineModes,
        push,
        pop,
        replace,
        view,
        setView,
        setActiveTab,
        showConfirm,
        onResetPartialCounts,
        onResetSurahPages,
        onRecordZikrDay,
      });
      return {
        activeTab,
        category,
        completed: completionState,
        dailyCompletions: completionRecords,
        growthEvent,
        handlers,
        index,
        routineModes,
        savedIds,
        sessions: sessionState,
        view,
      };
    },
    { initialProps: { readingMode: activeRoutineMode } },
  );

  return { ...hook, pop, push, replace, showConfirm, onResetPartialCounts, onResetSurahPages, onRecordZikrDay };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(FIXED_NOW);
});

afterEach(() => vi.useRealTimers());

describe("useSessionHandlers", () => {
  it("adds every suspended audio ending in one update and keeps repeated snapshots additive", () => {
    const items = getAzkarForMode("morning", "core").filter((item) => !item.isCollectionIntroduction);
    const { result, onRecordZikrDay } = renderSessionHarness({ activeRoutineMode: "core" });
    const ids = items.slice(0, 3).map((item) => item.id);
    act(() =>
      result.current.handlers.completeAudioEntries("morning", [...ids, ids[0]!, "unreviewed-id"], undefined, "core"),
    );
    for (const id of ids) expect(result.current.completed.morning.has(id)).toBe(true);
    expect(result.current.completed.morning.has("unreviewed-id")).toBe(false);
    act(() => result.current.handlers.completeAudioEntries("morning", ids, undefined, "core"));
    for (const id of ids) expect(result.current.completed.morning.has(id)).toBe(true);
    expect(onRecordZikrDay).toHaveBeenLastCalledWith(
      "morning",
      items.map((item) => item.id),
      ids,
    );
    act(() =>
      result.current.handlers.completeAudioEntries(
        "morning",
        items.map((item) => item.id),
        undefined,
        "core",
      ),
    );
    expect(result.current.dailyCompletions).toHaveLength(1);
  });
  it("records the actual routine scope and completed items without changing earlier records on reset", () => {
    const items = getAzkarForMode("morning", "core");
    const { result, onRecordZikrDay } = renderSessionHarness({ activeRoutineMode: "core" });
    act(() => result.current.handlers.openReader("morning", 0));
    const offered = items.filter((item) => !item.isCollectionIntroduction).map((item) => item.id);
    expect(onRecordZikrDay).toHaveBeenLastCalledWith("morning", offered, []);
    const index = items.findIndex((item) => !item.isCollectionIntroduction);
    act(() => result.current.handlers.markComplete(index));
    expect(onRecordZikrDay).toHaveBeenLastCalledWith("morning", offered, [items[index]!.id]);
    const calls = onRecordZikrDay.mock.calls.length;
    act(() => result.current.handlers.handleResetCategory("morning"));
    expect(onRecordZikrDay).toHaveBeenCalledTimes(calls);
    act(() => result.current.handlers.toggleZikrCompletion("morning", index));
    expect(onRecordZikrDay).toHaveBeenLastCalledWith("morning", offered, [items[index]!.id]);
  });
  it("starts a fresh situational session without clearing history or other collections", () => {
    const items = getAzkarForMode("home", "complete");
    const { result, onResetPartialCounts } = renderSessionHarness({
      activeCat: "home",
      initialView: "completion",
      completed: createCompleted({ home: new Set(items.map((item) => item.id)), morning: new Set(["kept"]) }),
    });
    const history = result.current.sessions;
    const records = result.current.dailyCompletions;
    act(() => result.current.handlers.startNewSession("home"));
    expect(result.current.completed.home.size).toBe(0);
    expect([...result.current.completed.morning]).toEqual(["kept"]);
    expect(result.current.sessions).toBe(history);
    expect(result.current.dailyCompletions).toBe(records);
    expect(result.current.view).toBe("reader");
    expect(result.current.index).toBe(0);
    expect(onResetPartialCounts).toHaveBeenCalledWith(items.map((item) => item.id));
    for (const [index] of items.entries()) act(() => result.current.handlers.markComplete(index));
    expect(result.current.sessions).toHaveLength(1);
  });

  it.each(["morning", "waking_up", "friday_kahf"] as const)("preserves the existing %s reset cycle", (category) => {
    const { result, onResetPartialCounts } = renderSessionHarness({ activeCat: category });
    const before = result.current.completed;
    act(() => result.current.handlers.startNewSession(category));
    expect(result.current.completed).toBe(before);
    expect(onResetPartialCounts).not.toHaveBeenCalled();
  });
  it("preserves the previous completion set and reaches the summary after the first final count", () => {
    const items = getAzkarForMode("morning", "complete");
    const previous = new Set(items.slice(0, -1).map((item) => item.id));
    const expected = [...previous];
    const { result, pop } = renderSessionHarness({ completed: createCompleted({ morning: previous }) });
    // The counter captures this callback before markComplete triggers a render.
    const delayedAdvance = result.current.handlers.advanceAfterCompletion;
    act(() => result.current.handlers.markComplete(items.length - 1));
    expect([...previous]).toEqual(expected);
    expect(result.current.completed.morning).toContain(items.at(-1)!.id);
    act(() => delayedAdvance(items.length - 1));
    expect(pop).not.toHaveBeenCalled();
    expect(result.current.view).toBe("completion");
    expect(result.current.sessions).toHaveLength(1);
  });

  it("never mutates a previous completion set when toggling or advancing", () => {
    const items = getAzkarForMode("morning", "complete");
    const previous = new Set([items[0]!.id]);
    const { result } = renderSessionHarness({ completed: createCompleted({ morning: previous }) });
    act(() => result.current.handlers.toggleZikrCompletion("morning", 0));
    expect(previous).toEqual(new Set([items[0]!.id]));
    const beforeAdvance = result.current.completed.morning;
    act(() => result.current.handlers.advanceAfterCompletion(0));
    expect(beforeAdvance.size).toBe(0);
  });

  it("ignores a delayed advance from the previous shared routine", () => {
    const { result, rerender, pop } = renderSessionHarness({
      savedMorningMode: "core",
      activeRoutineMode: "complete",
    });
    const delayedAdvance = result.current.handlers.advanceAfterCompletion;
    rerender({ readingMode: "core" });
    act(() => delayedAdvance(getAzkarForMode("morning", "complete").length - 2));
    expect(result.current.index).toBe(0);
    expect(result.current.view).toBe("reader");
    expect(pop).not.toHaveBeenCalled();
    act(() => result.current.handlers.advanceAfterCompletion(0));
    expect(result.current.index).toBe(1);
  });
  it("records the completion level of a shared collection while preserving saved preferences", () => {
    const full = getAzkarForMode("morning", "complete");
    const { result } = renderSessionHarness({
      savedMorningMode: "core",
      activeRoutineMode: "complete",
      completed: createCompleted({ morning: new Set(full.slice(0, -1).map((item) => item.id)) }),
    });
    act(() => result.current.handlers.markComplete(full.length - 1));
    expect(result.current.completed.morning).toContain(full.at(-1)!.id);
    expect(result.current.dailyCompletions[0]?.completionLevel).toBe("complete");
    expect(result.current.sessions[0]?.completionLevel).toBe("complete");
    expect(result.current.routineModes.morning).toBe("core");
  });
  it("records the shared reading identity and advances without changing the saved routine", () => {
    const full = getAzkarForMode("morning", "complete");
    const core = getAzkarForMode("morning", "core");
    const index = full.findIndex((item, i) => core[i]?.id !== item.id);
    expect(index).toBeGreaterThanOrEqual(0);
    const { result } = renderSessionHarness({ savedMorningMode: "core", activeRoutineMode: "complete" });
    act(() => result.current.handlers.markComplete(index));
    expect(result.current.completed.morning).toEqual(new Set([full[index]!.id]));
    act(() => result.current.handlers.toggleZikrCompletion("morning", index));
    expect(result.current.completed.morning.size).toBe(0);
    act(() => result.current.handlers.toggleZikrCompletion("morning", index));
    expect(result.current.completed.morning).toEqual(new Set([full[index]!.id]));
    act(() => result.current.handlers.advanceAfterCompletion(index));
    expect(result.current.index).toBe(index + 1);
    expect(result.current.routineModes.morning).toBe("core");
  });
  it("resets only the selected prayer's partial counters after confirmation", () => {
    const { result, onResetPartialCounts } = renderSessionHarness({
      activeCat: "after_prayer",
      activeSubCategory: "fajr",
    });
    act(() => result.current.handlers.handleResetCategory("after_prayer", "fajr"));
    const ids = onResetPartialCounts.mock.calls[0]![0] as string[];
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.every((id) => id.startsWith("fajr:"))).toBe(true);
  });
  it("records a final completion once and caps session history", () => {
    const items = getAzkarForMode("morning", "complete");
    const previous = Array.from({ length: MAX_STORED_SESSIONS }, (_, index) => ({
      id: `old-${index}`,
      category: "morning" as const,
      completedAt: new Date(FIXED_NOW.getTime() - index - 1).toISOString(),
      completedCount: 1,
      totalCount: 1,
      durationSeconds: 1,
      isComplete: true,
      completionLevel: "complete" as RoutineMode,
    }));
    const { result } = renderSessionHarness({
      completed: createCompleted({ morning: new Set(items.slice(0, -1).map((item) => item.id)) }),
      sessions: previous,
    });

    act(() => result.current.handlers.markComplete(items.length - 1));

    expect(result.current.completed.morning).toContain(items.at(-1)?.id);
    expect(result.current.dailyCompletions).toHaveLength(1);
    expect(result.current.growthEvent).not.toBeNull();
    expect(result.current.sessions).toHaveLength(MAX_STORED_SESSIONS);
    expect(result.current.sessions[0]?.id).toBe(`morning-${FIXED_NOW.getTime()}`);
  });

  it("does not duplicate the daily ledger and ignores invalid indexes", () => {
    const items = getAzkarForMode("morning", "complete");
    const first = renderSessionHarness();
    act(() => first.result.current.handlers.markComplete(999));
    expect(first.result.current.dailyCompletions).toEqual([]);
    expect(first.result.current.sessions).toEqual([]);

    const existing: DailyCollectionCompletion = {
      dayKey: "2026-08-12",
      category: "morning",
      timeZone: "UTC",
      completionLevel: "complete",
    };
    const duplicate = renderSessionHarness({
      completed: createCompleted({ morning: new Set(items.slice(0, -1).map((item) => item.id)) }),
      dailyCompletions: [existing],
    });
    act(() => duplicate.result.current.handlers.markComplete(items.length - 1));
    expect(duplicate.result.current.dailyCompletions).toHaveLength(1);
  });

  it("keeps the transient after-prayer set intact for independent tracking", () => {
    const items = getAzkarForMode("after_prayer", "complete");
    const { result } = renderSessionHarness({
      activeCat: "after_prayer",
      completed: createCompleted({ after_prayer: new Set(items.slice(0, -1).map((item) => item.id)) }),
    });

    act(() => result.current.handlers.markComplete(items.length - 1));

    expect(result.current.completed.after_prayer.size).toBe(items.length);
    expect(result.current.dailyCompletions[0]?.category).toBe("after_prayer");
    expect(result.current.sessions[0]?.category).toBe("after_prayer");
  });

  it("records a completed prayer flow under only that prayer's tracker key", () => {
    const items = getAzkarForPrayer("fajr", "complete");
    const prefixedCompleted = new Set(items.slice(0, -1).map((item) => `fajr:${item.id}`));
    const { result } = renderSessionHarness({
      activeCat: "after_prayer",
      activeSubCategory: "fajr",
      completed: createCompleted({ after_prayer: prefixedCompleted }),
    });

    act(() => result.current.handlers.markComplete(items.length - 1));

    expect(result.current.completed.after_prayer).toContain(`fajr:${items.at(-1)?.id}`);
    expect(result.current.completed.after_prayer).not.toContain(`dhuhr:${items.at(-1)?.id}`);
    expect(result.current.dailyCompletions[0]).toMatchObject({ category: "after_prayer", subCategory: "fajr" });
  });

  it("can record playback against its frozen prayer even after navigation", () => {
    const fajr = getAzkarForPrayer("fajr", "complete");
    const { result } = renderSessionHarness({ activeCat: "after_prayer", activeSubCategory: "dhuhr" });

    act(() => result.current.handlers.toggleZikrCompletion("after_prayer", 0, "fajr", "complete"));

    expect(result.current.completed.after_prayer).toContain(`fajr:${fajr[0]?.id}`);
    expect(result.current.completed.after_prayer).not.toContain(`dhuhr:${fajr[0]?.id}`);
  });

  it("keeps canonical progress intact during repeat sessions and advances to completion", () => {
    const items = getAzkarForMode("morning", "complete");
    const canonical = new Set(items.map((item) => item.id));
    const { result } = renderSessionHarness({ completed: createCompleted({ morning: canonical }) });

    act(() => result.current.handlers.repeatCategory("morning"));
    expect(result.current.handlers.isRepeatSession).toBe(true);

    for (let index = 0; index < items.length; index += 1) {
      act(() => result.current.handlers.markComplete(index));
    }
    act(() => result.current.handlers.advanceAfterCompletion(items.length - 1));

    expect(result.current.completed.morning).toEqual(canonical);
    expect(result.current.dailyCompletions).toEqual([]);
    expect(result.current.view).toBe("completion");
  });

  it("updates navigation, mode overrides, saved state, and reset confirmation", () => {
    const { result, push, showConfirm } = renderSessionHarness();

    act(() => result.current.handlers.openReader("morning", 2, "core"));
    expect(result.current.index).toBe(2);
    expect(result.current.routineModes.morning).toBe("core");
    expect(push).toHaveBeenLastCalledWith("reader");

    act(() => result.current.handlers.toggleSavedZikr("m-hm-75"));
    expect(result.current.savedIds).toContain("m-hm-75");
    act(() => result.current.handlers.toggleSavedZikr("m-hm-75"));
    expect(result.current.savedIds).not.toContain("m-hm-75");

    act(() => result.current.handlers.handleResetCategory("morning"));
    expect(showConfirm).toHaveBeenCalledOnce();
    expect(result.current.completed.morning.size).toBe(0);
  });

  it("navigates to category via replace when reader was opened from another view", () => {
    const { result, replace, pop } = renderSessionHarness({ initialView: "home" });

    // Opened from home screen
    act(() => result.current.handlers.openReader("evening", 0));
    expect(result.current.category).toBe("evening");

    // Clicking viewAllAzkar
    act(() => result.current.handlers.viewAllAzkar());
    expect(replace).toHaveBeenCalledWith("category");
    expect(pop).not.toHaveBeenCalled();
    expect(result.current.activeTab).toBe("azkar");
  });

  it("navigates to category via pop when reader was opened from category view", () => {
    const { result, replace, pop } = renderSessionHarness({ initialView: "category", activeCat: "evening" });

    // Opened from category screen
    act(() => result.current.handlers.openReader("evening", 3));

    // Clicking viewAllAzkar
    act(() => result.current.handlers.viewAllAzkar());
    expect(pop).toHaveBeenCalledOnce();
    expect(replace).not.toHaveBeenCalled();
    expect(result.current.activeTab).toBe("azkar");
  });

  it("resets long surah pages on category reset for before_sleep", () => {
    const { result, onResetSurahPages } = renderSessionHarness({ activeCat: "before_sleep" });
    act(() => result.current.handlers.handleResetCategory("before_sleep"));
    expect(onResetSurahPages).toHaveBeenCalledWith(["s-hm-110a", "s-hm-110b"]);
  });

  it("resets long surah pages on repeatCategory for before_sleep", () => {
    const { result, onResetSurahPages } = renderSessionHarness({ activeCat: "before_sleep" });
    act(() => result.current.handlers.repeatCategory("before_sleep"));
    expect(onResetSurahPages).toHaveBeenCalledWith(["s-hm-110a", "s-hm-110b"]);
  });

  it("navigates directly to reader at the first incomplete zikr when openCategory is called", () => {
    const { result, push } = renderSessionHarness({ initialView: "library" });
    act(() => result.current.handlers.openCategory("morning"));
    expect(push).toHaveBeenCalledWith("reader");
    expect(result.current.category).toBe("morning");
    expect(result.current.index).toBe(0);
    expect(result.current.activeTab).toBe("azkar");
  });

  it("navigates directly to reader with subcategory when openCategory is called", () => {
    const { result, push } = renderSessionHarness({ initialView: "library" });
    act(() => result.current.handlers.openCategory("after_prayer", "maghrib"));
    expect(push).toHaveBeenCalledWith("reader");
    expect(result.current.category).toBe("after_prayer");
  });
});
