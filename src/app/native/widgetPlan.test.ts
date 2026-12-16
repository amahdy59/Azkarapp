import { describe, expect, it } from "vitest";
import { buildWidgetPlan } from "./widgetPlan";
import { DEFAULT_APP_STATE } from "../state";
import { getProgressDayKey } from "../progress";
import { parseHash } from "../routing";

describe("native widget v2 projection", () => {
  it("projects dated previous Isha for approach progress before the first Fajr", async () => {
    const state = structuredClone(DEFAULT_APP_STATE);
    const { getEstimatedPrayerTimes } = await import("../content/prayerTimes");
    const { locationCalendarDate, locationTime } = await import("../content/locationTime");
    for (const zone of ["Africa/Cairo", "America/New_York"]) {
      state.settings.location = {
        latitude: zone === "Africa/Cairo" ? 30.0444 : 40.7128,
        longitude: zone === "Africa/Cairo" ? 31.2357 : -74.006,
        timeZone: zone,
        cityName: "Fixture",
        calculationMethod: 5,
        autoDetect: false,
      };
      const now = new Date("2026-03-08T05:30:00Z");
      const plan = await buildWidgetPlan(state, now);
      const previous = locationCalendarDate(now, zone);
      previous.setDate(previous.getDate() - 1);
      expect(plan.previousPrayerAt).toBe(
        locationTime(previous, getEstimatedPrayerTimes(previous, state.settings.location).isha, zone),
      );
      expect(plan.previousPrayerAt).toBeLessThan(plan.prayerDays[0]!.from);
    }
  });
  it("projects real partial routine progress and an allowlisted precise continuation", async () => {
    const state = structuredClone(DEFAULT_APP_STATE);
    const now = new Date("2026-11-30T08:30:00Z");
    const { getAzkarForMode } = await import("../content/azkarCore");
    const entries = getAzkarForMode("morning", state.settings.routineModes.morning);
    state.lastActiveDayKey = getProgressDayKey(now, state.settings.progressDayStartHour);
    state.completed.morning = [entries[0]!.id];
    const partial = await buildWidgetPlan(state, now);
    expect(partial.routines[0]!.progress!.done).toBeGreaterThan(0);
    expect(parseHash(partial.routines[0]!.route)).toMatchObject({ view: "reader", categoryId: "morning", index: 1 });
    state.lastActiveDayKey = "2026-11-29";
    const expired = await buildWidgetPlan(state, now);
    expect(expired.routines[0]!.progress!.done).toBe(0);
    expect(parseHash(expired.routines[0]!.route)).toMatchObject({ index: 0 });
    state.lastActiveDayKey = getProgressDayKey(now, state.settings.progressDayStartHour);
    state.completed.morning = [];
    state.partialZikrCounts = { [entries[0]!.id]: 1 };
    expect((await buildWidgetPlan(state, now)).routines[0]!.started).toBe(true);
  });
  it("projects supporting sunrise and approximate Dhuha separately from the five prayer identities", async () => {
    const state = structuredClone(DEFAULT_APP_STATE);
    for (const language of ["ar", "en"] as const) {
      state.settings.language = language;
      const plan = await buildWidgetPlan(state, new Date("2026-11-30T08:30:00Z"));
      for (const day of plan.prayerDays) {
        expect(day.prayers.map((entry) => entry.id)).toEqual(["fajr", "dhuhr", "asr", "maghrib", "isha"]);
        expect(day.sunrise?.id).toBe("sunrise");
        expect(day.sunrise?.label).toBe(language === "ar" ? "الشروق" : "Sunrise");
        expect(day.sunrise!.at).toBeGreaterThan(day.prayers[0]!.at);
        expect(day.sunrise!.at).toBeLessThan(day.prayers[1]!.at);
        expect(day.sunrise!.route).toBe("#/home");
        expect(day.dhuha!.at - day.sunrise!.at).toBe(20 * 60_000);
        expect(day.dhuha!.at).toBeLessThan(day.supportingTimes!.dhuhaEnd!);
        expect(day.dhuha!.label).toContain("≈");
      }
    }
  });
  it("prepares bounded offline days and tomorrow's Fajr without exposing personal state or devotional text", async () => {
    const state = structuredClone(DEFAULT_APP_STATE);
    state.settings.appMaterial = "glass";
    state.settings.reduceTransparency = true;
    state.quranReadingPosition = { page: 42 };
    state.masbahaState = { count: 12, target: 33, laps: 0 };
    const plan = await buildWidgetPlan(state, new Date("2026-11-30T21:00:00Z"));
    expect(plan.material).toBe("glass");
    expect(plan.forceSolid).toBe(true);
    expect(plan.prayerDays).toHaveLength(8);
    expect(plan.prayerDays.every((day) => day.prayers.length === 5)).toBe(true);
    for (const day of plan.prayerDays) {
      expect(day.sunrise?.id).toBe("shrouk");
      expect(day.sunrise?.route).toBe("#/prayer/fajr");
      expect(day.sunrise?.time).toBeTruthy();
      expect(day.sunrise!.at).toBeGreaterThan(day.prayers[0]!.at);
      expect(day.sunrise!.at).toBeLessThan(day.prayers[1]!.at);
      expect(day.duha!.at).toBeGreaterThan(day.sunrise!.at);
      expect(day.duha!.at).toBeLessThan(day.prayers[1]!.at - 30 * 60_000);
      expect(day.duha!.time).toBeTruthy();
    }
    expect(plan.quran.route).toBe("#/quran/42");
    expect(plan.counter.zikrId).toBe("auth_subhanallah_wabihamdihi");
    expect(plan.readings.length).toBeGreaterThan(0);
    expect(plan.readings.at(-1)!.until).toBe(plan.prayerDays[6]!.until);
    for (let i = 1; i < plan.readings.length; i++) expect(plan.readings[i]!.from).toBe(plan.readings[i - 1]!.until);
    for (const item of [...plan.routines, ...plan.prayerDays.flatMap((day) => day.prayers)])
      expect(parseHash(item.route)).not.toBeNull();
    expect(JSON.stringify(plan)).not.toMatch(/latitude|longitude|email|profile|credential|hadithText|meaningArabic/);
  });

  it("uses date-specific selected-location DST rather than a fixed 24-hour day", async () => {
    const state = structuredClone(DEFAULT_APP_STATE);
    state.settings.location = {
      latitude: 40.7128,
      longitude: -74.006,
      cityName: "New York",
      timeZone: "America/New_York",
      calculationMethod: 2,
      autoDetect: false,
    };
    const plan = await buildWidgetPlan(state, new Date("2026-03-07T17:00:00Z"));
    const change = plan.prayerDays[1]!;
    expect(change.until - change.from).toBe(23 * 3_600_000);
    for (let i = 1; i < plan.prayerDays.length; i++)
      expect(plan.prayerDays[i]!.from).toBe(plan.prayerDays[i - 1]!.until);
    expect(change.prayers[0]!.at).toBeGreaterThan(change.from);
    expect(change.sunrise!.at).toBeGreaterThan(change.prayers[0]!.at);
    expect(change.sunrise!.at).toBeLessThan(change.prayers[1]!.at);
    expect(change.prayers[4]!.at).toBeLessThan(change.until);
  });

  it("expires morning at the progress boundary and preserves the existing before-sleep grace period", async () => {
    const state = structuredClone(DEFAULT_APP_STATE);
    const now = new Date(2026, 10, 30, 1, 0);
    state.dailyCompletions = [
      { category: "morning", dayKey: getProgressDayKey(now, 0, "morning"), timeZone: "UTC" },
      { category: "before_sleep", dayKey: getProgressDayKey(now, 0, "before_sleep"), timeZone: "UTC" },
    ];
    const plan = await buildWidgetPlan(state, now);
    expect(plan.routines[0]!.complete).toBe(true);
    expect(plan.routines[1]!.complete).toBe(false);
    expect(plan.routines[2]!.complete).toBe(true);
    expect(new Date(plan.routines[0]!.validUntil).getHours()).toBe(0);
    expect(new Date(plan.routines[2]!.validUntil).getHours()).toBe(4);
    expect(plan.routines[2]!.validUntil).toBeLessThan(plan.routines[0]!.validUntil);
    state.settings.quietProgressEnabled = false;
    expect((await buildWidgetPlan(state, now)).showProgress).toBe(false);
  });

  it("does not mutate app state or count an opening as reading", async () => {
    const state = structuredClone(DEFAULT_APP_STATE);
    const before = structuredClone(state);
    const plan = await buildWidgetPlan(state, new Date("2026-11-30T12:00:00Z"));
    expect(plan.routines.every((item) => !item.complete)).toBe(true);
    expect(state).toEqual(before);
  });

  it("cancels obsolete work before preparing a native publication", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      buildWidgetPlan(structuredClone(DEFAULT_APP_STATE), new Date(), controller.signal),
    ).rejects.toMatchObject({ name: "AbortError" });
  });

  it("projects location-based Hijri dates with the app adjustment without moving prayer instants", async () => {
    const state = structuredClone(DEFAULT_APP_STATE);
    state.settings.location = {
      latitude: 40.7128,
      longitude: -74.006,
      cityName: "New York",
      timeZone: "America/New_York",
      calculationMethod: 2,
      autoDetect: false,
    };
    const now = new Date("2026-03-08T02:30:00Z"); // March 7 in the selected location.
    for (const language of ["ar", "en"] as const) {
      state.settings.language = language;
      state.settings.hijriDateOffset = 0;
      const normal = await buildWidgetPlan(state, now);
      for (const offset of [-1, 1]) {
        state.settings.hijriDateOffset = offset;
        const adjusted = await buildWidgetPlan(state, now);
        for (const [index, day] of adjusted.prayerDays.entries()) {
          expect(day.prayers).toEqual(normal.prayerDays[index]!.prayers);
          expect(day.date).toBe(normal.prayerDays[index]!.date);
          expect(day.from).toBe(normal.prayerDays[index]!.from);
          expect(day.until).toBe(normal.prayerDays[index]!.until);
          expect(day.hijriDate).toBe(
            new Intl.DateTimeFormat(language, {
              calendar: "islamic-umalqura",
              timeZone: "America/New_York",
              weekday: "short",
              day: "numeric",
              month: "short",
            }).format(new Date(day.from + 12 * 3_600_000 + offset * 86_400_000)),
          );
          expect(day.hijriDate).not.toBe(normal.prayerDays[index]!.hijriDate);
        }
      }
    }
  });
});
