import { Calendar, Sunrise, Moon } from "./icons";
import { Modal, SheetHeader } from "./ResponsiveSheet";
import { getEstimatedPrayerTimes, PRAYER_NAMES, formatPrayerTimeLabel } from "../content/prayerTimes";
import { getDailyWorshipTimes } from "../content/worshipTimes";
import { displayLocationName } from "../content/prayerLocations";
import { formatDisplayDate } from "../formatting";
import { t } from "../i18n";
import { prayerDisplayName } from "../prayerPresentation";
import type { AppLanguage, LocationSettings } from "../types";
import type { ReactNode } from "react";

export function PrayerTimetableSheet({
  open,
  onClose,
  date,
  location,
  language,
  direction,
}: {
  open: boolean;
  onClose: () => void;
  date: Date;
  location?: LocationSettings;
  language: AppLanguage;
  direction: "rtl" | "ltr";
}) {
  if (!open) return null;
  const times = getEstimatedPrayerTimes(date, location);
  const worship = getDailyWorshipTimes(date, location);
  const isArabic = language === "ar";
  const time = (value?: number) =>
    value === undefined
      ? t(language, "home.prayerTimeUnavailable")
      : formatPrayerTimeLabel(
          new Date(value).toLocaleTimeString("en-GB", {
            timeZone: worship.timeZone,
            hour: "2-digit",
            minute: "2-digit",
          }),
          isArabic,
        );
  const row = (label: string, value?: string, icon?: ReactNode, hint?: string) => (
    <li className="flex min-h-14 items-center justify-between gap-4 border-b border-border/40 py-3" key={label}>
      <span className="flex min-w-0 items-center gap-3">
        {icon && (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            {icon}
          </span>
        )}
        <span className="min-w-0">
          <span className="block font-semibold">{label}</span>
          {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
        </span>
      </span>
      <bdi dir="ltr" className="shrink-0 font-semibold tabular-nums">
        {value ?? t(language, "home.prayerTimeUnavailable")}
      </bdi>
    </li>
  );
  const nextFajr = time(worship.nextFajr);
  return (
    <Modal
      open={open}
      onClose={onClose}
      protectedSurface
      title={t(language, "home.prayerTimetableTitle")}
      language={language}
      direction={direction}
      showCloseButton={false}
      testId="prayer-timetable-sheet"
      maxWidthClassName="max-w-2xl"
    >
      <SheetHeader
        title={t(language, "home.prayerTimetableTitle")}
        icon={<Calendar size={20} aria-hidden="true" />}
        subtitle={`${displayLocationName(location, language) ?? t(language, "prayerLocation.savedLocation")} · ${formatDisplayDate(date, language, "gregorian", 0, false)}`}
        onClose={onClose}
        language={language}
        direction={direction}
      />
      <div className="min-h-0 overflow-y-auto px-5 py-4 sm:px-6" data-testid="prayer-timetable-scroll">
        <p className="mb-3 text-sm text-muted-foreground">{t(language, "home.prayerTimetableHint")}</p>
        <ul aria-label={t(language, "home.obligatoryPrayers")}>
          {PRAYER_NAMES.map((prayer) =>
            row(prayerDisplayName(prayer, language, ""), formatPrayerTimeLabel(times[prayer], isArabic)),
          )}
        </ul>
        <h3 className="mt-5 mb-1 text-sm font-bold text-primary">{t(language, "home.supportingTimes")}</h3>
        <ul>
          {row(t(language, "home.sunrise"), time(worship.sunrise), <Sunrise size={18} aria-hidden="true" />)}
          {row(
            t(language, "home.duhaWindow"),
            worship.dhuhaStart && worship.dhuhaEnd
              ? `${time(worship.dhuhaStart)} – ${time(worship.dhuhaEnd)}`
              : undefined,
            <Sunrise size={18} aria-hidden="true" />,
            t(language, "home.duhaEstimateHint"),
          )}
          {row(
            t(language, "home.lastThirdStart"),
            time(worship.lastThirdStart),
            <Moon size={18} aria-hidden="true" />,
            `${t(language, "home.untilFajr")} ${nextFajr}`,
          )}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          {t(language, "home.prayerTimetableApproximation")}
        </p>
      </div>
    </Modal>
  );
}
