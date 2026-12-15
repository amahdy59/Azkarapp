import { describe, expect, it } from "vitest";
import { AUTHENTIC_AZKAR_COLLECTION } from "../content/authenticAzkar";
import { DEFAULT_APP_STATE, mergeAppStates, normalizeMasbahaState, resetDailyMasbahaState } from "../state";
import { applyNativeCounterSession, parseNativeCounterSession, type NativeCounterSession } from "./counterSession";

const id = AUTHENTIC_AZKAR_COLLECTION[0]!.id;
const session: NativeCounterSession = {
  sessionId: "local-session-1",
  selectedZikrId: id,
  dayKey: "2026-11-29",
  count: 24,
  initialCount: 20,
  target: 100,
  laps: 0,
};
const saved = {
  count: 20,
  target: 100,
  laps: 0,
  selectedZikrId: id,
  dayKey: session.dayKey,
  items: { other: { count: 9, target: 33, laps: 0 } },
};

describe("durable native counter handoff", () => {
  it("supports explicitly scoped open counting without weakening legacy notification validation", () => {
    const open = { ...session, target: 0, count: 124, ownerScope: "a".repeat(64) };
    expect(parseNativeCounterSession(open)).toEqual(open);
    expect(applyNativeCounterSession({ ...saved, target: 0 }, open, open.dayKey).count).toBe(124);
    expect(parseNativeCounterSession({ ...open, ownerScope: undefined })).toBeNull();
  });
  it("restores only the matching counter, retaining other dhikr and preventing replay after normalization/reload", () => {
    const result = applyNativeCounterSession(saved, session, session.dayKey);
    expect(result.count).toBe(24);
    expect(result.items?.other?.count).toBe(9);
    expect(result.items?.[id]?.count).toBe(24);
    const reloaded = normalizeMasbahaState(JSON.parse(JSON.stringify(result)));
    expect(applyNativeCounterSession(reloaded, session, session.dayKey)).toEqual(result);
  });
  it("preserves Undo below the original count and clamps valid concurrent additions", () => {
    expect(applyNativeCounterSession(saved, { ...session, count: 18 }, session.dayKey).count).toBe(18);
    expect(applyNativeCounterSession({ ...saved, count: 99 }, session, session.dayKey).count).toBe(100);
  });
  it("does not switch an independently selected dhikr or overwrite its count", () => {
    const result = applyNativeCounterSession(
      { ...saved, selectedZikrId: "other", count: 9, items: { [id]: { count: 20, target: 100, laps: 0 } } },
      session,
      session.dayKey,
    );
    expect(result.count).toBe(9);
    expect(result.selectedZikrId).toBe("other");
    expect(result.items?.[id]?.count).toBe(24);
  });
  it("never moves yesterday's result into today's tally and retains the receipt across daily reset", () => {
    const today = resetDailyMasbahaState(saved, "2026-11-30")!;
    const result = applyNativeCounterSession(today, session, "2026-11-30");
    expect(result.count).toBe(0);
    expect(result.nativeSessionId).toBe(session.sessionId);
  });
  it("refuses a changed goal/round rather than overwriting progress", () => {
    expect(() => applyNativeCounterSession({ ...saved, target: 33 }, session, session.dayKey)).toThrow(
      "target or round changed",
    );
  });
  it("rejects malformed native payloads before any merge", () => {
    expect(parseNativeCounterSession(session)).toEqual(session);
    for (const patch of [
      { count: -1 },
      { count: 101 },
      { count: NaN },
      { target: 0 },
      { target: 100001 },
      { initialCount: 101 },
      { laps: 0.5 },
      { dayKey: "yesterday" },
      { selectedZikrId: "unknown" },
      { sessionId: "<bad>" },
    ]) {
      expect(parseNativeCounterSession({ ...session, ...patch })).toBeNull();
    }
  });
  it("treats receipts as device-local when merging imported/synchronized state", () => {
    const local = { ...DEFAULT_APP_STATE, masbahaState: { ...saved, nativeSessionId: "local" } };
    const merged = mergeAppStates(local, { masbahaState: { ...saved, count: 30, nativeSessionId: "foreign" } });
    expect(merged.masbahaState?.nativeSessionId).toBe("local");
    expect(normalizeMasbahaState({ ...saved, nativeSessionId: "<bad>" })?.nativeSessionId).toBeUndefined();
  });
});

it("records a native goal completion once while preserving existing daily history", () => {
  const finished = { ...session, count: 100 };
  const restored = applyNativeCounterSession(saved, finished, session.dayKey);
  expect(restored.completions?.[session.sessionId]).toMatchObject({
    dayKey: session.dayKey,
    zikrId: id,
    repetitions: 100,
  });
  expect(applyNativeCounterSession(restored, finished, session.dayKey).completions).toEqual(restored.completions);
});
