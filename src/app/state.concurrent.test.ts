import { beforeEach, describe, expect, it, vi } from "vitest";
import { APP_STATE_STORAGE_KEY, createAppStateWriter, loadAppState, normalizeAppState, saveAppState } from "./state";

describe("concurrent local application writers", () => {
  beforeEach(() => localStorage.clear());

  it("does not erase another tab's completion when changing a preference from an older snapshot", () => {
    const initial = normalizeAppState({ settings: { themeMode: "light" } });
    saveAppState(initial);
    const first = createAppStateWriter(initial);
    const recovered = vi.fn();
    const second = createAppStateWriter(initial, recovered);
    first({ ...initial, completed: { ...initial.completed, morning: ["m-hm-77m"] } });
    expect(second({ ...initial, settings: { ...initial.settings, themeMode: "dark" } })).toBe(true);
    expect(loadAppState().completed.morning).toEqual(["m-hm-77m"]);
    expect(loadAppState().settings.themeMode).toBe("dark");
    expect(recovered).toHaveBeenCalledWith(expect.objectContaining({ completed: loadAppState().completed }));
    // A lifecycle flush may run before the reconciled React render commits.
    second({ ...initial, settings: { ...initial.settings, themeMode: "dark" } });
    expect(loadAppState().completed.morning).toEqual(["m-hm-77m"]);
  });

  it("keeps explicit unsaving and reset actions alongside unrelated additions", () => {
    const initial = normalizeAppState({ savedZikrIds: ["m-hm-77m"], partialZikrCounts: { "m-hm-75": 5 } });
    saveAppState(initial);
    const first = createAppStateWriter(initial);
    const second = createAppStateWriter(initial);
    first({ ...initial, savedZikrIds: ["m-hm-77m", "m-hm-75"], khatmahPage: 20 });
    second({ ...initial, savedZikrIds: [], partialZikrCounts: {} });
    const saved = loadAppState();
    expect(saved.savedZikrIds).toEqual(["m-hm-75"]);
    expect(saved.partialZikrCounts).toEqual({});
    expect(saved.khatmahPage).toBe(20);
  });

  it("stops notifying once React adopts a reconciled snapshot without a persisted day field", () => {
    const initial = normalizeAppState({});
    saveAppState(initial);
    const recovered = vi.fn();
    const writer = createAppStateWriter(initial, recovered);
    saveAppState({ ...initial, savedZikrIds: ["m-hm-77m"] });
    writer(initial);
    const rendered = { ...recovered.mock.calls[0]![0] };
    delete rendered.lastActiveDayKey;
    writer(rendered);
    writer(rendered);
    expect(recovered).toHaveBeenCalledOnce();
  });

  it("accepts another tab's owner instead of adding stale private records to that account", () => {
    const initial = normalizeAppState({ profile: { isGuest: false, accountUserId: "a" } });
    saveAppState(initial);
    const restored = vi.fn();
    const stale = createAppStateWriter(initial, restored);
    const next = normalizeAppState({ profile: { isGuest: false, accountUserId: "b" } });
    saveAppState(next);
    stale({ ...initial, completed: { ...initial.completed, morning: ["m-hm-77m"] } });
    expect(loadAppState().profile.accountUserId).toBe("b");
    expect(loadAppState().completed.morning).toEqual([]);
    expect(restored).toHaveBeenCalledOnce();
  });

  it("does not resurrect erased private data and still permits an explicit local sign-in", () => {
    const initial = normalizeAppState({ savedZikrIds: ["m-hm-77m"] });
    saveAppState(initial);
    const stale = createAppStateWriter(initial);
    localStorage.removeItem(APP_STATE_STORAGE_KEY);
    stale(initial);
    expect(loadAppState().savedZikrIds).toEqual([]);
    const signedIn = normalizeAppState({ profile: { isGuest: false, accountUserId: "b" }, savedZikrIds: ["m-hm-75"] });
    stale(signedIn);
    expect(loadAppState().profile.accountUserId).toBe("b");
    expect(loadAppState().savedZikrIds).toEqual(["m-hm-75"]);
  });
});
