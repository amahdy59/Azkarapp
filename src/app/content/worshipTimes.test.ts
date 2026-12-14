import { describe, expect, it } from "vitest";
import { getDailyWorshipTimes } from "./worshipTimes";
import { getPrayerTimes, DEFAULT_LOCATION } from "./prayerCalculation";
import { locationTime } from "./locationTime";

describe("supporting worship timings", () => {
  it.each([
    ["Africa/Cairo", 30.0444, 31.2357, "2026-12-14"],
    ["America/New_York", 40.7128, -74.006, "2026-03-07"],
    ["America/New_York", 40.7128, -74.006, "2026-10-31"],
    ["Asia/Tokyo", 35.6762, 139.6503, "2026-06-01"],
  ] as const)("uses dated instants for %s on %s", (timeZone, latitude, longitude, civil) => {
    const [y, m, d] = civil.split("-").map(Number);
    const date = new Date(y!, m! - 1, d!, 12);
    const location = { ...DEFAULT_LOCATION, latitude, longitude, timeZone };
    const original = getPrayerTimes(date, location);
    const timing = getDailyWorshipTimes(date, location);
    expect(getPrayerTimes(date, location)).toEqual(original);
    expect(timing.sunrise).toBe(locationTime(date, original.shrouk!, timeZone));
    expect(timing.dhuhaStart! - timing.sunrise!).toBe(20 * 60_000);
    expect(timing.dhuhaEnd).toBe(locationTime(date, original.dhuhr, timeZone) - 10 * 60_000);
    expect(timing.dhuhaPreferred!).toBeGreaterThan(timing.dhuhaStart!);
    expect(timing.dhuhaPreferred!).toBeLessThan(timing.dhuhaEnd!);
    expect(timing.nightMidpoint).toBe(timing.sunset + (timing.nextFajr - timing.sunset) / 2);
    expect(timing.lastThirdStart).toBe(timing.sunset + ((timing.nextFajr - timing.sunset) * 2) / 3);
    expect(timing.lastThirdStart!).toBeLessThan(timing.nextFajr);
  });
});
