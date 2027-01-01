import { describe, expect, it } from "vitest";
import {
  countCompletedQuranWordRounds,
  deriveQuranWordMilestones,
  PRACTICE_TIERS,
  RECALL_TIERS,
} from "./quranWordMilestones";
import { shiftProgressDayKey } from "../progress";

const exposure = (wordId: string, day: string) => ({ wordId, day, answeredAt: new Date(`${day}T12:00:00`).getTime() });
const first = exposure("a", "2026-12-20");
const answer = (correct = true, day = "2026-12-21", occurrence = 1) => ({
  ...exposure("a", day),
  firstAnsweredAt: first.answeredAt,
  correct,
  occurrence,
});
const now = new Date("2026-12-28T13:00:00");
const days = (...values: string[]) => values.map((day) => exposure(day, day));
const derive = (practice = [first], attempts = [answer()]) =>
  deriveQuranWordMilestones(practice, [first], attempts, now);

describe("private vocabulary milestones", () => {
  it("counts only complete rounds of distinct saved words once per day", () => {
    const completed = Array.from({ length: 7 }, (_, index) => exposure(String(index), "2026-12-28"));
    expect(countCompletedQuranWordRounds(completed, now)).toBe(1);
    expect(countCompletedQuranWordRounds([...completed.slice(1), completed[1]!], now)).toBe(0);
    expect(countCompletedQuranWordRounds([...completed, ...completed], now)).toBe(1);
    expect(
      countCompletedQuranWordRounds(
        completed.map((answer) => ({ ...answer, day: "2026-12-29" })),
        now,
      ),
    ).toBe(0);
  });

  it("starts at the first reachable thresholds without awarding empty history", () => {
    expect(deriveQuranWordMilestones([], [], [], now)).toEqual([
      { id: "practice", current: 0, best: 0, target: 3, earned: [] },
      { id: "recall", current: 0, best: 0, target: 3, earned: [] },
    ]);
  });
  it("deduplicates practice days and treats yesterday as an active run", () => {
    expect(derive(days("2026-12-25", "2026-12-26", "2026-12-27", "2026-12-27"))[0]).toEqual({
      id: "practice",
      current: 3,
      best: 3,
      target: 5,
      earned: [3],
    });
  });
  it("preserves earned history after a missed day and reconciles removed evidence", () => {
    const practice = days("2026-12-22", "2026-12-23", "2026-12-24");
    expect(derive(practice)[0]).toMatchObject({ current: 0, best: 3, earned: [3] });
    expect(derive(practice.slice(1))[0]).toMatchObject({ current: 0, best: 2, earned: [] });
  });
  it("does not join nonconsecutive practice dates", () => {
    expect(derive(days("2026-12-24", "2026-12-26", "2026-12-28"))[0]).toMatchObject({
      current: 1,
      best: 1,
      earned: [],
    });
  });
  it("uses calendar adjacency across DST and month/year boundaries", () => {
    for (const start of ["2026-03-07", "2026-10-31", "2026-12-31"]) {
      const practice = [0, 1, 2].map((n) => exposure(String(n), shiftProgressDayKey(start, n)));
      const result = deriveQuranWordMilestones(practice, [], [], new Date(`${shiftProgressDayKey(start, 2)}T13:00:00`));
      expect(result[0]).toMatchObject({ current: 3, best: 3 });
    }
  });
  it("ignores future and invalid dates/timestamps without extending a streak", () => {
    const practice = [
      ...days("2026-12-28", "2026-12-29", "2026-02-30"),
      { ...first, answeredAt: NaN },
      { ...first, answeredAt: -1 },
    ];
    expect(derive(practice, [answer(true, "2026-12-29")])[0]).toMatchObject({ current: 1, best: 1 });
    expect(derive(practice, [answer(true, "2026-12-29")])[1].current).toBe(0);
    expect(derive([], [{ ...answer(), answeredAt: now.getTime() + 1 }])[1].current).toBe(0);
  });
  it("requires a later date and 24 elapsed hours for recall", () => {
    for (const attempt of [answer(true, "2026-12-20"), { ...answer(), answeredAt: first.answeredAt + 86_399_999 }]) {
      expect(derive([first], [attempt])[1].current).toBe(0);
    }
    expect(derive()[1].current).toBe(1);
  });
  it("keeps the first accepted answer and ignores duplicate retries", () => {
    expect(derive([first], [answer(false), answer(true)])[1].current).toBe(0);
    expect(derive([first], [answer(), answer()])[1].current).toBe(1);
    expect(derive([first], [answer(), answer(false, "2026-12-24", 2)])[1].current).toBe(1);
  });
  it("binds recall to the original exposure and meaning revision", () => {
    expect(derive([first], [{ ...answer(), firstAnsweredAt: first.answeredAt - 1 }])[1].current).toBe(0);
    expect(derive([first], [{ ...answer(), wordId: "revised" }])[1].current).toBe(0);
    expect(deriveQuranWordMilestones([first], [], [answer()], now)[1].current).toBe(0);
  });
  it("deduplicates word identity and selects the earliest exposure", () => {
    expect(
      deriveQuranWordMilestones([first], [exposure("a", "2026-12-22"), first, first], [answer()], now)[1].current,
    ).toBe(1);
  });
  it("exposes reached tiers and continues counting past the final rank", () => {
    const practice = Array.from({ length: 366 }, (_, n) => exposure(String(n), shiftProgressDayKey("2026-12-28", -n)));
    const words = Array.from({ length: 31 }, (_, n) => ({ ...first, wordId: String(n) }));
    const attempts = words.map(({ wordId }) => ({ ...answer(), wordId }));
    const result = deriveQuranWordMilestones(practice, words, attempts, now);
    expect(result[0]).toEqual({ id: "practice", current: 366, best: 366, target: null, earned: [...PRACTICE_TIERS] });
    expect(result[1]).toEqual({ id: "recall", current: 31, best: 31, target: null, earned: [...RECALL_TIERS] });
  });
});
