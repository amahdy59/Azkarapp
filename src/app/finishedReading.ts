import { CATEGORY_IDS, type CategoryId, type StoredSession, type PrayerName, type RoutineMode } from "./types";
import { isPrayerName } from "./content/prayerTimes";
import { getProgressDayKey } from "./progress";

export interface FinishedReading {
  category: CategoryId;
  prayer?: PrayerName;
  level: RoutineMode;
  startedAt: number;
  finishedAt: number;
}

const entryKey = "azkarapp.finished-reading.v1";

window.addEventListener("azkar-private-data-cleared", () => {
  try {
    sessionStorage.removeItem(entryKey);
  } catch {
    // Restricted tab storage is already unavailable for recovery.
  }
  if (window.history.state?.finishedReading) window.history.replaceState({ view: "home" }, "");
});

// Firefox may discard history.state when a service worker supplies an offline
// reload. Only the matching opaque URL token can recover the tab's last result.
export function saveFinishedReading(reading: FinishedReading & { repeat: boolean }) {
  const token =
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
  const entry = { view: "completion", finishedReading: reading, token };
  try {
    sessionStorage.setItem(entryKey, JSON.stringify(entry));
  } catch {
    // The current history entry still works when tab storage is unavailable.
  }
  window.history.replaceState(entry, "", `${window.location.pathname}#/completion?entry=${token}`);
}

export function completionEntry() {
  const entry = window.history.state;
  if (entry?.finishedReading) return entry;
  const token = new URLSearchParams(window.location.hash.split("?")[1]).get("entry");
  if (!token) return null;
  try {
    const saved = JSON.parse(sessionStorage.getItem(entryKey) ?? "null");
    return saved?.token === token ? saved : null;
  } catch {
    return null;
  }
}

export function readFinishedReading(
  state: unknown,
  sessions: StoredSession[],
  currentDay: string,
  dayStartHour: number,
): FinishedReading | null {
  if (!state || typeof state !== "object" || !("finishedReading" in state)) return null;
  const reading = state.finishedReading;
  if (!reading || typeof reading !== "object") return null;
  const { category, prayer, level, startedAt, finishedAt, repeat } = reading as Record<string, unknown>;
  if (
    !CATEGORY_IDS.includes(category as CategoryId) ||
    (level !== "core" && level !== "complete") ||
    typeof startedAt !== "number" ||
    !Number.isFinite(startedAt) ||
    typeof finishedAt !== "number" ||
    !Number.isFinite(finishedAt) ||
    finishedAt < startedAt ||
    getProgressDayKey(new Date(finishedAt), dayStartHour) !== currentDay
  )
    return null;
  if (
    repeat !== true &&
    !sessions.some(
      (session) =>
        session.isComplete &&
        session.category === category &&
        Date.parse(session.completedAt) >= startedAt &&
        Date.parse(session.completedAt) <= finishedAt,
    )
  )
    return null;
  return {
    category: category as CategoryId,
    level,
    startedAt,
    finishedAt,
    prayer: category === "after_prayer" && typeof prayer === "string" && isPrayerName(prayer) ? prayer : undefined,
  };
}
