import { useMemo, useState } from "react";
import { BookOpen, ChevronDown, CloudSun, Info, MoonStar, Mosque, PrayerRug, Sun, Sunrise, Sunset } from "./icons";
import { TrackingCheckMark } from "./PrayerTrackerCards";
import { Modal } from "./ResponsiveSheet";
import { t } from "../i18n";
import type { AppLanguage, PrayerName, PrayerTrackingRecord } from "../types";

const PRAYER_ICON: Record<PrayerName, typeof Sunrise> = {
  fajr: Sunrise,
  dhuhr: Sun,
  asr: CloudSun,
  maghrib: Sunset,
  isha: MoonStar,
};
import { getPrayerActions, getPrayerInfoData } from "../content/prayerActions";
import type { PrayerTrackingWrite } from "./PrayerTrackerCards";

export interface PrayerActionsCardProps {
  prayer: PrayerName;
  language: AppLanguage;
  direction?: "ltr" | "rtl";
  records: readonly PrayerTrackingRecord[];
  dayKey?: string;
  canRecord?: boolean;
  onToggle: (prayer: PrayerName, field: PrayerTrackingWrite, value: boolean | "mosque" | "home" | null) => void;
  onOpenAdhkar: (prayer: PrayerName) => void;
  onGlass?: boolean;
  className?: string;
}

/**
 * Universal, data-driven Prayer Actions Card for all five daily prayers.
 *
 * Visual design:
 * - Frosted glass pill checklist rows
 * - RTL order: [Icon on far right] -> [Action label] -> [Checkbox on far left]
 * - Strictly one line per item without subtitle clutter
 * - Header with Mosque icon + dynamic title + secondary "More Info" button
 * - Educational Sunnah bottom sheet with rak'ah breakdown, rank, and authentic hadith evidence
 * - Prominent full-width gold CTA to start adhkar
 */
export function PrayerActionsCard({
  prayer,
  language,
  direction = "rtl",
  records,
  dayKey,
  canRecord = true,
  onToggle,
  onOpenAdhkar,
  onGlass = false,
  className = "",
}: PrayerActionsCardProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const isArabic = language === "ar";

  const record = useMemo(
    () => records.find((r) => (!dayKey || r.dayKey === dayKey) && r.prayer === prayer),
    [dayKey, prayer, records],
  );

  const actions = useMemo(() => getPrayerActions({ prayer, language, record }), [prayer, language, record]);

  const infoData = useMemo(() => getPrayerInfoData(prayer, language), [prayer, language]);

  const titleColor = onGlass ? "text-on-media" : "text-foreground";

  return (
    <section
      data-testid="prayer-actions-card"
      data-prayer={prayer}
      aria-labelledby={`prayer-actions-heading-${prayer}`}
      className={`flex flex-col gap-3 p-5 sm:p-6 ${className}`}
    >
      {/* Header: Prayer Icon + Heading + More Info Button */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
              onGlass
                ? "border border-white/20 bg-on-media-surface/60 text-on-media-accent"
                : "bg-primary/15 text-primary"
            }`}
          >
            {(() => {
              const HeaderIcon = PRAYER_ICON[prayer] ?? Mosque;
              return <HeaderIcon size={20} />;
            })()}
          </span>
          <h3
            id={`prayer-actions-heading-${prayer}`}
            className={`truncate text-subtitle font-black ${onGlass ? "text-on-media-accent" : titleColor}`}
            dir="auto"
          >
            {t(language, "prayerActions.heading", { prayer: infoData.prayerName })}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setInfoOpen(true)}
          data-testid="prayer-actions-more-info"
          aria-haspopup="dialog"
          aria-label={t(language, "prayerActions.moreInfoAria", { prayer: infoData.prayerName })}
          className="group/info relative flex size-11 -me-2.5 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none"
        >
          <span
            aria-hidden="true"
            className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-[background-color,border-color,transform,box-shadow] duration-standard ease-standard group-active/info:scale-90 group-focus-visible/info:ring-[3px] group-focus-visible/info:ring-ring ${
              onGlass
                ? "border-white/70 bg-on-media-surface/60 text-white/90 backdrop-blur-md group-hover/info:border-white group-hover/info:bg-white/15 group-hover/info:text-white"
                : "border-border-control bg-card text-muted-foreground group-hover/info:border-primary group-hover/info:bg-primary/10 group-hover/info:text-primary"
            }`}
          >
            <Info size={14} strokeWidth={2.5} />
          </span>
        </button>
      </div>

      {/* Main Checklist: 1 line per item, clean aligned rows without fill/stroke */}
      <ol className="flex flex-col gap-1">
        {actions.map((action) => {
          const ItemIcon = action.Icon;
          const inputId = `prayer-action-${prayer}-${action.id}`;
          const labelId = `prayer-action-label-${prayer}-${action.id}`;

          return (
            <li
              key={action.id}
              data-testid={action.testId}
              className={`group/item relative -mx-2 flex min-h-11 items-center justify-between gap-3 rounded-xl px-2 py-1 transition-colors duration-fast ${
                onGlass
                  ? "text-white hover:bg-white/10 active:bg-white/15"
                  : "text-foreground hover:bg-muted/50 active:bg-muted/70"
              }`}
            >
              {/* Overlay transparent checkbox spanning full row for accessibility & 44px+ hit target */}
              <input
                id={inputId}
                type="checkbox"
                disabled={!canRecord}
                checked={action.checked}
                onChange={(event) => {
                  if (!canRecord) return;
                  const next = event.currentTarget.checked;
                  if (action.id === "congregation") {
                    onToggle(prayer, "location", next ? "mosque" : null);
                  } else {
                    onToggle(prayer, action.field, next);
                  }
                }}
                aria-labelledby={labelId}
                className="tracking-choice peer absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none rounded-xl opacity-0 disabled:cursor-not-allowed"
              />

              {/* Start: Icon centered in 36px optical column matching header + 1-line label */}
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`flex size-9 shrink-0 items-center justify-center ${
                    onGlass ? "text-on-media-accent" : "text-muted-foreground"
                  }`}
                >
                  <ItemIcon size={19} />
                </span>
                <span
                  id={labelId}
                  className={`truncate text-base font-bold ${onGlass ? "text-white" : titleColor}`}
                  dir="auto"
                >
                  {action.label}
                </span>
              </div>

              {/* End: Circular tracking checkmark on far left (RTL) / far right (LTR) */}
              <TrackingCheckMark checked={action.checked} onGlass={onGlass} />
            </li>
          );
        })}
      </ol>

      {/* Dominant Primary Action: Golden Pill CTA */}
      <button
        type="button"
        onClick={() => onOpenAdhkar(prayer)}
        data-testid="prayer-open-adhkar"
        className="mt-2 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-lg font-black text-primary-foreground shadow-raised transition-colors duration-fast hover:bg-primary/90 active:scale-95 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <BookOpen size={22} aria-hidden="true" />
        <span>{t(language, "prayerActions.startAdhkar")}</span>
      </button>

      {/* Educational More Info Bottom Sheet */}
      {infoOpen && (
        <Modal
          open
          onClose={() => setInfoOpen(false)}
          title={infoData.modalTitle}
          direction={direction}
          testId="prayer-actions-info-modal"
          maxWidthClassName="max-w-lg"
          onGlass={onGlass}
        >
          <div dir={direction} className="flex max-h-[80vh] flex-col overflow-y-auto px-5 py-5 sm:px-6 text-start">
            <div
              className={`flex items-center justify-between border-b pb-3.5 pe-12 ${
                onGlass ? "border-white/15" : "border-border/60"
              }`}
            >
              <h3
                className={`text-lg font-black tracking-tight ${onGlass ? "text-white" : "text-foreground"}`}
                dir="auto"
              >
                {infoData.modalTitle}
              </h3>
            </div>

            {infoData.sunnahItems.length === 0 ? (
              <p
                className={`py-8 text-center text-sm font-medium ${onGlass ? "text-white/80" : "text-muted-foreground"}`}
                dir="auto"
              >
                {t(language, "prayerMoment.statusNow")}
              </p>
            ) : (
              <ul
                className={`divide-y list-disc ps-5 m-0 ${
                  onGlass ? "divide-white/15 marker:text-on-media-accent" : "divide-border/40 marker:text-primary"
                }`}
                data-testid="prayer-info-points"
              >
                {infoData.sunnahItems.map((item, idx) => (
                  <li key={`${item.position}-${idx}`} className="space-y-2.5 py-4 first:pt-2 last:pb-2">
                    {/* Header Row: Title on start, Badges on end */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h4
                        className={`text-base font-extrabold tracking-tight ${onGlass ? "text-white" : "text-foreground"}`}
                        dir="auto"
                      >
                        {item.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span
                          className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-micro font-bold border ${
                            onGlass
                              ? "border-white/20 bg-white/10 text-white/90"
                              : "border-border/60 bg-muted text-foreground"
                          }`}
                        >
                          {item.rakahsLabel}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-micro font-bold border ${
                            item.rank === "confirmed"
                              ? onGlass
                                ? "border-success/40 bg-success/20 text-success"
                                : "border-success/40 bg-success/15 text-success"
                              : onGlass
                                ? "border-white/20 bg-white/10 text-white/80"
                                : "border-border/50 bg-muted/60 text-muted-foreground"
                          }`}
                        >
                          {item.rankLabel}
                        </span>
                      </div>
                    </div>

                    {/* Short Explanation */}
                    <p
                      className={`text-sm leading-relaxed ${onGlass ? "text-white/85" : "text-muted-foreground"}`}
                      dir="auto"
                    >
                      {item.description}
                    </p>

                    {/* Supporting Hadith Evidence - rendered only when distinct from the overarching rawatib banner */}
                    {item.sunnah.evidence &&
                      item.sunnah.evidence.textArabic !== infoData.rawatibVirtue?.evidence.textArabic && (
                        <details className="group mt-2">
                          <summary
                            className={`flex min-h-11 w-full cursor-pointer list-none select-none items-center justify-between rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold shadow-xs transition-all duration-fast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring active:scale-[0.99] ${
                              onGlass
                                ? "border-white/20 bg-white/10 text-white hover:border-white/35 hover:bg-white/15 group-open:border-white/35 group-open:bg-white/15"
                                : "border-border/80 bg-muted/50 text-foreground hover:border-border hover:bg-muted group-open:border-primary/40 group-open:bg-muted/80"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={`flex size-6 shrink-0 items-center justify-center rounded-md ${
                                  onGlass ? "bg-on-media-accent/20 text-on-media-accent" : "bg-primary/15 text-primary"
                                }`}
                                aria-hidden="true"
                              >
                                <BookOpen size={14} />
                              </span>
                              <span className={onGlass ? "text-white" : "text-foreground"}>
                                {t(language, "prayerActions.hadithReference")}
                              </span>
                            </span>
                            <span
                              className={`flex size-6 shrink-0 items-center justify-center rounded-md transition-transform duration-standard group-open:rotate-180 ${
                                onGlass
                                  ? "bg-white/10 text-white/90"
                                  : "bg-foreground/5 text-muted-foreground group-hover:text-foreground"
                              }`}
                              aria-hidden="true"
                            >
                              <ChevronDown size={14} />
                            </span>
                          </summary>
                          <blockquote
                            className={`mt-2 rounded-xl border-s-4 p-3.5 text-start shadow-xs transition-colors ${
                              onGlass
                                ? "border-on-media-accent bg-black/25 text-white backdrop-blur-xs"
                                : "border-primary bg-muted/40 text-foreground"
                            }`}
                            dir={isArabic || !item.sunnah.evidence.textEnglish ? "rtl" : "ltr"}
                          >
                            <p
                              className={`text-sm font-bold leading-loose ${onGlass ? "text-white" : "text-foreground"} ${
                                isArabic || !item.sunnah.evidence.textEnglish ? "zikr-text" : ""
                              }`}
                              lang={isArabic || !item.sunnah.evidence.textEnglish ? "ar" : "en"}
                            >
                              {isArabic
                                ? item.sunnah.evidence.textArabic
                                : (item.sunnah.evidence.textEnglish ?? item.sunnah.evidence.textArabic)}
                            </p>
                            <footer
                              className={`mt-2 flex flex-wrap items-center justify-between gap-2 text-micro font-medium ${
                                onGlass ? "text-white/75" : "text-muted-foreground"
                              }`}
                            >
                              <span>
                                {isArabic
                                  ? item.sunnah.evidence.referenceArabic
                                  : item.sunnah.evidence.referenceEnglish}
                              </span>
                              {(isArabic
                                ? item.sunnah.evidence.gradingArabic
                                : item.sunnah.evidence.gradingEnglish) && (
                                <span className={`font-bold ${onGlass ? "text-on-media-accent" : "text-primary"}`}>
                                  {isArabic ? item.sunnah.evidence.gradingArabic : item.sunnah.evidence.gradingEnglish}
                                </span>
                              )}
                            </footer>
                          </blockquote>
                        </details>
                      )}
                  </li>
                ))}
              </ul>
            )}

            {/* Rawatib Virtue Foundation Banner */}
            {infoData.rawatibVirtue && (
              <details
                className={`group mt-4 flex flex-col rounded-2xl border transition-all duration-fast ${
                  onGlass
                    ? "border-white/20 bg-white/5 hover:border-white/30"
                    : "border-primary/25 bg-primary/5 hover:border-primary/35"
                }`}
                data-testid="rawatib-virtue-banner"
              >
                <summary
                  className={`flex min-h-12 cursor-pointer list-none select-none items-center justify-between gap-3 rounded-2xl p-3.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                    onGlass ? "hover:bg-white/10 active:bg-white/15" : "hover:bg-primary/10 active:bg-primary/15"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex size-9 shrink-0 items-center justify-center rounded-xl border ${
                        onGlass
                          ? "border-on-media-accent/30 bg-on-media-accent/20 text-on-media-accent"
                          : "border-primary/30 bg-primary/15 text-primary"
                      }`}
                      aria-hidden="true"
                    >
                      <PrayerRug size={18} />
                    </span>
                    <span
                      className={`truncate text-sm sm:text-base font-extrabold ${onGlass ? "text-white" : "text-foreground"}`}
                    >
                      {infoData.rawatibVirtue.title}
                    </span>
                  </div>

                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full border transition-transform duration-standard group-open:rotate-180 ${
                      onGlass
                        ? "border-white/25 bg-white/10 text-white group-hover:bg-white/20"
                        : "border-primary/25 bg-primary/10 text-primary group-hover:bg-primary/20"
                    }`}
                    aria-hidden="true"
                  >
                    <ChevronDown size={15} />
                  </span>
                </summary>
                <div
                  className={`flex flex-col gap-2.5 border-t px-3.5 pb-3.5 pt-3 ${
                    onGlass ? "border-white/15" : "border-primary/15"
                  }`}
                >
                  <p
                    className={`text-xs font-semibold leading-relaxed sm:text-sm ${
                      onGlass ? "text-white/85" : "text-muted-foreground"
                    }`}
                    dir="auto"
                  >
                    {infoData.rawatibVirtue.description}
                  </p>
                  <blockquote
                    className={`rounded-xl border-s-4 p-3 text-start shadow-xs transition-colors ${
                      onGlass ? "border-on-media-accent bg-black/25 text-white" : "border-primary bg-card"
                    }`}
                    dir={isArabic || !infoData.rawatibVirtue.evidence.textEnglish ? "rtl" : "ltr"}
                  >
                    <p
                      className={`text-sm font-bold leading-loose ${onGlass ? "text-white" : "text-foreground"} ${
                        isArabic || !infoData.rawatibVirtue.evidence.textEnglish ? "zikr-text" : ""
                      }`}
                      lang={isArabic || !infoData.rawatibVirtue.evidence.textEnglish ? "ar" : "en"}
                    >
                      {isArabic
                        ? infoData.rawatibVirtue.evidence.textArabic
                        : (infoData.rawatibVirtue.evidence.textEnglish ?? infoData.rawatibVirtue.evidence.textArabic)}
                    </p>
                    <footer
                      className={`mt-1.5 text-micro font-medium ${onGlass ? "text-white/75" : "text-muted-foreground"}`}
                    >
                      {isArabic
                        ? infoData.rawatibVirtue.evidence.referenceArabic
                        : infoData.rawatibVirtue.evidence.referenceEnglish}
                    </footer>
                  </blockquote>
                </div>
              </details>
            )}
          </div>
        </Modal>
      )}
    </section>
  );
}
