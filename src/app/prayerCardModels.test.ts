import { describe, expect, it } from "vitest";
import { getEstimatedPrayerTimes, timeToMinutes } from "./content/prayerTimes";
import { locationTime } from "./content/locationTime";
import { DHUHA_START_BUFFER_MINUTES } from "./content/worshipTimes";
import { getNextPrayerCountdownTarget } from "./prayerTimeline";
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

  it("appears at Fajr and closes at Dhuhr", () => {
    expect(getMorningPrayerSchedule(new Date(at(times.fajr) - 1), cairo)).toBeNull();
    expect(getMorningPrayerSchedule(new Date(at(times.fajr)), cairo)?.sunrise).toBe(times.shrouk);
    expect(getMorningPrayerSchedule(new Date(at(times.dhuhr) - 1), cairo)).not.toBeNull();
    expect(getMorningPrayerSchedule(new Date(at(times.dhuhr)), cairo)).toBeNull();
  });

  it("uses the same approximate Dhuha start as the countdown", () => {
    const schedule = getMorningPrayerSchedule(new Date(at(times.fajr)), cairo);
    const countdown = getNextPrayerCountdownTarget(new Date(at(times.shrouk!) + 1), cairo);
    expect(countdown.kind).toBe("dhuha");
    expect(schedule!.duha).toBe(countdown.time);
    expect(timeToMinutes(schedule!.duha!)).toBe(timeToMinutes(times.shrouk!) + DHUHA_START_BUFFER_MINUTES);
  });
});
