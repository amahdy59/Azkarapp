import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useAppRouting } from "./useAppRouting";
import { acquireAudioControlLock } from "../audioControlLock";

afterEach(() => window.history.replaceState(null, "", "/"));

it("retains the delivered source on cold and warm entry and clears it on ordinary navigation", () => {
  window.history.replaceState(null, "", "/#/prayer/dhuhr?evidence=P2");
  const { result } = renderHook(() =>
    useAppRouting({
      routineModes: { morning: "core", evening: "core", before_sleep: "core", after_prayer: "core" },
      hasCompletedOnboarding: true,
      reduceMotion: true,
    }),
  );
  expect(result.current.notificationEvidenceId).toBe("P2");
  expect(window.location.hash).toBe("#/prayer/dhuhr?evidence=P2");
  act(() => result.current.push("home"));
  expect(result.current.notificationEvidenceId).toBeUndefined();
  expect(window.location.hash).toBe("#/home");
  act(() => {
    window.history.replaceState(null, "", "/#/prayer/dhuhr?evidence=P2b");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
  expect(result.current.notificationEvidenceId).toBe("P2b");
  act(() => result.current.setActivePrayer("fajr"));
  expect(result.current.notificationEvidenceId).toBeUndefined();
  expect(window.location.hash).toBe("#/prayer/fajr");
});

it("opens the Mushaf directly from navigation and Alt+2 without an overview history entry", () => {
  window.history.replaceState({ view: "home" }, "", "/#/home");
  const { result } = renderHook(() =>
    useAppRouting({
      routineModes: { morning: "core", evening: "core", before_sleep: "core", after_prayer: "core" },
      hasCompletedOnboarding: true,
      reduceMotion: true,
    }),
  );
  const push = vi.spyOn(window.history, "pushState");
  act(() => result.current.handleNavTab("quran"));
  expect(result.current.view).toBe("khatmah");
  expect(result.current.activeTab).toBe("quran");
  expect(push).toHaveBeenLastCalledWith({ view: "khatmah" }, "", expect.any(String));
  act(() => result.current.push("home"));
  act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "2", altKey: true, cancelable: true })));
  expect(result.current.view).toBe("khatmah");
  expect(push.mock.calls.some(([state]) => state.view === "khatmah_overview")).toBe(false);
  push.mockRestore();
});

it("defaults every unqualified Progress entry to Month and preserves explicit rolling links", () => {
  window.history.replaceState(null, "", "/#/progress");
  const { result } = renderHook(() =>
    useAppRouting({
      routineModes: { morning: "core", evening: "core", before_sleep: "core", after_prayer: "core" },
      hasCompletedOnboarding: true,
      reduceMotion: true,
    }),
  );
  expect(result.current.progressPeriod).toBe("month");
  act(() => result.current.navigateProgressPeriod("last30"));
  expect(result.current.progressPeriod).toBe("last30");
  act(() => result.current.handleNavTab("progress"));
  expect(result.current.progressPeriod).toBe("month");
});

it("blocks internal navigation while listening is locked without pushing a history trap", () => {
  window.history.replaceState({ view: "home" }, "", "/#/home");
  const { result } = renderHook(() =>
    useAppRouting({
      routineModes: { morning: "core", evening: "core", before_sleep: "core", after_prayer: "core" },
      hasCompletedOnboarding: true,
      reduceMotion: true,
    }),
  );
  const release = acquireAudioControlLock();
  const push = vi.spyOn(window.history, "pushState");
  try {
    act(() => {
      result.current.push("library");
      result.current.replace("progress");
      result.current.handleNavTab("settings");
    });
    expect(result.current.view).toBe("home");
    expect(result.current.activeTab).toBe("home");
    act(() => {
      window.history.replaceState({ view: "library" }, "", "/#/azkar");
      window.dispatchEvent(new PopStateEvent("popstate", { state: { view: "library" } }));
    });
    expect(result.current.view).toBe("home");
    expect(window.location.hash).toBe("#/home");
    expect(push).not.toHaveBeenCalled();
  } finally {
    release();
    push.mockRestore();
  }
  act(() => result.current.handleNavTab("azkar"));
  expect(result.current.view).toBe("library");
});

it("keeps shared reading context through completion and clears it on leaving the flow", () => {
  window.history.replaceState(null, "", "/#/azkar/morning?mode=complete");
  const savedModes = { morning: "core", evening: "core", before_sleep: "core" } as const;
  const { result } = renderHook(() =>
    useAppRouting({
      routineModes: savedModes,
      hasCompletedOnboarding: true,
      reduceMotion: true,
    }),
  );
  expect(result.current.sharedRoutineMode).toBe("complete");
  act(() => result.current.setView("completion"));
  expect(result.current.sharedRoutineMode).toBe("complete");
  act(() => result.current.setView("home"));
  expect(result.current.sharedRoutineMode).toBeUndefined();
  expect(savedModes.morning).toBe("core");
});

it("uses temporary full reading context without altering an abbreviated preference", () => {
  window.history.replaceState(null, "", "/#/azkar");
  const savedModes = {
    morning: "core",
    evening: "complete",
    before_sleep: "complete",
    after_prayer: "complete",
  } as const;
  const { result } = renderHook(() =>
    useAppRouting({ routineModes: savedModes, hasCompletedOnboarding: true, reduceMotion: true }),
  );
  act(() => {
    result.current.setReadingRoutineMode("morning", "complete");
    result.current.setActiveCat("morning");
    result.current.push("reader");
  });
  expect(result.current.sharedRoutineMode).toBe("complete");
  expect(window.location.hash).toContain("mode=complete");
  expect(savedModes.morning).toBe("core");
});

it("leaves modal and consumed keys alone and pushes history for a legitimate search shortcut", () => {
  window.history.replaceState(null, "", "/#/home");
  const { result } = renderHook(() =>
    useAppRouting({
      routineModes: { morning: "core", evening: "core", before_sleep: "core", after_prayer: "core" },
      hasCompletedOnboarding: true,
      reduceMotion: true,
    }),
  );
  const historyPush = vi.spyOn(window.history, "pushState");
  const dialog = document.createElement("div");
  dialog.setAttribute("role", "dialog");
  document.body.append(dialog);
  act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, cancelable: true })));
  expect(result.current.view).toBe("home");
  dialog.remove();
  const consumed = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, cancelable: true });
  consumed.preventDefault();
  act(() => window.dispatchEvent(consumed));
  expect(result.current.view).toBe("home");
  act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, cancelable: true })));
  expect(result.current.view).toBe("search");
  expect(historyPush).toHaveBeenCalledOnce();
  historyPush.mockRestore();
});

it("hydrates directly to home or language without blocking on a splash delay", () => {
  window.history.replaceState(null, "", "/");
  const returning = renderHook(() =>
    useAppRouting({
      routineModes: { morning: "core", evening: "core", before_sleep: "core", after_prayer: "core" },
      hasCompletedOnboarding: true,
      reduceMotion: false,
    }),
  );
  expect(returning.result.current.view).toBe("home");
  returning.unmount();

  window.history.replaceState(null, "", "/");
  const firstRun = renderHook(() =>
    useAppRouting({
      routineModes: { morning: "core", evening: "core", before_sleep: "core", after_prayer: "core" },
      hasCompletedOnboarding: false,
      reduceMotion: false,
    }),
  );
  expect(firstRun.result.current.view).toBe("language");
  firstRun.unmount();
});

it("opens the Mushaf without a route snapshot while keeping ordinary route transitions", () => {
  window.history.replaceState({ view: "home" }, "", "/#/home");
  const startViewTransition = vi.fn((update: () => void) => {
    update();
    return { ready: Promise.resolve() };
  });
  const original = document.startViewTransition;
  Object.defineProperty(document, "startViewTransition", { configurable: true, value: startViewTransition });
  try {
    const { result } = renderHook(() =>
      useAppRouting({
        routineModes: { morning: "core", evening: "core", before_sleep: "core", after_prayer: "core" },
        hasCompletedOnboarding: true,
        reduceMotion: false,
      }),
    );
    act(() => result.current.push("khatmah"));
    expect(result.current.view).toBe("khatmah");
    expect(startViewTransition).not.toHaveBeenCalled();
    act(() => result.current.push("progress"));
    expect(startViewTransition).toHaveBeenCalledOnce();
  } finally {
    Object.defineProperty(document, "startViewTransition", { configurable: true, value: original });
  }
});
