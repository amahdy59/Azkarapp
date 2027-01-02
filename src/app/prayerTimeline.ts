import { DEFAULT_LOCATION } from "./content/prayerCalculation";
import { getEstimatedPrayerTimes, PRAYER_NAMES } from "./content/prayerTimes";
import { getDailyWorshipTimes } from "./content/worshipTimes";
import { locationCalendarDate, locationTime } from "./content/locationTime";
import type { LocationSettings, PrayerName } from "./types";

export interface PrayerOccurrence {
  prayer: PrayerName;
  time: string;
  at: number;
}

export type PrayerCountdownTargetKind = "prayer" | "shrouk" | "dhuha" | "lastThird";

export interface PrayerCountdownTarget {
  kind: PrayerCountdownTargetKind;
  time: string;
  at: number;
  prayer?: PrayerName;
}

/** Dated instants keep the next-prayer interval correct across midnight and DST.
 * Reuses the native reminder civil-time conversion; no new prayer calculation. */
export function getPrayerTimeline(now: Date, location?: LocationSettings) {
  let zone = location?.timeZone || DEFAULT_LOCATION.timeZone || "UTC";
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone }).format(now);
  } catch {
    zone = DEFAULT_LOCATION.timeZone || "UTC";
  }
  const calendar = locationCalendarDate(now, zone);
  const occurrences: PrayerOccurrence[] = [];
  const selectedLocation = location ? { ...location, timeZone: zone } : undefined;
  const prayerTimes = getEstimatedPrayerTimes(calendar, selectedLocation);
  for (const offset of [-1, 0, 1]) {
    const date = new Date(calendar);
    date.setDate(date.getDate() + offset);
    const times = offset === 0 ? prayerTimes : getEstimatedPrayerTimes(date, selectedLocation);
    for (const prayer of PRAYER_NAMES)
      occurrences.push({ prayer, time: times[prayer], at: locationTime(date, times[prayer], zone) });
  }
  occurrences.sort((a, b) => a.at - b.at);
  const nextIndex = occurrences.findIndex((occurrence) => occurrence.at > now.getTime());
  const current = occurrences[nextIndex - 1]!;
  const next = occurrences[nextIndex]!;
  const remainingMs = next.at - now.getTime();
  const intervalMs = next.at - current.at;
  return {
    current,
    next,
    prayerTimes,
    calendar,
    timeZone: zone,
    remainingMinutes: Math.ceil(remainingMs / 60_000),
    remainingPercent: Math.max(0, Math.min(100, (remainingMs / intervalMs) * 100)),
  };
}

/**
 * The next useful timed worship moment for Home's persistent summary.
 * Supporting moments are dated instants, so the target remains correct across
 * midnight and DST instead of comparing wall-clock strings.
 */
export function getNextPrayerCountdownTarget(now: Date, location?: LocationSettings): PrayerCountdownTarget {
  const timeline = getPrayerTimeline(now, location);
  const { calendar, timeZone: zone } = timeline;
  const selectedLocation = location ? { ...location, timeZone: zone } : undefined;
  const candidates: PrayerCountdownTarget[] = [
    { kind: "prayer", prayer: timeline.next.prayer, time: timeline.next.time, at: timeline.next.at },
  ];
  for (const offset of [-1, 0, 1]) {
    const date = new Date(calendar);
    date.setDate(date.getDate() + offset);
    const worship = getDailyWorshipTimes(date, selectedLocation);
    if (worship.sunrise !== undefined) {
      candidates.push({
        kind: "shrouk",
        time: new Intl.DateTimeFormat("en-GB", {
          timeZone: zone,
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        }).format(new Date(worship.sunrise)),
        at: worship.sunrise,
      });
    }
    if (worship.dhuhaStart !== undefined) {
      candidates.push({
        kind: "dhuha",
        time: new Intl.DateTimeFormat("en-GB", {
          timeZone: zone,
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        }).format(new Date(worship.dhuhaStart)),
        at: worship.dhuhaStart,
      });
    }
    const lastThirdWindowOpensAt =
      worship.lastThirdStart === undefined ? undefined : worship.lastThirdStart - 2 * 60 * 60_000;
    if (
      worship.lastThirdStart !== undefined &&
      lastThirdWindowOpensAt !== undefined &&
      now.getTime() >= lastThirdWindowOpensAt
    ) {
      candidates.push({
        kind: "lastThird",
        time: new Intl.DateTimeFormat("en-GB", {
          timeZone: zone,
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        }).format(new Date(worship.lastThirdStart)),
        at: worship.lastThirdStart,
      });
    }
  }
  return candidates.filter((candidate) => candidate.at > now.getTime()).sort((a, b) => a.at - b.at)[0]!;
}
