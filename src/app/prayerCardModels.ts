import { PRAYER_NAMES, timeToMinutes } from "./content/prayerTimes";
import { getPrayerTimeline } from "./prayerTimeline";
import { formatNumerals } from "./formatting";
import { t } from "./i18n";
import type { PrayerCardModel } from "./components/PrayerTrackerCards";
import type { AppLanguage, LocationSettings, PrayerName } from "./types";

/**
 * Derives each prayer's temporal state from the clock.
 *
 * Shared by Home and Progress so the two cannot disagree about which prayer is
 * current — they render the same row and previously only Home knew how to
 * build it. Nothing here touches tracking: that is stored per day and prayer,
 * and is deliberately independent of the time of day.
 */
export function buildPrayerCardModels(
  now: Date,
  language: AppLanguage,
  location: LocationSettings | undefined,
): PrayerCardModel[] {
  const timeline = getPrayerTimeline(now, location);
  const times = timeline.prayerTimes;
  const activeIndex = PRAYER_NAMES.indexOf(timeline.current.prayer as PrayerName);
  // Thirty calm minute-clock steps; use dated instants, including midnight/DST.
  // This is decoration only and does not define a religious prayer window.
  const approach = Math.max(0, Math.min(1, 1 - (timeline.next.at - now.getTime()) / (30 * 60_000)));
  const remainingMs = timeline.next.at - now.getTime();
  const minutes = Math.floor(remainingMs / 60_000);
  const hours = Math.floor(minutes / 60);
  const minuteLabel = t(language, "prayerTracking.remainingMinutes", {
    minutes: formatNumerals(minutes % 60, language),
  });
  const countdown =
    minutes === 0
      ? t(language, "prayerTracking.remainingUnderMinute")
      : t(language, "prayerTracking.timeLeft", {
          time: hours
            ? t(language, "prayerTracking.remainingHoursMinutes", {
                hours: formatNumerals(hours, language),
                minutes: minuteLabel,
              })
            : minuteLabel,
        });

  return PRAYER_NAMES.map((prayer, index) => {
    const isNext = prayer === timeline.next.prayer;
    const state = index === activeIndex ? "current" : isNext ? "next" : index < activeIndex ? "past" : "upcoming";
    const isOpenable = state === "past" || state === "current" || (isNext && timeline.remainingMinutes <= 30);
    const isRecordable = state === "past" || state === "current";
    return {
      prayer,
      time: (isNext ? timeline.next : state === "current" ? timeline.current : null)?.time ?? times[prayer],
      ...(prayer === "fajr" && times.shrouk ? { shroukTime: times.shrouk } : {}),
      state,
      isOpenable,
      isRecordable,
      emphasis: state === "current" ? (approach > 0 ? 0 : 1) : isNext ? 0.15 + approach * 0.85 : 0,
      ...(isNext
        ? {
            countdown,
            countdownCompact:
              minutes === 0
                ? t(language, "prayerTracking.remainingUnderMinute")
                : formatNumerals(
                    `${String(hours).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`,
                    language,
                  ),
          }
        : {}),
    };
  });
}

/** Today's supplemental morning times, shown only while the Fajr interval is useful. */
export function getMorningPrayerSchedule(now: Date, location: LocationSettings | undefined) {
  const timeline = getPrayerTimeline(now, location);
  const sunrise = timeline.prayerTimes.shrouk;
  if (
    timeline.current.prayer !== "fajr" ||
    timeline.next.prayer !== "dhuhr" ||
    timeline.next.at - now.getTime() <= 60 * 60_000 ||
    !sunrise
  ) {
    return null;
  }

  const duhaMinutes = timeToMinutes(sunrise) + 15;
  const duha = `${String(Math.floor(duhaMinutes / 60)).padStart(2, "0")}:${String(duhaMinutes % 60).padStart(2, "0")}`;
  return { fajr: timeline.current.time, sunrise, duha };
}
