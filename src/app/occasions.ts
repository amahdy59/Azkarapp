import duaIds from "./content/occasionDuaIds.json" with { type: "json" };
import { CATEGORY_ZIKR_IDS } from "./content/azkarIds";
import { getProgressDayKey, isProgressDayKey } from "./progress";
import type { CategoryId } from "./types";

export const OCCASION_CATEGORIES = [
  "home",
  "mosque",
  "comprehensive_duas",
  "travel",
  "food_drink",
  "distress_anxiety",
  "illness_ruqyah",
] as const;
export type OccasionCategory = (typeof OCCASION_CATEGORIES)[number];
export type OccasionRound = {
  id: string;
  category: OccasionCategory;
  selected: string[];
  counts: Record<string, number>;
};
export type OccasionEvent = OccasionRound & { completedAt: string; dayKey: string; timeZone: string; undone?: boolean };
export type OccasionState = {
  events: Record<string, OccasionEvent>;
  active: Partial<Record<OccasionCategory, OccasionRound>>;
};
export const emptyOccasions = (): OccasionState => ({ events: {}, active: {} });
export const isOccasionCategory = (category: CategoryId): category is OccasionCategory =>
  (OCCASION_CATEGORIES as readonly string[]).includes(category);
const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const safeId = (value: unknown): value is string =>
  typeof value === "string" &&
  /^[a-zA-Z0-9_-]{1,100}$/.test(value) &&
  !["__proto__", "prototype", "constructor"].includes(value);

function round(value: unknown): OccasionRound | null {
  if (
    !object(value) ||
    !safeId(value.id) ||
    !isOccasionCategory(value.category as CategoryId) ||
    !Array.isArray(value.selected)
  )
    return null;
  const category = value.category as OccasionCategory;
  const allowed = new Set<string>(category === "comprehensive_duas" ? duaIds : CATEGORY_ZIKR_IDS[category]);
  const selected = [...new Set(value.selected.filter((id): id is string => typeof id === "string" && allowed.has(id)))];
  if (!selected.length || selected.length !== value.selected.length) return null;
  const counts: Record<string, number> = {};
  for (const id of selected) {
    const count = object(value.counts) ? value.counts[id] : undefined;
    if (typeof count === "number" && Number.isSafeInteger(count) && count >= 0 && count <= 100000) counts[id] = count;
  }
  return { id: value.id, category, selected, counts };
}

export function normalizeOccasions(value: unknown): OccasionState {
  const result = emptyOccasions();
  if (!object(value)) return result;
  if (object(value.events))
    for (const [id, raw] of Object.entries(value.events)) {
      const parsed = round(raw);
      if (
        !parsed ||
        parsed.id !== id ||
        !object(raw) ||
        typeof raw.completedAt !== "string" ||
        !Number.isFinite(Date.parse(raw.completedAt)) ||
        !isProgressDayKey(raw.dayKey) ||
        typeof raw.timeZone !== "string" ||
        raw.timeZone.length > 100
      )
        continue;
      result.events[id] = {
        ...parsed,
        completedAt: raw.completedAt,
        dayKey: raw.dayKey,
        timeZone: raw.timeZone,
        ...(raw.undone === true ? { undone: true } : {}),
      };
    }
  if (object(value.active))
    for (const [category, raw] of Object.entries(value.active)) {
      const parsed = round(raw);
      if (parsed && parsed.category === category && !result.events[parsed.id]) result.active[parsed.category] = parsed;
    }
  return result;
}

/** Active counts belong to this device; immutable event IDs and undo tombstones travel. */
export function mergeOccasions(local: unknown, incoming: unknown): OccasionState {
  const a = normalizeOccasions(local),
    b = normalizeOccasions(incoming);
  const events = { ...a.events };
  for (const [id, event] of Object.entries(b.events)) {
    const prior = events[id];
    const winner = !prior || JSON.stringify(event).localeCompare(JSON.stringify(prior)) < 0 ? event : prior;
    events[id] = { ...winner, ...(prior?.undone || event.undone ? { undone: true } : {}) };
  }
  return normalizeOccasions({ events, active: a.active });
}

export function finishOccasion(
  state: OccasionState,
  category: OccasionCategory,
  targets: Readonly<Record<string, number>>,
  now = new Date(),
): OccasionState {
  const current = state.active[category];
  if (
    !current ||
    state.events[current.id] ||
    !current.selected.every((id) => (targets[id] ?? 0) > 0 && (current.counts[id] ?? 0) >= (targets[id] ?? Infinity))
  )
    return state;
  const active = { ...state.active };
  delete active[category];
  const event: OccasionEvent = {
    ...current,
    completedAt: now.toISOString(),
    dayKey: getProgressDayKey(now),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "local",
  };
  return { events: { ...state.events, [event.id]: event }, active };
}

export function undoOccasion(state: OccasionState, id: string): OccasionState {
  const event = state.events[id];
  if (!event || event.undone) return state;
  // Undo corrects the total; a later partial session is never overwritten.
  return { ...state, events: { ...state.events, [id]: { ...event, undone: true } } };
}
