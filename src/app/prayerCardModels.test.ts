import { describe, expect, it } from "vitest";
import { getEstimatedPrayerTimes, timeToMinutes } from "./content/prayerTimes";
import { locationTime } from "./content/locationTime";
import { getMorningPrayerSchedule } from "./prayerCardModels";
import type { LocationSettings } from "./types";

const cairo: LocationSettings = {
  latitude: 30.0444,
  longitude: 31.2357,
  cityName: "Cairo",
  calculationMethod: 5,
  autoDetect: false,
  timeZone: "Africa/Cairo",
};

describe("morning prayer schedule", () => {
  const date = new Date(2026, 8, 6);
  const times = getEstimatedPrayerTimes(date, cairo);
  const at = (time: string) => locationTime(date, time, cairo.timeZone!);

  it("appears at Fajr and closes exactly one hour before Dhuhr", () => {
    expect(getMorningPrayerSchedule(new Date(at(times.fajr) - 1), cairo)).toBeNull();
    expect(getMorningPrayerSchedule(new Date(at(times.fajr)), cairo)?.sunrise).toBe(times.shrouk);
    expect(getMorningPrayerSchedule(new Date(at(times.dhuhr) - 60 * 60_000 - 1), cairo)).not.toBeNull();
    expect(getMorningPrayerSchedule(new Date(at(times.dhuhr) - 60 * 60_000), cairo)).toBeNull();
  });

  it("shows the screenshot's approximate Duha start fifteen minutes after sunrise", () => {
    const schedule = getMorningPrayerSchedule(new Date(at(times.fajr)), cairo);
    expect(timeToMinutes(schedule!.duha)).toBe(timeToMinutes(times.shrouk!) + 15);
  });
});
