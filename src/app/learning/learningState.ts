import type { LearningEditionId, LearningLanguage } from "./types";
import { isWorshipStage } from "./worshipIdentity";

export type LearningStateId = LearningEditionId | "guide-wudu" | "guide-prayer" | "nawawi";

export const LEARNING_STATE_KEY = "azkar.learning.v1";
export const LEARNING_READER_PREFS_KEY = "azkarapp.learning-reader-prefs.v1";

export type LearningReaderTheme = "app" | "light" | "paper" | "dark" | "navy";
export type LearningLineSpacing = "compact" | "comfortable" | "relaxed";

export interface LearningReaderPreferences {
  readingMode: "paged" | "continuous";
  readerTheme: LearningReaderTheme;
  /** 0 follows app textSize; 1..6 overrides with discrete reader text steps. */
  readerTextStep: number;
  lineSpacing: LearningLineSpacing;
}

export const DEFAULT_LEARNING_READER_PREFERENCES: LearningReaderPreferences = {
  readingMode: "paged",
  readerTheme: "app",
  readerTextStep: 0,
  lineSpacing: "comfortable",
};

export interface LearningPassageBookmark {
  id: string;
  unitId: string;
  sourcePage: number;
  title: string;
  preview: string;
  createdAt?: number;
}

export interface LearningReadingPosition {
  unitId: string;
  offset: number;
  /** Optional device-local logical reading page ID tied to the pack SHA-256. */
  readingPage?: string;
  packSha256?: string;
}

export interface LearningReadingState {
  /** Optional device-only recency; legacy positions/bookmarks remain valid. */
  lastReadAt?: number;
  position?: LearningReadingPosition;
  bookmarks: string[];
  passageBookmarks?: LearningPassageBookmark[];
  contentLanguage?: LearningLanguage;
  audience?: "adult" | "child";
}
export type LearningState = Partial<Record<LearningStateId, LearningReadingState>>;
const ids: LearningStateId[] = [
  "al-mukhtar",
  "dalil-al-mutamir",
  "al-wird-an-nabawi",
  "dalil-al-mutamir:en",
  "dalil-al-mutamir-full",

  "nawawi",
  "guide-wudu",
  "guide-prayer",
  "al-mukhtar:en",
  "al-wird-an-nabawi:en",
  "dalil-al-mutamir-full:en",
];
const validUnit = (id: unknown): id is string => typeof id === "string" && /^p-[1-9]\d{0,3}$/.test(id);
const validReadingPage = (id: unknown): id is string =>
  typeof id === "string" && /^p-[1-9]\d{0,3}(?::[1-9]\d{0,2})?$/.test(id);
const validPackSha256 = (value: unknown): value is string => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);

export function normalizeLearningState(value: unknown): LearningState {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: LearningState = {};
  for (const id of ids) {
    const raw = (value as Record<string, unknown>)[id];
    if (!raw || typeof raw !== "object") continue;
    const { bookmarks, passageBookmarks, position, contentLanguage, lastReadAt, audience } =
      raw as Partial<LearningReadingState>;
    const guide = id === "guide-wudu" ? "wudu" : id === "guide-prayer" ? "prayer" : undefined;
    const validPosition = (value: unknown): value is string =>
      id === "nawawi"
        ? typeof value === "string" && /^hadith-(0[1-9]|[1-3]\d|4[0-2])$/.test(value)
        : guide
          ? isWorshipStage(guide, value)
          : validUnit(value);
    const normalizedPassages = Array.isArray(passageBookmarks)
      ? passageBookmarks
          .filter(
            (item): item is LearningPassageBookmark =>
              Boolean(item) &&
              typeof item === "object" &&
              typeof item.id === "string" &&
              item.id.length > 0 &&
              item.id.length <= 80 &&
              validPosition(item.unitId) &&
              typeof item.sourcePage === "number" &&
              Number.isSafeInteger(item.sourcePage) &&
              item.sourcePage > 0 &&
              typeof item.title === "string" &&
              typeof item.preview === "string",
          )
          .slice(0, 500)
          .map((item) => ({
            id: item.id,
            unitId: item.unitId,
            sourcePage: item.sourcePage,
            title: item.title.slice(0, 120),
            preview: item.preview.slice(0, 180),
            ...(typeof item.createdAt === "number" && Number.isSafeInteger(item.createdAt) && item.createdAt > 0
              ? { createdAt: item.createdAt }
              : {}),
          }))
      : undefined;
    result[id] = {
      bookmarks: Array.isArray(bookmarks) ? [...new Set(bookmarks.filter(validPosition))].slice(0, 1000) : [],
      ...(normalizedPassages?.length ? { passageBookmarks: normalizedPassages } : {}),
      ...(guide && (audience === "adult" || audience === "child") ? { audience } : {}),
      ...(typeof lastReadAt === "number" && Number.isSafeInteger(lastReadAt) && lastReadAt > 0 ? { lastReadAt } : {}),
      ...(!guide && !id.endsWith(":en") && (contentLanguage === "ar" || contentLanguage === "en")
        ? { contentLanguage }
        : {}),
      ...(position && validPosition(position.unitId) && Number.isFinite(position.offset)
        ? {
            position: {
              unitId: position.unitId,
              offset: Math.max(0, Math.min(1, position.offset)),
              ...(!guide && validReadingPage(position.readingPage) && validPackSha256(position.packSha256)
                ? { readingPage: position.readingPage, packSha256: position.packSha256 }
                : {}),
            },
          }
        : {}),
    };
  }
  return result;
}

let state: LearningState | undefined;
let storedValue: string | null | undefined;
const listeners = new Set<() => void>();
export function readLearningState(): LearningState {
  try {
    const raw = window.localStorage.getItem(LEARNING_STATE_KEY);
    if (!state || raw !== storedValue) {
      state = normalizeLearningState(JSON.parse(raw || "{}"));
      storedValue = raw;
    }
  } catch {
    state ??= {};
  }
  return state;
}

const notifyState = () => {
  for (const notify of listeners) notify();
};
const onStorage = (event: StorageEvent) => {
  if (event.key !== LEARNING_STATE_KEY && event.key !== null) return;
  state = undefined;
  notifyState();
};
const onPrivateClear = () =>
  queueMicrotask(() => {
    state = undefined;
    notifyState();
  });
export function subscribeLearningState(listener: () => void) {
  if (!listeners.size) {
    window.addEventListener("storage", onStorage);
    window.addEventListener("azkar-private-data-cleared", onPrivateClear);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("azkar-private-data-cleared", onPrivateClear);
    }
  };
}

/** This device-only boundary deliberately never enters daily progress or account sync. */
export function updateLearningState(
  id: LearningStateId,
  change: (previous: LearningReadingState) => LearningReadingState,
): boolean {
  state = normalizeLearningState({
    ...readLearningState(),
    [id]: change(readLearningState()[id] || { bookmarks: [] }),
  });
  let persisted = true;
  try {
    const raw = JSON.stringify(state);
    window.localStorage.setItem(LEARNING_STATE_KEY, raw);
    storedValue = raw;
  } catch {
    persisted = false;
  }
  for (const notify of listeners) notify();
  return persisted;
}

export function normalizeLearningReaderPreferences(value: unknown): LearningReaderPreferences {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ...DEFAULT_LEARNING_READER_PREFERENCES };
  }
  const raw = value as Partial<LearningReaderPreferences>;
  const readingMode = raw.readingMode === "continuous" ? "continuous" : "paged";
  const readerTheme: LearningReaderTheme =
    raw.readerTheme === "light" ||
    raw.readerTheme === "paper" ||
    raw.readerTheme === "dark" ||
    raw.readerTheme === "navy" ||
    raw.readerTheme === "app"
      ? raw.readerTheme
      : "app";
  const readerTextStep =
    typeof raw.readerTextStep === "number" &&
    Number.isSafeInteger(raw.readerTextStep) &&
    raw.readerTextStep >= 0 &&
    raw.readerTextStep <= 6
      ? raw.readerTextStep
      : 0;
  const lineSpacing: LearningLineSpacing =
    raw.lineSpacing === "compact" || raw.lineSpacing === "relaxed" ? raw.lineSpacing : "comfortable";
  return { readingMode, readerTheme, readerTextStep, lineSpacing };
}

let prefsCache: LearningReaderPreferences | undefined;
let prefsRaw: string | null | undefined;
const prefListeners = new Set<() => void>();

export function readLearningReaderPreferences(): LearningReaderPreferences {
  try {
    const raw = window.localStorage.getItem(LEARNING_READER_PREFS_KEY);
    if (!prefsCache || raw !== prefsRaw) {
      prefsCache = normalizeLearningReaderPreferences(JSON.parse(raw || "{}"));
      prefsRaw = raw;
    }
  } catch {
    prefsCache ??= { ...DEFAULT_LEARNING_READER_PREFERENCES };
  }
  return prefsCache;
}

const onPrefStorage = (event: StorageEvent) => {
  if (event.key !== LEARNING_READER_PREFS_KEY && event.key !== null) return;
  prefsCache = undefined;
  for (const notify of prefListeners) notify();
};

export function subscribeLearningReaderPreferences(listener: () => void) {
  if (!prefListeners.size) window.addEventListener("storage", onPrefStorage);
  prefListeners.add(listener);
  return () => {
    prefListeners.delete(listener);
    if (!prefListeners.size) window.removeEventListener("storage", onPrefStorage);
  };
}

export function updateLearningReaderPreferences(
  change: (prev: LearningReaderPreferences) => Partial<LearningReaderPreferences>,
): boolean {
  const current = readLearningReaderPreferences();
  prefsCache = normalizeLearningReaderPreferences({ ...current, ...change(current) });
  let persisted = true;
  try {
    const raw = JSON.stringify(prefsCache);
    window.localStorage.setItem(LEARNING_READER_PREFS_KEY, raw);
    prefsRaw = raw;
  } catch {
    persisted = false;
  }
  for (const notify of prefListeners) notify();
  return persisted;
}
