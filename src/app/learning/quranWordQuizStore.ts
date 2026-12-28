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

const transientAnswers = new Map<string, QuranWordAnswer>();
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

export function readQuranWordAnswer(day: string): QuranWordAnswer | undefined {
  try {
    const stored = parseAnswer(window.localStorage.getItem(QURAN_WORD_QUIZ_STORAGE_PREFIX + day));
    return stored ?? transientAnswers.get(day);
  } catch {
    return transientAnswers.get(day);
  }
}

// Bind records that predate reviewId to the frozen first edition.
const firstEdition = new Map(initialDeck.map((question) => [question.verseKey, getQuranWordReviewId(question)]));

export function readQuranWordReviewExposures() {
  const exposures = new Map<string, QuranWordReviewExposure>();
  const durable = new Set<string>();
  function add(day: string, answer: QuranWordAnswer | undefined) {
    if (!answer || !isProgressDayKey(day) || answer.answeredAt < 0) return;
    const wordId = answer.reviewId ?? firstEdition.get(answer.verseKey);
    if (wordId) exposures.set(day, { wordId, day, answeredAt: answer.answeredAt });
  }

  for (const [day, answer] of transientAnswers) add(day, answer);
  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (!key?.startsWith(QURAN_WORD_QUIZ_STORAGE_PREFIX)) continue;
      try {
        const day = key.slice(QURAN_WORD_QUIZ_STORAGE_PREFIX.length);
        const answer = parseAnswer(window.localStorage.getItem(key));
        if (answer) {
          add(day, answer);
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
      const exposure = exposures.get(day);
      return exposure ? [exposure] : [];
    }),
  };
}

// A primitive snapshot allows Home to update after submissions in either tab.
export function getQuranWordAnswerSnapshot(day: string) {
  return JSON.stringify(readQuranWordAnswer(day)) ?? "";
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
    queueMicrotask(() => window.dispatchEvent(new Event(CHANGE_EVENT)));
  });
}

export async function submitQuranWordAnswer(day: string, verseKey: string, choice: number, replace = false) {
  if (quranWordQuizDay(new Date()) !== day) return;
  const question = QURAN_WORD_QUIZ_DECK.find((item) => item.verseKey === verseKey);
  if (!question || !Number.isInteger(choice) || !question.options[choice]) return;
  const generation = privacyGeneration;
  const key = QURAN_WORD_QUIZ_STORAGE_PREFIX + day;
  const save = () => {
    if (
      generation !== privacyGeneration ||
      quranWordQuizDay(new Date()) !== day ||
      (!replace && readQuranWordAnswer(day))
    )
      return;

    const answer = { verseKey, choice, answeredAt: Date.now(), reviewId: getQuranWordReviewId(question) };
    try {
      window.localStorage.setItem(key, JSON.stringify(answer));
    } catch {
      transientAnswers.set(day, answer);
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };
  if (navigator.locks) {
    await navigator.locks.request(key, save).catch(save);
  } else {
    save();
  }
}
