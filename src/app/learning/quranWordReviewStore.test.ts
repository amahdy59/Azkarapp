import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getDailyQuranWordQuestion } from "../content/quranWordQuiz";
import { clearPrivateStoredAppData, clearStoredAppData } from "../state";
import { QURAN_WORD_QUIZ_STORAGE_PREFIX, submitQuranWordAnswer } from "./quranWordQuizStore";
import { getQuranWordReviewId } from "./quranWordReviewSchedule";
import {
  getQuranWordReviewSession,
  QURAN_WORD_REVIEW_STORAGE_KEY,
  readQuranWordReviewHistory,
  submitQuranWordReview,
  subscribeQuranWordReviews,
} from "./quranWordReviewStore";

const reviewDay = "2026-12-28";
const homeDay = "2026-12-27";
const wordId = getQuranWordReviewId(getDailyQuranWordQuestion(homeDay).question);
const session = () => getQuranWordReviewSession(readQuranWordReviewHistory(), new Date());

function seedLegacyAnswer(day: string, answeredAt = Date.now() - 86_400_000) {
  const { verseKey } = getDailyQuranWordQuestion(day).question;
  localStorage.setItem(QURAN_WORD_QUIZ_STORAGE_PREFIX + day, JSON.stringify({ verseKey, answeredAt, choice: 1 }));
}

function useLocks() {
  let pending: Promise<unknown> = Promise.resolve();
  Object.defineProperty(navigator, "locks", {
    configurable: true,
    value: {
      request: <T>(_key: string, action: () => T) => {
        const result = pending.then(action);
        pending = result;
        return result;
      },
    },
  });
}

const originalLocks = Object.getOwnPropertyDescriptor(navigator, "locks");

beforeEach(() => {
  clearStoredAppData();
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 28, 13));
  useLocks();
});

afterEach(() => {
  vi.restoreAllMocks();
  if (originalLocks) Object.defineProperty(navigator, "locks", originalLocks);
  else Reflect.deleteProperty(navigator, "locks");
  clearStoredAppData();
  vi.useRealTimers();
});

it("backfills old answers, excludes today's Home word, and ignores damaged or revised records", () => {
  seedLegacyAnswer(homeDay);
  seedLegacyAnswer("2026-11-28", Date.now() - 30 * 86_400_000); // Same word as today's Home question.
  localStorage.setItem(QURAN_WORD_QUIZ_STORAGE_PREFIX + "2026-12-25", "invalid");
  const deprecated = { verseKey: "78:7", reviewId: "previous revision", answeredAt: 30, choice: 1 };
  localStorage.setItem(QURAN_WORD_QUIZ_STORAGE_PREFIX + "2026-11-01", JSON.stringify(deprecated));
  expect(session().due.map((item) => item.wordId)).toEqual([wordId]);
});

it("accepts the first attempt once and replays it after rereading the ledger", async () => {
  seedLegacyAnswer(homeDay);
  const due = session().due[0]!;
  const listener = vi.fn();
  const stop = subscribeQuranWordReviews(listener);
  await expect(
    Promise.all([submitQuranWordReview(reviewDay, due, 0), submitQuranWordReview(reviewDay, due, 2)]),
  ).resolves.toEqual([{ status: "saved", choice: 0 }, { status: "stale" }]);
  expect(listener).toHaveBeenCalledOnce();
  expect(JSON.parse(localStorage.getItem(QURAN_WORD_REVIEW_STORAGE_KEY)!)).toHaveLength(1);
  expect(session()).toMatchObject({ practiced: 1, nextDue: "2026-12-31", due: [] });
  stop();
});

it("resumes today's allowance and unlocks older due words tomorrow", async () => {
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", homeDay]) seedLegacyAnswer(date);
  expect(session().due).toHaveLength(3);
  for (const practiced of [0, 1, 2]) {
    expect(session()).toMatchObject({ practiced });
    await expect(submitQuranWordReview(reviewDay, session().due[0]!, 1)).resolves.toMatchObject({ status: "saved" });
  }
  expect(session()).toMatchObject({ practiced: 3, nextDue: "2026-12-29", due: [] });
  vi.setSystemTime(new Date(2026, 11, 29, 13));
  expect(session().due).toHaveLength(3);
});

it("keeps temporary feedback and never falls back to an unlocked persistent write", async () => {
  seedLegacyAnswer(homeDay);
  Object.defineProperty(navigator, "locks", { configurable: true, value: undefined });
  await expect(submitQuranWordReview(reviewDay, session().due[0]!, 1)).resolves.toEqual({
    status: "temporary",
    choice: 1,
  });
  expect(session()).toMatchObject({ practiced: 1, temporary: true });
  expect(localStorage.getItem(QURAN_WORD_REVIEW_STORAGE_KEY)).toBeNull();
  clearPrivateStoredAppData();
  expect(session()).toMatchObject({ practiced: 0, temporary: false, due: [] });
});

it("recovers from malformed attempts and shows temporary feedback when a write fails", async () => {
  seedLegacyAnswer(homeDay);
  localStorage.setItem(QURAN_WORD_REVIEW_STORAGE_KEY, JSON.stringify([{ wordId, occurrence: 1, choice: 0 }]));
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Quota");
  });
  await expect(submitQuranWordReview(reviewDay, session().due[0]!, 0)).resolves.toMatchObject({ status: "temporary" });
  expect(session()).toMatchObject({ temporary: true, practiced: 1 });
});

it("erases persisted attempts and prevents a queued write from restoring erased data", async () => {
  seedLegacyAnswer(homeDay);
  seedLegacyAnswer("2026-12-26");
  await submitQuranWordReview(reviewDay, session().due[0]!, 0);
  const pending = submitQuranWordReview(reviewDay, session().due[0]!, 0);
  clearPrivateStoredAppData();
  await expect(pending).resolves.toEqual({ status: "stale" });
  expect(localStorage.getItem(QURAN_WORD_REVIEW_STORAGE_KEY)).toBeNull();
  expect(session()).toMatchObject({ practiced: 0, due: [] });
});

it("schedules a newly submitted Home answer on the following civil day only", async () => {
  const { question } = getDailyQuranWordQuestion(reviewDay);
  await submitQuranWordAnswer(reviewDay, question.verseKey, 0);
  expect(session().due).toEqual([]);
  vi.setSystemTime(new Date(2026, 11, 29, 1));
  expect(session().due.map(({ wordId }) => wordId)).toEqual([getQuranWordReviewId(question)]);
});
