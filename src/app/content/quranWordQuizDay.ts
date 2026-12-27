import { getProgressDayKey } from "../progress";

/** The quiz follows civil midnight on the device, independent of worship progress and prayer location. */
export function quranWordQuizDay(now: Date) {
  return getProgressDayKey(now, 0);
}
