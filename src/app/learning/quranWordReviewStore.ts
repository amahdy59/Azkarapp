import { getDailyQuranWordQuestion, QURAN_WORD_QUIZ_DECK } from "../content/quranWordQuiz";
import { quranWordQuizDay } from "../content/quranWordQuizDay";
import { isProgressDayKey, shiftProgressDayKey } from "../progress";
import {
  QURAN_WORD_QUIZ_STORAGE_PREFIX,
  readQuranWordReviewExposures,
  subscribeQuranWordAnswers,
} from "./quranWordQuizStore";
import {
  getQuranWordReviewId,
  projectQuranWordReviews,
  QURAN_WORD_REVIEW_SESSION_LIMIT,
  selectDueQuranWordReviews,
  type QuranWordReviewAttempt,
  type QuranWordReviewExposure,
} from "./quranWordReviewSchedule";

export const QURAN_WORD_REVIEW_STORAGE_KEY = "azkarapp.quran-word-reviews.v1";
const CHANGE_EVENT = "azkar-quran-word-reviews-changed";
const questions = new Map(QURAN_WORD_QUIZ_DECK.map((question) => [getQuranWordReviewId(question), question]));

interface StoredAttempt extends QuranWordReviewAttempt {
  firstAnsweredAt: number;
  choice: number;
}

type DueReview = ReturnType<typeof selectDueQuranWordReviews>[number];
type Submission = { status: "saved" | "temporary"; choice: number } | { status: "stale" };

let privacyGeneration = 0;
let temporary: StoredAttempt[] = [];

function notify() {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

if (typeof window !== "undefined") {
  window.addEventListener("azkar-private-data-cleared", () => {
    privacyGeneration += 1;
    temporary = [];
    queueMicrotask(notify);
  });
}

export function subscribeQuranWordReviews(listener: () => void) {
  const stopQuiz = subscribeQuranWordAnswers(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || (event.newValue === null && event.key.startsWith(QURAN_WORD_QUIZ_STORAGE_PREFIX))) {
      privacyGeneration += 1;
      temporary = [];
    }
    if (event.key === null || event.key === QURAN_WORD_REVIEW_STORAGE_KEY) {
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    stopQuiz();
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}

function readAttempts() {
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(QURAN_WORD_REVIEW_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.filter((entry): entry is StoredAttempt => {
      return (
        entry &&
        typeof entry.wordId === "string" &&
        Number.isInteger(entry.occurrence) &&
        entry.occurrence > 0 &&
        isProgressDayKey(entry.day) &&
        Number.isFinite(entry.firstAnsweredAt) &&
        Number.isFinite(entry.answeredAt) &&
        Number.isInteger(entry.choice) &&
        entry.choice >= 0 &&
        entry.choice < 3 &&
        entry.correct === (entry.choice === 0)
      );
    });
  } catch {
    return [];
  }
}

function firstExposures(exposures: QuranWordReviewExposure[]) {
  const first = new Map<string, QuranWordReviewExposure>();
  for (const exposure of exposures) {
    if (!questions.has(exposure.wordId)) continue;
    const earlier = first.get(exposure.wordId);
    if (!earlier || earlier.answeredAt > exposure.answeredAt) first.set(exposure.wordId, exposure);
  }
  return first;
}

export function readQuranWordReviewHistory() {
  const { exposures, durable } = readQuranWordReviewExposures();
  return { first: firstExposures(exposures), durable: firstExposures(durable), saved: readAttempts(), temporary };
}

export function getQuranWordReviewSession(history: ReturnType<typeof readQuranWordReviewHistory>, now: Date) {
  const day = quranWordQuizDay(now);
  const homeWord = getQuranWordReviewId(getDailyQuranWordQuestion(day).question);
  const attempts = [...history.saved, ...history.temporary].filter(
    (attempt) => history.first.get(attempt.wordId)?.answeredAt === attempt.firstAnsweredAt,
  );
  const completed = new Set<string>();
  const reviews = projectQuranWordReviews([...history.first.values()], attempts, (attempt) => {
    if (attempt.day === day) completed.add(attempt.wordId);
  });
  const due = selectDueQuranWordReviews(
    reviews.filter(({ wordId }) => !completed.has(wordId)),
    day,
    now.getTime(),
    homeWord,
  ).slice(0, Math.max(0, QURAN_WORD_REVIEW_SESSION_LIMIT - completed.size));
  // The Home word may be overdue today. It can return to Learn on the next civil day.
  const tomorrow = shiftProgressDayKey(day, 1);
  const nextDue = reviews.flatMap(({ dueOn }) => (dueOn ? [dueOn <= day ? tomorrow : dueOn] : [])).sort()[0];
  return {
    day,
    due,
    nextDue,
    practiced: completed.size,
    temporary: history.temporary.length > 0,
  };
}

export function getQuranWordReviewQuestion(wordId: string) {
  return questions.get(wordId);
}

export async function submitQuranWordReview(day: string, target: DueReview, choice: number): Promise<Submission> {
  if (!Number.isInteger(choice) || !questions.get(target.wordId)?.options[choice]) return { status: "stale" };
  const generation = privacyGeneration;

  function accept(canPersist: boolean): Submission {
    const now = new Date();
    if (generation !== privacyGeneration || quranWordQuizDay(now) !== day) return { status: "stale" };
    const history = readQuranWordReviewHistory();
    const current = getQuranWordReviewSession(history, now).due.find((item) => item.wordId === target.wordId);
    const exposure = history.first.get(target.wordId);
    if (!exposure || current?.occurrence !== target.occurrence || current.lastAnsweredAt !== target.lastAnsweredAt) {
      return { status: "stale" };
    }

    const attempt: StoredAttempt = {
      wordId: target.wordId,
      occurrence: target.occurrence,
      day,
      answeredAt: now.getTime(),
      firstAnsweredAt: exposure.answeredAt,
      choice,
      correct: choice === 0,
    };
    if (canPersist && !temporary.length && history.durable.get(target.wordId)?.answeredAt === exposure.answeredAt) {
      try {
        const snapshot = JSON.stringify([...history.saved, attempt]);
        window.localStorage.setItem(QURAN_WORD_REVIEW_STORAGE_KEY, snapshot);
        // If another tab erased the source between validation and writing, drop this write.
        const sourceStillExists = readQuranWordReviewExposures().durable.some(
          (source) => source.wordId === exposure.wordId && source.answeredAt === exposure.answeredAt,
        );
        if (!sourceStillExists) {
          if (window.localStorage.getItem(QURAN_WORD_REVIEW_STORAGE_KEY) === snapshot) {
            window.localStorage.removeItem(QURAN_WORD_REVIEW_STORAGE_KEY);
          }
          notify();
          return { status: "stale" };
        }
        notify();
        return { status: "saved", choice };
      } catch {
        // Retain feedback in this tab when writing fails.
      }
    }
    temporary = [...temporary, attempt];
    notify();
    return { status: "temporary", choice };
  }

  if (navigator.locks) {
    try {
      return await navigator.locks.request(QURAN_WORD_REVIEW_STORAGE_KEY, () => accept(true));
    } catch {
      return accept(false);
    }
  }
  return accept(false);
}
