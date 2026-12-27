import { describe, expect, it } from "vitest";
import evidence from "./content/notificationEvidence.json";
import { NOTIFICATION_EVIDENCE_DESTINATIONS, notificationEvidenceRoute } from "./notificationEvidenceRoute";
import { parseHash, routeToHash } from "./routing";
import { buildNativeReminderPlan } from "./native/reminderPlan";
import { reminderOccurrences } from "./reminderOccurrences";
import { notificationCopy } from "./notificationCopy";
import { DEFAULT_APP_STATE } from "./state";

describe("delivered notification source identity", () => {
  it("covers every bundled source and round-trips each permitted destination", () => {
    expect(Object.keys(NOTIFICATION_EVIDENCE_DESTINATIONS).sort()).toEqual(Object.keys(evidence).sort());
    for (const [id, destinations] of Object.entries(NOTIFICATION_EVIDENCE_DESTINATIONS)) {
      for (const destination of destinations) {
        const hash = notificationEvidenceRoute(destination, id);
        const route = parseHash(hash);
        expect(route?.notificationEvidenceId).toBe(id);
        expect(routeToHash(route!)).toBe(hash);
        expect(parseHash(destination)?.notificationEvidenceId).toBeUndefined();
      }
    }
  });

  it.each([
    "#/prayer/dhuhr?evidence=P1",
    "#/prayer/dhuhr?evidence=unknown",
    "#/prayer/dhuhr?evidence=__proto__",
    "#/prayer/dhuhr?evidence=constructor",
    "#/prayer/dhuhr?evidence=P2&evidence=P2b",
    "#/prayer/dhuhr?evidence=",
    "#/prayer/dhuhr/extra?evidence=P2",
    "#/settings?evidence=P2",
  ])("rejects untrusted evidence context %s", (hash) => expect(parseHash(hash)).toBeNull());

  it("preserves existing reading context and omits absent or mismatched source IDs", () => {
    expect(notificationEvidenceRoute("#/azkar/morning?mode=core", "Z1")).toBe("#/azkar/morning?mode=core&evidence=Z1");
    expect(parseHash("#/azkar/morning?mode=core&evidence=Z1")).toMatchObject({
      routineMode: "core",
      notificationEvidenceId: "Z1",
    });
    expect(notificationEvidenceRoute("#/prayer/asr", undefined)).toBe("#/prayer/asr");
    expect(notificationEvidenceRoute("#/prayer/asr", "P2")).toBe("#/prayer/asr");
  });

  it("binds native reminders to their scheduled source without changing instants", () => {
    const now = new Date("2026-12-27T00:00:00Z");
    const state = structuredClone(DEFAULT_APP_STATE);
    state.settings.reminders.prayer.enabled = true;
    state.settings.reminders.morning.enabled = true;
    const settings = state.settings;
    const events = reminderOccurrences(
      settings.reminders,
      state.dailyCompletions,
      settings.location,
      settings.progressDayStartHour,
      now,
      7,
      settings.hijriDateOffset,
    ).filter((event) => event.at > now.getTime());
    const plan = buildNativeReminderPlan(state, now);
    expect(plan.length).toBeGreaterThan(0);
    expect(plan).toHaveLength(events.length);
    for (const [index, event] of events.entries()) {
      const copy = notificationCopy(settings.language, event, event.dateKey, event.prayerTime);
      expect(plan[index]).toMatchObject({
        at: event.at,
        title: copy.title,
        body: copy.body,
        route: notificationEvidenceRoute(event.route, copy.evidenceId),
      });
      if (copy.evidenceId) expect(parseHash(plan[index]!.route)?.notificationEvidenceId).toBe(copy.evidenceId);
    }
  });
});
