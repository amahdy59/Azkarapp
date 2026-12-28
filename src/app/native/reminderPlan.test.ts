import { REMINDERS_OFF } from "../test/reminderFixtures";
import { describe, expect, it } from "vitest";
import { DEFAULT_APP_STATE } from "../state";
import { buildNativeReminderPlan, locationTime } from "./reminderPlan";
import { notificationCopy } from "../notificationCopy";
import { parseHash } from "../routing";

describe("native reminder plan", () => {
  it("resolves selected-location dates using their own DST offset", () => {
    expect(new Date(locationTime(new Date(2026, 0, 15, 12), "12:00", "Africa/Cairo")).toISOString()).toBe(
      "2026-01-15T10:00:00.000Z",
    );
    expect(new Date(locationTime(new Date(2026, 6, 15, 12), "12:00", "Africa/Cairo")).toISOString()).toBe(
      "2026-07-15T09:00:00.000Z",
    );
  });

  it("honors enabled prayer selection and lead time without leaking location/profile", () => {
    const state = structuredClone(DEFAULT_APP_STATE);
    state.settings.reminders = structuredClone(REMINDERS_OFF);
    state.settings.reminders.prayer = { enabled: true, leadMinutes: 10, prayers: ["fajr"] };
    const now = new Date("2026-10-15T00:00:00Z");
    const plan = buildNativeReminderPlan(state, now);
    expect(plan).toHaveLength(7);
    expect(plan[0]).toMatchObject({
      title: expect.stringContaining("الفجر بعد ١٠ دقائق · "),
      body: notificationCopy("ar", { kind: "prayer", prayer: "fajr", leadMinutes: 10 }, "2026-10-15").body,
      language: "ar",
    });
    expect(parseHash(plan[0].route)).toMatchObject({ view: "prayer", prayer: "fajr", notificationEvidenceId: "R01" });
    expect(plan.every((entry) => entry.at > now.getTime())).toBe(true);
    expect(new Set(plan.map(({ id }) => id)).size).toBe(plan.length);
    const rebuilt = buildNativeReminderPlan(state, new Date(now.getTime() + 60_000));
    expect(rebuilt.find((entry) => entry.at === plan[0].at)).toEqual(plan[0]);
    expect(JSON.stringify(plan)).not.toMatch(/latitude|longitude|profile|email|credential/);
    state.settings.reminders.prayer.leadMinutes = 0;
    const dueNow = buildNativeReminderPlan(state, now)[0];
    expect(dueNow.title).toBe(`حان وقت صلاة الفجر · ${plan[0].title.split(" · ")[1]}`);
    expect(dueNow.body).toBe(plan[0].body);
    expect(dueNow.id).toBe(plan[0].id);
    expect(dueNow.route).toBe(plan[0].route);
    expect(dueNow.at - plan[0].at).toBe(10 * 60_000);
    expect(plan[0].body).not.toMatch(/[«»\n\r]/);
    state.settings.reminders.prayer.enabled = false;
    expect(buildNativeReminderPlan(state, now)).toEqual([]);
  });

  it("keeps all seven days' instants, IDs, sound, lead and destinations stable after a locale change", () => {
    const state = structuredClone(DEFAULT_APP_STATE);
    state.settings.reminders = structuredClone(REMINDERS_OFF);
    state.settings.reminders.prayer = {
      enabled: true,
      leadMinutes: 15,
      prayers: ["fajr", "dhuhr", "asr", "maghrib", "isha"],
    };
    const now = new Date("2026-10-15T00:00:00Z");
    state.settings.language = "ar";
    const arabic = buildNativeReminderPlan(state, now);
    state.settings.language = "en";
    const english = buildNativeReminderPlan(state, now);
    expect(arabic).toHaveLength(35);
    expect(english).toHaveLength(arabic.length);
    for (const [index, entry] of arabic.entries()) {
      const translated = english[index]!;
      expect(translated).toMatchObject({
        id: entry.id,
        at: entry.at,
        route: entry.route,
        audio: entry.audio,
        leadMinutes: entry.leadMinutes,
      });
      expect(translated.title).toContain("in 15 minutes · ");
      expect(entry.title).toContain("بعد ١٥ دقيقة · ");
      expect(translated.body).not.toBe(entry.body);
      expect(translated.body).not.toMatch(/[«»\n\r]/);
    }
  });

  it("suppresses completed routines and excludes past due times", () => {
    const state = structuredClone(DEFAULT_APP_STATE);
    state.settings.reminders = structuredClone(REMINDERS_OFF);
    state.settings.reminders.morning = { enabled: true, time: "23:59" };
    state.settings.reminders.onlyWhenIncomplete = true;
    state.dailyCompletions = [{ category: "morning", dayKey: "2026-10-15", timeZone: "Africa/Cairo" }];
    const plan = buildNativeReminderPlan(state, new Date(2026, 9, 15, 12));
    expect(plan).toHaveLength(6);
    expect(parseHash(plan[0].route)).toMatchObject({
      view: "category",
      categoryId: "morning",
      notificationEvidenceId: "Z1",
    });
    expect(plan[0].title).toBe("أذكار الصباح");
  });
});
