import { getEstimatedPrayerTimes, PRAYER_NAMES, formatPrayerTimeLabel, timeToMinutes } from "../content/prayerTimes";
import { DEFAULT_LOCATION } from "../content/prayerCalculation";
import { locationCalendarDate, locationTime } from "../content/locationTime";
import { displayLocationName } from "../content/prayerLocations";
import { getSurahDisplayName, getSurahNumberForPage, getJuzNumberForPage } from "../content/surahInfo";
import { getProgressDayKey, millisecondsUntilNextProgressDay } from "../progress";
import { getQuranWirdDayProgress } from "../screens/quranWirdGoal";
import { getReminderPlan } from "../reminderPlan";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import index from "./widgetHadithIndex.json";
import type { AppStateSnapshot, ReminderContext } from "../types";

export interface WidgetPrayer {
  id: string;
  label: string;
  time: string;
  at: number;
  route: string;
}
export interface WidgetRoutine {
  id: string;
  label: string;
  complete: boolean;
  validUntil: number;
  route: string;
}
export interface WidgetPlan {
  version: 2;
  language: "ar" | "en";
  theme: "light" | "dark" | "midnight";
  material: "solid" | "glass";
  forceSolid: boolean;
  updatedAt: number;
  timeZone: string;
  deviceTimeZone: string;
  location: string;
  prayerDays: {
    from: number;
    until: number;
    date: string;
    hijriDate?: string;
    sunrise?: WidgetPrayer;
    duha?: { at: number; time: string };
    prayers: WidgetPrayer[];
  }[];
  routines: WidgetRoutine[];
  showProgress: boolean;
  quran: { title: string; page: string; juz: string; route: string };
  counter: { count: string; target: string; zikrId: string };
  readings: { from: number; until: number; id: string }[];
}

const ROUTINES = ["morning", "evening", "before_sleep"] as const;
const ROUTINE_KEYS = ["progress.morningAzkar", "progress.eveningAzkar", "progress.sleepAzkar"] as const;

function routineExpiry(now: Date, boundary: number, routine: string) {
  const next = new Date(
    now.getTime() +
      millisecondsUntilNextProgressDay(now, routine === "before_sleep" ? Math.max(4, boundary) : boundary),
  );
  return next.getTime();
}

/** Optional native-only projection. Never serializes coordinates, personal
 * records or religious text. Exact source text is a separate native asset.
 * Yield between days so preparing the bounded offline window cannot monopolize
 * a WebView's interaction thread. Callers cancel obsolete publications.
 */
export async function buildWidgetPlan(
  state: AppStateSnapshot,
  now = new Date(),
  signal?: AbortSignal,
): Promise<WidgetPlan> {
  const { language, location, progressDayStartHour: boundary } = state.settings;
  const zone = location?.timeZone ?? DEFAULT_LOCATION.timeZone!;
  const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const dayKey = getProgressDayKey(now, boundary);
  const page = state.quranReadingPosition?.page ?? state.khatmahPage ?? 1;
  const qDay = getQuranWirdDayProgress(state.quranWirdPlan, state.wirdHistory ?? {}, dayKey);
  const qGoal = state.quranWirdDailyGoals?.[dayKey] ?? qDay.goal;
  const plan: WidgetPlan = {
    version: 2,
    language,
    theme: state.settings.themeMode ?? "midnight",
    material: state.settings.appMaterial && state.settings.appMaterial !== "solid" ? "glass" : "solid",
    forceSolid: Boolean(
      state.settings.highContrast ||
      state.settings.reduceTransparency ||
      (typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-transparency: reduce), (forced-colors: active)")?.matches),
    ),
    updatedAt: now.getTime(),
    timeZone: zone,
    deviceTimeZone: deviceZone,
    location:
      displayLocationName(location ?? DEFAULT_LOCATION, language) ?? t(language, "prayerLocation.deviceLocation"),
    prayerDays: [],
    showProgress: state.settings.quietProgressEnabled,
    routines: ROUTINES.map((id, i) => ({
      id,
      label: t(language, ROUTINE_KEYS[i]!),
      complete: state.dailyCompletions.some(
        (record) => record.category === id && record.dayKey === getProgressDayKey(now, boundary, id),
      ),
      validUntil: routineExpiry(now, boundary, id),
      route: `#/azkar/${id.replaceAll("_", "-")}`,
    })),
    quran: {
      title: getSurahDisplayName(getSurahNumberForPage(page), language),
      page: t(language, "widgets.page", { page: formatNumerals(page, language) }),
      juz: t(language, "widgets.juz", { juz: formatNumerals(getJuzNumberForPage(page), language) }),
      route: `#/quran/${page}`,
    },
    counter: {
      count: formatNumerals(state.masbahaState?.count ?? 0, language),
      target: formatNumerals(state.masbahaState?.target ?? 33, language),
      zikrId: state.masbahaState?.selectedZikrId ?? "auth_subhanallah_wabihamdihi",
    },
    readings: [],
  };
  plan.routines.push({
    id: "quran",
    label: t(language, "mushaf.wirdTitle"),
    complete: qGoal > 0 && qDay.read >= qGoal,
    validUntil: routineExpiry(now, boundary, "quran"),
    route: plan.quran.route,
  });

  const first = locationCalendarDate(now, zone);
  // Eight civil days provide tomorrow's Fajr throughout the seven-day window.
  for (let offset = 0; offset < 8; offset++) {
    signal?.throwIfAborted();
    const date = new Date(first);
    date.setDate(date.getDate() + offset);
    const tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const times = getEstimatedPrayerTimes(date, location);
    // The timetable uses the same preferred Duha reminder opening as homeTime.
    // It is a reminder window, not an obligatory prayer calculation.
    const duhaMinute = Math.ceil(
      timeToMinutes(times.fajr) + (timeToMinutes(times.dhuhr) - timeToMinutes(times.fajr)) * 0.6,
    );
    const duhaClock = `${String(Math.floor(duhaMinute / 60)).padStart(2, "0")}:${String(duhaMinute % 60).padStart(2, "0")}`;
    const from = locationTime(date, "00:00", zone);
    const until = locationTime(tomorrow, "00:00", zone);
    plan.prayerDays.push({
      from,
      until,
      date: new Intl.DateTimeFormat(language, {
        timeZone: zone,
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(new Date(from + 12 * 60 * 60_000)),
      hijriDate: new Intl.DateTimeFormat(language, {
        calendar: "islamic-umalqura",
        timeZone: zone,
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(new Date(from + 12 * 60 * 60_000 + (state.settings.hijriDateOffset ?? 0) * 86_400_000)),
      ...(times.shrouk && times.shrouk > times.fajr && times.shrouk < times.dhuhr
        ? {
            sunrise: {
              id: "shrouk",
              label: t(language, "notifications.shrouk"),
              time: formatPrayerTimeLabel(times.shrouk, language === "ar"),
              at: locationTime(date, times.shrouk, zone),
              route: "#/prayer/fajr",
            },
          }
        : {}),
      ...(times.shrouk && duhaClock > times.shrouk && duhaMinute < timeToMinutes(times.dhuhr) - 30
        ? {
            duha: {
              at: locationTime(date, duhaClock, zone),
              time: formatPrayerTimeLabel(duhaClock, language === "ar"),
            },
          }
        : {}),
      prayers: PRAYER_NAMES.map((id) => ({
        id,
        label: t(language, `notifications.${id}`),
        time: formatPrayerTimeLabel(times[id], language === "ar"),
        at: locationTime(date, times[id], zone),
        route: `#/prayer/${id}`,
      })),
    });
    if (offset < 7) {
      for (
        let at = Math.max(from, now.getTime());
        at < until;
        at = Math.min(until, (Math.floor(at / 1_800_000) + 1) * 1_800_000)
      ) {
        signal?.throwIfAborted();
        // Preparation is optional background work, including on slower phones.
        // Let pointer/keyboard events run between each small group of slots.
        if (Math.floor(at / 1_800_000) % 4 === 0) await new Promise<void>((resolve) => setTimeout(resolve, 0));
        // The existing plan supplies prayer/topic priority and conservative
        // calendar exclusions; source contexts are never broadened here.
        const reminder = getReminderPlan({
          now: new Date(at),
          location,
          contexts: ["general"],
          hijriOffset: state.settings.hijriDateOffset,
        });
        const general = index.filter(
          (item) => item.contexts.includes("character") || item.contexts.includes("general"),
        );
        const relevant = index.filter((item) =>
          item.contexts.some((context) => reminder.contexts.includes(context as ReminderContext)),
        );
        const pool = relevant.length ? relevant : general;
        const ordinal = Math.floor(at / 86_400_000);
        const id = pool[((ordinal % pool.length) + pool.length) % pool.length]!.id;
        const end = Math.min(until, (Math.floor(at / 1_800_000) + 1) * 1_800_000);
        const previous = plan.readings.at(-1);
        if (previous?.id === id && previous.until === at) previous.until = end;
        else plan.readings.push({ from: at, until: end, id });
      }
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }
  return plan;
}
