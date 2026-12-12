import { expect, it } from "vitest";
import { DEFAULT_APP_STATE, mergeAppStates, normalizeMasbahaState, resetDailyMasbahaState } from "./state";
const event = { dayKey: "2026-12-12", zikrId: "auth_subhanallah_wabihamdihi", repetitions: 33 };
it("retains history through normalization and daily counter reset", () => {
  const saved = normalizeMasbahaState({
    count: 33,
    target: 33,
    laps: 0,
    dayKey: "2026-12-12",
    completions: { one: event, bad: { ...event, repetitions: -1 } },
  })!;
  expect(saved.completions).toEqual({ one: event });
  const next = resetDailyMasbahaState(saved, "2026-12-13")!;
  expect(next.count).toBe(0);
  expect(next.completions).toEqual({ one: event });
});
it("merges independent completion identities once and preserves undo against old sync copies", () => {
  const base = {
    ...DEFAULT_APP_STATE,
    masbahaState: { count: 0, target: 33, laps: 0, completions: { one: { ...event, undone: true } } },
  };
  const incoming = {
    ...DEFAULT_APP_STATE,
    masbahaState: { count: 33, target: 33, laps: 0, completions: { one: event, two: event } },
  };
  const merged = mergeAppStates(base, incoming);
  expect(Object.keys(merged.masbahaState!.completions!)).toHaveLength(2);
  expect(merged.masbahaState!.completions!.one.undone).toBe(true);
  expect(mergeAppStates(merged, incoming).masbahaState!.completions).toEqual(merged.masbahaState!.completions);
});
it("keeps legacy counters without manufacturing completed rounds", () => {
  expect(normalizeMasbahaState({ count: 33, target: 33, laps: 7 })?.completions).toBeUndefined();
});
