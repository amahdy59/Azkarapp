import { beforeEach, expect, it } from "vitest";
import { DEFAULT_APP_STATE, loadAppState, mergeAppStates, normalizeAppState, saveAppState } from "./state";
import { assertNoForbiddenSyncFields, buildRemoteSyncSnapshot } from "../lib/remoteSyncSnapshot";
import { reconcileLocalSnapshot } from "./localSnapshotMerge";

beforeEach(() => localStorage.clear());

it.each([
  ["midnight", "landscape"],
  ["emerald", "minimal"],
  ["ivory", "beads"],
])("migrates preview style %s to design %s without changing the app theme", (before, after) => {
  const state = normalizeAppState({ settings: { masbahaAppearance: before, themeMode: "dark" } });
  expect(state.settings.masbahaAppearance).toBe(after);
  expect(state.settings.themeMode).toBe("dark");
});

it.each([undefined, null, "green", 1, {}, []])("defaults invalid/legacy appearance %j safely", (value) => {
  expect(normalizeAppState({ settings: { masbahaAppearance: value } }).settings.masbahaAppearance).toBe("landscape");
});

it.each(["landscape", "minimal", "beads"])("restores %s without changing counting state or app theme", (style) => {
  const local = normalizeAppState({
    settings: { masbahaAppearance: style, themeMode: "light" },
    masbahaState: { count: 27, target: 100, laps: 2 },
  });
  saveAppState(local);
  const restored = loadAppState();
  expect(restored.settings.masbahaAppearance).toBe(style);
  expect(restored.settings.themeMode).toBe("light");
  expect(restored.masbahaState).toEqual(local.masbahaState);
  expect(mergeAppStates(local, DEFAULT_APP_STATE).settings.masbahaAppearance).toBe(style);
  expect(buildRemoteSyncSnapshot(local).settings).not.toHaveProperty("masbahaAppearance");
  expect(() => assertNoForbiddenSyncFields({ settings: { masbahaAppearance: style } })).toThrow(/Forbidden/);
});

it("keeps a concurrent appearance change when the other tab only increments", () => {
  const base = normalizeAppState({ masbahaState: { count: 27, target: 100, laps: 0 } });
  const local = normalizeAppState({ ...base, masbahaState: { ...base.masbahaState, count: 28 } });
  const stored = normalizeAppState({ ...base, settings: { ...base.settings, masbahaAppearance: "beads" } });
  const merged = reconcileLocalSnapshot(base, local, stored);
  expect(merged.settings.masbahaAppearance).toBe("beads");
  expect(merged.masbahaState?.count).toBe(28);
});
