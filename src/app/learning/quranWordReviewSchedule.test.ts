import { describe, expect, it } from "vitest";
import { getDailyQuranWordQuestion, QURAN_WORD_QUIZ_DECK } from "../content/quranWordQuiz";
import {
  getQuranWordReviewId,
  projectQuranWordReviews,
  selectDueQuranWordReviews,
  type QuranWordReviewAttempt,
} from "./quranWordReviewSchedule";

const firstDay = "2026-03-07";
const firstAnswer = new Date(2026, 2, 7, 12).getTime();
const hour = 3_600_000;
const exposure = { wordId: "word-a", day: firstDay, answeredAt: firstAnswer };

function attempt(occurrence: number, day: string, elapsedHours: number, correct = true): QuranWordReviewAttempt {
  return { wordId: exposure.wordId, occurrence, day, answeredAt: firstAnswer + elapsedHours * hour, correct };
}

function review(...attempts: QuranWordReviewAttempt[]) {
  return projectQuranWordReviews([exposure], attempts)[0];
}

describe("Qur’an word review identity", () => {
  it("gives all current questions distinct IDs and survives changes to distractors and display order", () => {
    const ids = QURAN_WORD_QUIZ_DECK.map(getQuranWordReviewId);
    expect(new Set(ids).size).toBe(QURAN_WORD_QUIZ_DECK.length);
    const first = getDailyQuranWordQuestion("2026-12-27");
    const nextCycle = getDailyQuranWordQuestion("2027-01-26");
    expect(first.choices).not.toEqual(nextCycle.choices);
    expect(getQuranWordReviewId(first.question)).toBe(getQuranWordReviewId(nextCycle.question));

    const [meaning, one, two] = first.question.options;
    expect(getQuranWordReviewId({ ...first.question, options: [meaning!, two!, one!] })).toBe(ids[0]);
    expect(
      getQuranWordReviewId({ ...first.question, options: [{ ...meaning!, en: "Revised gloss" }, one!, two!] }),
    ).not.toBe(ids[0]);
  });
});

describe("Qur’an word review scheduling", () => {
  it("starts tomorrow, advances one step for a late return, and retires after three successes", () => {
    const first = attempt(1, "2026-03-13", 144);
    const second = attempt(2, "2026-03-16", 216);
    const third = attempt(3, "2026-03-23", 384);
    expect(review()?.dueOn).toBe("2026-03-08");
    expect(review(first)).toMatchObject({ dueOn: "2026-03-16", occurrence: 2, recalled: true });
    expect(review(first, second)).toMatchObject({ dueOn: "2026-03-23", occurrence: 3 });
    expect(review(first, second, third)).toMatchObject({ dueOn: null, occurrence: 4, recalled: true });
    expect(
      selectDueQuranWordReviews(
        projectQuranWordReviews([exposure], [first, second, third]),
        "2026-04-01",
        firstAnswer + 600 * hour,
        "",
      ),
    ).toEqual([]);
  });

  it("requires a later civil date and 24 elapsed hours for recall, including across spring-forward", () => {
    expect(review(attempt(1, firstDay, 24))).toMatchObject({ occurrence: 1, recalled: false });
    expect(review(attempt(1, "2026-03-08", 23))).toMatchObject({
      occurrence: 2,
      dueOn: "2026-03-11",
      recalled: false,
    });
    expect(review(attempt(1, "2026-03-08", 24))?.recalled).toBe(true);
  });

  it("resets to next day after a wrong answer and keeps earlier recall credit", () => {
    const correct = attempt(1, "2026-03-08", 25);
    const incorrect = attempt(2, "2026-03-11", 97, false);
    expect(review(correct, incorrect)).toMatchObject({ occurrence: 3, dueOn: "2026-03-12", recalled: true });
    expect(review(correct, incorrect, attempt(3, "2026-03-12", 121))?.dueOn).toBe("2026-03-15");
  });

  it("ignores duplicate occurrences, attempts before their due date, and clock rollback", () => {
    const accepted = attempt(1, "2026-03-08", 25, false);
    const duplicate = attempt(1, "2026-03-09", 48);
    const wrongDay = attempt(2, "2026-03-08", 30);
    const rolledBack = attempt(2, "2026-03-09", 24);
    expect(review(accepted, duplicate, wrongDay, rolledBack)).toEqual(review(accepted));

    const projected = projectQuranWordReviews([exposure], [accepted]);
    expect(selectDueQuranWordReviews(projected, "2026-03-09", firstAnswer + 24 * hour, "")).toEqual([]);
  });

  it("keeps the first exposure and excludes unknown, retired meanings and malformed records", () => {
    const invalidDay = { ...exposure, wordId: "bad-day", day: "2026-02-30" };
    const invalidTime = { ...exposure, wordId: "bad-time", answeredAt: NaN };
    const repeat = { ...exposure, day: "2026-04-06", answeredAt: firstAnswer + 720 * hour };
    const accepted = attempt(1, "2026-03-08", 24);
    const invalid = { ...accepted, answeredAt: Infinity };
    const outdated = { ...accepted, wordId: "old-meaning-revision" };

    expect(projectQuranWordReviews([repeat, exposure, invalidDay, invalidTime], [invalid, outdated])).toEqual([
      review(),
    ]);
  });

  it("returns up to three oldest distinct due words and excludes today's Home question", () => {
    const projected = projectQuranWordReviews(
      [
        { ...exposure, wordId: "d" },
        { ...exposure, wordId: "c" },
        { ...exposure, wordId: "b" },
        { ...exposure, wordId: "a" },
        { ...exposure, wordId: "older", day: "2026-03-06", answeredAt: firstAnswer - 24 * hour },
        { ...exposure, wordId: "future", day: "2026-03-08", answeredAt: firstAnswer + 24 * hour },
      ],
      [],
    );
    expect(selectDueQuranWordReviews(projected, "2026-03-06", firstAnswer, "")).toEqual([]);
    expect(selectDueQuranWordReviews(projected, firstDay, firstAnswer, "").map(({ wordId }) => wordId)).toEqual([
      "older",
    ]);
    expect(
      selectDueQuranWordReviews(projected, "2026-03-08", firstAnswer + 24 * hour, "a").map(({ wordId }) => wordId),
    ).toEqual(["older", "b", "c"]);
  });
});
