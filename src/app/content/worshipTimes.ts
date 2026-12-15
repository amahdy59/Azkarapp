import { getPrayerTimes, DEFAULT_LOCATION } from "./prayerCalculation";
import { locationTime } from "./locationTime";
import type { LocationSettings } from "../types";

/** Approximate scheduling convention, not a replacement for local observation.
 * Sources and buffers: docs/PRAYER_TIMES.md, supporting worship timings. */
export const DHUHA_START_BUFFER_MINUTES = 20;
export const DHUHA_END_BUFFER_MINUTES = 10;

export interface DailyWorshipTimes {
  timeZone: string;
  sunrise?: number;
  dhuhaStart?: number;
  dhuhaEnd?: number;
  dhuhaPreferred?: number;
  sunset: number;
  nextFajr: number;
  nightMidpoint?: number;
  lastThirdStart?: number;
}

/** date is the chosen location's civil date, as in the prayer engine.
 * All output values are instants; divide elapsed night time, never wall-clock hours. */
export function getDailyWorshipTimes(date: Date, location?: LocationSettings): DailyWorshipTimes {
  const timeZone = location?.timeZone ?? DEFAULT_LOCATION.timeZone!;
  const today = getPrayerTimes(date, location);
  const tomorrow = new Date(date);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const next = getPrayerTimes(tomorrow, location);
  const sunset = locationTime(date, today.maghrib, timeZone);
  const nextFajr = locationTime(tomorrow, next.fajr, timeZone);
  const sunrise = today.shrouk ? locationTime(date, today.shrouk, timeZone) : undefined;
  const dhuhr = locationTime(date, today.dhuhr, timeZone);
  const start = sunrise === undefined ? undefined : sunrise + DHUHA_START_BUFFER_MINUTES * 60_000;
  const end = dhuhr - DHUHA_END_BUFFER_MINUTES * 60_000;
  const validDhuha = start !== undefined && start < end;
  const night = nextFajr - sunset;
  return {
    timeZone,
    sunrise,
    ...(validDhuha
      ? {
          dhuhaStart: start,
          dhuhaEnd: end,
          dhuhaPreferred: Math.max(start, Math.min(end, sunrise! + (dhuhr - sunrise!) / 2)),
        }
      : {}),
    sunset,
    nextFajr,
    ...(night > 0 && night < 24 * 3_600_000
      ? { nightMidpoint: sunset + night / 2, lastThirdStart: sunset + (night * 2) / 3 }
      : {}),
  };
}
