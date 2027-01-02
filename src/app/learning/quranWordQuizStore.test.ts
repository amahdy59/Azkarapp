import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { clearPrivateStoredAppData } from "../state";
import { getDailyQuranWordQuestions } from "../content/quranWordQuiz";
import {
  getQuranWordAnswerSnapshot,
  getQuranWordQuizSessionSnapshot,
  hasSavedQuranWordRound,
  QURAN_WORD_QUIZ_STORAGE_PREFIX,
  readQuranWordAnswers,
  readQuranWordAnswer,
  readQuranWordReviewExposures,
  subscribeQuranWordAnswers,
  submitQuranWordAnswer,
} from "./quranWordQuizStore";

const day = "2026-12-27";
const verse = "113:3";
const key = QURAN_WORD_QUIZ_STORAGE_PREFIX + day;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 27, 12));
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  clearPrivateStoredAppData();
  vi.useRealTimers();
});

it("persists a wrong first answer and keeps it on a duplicate attempt", async () => {
  const listener = vi.fn();
  const unsubscribe = subscribeQuranWordAnswers(listener);
  await Promise.all([submitQuranWordAnswer(day, verse, 2), submitQuranWordAnswer(day, verse, 0)]);
  const answer = { verseKey: verse, choice: 2, answeredAt: Date.now(), reviewId: expect.any(String) };
  expect(readQuranWordAnswer(day)).toEqual(answer);
  expect(JSON.parse(localStorage.getItem(key)!)).toEqual(answer);
  expect(JSON.parse(getQuranWordAnswerSnapshot(day))).toEqual(answer);
  expect(readQuranWordReviewExposures().durable).toEqual([
    { wordId: readQuranWordAnswer(day)?.reviewId, day, answeredAt: Date.now() },
  ]);
  expect(listener).toHaveBeenCalledOnce();
  unsubscribe();
});

it("handles malformed storage and rejects stale or invalid submissions", async () => {
  localStorage.setItem(key, "{");
  expect(readQuranWordAnswer(day)).toBeUndefined();
  await submitQuranWordAnswer(day, "1:1", 0);
  await submitQuranWordAnswer(day, verse, 3);
  vi.setSystemTime(new Date(2026, 11, 28, 0, 1));
  await submitQuranWordAnswer(day, verse, 0);
  expect(localStorage.getItem(key)).toBe("{");
});

it("supports the current visit when storage is blocked and clears it with private data", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Storage blocked");
  });
  await submitQuranWordAnswer(day, verse, 1);
  expect(readQuranWordAnswer(day)?.choice).toBe(1);
  expect(localStorage.getItem(key)).toBeNull();
  clearPrivateStoredAppData();
  expect(readQuranWordAnswer(day)).toBeUndefined();
});

it("ignores unrelated storage events and clears durable answers on private data erasure", async () => {
  const listener = vi.fn();
  const unsubscribe = subscribeQuranWordAnswers(listener);
  window.dispatchEvent(new StorageEvent("storage", { key: "other" }));
  expect(listener).not.toHaveBeenCalled();
  window.dispatchEvent(new StorageEvent("storage", { key }));
  expect(listener).toHaveBeenCalledOnce();
  await submitQuranWordAnswer(day, verse, 0);
  clearPrivateStoredAppData();
  expect(localStorage.getItem(key)).toBeNull();
  expect(readQuranWordAnswer(day)).toBeUndefined();
  unsubscribe();
});

it("migrates the first answer and stores seven indexed answers without duplicates", async () => {
  await submitQuranWordAnswer(day, verse, 2);
  await submitQuranWordAnswer(day, "78:7", 1, false, 1);
  await submitQuranWordAnswer(day, "78:9", 0, false, 2);
  expect(readQuranWordAnswers(day)).toHaveLength(3);
  expect(new Set(readQuranWordAnswers(day).map((answer) => answer.verseKey)).size).toBe(3);
  expect(JSON.parse(localStorage.getItem(key)!)).toMatchObject({ version: 2, answers: expect.any(Array) });
  expect(JSON.parse(getQuranWordQuizSessionSnapshot(day)).answers).toHaveLength(3);
  await submitQuranWordAnswer(day, "78:7", 0, false, 1);
  expect(readQuranWordAnswers(day)[1]?.choice).toBe(1);
});

it("keeps all indexed answers available when local storage is blocked", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Storage blocked");
  });
  await submitQuranWordAnswer(day, verse, 1);
  await submitQuranWordAnswer(day, "78:7", 2, false, 1);
  expect(readQuranWordAnswers(day).map((answer) => answer.choice)).toEqual([1, 2]);
  expect(hasSavedQuranWordRound(day)).toBe(false);
  clearPrivateStoredAppData();
  expect(readQuranWordAnswers(day)).toEqual([]);
});

it("recognizes a full saved round regardless of score, until the reader erases it", async () => {
  expect(hasSavedQuranWordRound(day)).toBe(false);
  const questions = getDailyQuranWordQuestions(day);
  for (const [index, { question }] of questions.entries()) {
    await submitQuranWordAnswer(day, question.verseKey, 1, false, index);
  }
  expect(hasSavedQuranWordRound(day)).toBe(true);
  clearPrivateStoredAppData();
  expect(hasSavedQuranWordRound(day)).toBe(false);
});
