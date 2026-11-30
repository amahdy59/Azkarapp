import { getProgressDayKey } from "../progress";
import type { AudioControllerState } from "./audioTypes";

export interface AudioCompletionReceipt {
  session: string;
  sequence: number;
}

/** Keep natural endings attached to their actual progress day. A delayed
 * bridge sample must not turn yesterday's listening into today's checkmarks. */
export function collectBackgroundCompletions(
  state: AudioControllerState,
  receipt: AudioCompletionReceipt,
  dayStartHour: number,
  now = new Date(),
) {
  const session = state.completionSessionId ?? "";
  const after = receipt.session === session ? receipt.sequence : 0;
  const today = getProgressDayKey(now, dayStartHour);
  const byDay = new Map<string, Set<string>>();
  let sequence = after;
  for (const event of state.completedEntries ?? []) {
    if (
      !Number.isSafeInteger(event.sequence) ||
      event.sequence <= after ||
      !Number.isFinite(event.at) ||
      event.at < 0 ||
      event.at > now.getTime() + 60_000 ||
      typeof event.zikrId !== "string"
    )
      continue;
    sequence = Math.max(sequence, event.sequence);
    const day = getProgressDayKey(new Date(event.at), dayStartHour);
    const ids = byDay.get(day) ?? new Set<string>();
    ids.add(event.zikrId);
    byDay.set(day, ids);
  }
  return {
    receipt: { session, sequence },
    today: [...(byDay.get(today) ?? [])],
    past: [...byDay].filter(([day]) => day !== today),
  };
}
