import deck from "./quranWordQuiz.data.json";

/** The first entry in each source-backed question is its correct choice. */
export const QURAN_WORD_QUIZ_DECK = deck;
export const QURAN_WORD_DAILY_QUESTION_COUNT = 7;

export function getDailyQuranWordQuestion(day: string) {
  const offset = (Date.parse(day + "T00:00:00Z") - Date.UTC(2026, 11, 27)) / 86_400_000;
  const index = ((offset % deck.length) + deck.length) % deck.length;
  const question = deck[index]!;
  const cycle = Math.floor(offset / deck.length);
  const rotation = (((index + cycle) % 3) + 3) % 3;
  const choices = question.options.map((_, choice) => (choice + rotation) % question.options.length);
  return { question, choices };
}

export function getDailyQuranWordQuestions(day: string, count = QURAN_WORD_DAILY_QUESTION_COUNT) {
  const firstIndex = QURAN_WORD_QUIZ_DECK.indexOf(getDailyQuranWordQuestion(day).question);
  return Array.from({ length: Math.min(count, QURAN_WORD_QUIZ_DECK.length) }, (_, offset) => {
    const index = (firstIndex + offset) % QURAN_WORD_QUIZ_DECK.length;
    const question = QURAN_WORD_QUIZ_DECK[index]!;
    const rotation = (index + offset) % question.options.length;
    const choices = question.options.map((_, choice) => (choice + rotation) % question.options.length);
    return { question, choices };
  });
}

/** Full verse first, then progressively shorter contiguous phrases around the target. */
export function getQuranWordQuizContexts(ayahText: string, word: string) {
  const words = ayahText.split(" ");
  const target = words.indexOf(word);
  const before = words.slice(0, target);
  const after = words.slice(target + 1);
  const ranges = [
    [before.length, after.length],
    [Math.min(2, before.length), Math.min(2, after.length)],
    [Math.min(1, before.length), Math.min(1, after.length)],
    ...(before.length ? [[1, 0]] : []),
    ...(after.length ? [[0, 1]] : []),
  ] as const;
  return ranges
    .filter(([left, right], index) => ranges.findIndex(([l, r]) => l === left && r === right) === index)
    .map(([left, right]) => ({
      before: before.slice(before.length - left).join(" "),
      after: after.slice(0, right).join(" "),
      omittedBefore: left < before.length,
      omittedAfter: right < after.length,
    }));
}
