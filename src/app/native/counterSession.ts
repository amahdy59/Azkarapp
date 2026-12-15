import { normalizeMasbahaState } from "../state";
import { AUTHENTIC_AZKAR_COLLECTION } from "../content/authenticAzkar";
import type { AppStateSnapshot } from "../types";

export interface NativeCounterSession {
  ownerScope?: string;
  sessionId: string;
  selectedZikrId: string;
  dayKey: string;
  count: number;
  initialCount: number;
  target: number;
  laps: number;
}

/** Validate at the native boundary before touching any durable application data. */
export function parseNativeCounterSession(value: unknown): NativeCounterSession | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (v.ownerScope !== undefined && (typeof v.ownerScope !== "string" || !/^[a-f0-9]{64}$/.test(v.ownerScope)))
    return null;
  if (
    typeof v.sessionId !== "string" ||
    !/^[a-zA-Z0-9-]{1,80}$/.test(v.sessionId) ||
    typeof v.selectedZikrId !== "string" ||
    !AUTHENTIC_AZKAR_COLLECTION.some((item) => item.id === v.selectedZikrId) ||
    typeof v.dayKey !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(v.dayKey) ||
    ![v.count, v.initialCount, v.target, v.laps].every(
      (n) => typeof n === "number" && Number.isSafeInteger(n) && n >= 0,
    ) ||
    ((v.target as number) < 1 && v.ownerScope === undefined) ||
    (v.target as number) > 100_000 ||
    ((v.target as number) > 0 &&
      ((v.count as number) > (v.target as number) || (v.initialCount as number) > (v.target as number)))
  )
    return null;
  return v as unknown as NativeCounterSession;
}

/** One local receipt makes a retried handoff idempotent, including after reload. */
export function applyNativeCounterSession(
  saved: AppStateSnapshot["masbahaState"],
  session: NativeCounterSession,
  currentDayKey: string,
): NonNullable<AppStateSnapshot["masbahaState"]> {
  if (saved?.nativeSessionId === session.sessionId) return saved;
  const base = saved ?? {
    count: session.initialCount,
    target: session.target,
    laps: session.laps,
    selectedZikrId: session.selectedZikrId,
    dayKey: session.dayKey,
  };
  // A previous day's counter must never become today's progress.
  if (session.dayKey !== currentDayKey) {
    return normalizeMasbahaState({ ...base, nativeSessionId: session.sessionId })!;
  }
  const selected = base.selectedZikrId === session.selectedZikrId;
  const item = selected ? base : base.items?.[session.selectedZikrId];
  if (
    item &&
    (item.target !== session.target || item.laps !== session.laps || (item.dayKey && item.dayKey !== session.dayKey))
  ) {
    throw new Error("Native counter target or round changed; result retained for recovery");
  }
  const count = Math.max(
    0,
    Math.min(
      session.target || Number.MAX_SAFE_INTEGER,
      (item?.count ?? session.initialCount) + session.count - session.initialCount,
    ),
  );
  const roundId = item?.roundId ?? session.sessionId;
  const completions = { ...base.completions };
  if (count === session.target && session.initialCount < session.target && session.count === session.target)
    completions[roundId] = { dayKey: session.dayKey, zikrId: session.selectedZikrId, repetitions: session.target };
  const result = { count, target: session.target, laps: session.laps, dayKey: session.dayKey, roundId };
  return normalizeMasbahaState({
    ...base,
    ...(selected ? result : {}),
    completions,
    items: { ...base.items, [session.selectedZikrId]: result },
    nativeSessionId: session.sessionId,
  })!;
}
