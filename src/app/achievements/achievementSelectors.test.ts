import { describe, expect, it } from "vitest";
import { deriveActivityAchievements } from "./achievementSelectors";
import { shiftProgressDayKey } from "../progress";
const now = new Date("2026-12-27T12:00:00");
const derive = (history: Record<string, number[]> = {}) => deriveActivityAchievements(history, [], now);
describe("activity achievement evidence", () => {
  it("rejects invalid and future dates and pages", () => {
    expect(derive({ "2026-02-30": [1], "2026-12-28": [1], "2026-12-27": [0, 605, 1.5] }).reading.best).toBe(0);
  });
  it("keeps yesterday active, historical best and reconciles correction", () => {
    const history = { "2026-12-24": [1], "2026-12-25": [1], "2026-12-26": [1] };
    expect(derive(history).reading).toMatchObject({ current: 3, best: 3, earned: [3] });
    expect(deriveActivityAchievements(history, [], new Date("2026-12-28T12:00:00")).reading.current).toBe(0);
    expect(derive({ ...history, "2026-12-25": [] }).reading.earned).toEqual([]);
  });
  it("requires full canonical coverage and retains another date's evidence", () => {
    const all = Array.from({ length: 604 }, (_, i) => i + 1);
    expect(derive({ "2026-12-26": all.slice(0, 603) }).juz.current).toBe(29);
    expect(derive({ "2026-12-26": all.slice(0, 603), "2026-12-27": [604] }).juz.current).toBe(30);
    expect(derive({ "2026-12-26": all, "2026-12-27": [] }).juz.target).toBeNull();
  });
  it("keeps morning/evening separate and deduplicates modes", () => {
    const completion = { category: "morning" as const, dayKey: "2026-12-27", timeZone: "UTC" };
    const result = deriveActivityAchievements({}, [completion, { ...completion, completionLevel: "core" }], now);
    expect(result.morning.current).toBe(1);
    expect(result.evening.current).toBe(0);
    expect(result.reading.current).toBe(0);
  });
});

describe("coverage and date details", () => {
  it("recommends the closest incomplete Juz and uses the plan to break ties", () => {
    const result = deriveActivityAchievements({}, [], now, 0, {
      kind: "repeating",
      dailyPages: 4,
      repeatScope: "juz",
      repeatNumber: 2,
    });
    expect(result.juz.recommended?.number).toBe(2);
    const history = {
      "2026-12-26": [
        ...Array.from({ length: 21 }, (_, i) => i + 1),
        ...Array.from({ length: 19 }, (_, i) => i + 22),
        ...Array.from({ length: 19 }, (_, i) => i + 42),
      ],
    };
    expect(
      deriveActivityAchievements(history, [], now, 0, {
        kind: "repeating",
        dailyPages: 4,
        repeatScope: "juz",
        repeatNumber: 3,
      }).juz.recommended?.number,
    ).toBe(3);
  });
  it("reconstructs first supported crossing dates and withdraws corrected tiers", () => {
    const history = { "2026-12-23": [1], "2026-12-24": [1], "2026-12-25": [1] };
    expect(derive(history).reading.earnedDates[3]).toBe("2026-12-25");
    expect(derive({ ...history, "2026-12-24": [] }).reading.earnedDates[3]).toBeUndefined();
    const pages = Array.from({ length: 21 }, (_, i) => i + 1);
    expect(derive({ "2026-12-23": pages.slice(0, 20), "2026-12-25": [21] }).juz.earnedDates[1]).toBe("2026-12-25");
  });
  it("handles calendar transitions and independent routine runs", () => {
    for (const start of ["2026-03-07", "2026-10-31", "2026-12-30"]) {
      const dates = [0, 1, 2].map((n) => shiftProgressDayKey(start, n));
      const records = dates.map((dayKey) => ({ dayKey, category: "morning" as const, timeZone: "local" }));
      const result = deriveActivityAchievements({}, records, new Date(dates[2]! + "T12:00:00"));
      expect(result.morning.current).toBe(3);
      expect(result.evening.current).toBe(0);
    }
  });
});
