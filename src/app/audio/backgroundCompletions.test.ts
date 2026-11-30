import { describe, expect, it } from "vitest";
import { createInitialAudioState } from "./audioReducer";
import { collectBackgroundCompletions } from "./backgroundCompletions";

describe("background natural-ending receipts", () => {
  it("preserves every ending, deduplicates IDs, and ignores delivered receipts", () => {
    const now = new Date(2026, 10, 29, 12);
    const state = {
      ...createInitialAudioState(),
      completionSessionId: "session",
      completedEntries: [1, 2, 3].map((sequence) => ({
        sequence,
        zikrId: sequence === 3 ? "a" : ["a", "b"][sequence - 1]!,
        at: +now,
      })),
    };
    const batch = collectBackgroundCompletions(state, { session: "", sequence: 0 }, 4, now);
    expect(batch.today).toEqual(["a", "b"]);
    expect(batch.receipt.sequence).toBe(3);
    expect(collectBackgroundCompletions(state, batch.receipt, 4, now).today).toEqual([]);
    expect(collectBackgroundCompletions({ ...state, completionSessionId: "new" }, batch.receipt, 4, now).today).toEqual(
      ["a", "b"],
    );
  });
  it("keeps pre-boundary listening in its actual previous day", () => {
    const now = new Date(2026, 10, 29, 4, 5);
    const state = {
      ...createInitialAudioState(),
      completionSessionId: "session",
      completedEntries: [
        { sequence: 1, zikrId: "yesterday", at: +new Date(2026, 10, 29, 3, 59) },
        { sequence: 2, zikrId: "today", at: +new Date(2026, 10, 29, 4, 1) },
      ],
    };
    const batch = collectBackgroundCompletions(state, { session: "", sequence: 0 }, 4, now);
    expect(batch.today).toEqual(["today"]);
    expect(batch.past.map(([day, ids]) => [day, [...ids]])).toEqual([["2026-11-28", ["yesterday"]]]);
  });
  it("does not turn pause/seek/error or invalid events into completion", () => {
    for (const status of ["paused", "playing", "error"] as const)
      expect(
        collectBackgroundCompletions({ ...createInitialAudioState(), status }, { session: "", sequence: 0 }, 4).today,
      ).toEqual([]);
    expect(
      collectBackgroundCompletions(
        {
          ...createInitialAudioState(),
          completedEntries: [
            { sequence: 1, zikrId: "future", at: Date.now() + 3600000 },
            { sequence: 2, zikrId: "invalid", at: NaN },
          ],
        },
        { session: "", sequence: 0 },
        4,
      ).today,
    ).toEqual([]);
  });
});
