import { describe, expect, it } from "vitest";
import { completionEntry, saveFinishedReading, readFinishedReading } from "./finishedReading";
import { getProgressDayKey } from "./progress";
import type { StoredSession } from "./types";

const now = new Date(2026, 11, 1, 10).getTime();
const reading = {
  category: "after_prayer",
  prayer: "fajr",
  level: "core",
  startedAt: now - 60_000,
  finishedAt: now,
  repeat: false,
};
const saved: StoredSession = {
  id: "record",
  category: "after_prayer",
  completedAt: new Date(now).toISOString(),
  durationSeconds: 60,
  completedCount: 2,
  totalCount: 2,
  isComplete: true,
  completionLevel: "core",
};
const currentDay = getProgressDayKey(new Date(now), 3);

describe("finished reading history entries", () => {
  it("recovers the category, mode, prayer and duration across a reload", () => {
    expect(readFinishedReading({ finishedReading: reading }, [saved], currentDay, 3)).toMatchObject({
      category: "after_prayer",
      prayer: "fajr",
      level: "core",
      startedAt: now - 60_000,
      finishedAt: now,
    });
  });
  it("rejects bare links, erased sessions, unfinished records and a different category", () => {
    for (const [entry, records] of [
      [null, [saved]],
      [{ finishedReading: reading }, []],
      [{ finishedReading: reading }, [{ ...saved, isComplete: false }]],
      [{ finishedReading: reading }, [{ ...saved, category: "morning" }]],
    ] as const)
      expect(readFinishedReading(entry, [...records], currentDay, 3)).toBeNull();
  });
  it("allows an actual repeat to return through Back and expires it on the next progress day", () => {
    const entry = { finishedReading: { ...reading, repeat: true } };
    expect(readFinishedReading(entry, [], currentDay, 3)).toMatchObject({ level: "core" });
    expect(readFinishedReading(entry, [], "2026-12-02", 3)).toBeNull();
  });
});

it("recovers only the matching tab token and clears it with private data", () => {
  saveFinishedReading({ ...reading, category: "after_prayer", prayer: "fajr", level: "core", repeat: true });
  const hash = location.hash;
  const context = completionEntry();
  history.replaceState(null, "", hash);
  expect(completionEntry()).toEqual(context);
  history.replaceState(null, "", "#/completion");
  expect(completionEntry()).toBeNull();
  history.replaceState(null, "", hash);
  window.dispatchEvent(new Event("azkar-private-data-cleared"));
  expect(completionEntry()).toBeNull();
  history.replaceState(null, "", "/");
});
