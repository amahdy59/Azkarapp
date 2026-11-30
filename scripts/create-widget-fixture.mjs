import { writeFileSync, mkdirSync } from "node:fs";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";

// Evidence tooling only: invokes the real projection, never a parallel formula.
const { buildWidgetPlan } = loadTypeScriptModule("src/app/native/widgetPlan.ts");
process.env.TZ = "Africa/Cairo";
const now = new Date("2026-11-30T08:30:00Z");
const date = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Cairo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(now);
const state = {
  settings: {
    language: "ar",
    themeMode: "midnight",
    quietProgressEnabled: true,
    progressDayStartHour: 0,
    hijriDateOffset: 0,
    location: {
      latitude: 30.0444,
      longitude: 31.2357,
      cityName: "Cairo",
      calculationMethod: 5,
      autoDetect: false,
      timeZone: "Africa/Cairo",
    },
  },
  dailyCompletions: [{ category: "morning", dayKey: date, timeZone: "Africa/Cairo" }],
  quranReadingPosition: { page: 42 },
  masbahaState: { selectedZikrId: "auth_subhanallah_wabihamdihi", count: 12, target: 33, laps: 0 },
};
mkdirSync("android/app/src/androidTest/assets", { recursive: true });
for (const language of ["ar", "en"]) {
  state.settings.language = language;
  const plan = await buildWidgetPlan(state, now);
  // Stable source example matches the approved board. Schedule tests separately
  // exercise the actual context selection. This substitution is labelled fixture.
  plan.readings = [{ from: now.getTime(), until: plan.prayerDays[6].until, id: "N02" }];
  writeFileSync(
    `android/app/src/androidTest/assets/widget-fixture-${language}.json`,
    JSON.stringify(plan, null, 2) + "\n",
  );
}
console.log("Created labelled widget evidence fixtures using actual prayer calculations at a fixed Cairo instant.");
