import { QURAN_WORD_QUIZ_DECK } from "../content/quranWordQuiz";
import { quranWordQuizDay } from "../content/quranWordQuizDay";
import initialDeck from "../content/quranWordQuiz.data.json";
import { isProgressDayKey } from "../progress";
import { getQuranWordReviewId, type QuranWordReviewExposure } from "./quranWordReviewSchedule";

export const QURAN_WORD_QUIZ_STORAGE_PREFIX = "azkarapp.quran-word-quiz.v1:";
const CHANGE_EVENT = "azkar-quran-word-quiz-changed";

export interface QuranWordAnswer {
  verseKey: string;
  choice: number;
  answeredAt: number;
  reviewId?: string;
}

export interface QuranWordQuizSession {
  version: 2;
  answers: Array<QuranWordAnswer | null>;
}

const transientAnswers = new Map<string, QuranWordAnswer>();
const transientSessions = new Map<string, QuranWordQuizSession>();
let privacyGeneration = 0;

function parseAnswer(raw: string | null): QuranWordAnswer | undefined {
  if (!raw) return;
  const value = JSON.parse(raw) as Partial<QuranWordAnswer> | null;
  const question = QURAN_WORD_QUIZ_DECK.find(({ verseKey }) => verseKey === value?.verseKey);
  if (
    !question ||
    typeof value?.choice !== "number" ||
    !Number.isInteger(value.choice) ||
    !question.options[value.choice] ||
    typeof value.answeredAt !== "number" ||
    !Number.isFinite(value.answeredAt)
  ) {
    return;
  }
  return {
    verseKey: question.verseKey,
    choice: value.choice,
    answeredAt: value.answeredAt,
    ...(typeof value.reviewId === "string" ? { reviewId: value.reviewId } : {}),
  };
}

function parseSession(raw: string | null): QuranWordQuizSession | undefined {
  if (!raw) return;
  try {
    const value = JSON.parse(raw) as unknown;
    const answersValue =
      typeof value === "object" && value !== null && "answers" in value
        ? (value as { answers?: unknown }).answers
        : undefined;
    if (Array.isArray(answersValue)) {
      const answers = answersValue
        .map((answer) => (answer === null ? null : parseAnswer(JSON.stringify(answer))))
        .filter((answer): answer is QuranWordAnswer | null => answer !== undefined);
      return answers.some(Boolean) ? { version: 2, answers } : undefined;
    }
    const answer = parseAnswer(raw);
    return answer ? { version: 2, answers: [answer] } : undefined;
  } catch {
    return;
  }
}

function readQuizSession(day: string): QuranWordQuizSession | undefined {
  try {
    return (
      parseSession(window.localStorage.getItem(QURAN_WORD_QUIZ_STORAGE_PREFIX + day)) ??
      transientSessions.get(day) ??
      (transientAnswers.has(day) ? { version: 2, answers: [transientAnswers.get(day)!] } : undefined)
    );
  } catch {
    return (
      transientSessions.get(day) ??
      (transientAnswers.has(day) ? { version: 2, answers: [transientAnswers.get(day)!] } : undefined)
    );
  }
}

export function readQuranWordAnswers(day: string): Array<QuranWordAnswer | null> {
  return readQuizSession(day)?.answers ?? [];
}

export function readQuranWordAnswer(day: string): QuranWordAnswer | undefined {
  return readQuranWordAnswers(day).find((answer): answer is QuranWordAnswer => Boolean(answer));
}

// Bind records that predate reviewId to the frozen first edition.
const firstEdition = new Map(initialDeck.map((question) => [question.verseKey, getQuranWordReviewId(question)]));

export function readQuranWordReviewExposures() {
  const exposures = new Map<string, QuranWordReviewExposure>();
  const durable = new Set<string>();
  function add(day: string, answer: QuranWordAnswer | undefined) {
    if (!answer || !isProgressDayKey(day) || answer.answeredAt < 0) return;
    const wordId = answer.reviewId ?? firstEdition.get(answer.verseKey);
    if (wordId) exposures.set(`${day}:${answer.verseKey}`, { wordId, day, answeredAt: answer.answeredAt });
  }

  for (const [day, answer] of transientAnswers) add(day, answer);
  for (const [day, session] of transientSessions) for (const answer of session.answers) add(day, answer ?? undefined);
  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (!key?.startsWith(QURAN_WORD_QUIZ_STORAGE_PREFIX)) continue;
      try {
        const day = key.slice(QURAN_WORD_QUIZ_STORAGE_PREFIX.length);
        const session = parseSession(window.localStorage.getItem(key));
        if (session) {
          for (const answer of session.answers) add(day, answer ?? undefined);
          durable.add(day);
        }
      } catch {
        // One damaged day does not prevent reading the remaining answers.
      }
    }
  } catch {
    // Current-tab answers can still support temporary practice.
  }

  return {
    exposures: [...exposures.values()],
    durable: [...durable].flatMap((day) => {
      return [...exposures.values()].filter((exposure) => exposure.day === day);
    }),
  };
}

// A primitive snapshot allows Home to update after submissions in either tab.
export function getQuranWordAnswerSnapshot(day: string) {
  return JSON.stringify(readQuranWordAnswer(day)) ?? "";
}

export function getQuranWordQuizSessionSnapshot(day: string) {
  return JSON.stringify(readQuizSession(day)) ?? "";
}

export function subscribeQuranWordAnswers(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(QURAN_WORD_QUIZ_STORAGE_PREFIX)) listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}

if (typeof window !== "undefined") {
  window.addEventListener("azkar-private-data-cleared", () => {
    privacyGeneration += 1;
    transientAnswers.clear();
    transientSessions.clear();
    queueMicrotask(() => window.dispatchEvent(new Event(CHANGE_EVENT)));
  });
}

export async function submitQuranWordAnswer(
  day: string,
  verseKey: string,
  choice: number,
  replace = false,
  questionIndex = 0,
) {
  if (quranWordQuizDay(new Date()) !== day) return;
  const question = QURAN_WORD_QUIZ_DECK.find((item) => item.verseKey === verseKey);
  if (!question || !Number.isInteger(choice) || !question.options[choice]) return;
  const generation = privacyGeneration;
  const key = QURAN_WORD_QUIZ_STORAGE_PREFIX + day;
  const save = () => {
    const current = readQuizSession(day);
    if (
      generation !== privacyGeneration ||
      quranWordQuizDay(new Date()) !== day ||
      questionIndex < 0 ||
      (!replace && current?.answers[questionIndex])
    )
      return;

    const answer = { verseKey, choice, answeredAt: Date.now(), reviewId: getQuranWordReviewId(question) };
    const answers = [...(current?.answers ?? [])];
    while (answers.length <= questionIndex) answers.push(null);
    answers[questionIndex] = answer;
    const session: QuranWordQuizSession = { version: 2, answers };
    try {
      window.localStorage.setItem(
        key,
        questionIndex === 0 && answers.length === 1 ? JSON.stringify(answer) : JSON.stringify(session),
      );
      transientAnswers.delete(day);
      transientSessions.delete(day);
    } catch {
      if (questionIndex === 0 && answers.length === 1) transientAnswers.set(day, answer);
      else transientSessions.set(day, session);
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };
  if (navigator.locks) {
    await navigator.locks.request(key, save).catch(save);
  } else {
    save();
  }
}
