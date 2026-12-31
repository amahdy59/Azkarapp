import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  getDailyQuranWordQuestion,
  getDailyQuranWordQuestions,
  getQuranWordQuizContexts,
  QURAN_WORD_DAILY_QUESTION_COUNT,
  QURAN_WORD_QUIZ_DECK,
} from "./quranWordQuiz";
import { quranWordQuizDay } from "./quranWordQuizDay";
import { dateFromProgressDayKey, shiftProgressDayKey } from "../progress";
import type { MushafVerseData } from "./qcfMushaf";

it("binds every quiz prompt and Arabic meaning to the existing sources", () => {
  expect(QURAN_WORD_QUIZ_DECK).toHaveLength(30);
  expect(new Set(QURAN_WORD_QUIZ_DECK.map(({ verseKey }) => verseKey)).size).toBe(30);
  for (const { verseKey, word, sourceWord, page, ayahText, options } of QURAN_WORD_QUIZ_DECK) {
    const [surah, ayah] = verseKey.split(":") as [string, string];
    const vocabulary = JSON.parse(readFileSync(`public/data/word-meanings/${surah}.json`, "utf8"));
    const verses = JSON.parse(readFileSync(`public/data/mushaf/${page}.json`, "utf8")) as MushafVerseData[];
    const canonicalVerse = verses.find(({ k }) => k === verseKey);
    expect(canonicalVerse?.w[0]?.[0], verseKey).toBe(1);
    expect(canonicalVerse?.w.at(-1)?.[2], verseKey).toBeTruthy();
    const canonicalWords = canonicalVerse?.w.filter((entry) => !entry[2]).map((entry) => entry[3]);
    expect(ayahText, verseKey).toBe(canonicalWords?.join(" "));
    expect(
      canonicalWords?.filter((token) => token === word),
      verseKey,
    ).toHaveLength(1);
    const contexts = getQuranWordQuizContexts(ayahText, word);
    expect(contexts[0], verseKey).toMatchObject({ omittedBefore: false, omittedAfter: false });
    for (const { before, after } of contexts) {
      const excerpt = [before, word, after].filter(Boolean).join(" ");
      expect(ayahText, verseKey).toContain(excerpt);
      expect(excerpt.split(" ").length, verseKey).toBeGreaterThanOrEqual(2);
    }
    expect(options[0]!.ar, verseKey).toBe(vocabulary[ayah][sourceWord]);
    for (const language of ["ar", "en"] as const) {
      expect(
        options.filter((option) => option[language].trim()),
        verseKey,
      ).toHaveLength(3);
      expect(new Set(options.map((option) => option[language])).size, verseKey).toBe(3);
    }
  }
});

it("uses civil midnight and rotates through all words with balanced answer positions", () => {
  const first = "2026-12-27";
  const questions = Array.from({ length: 30 }, (_, index) => {
    const day = shiftProgressDayKey(first, index);
    expect(quranWordQuizDay(dateFromProgressDayKey(day))).toBe(day);
    const prompt = getDailyQuranWordQuestion(day);
    expect(new Set(prompt.choices)).toEqual(new Set([0, 1, 2]));
    return prompt;
  });
  expect(questions[0]!.question.verseKey).toBe("113:3");
  expect(new Set(questions.map(({ question }) => question.verseKey)).size).toBe(30);
  expect(questions.filter(({ choices }) => choices[0] === 0)).toHaveLength(10);
  expect(getDailyQuranWordQuestion(shiftProgressDayKey(first, -1)).question).toBe(QURAN_WORD_QUIZ_DECK.at(-1));
  expect(quranWordQuizDay(new Date(2026, 11, 27, 23, 59))).toBe(first);
  expect(quranWordQuizDay(new Date(2026, 11, 28, 0, 1))).toBe("2026-12-28");
});

it("selects seven unique reviewed questions with deterministic choice rotation", () => {
  const first = getDailyQuranWordQuestions("2026-12-27");
  const second = getDailyQuranWordQuestions("2026-12-27");
  expect(first).toHaveLength(QURAN_WORD_DAILY_QUESTION_COUNT);
  expect(first.map(({ question }) => question.verseKey)).toEqual(second.map(({ question }) => question.verseKey));
  expect(new Set(first.map(({ question }) => question.verseKey)).size).toBe(QURAN_WORD_DAILY_QUESTION_COUNT);
  for (const { choices } of first) expect(new Set(choices)).toEqual(new Set([0, 1, 2]));
});
