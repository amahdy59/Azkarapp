import { useEffect, useState, type ReactNode } from "react";
import { CheckCircle2, ChevronDown, Moon, Sunrise, Sun } from "./icons";
import { PRAYER_ICON, type PrayerCardModel } from "./PrayerTrackerCards";
import { formatPrayerTimeLabel } from "../content/prayerTimes";
import { prayerDisplayName } from "../prayerPresentation";
import { trackedLocation } from "../prayerMoment";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import type { AppLanguage, PrayerName, PrayerStripVariant, PrayerTrackingRecord } from "../types";
import type { PrayerCountdownTarget } from "../prayerTimeline";
import { ProgressBar } from "./ProgressBar";
import "./home-prayer-overview.css";

interface SummaryProps {
  models: readonly PrayerCardModel[];
  language: AppLanguage;
  dayKey: string;
  elapsedPercent: number;
  nextPrayerAt?: number;
  desktopMinutes?: number;
  compactMinutes?: number;
  onGlass?: boolean;
  expanded: boolean;
  onToggleExpanded: () => void;
  disclosureDisabled?: boolean;
  qibla?: ReactNode;
  compactMobile?: boolean;
  location?: ReactNode;
  prayerStripVariant?: PrayerStripVariant;
  countdownTarget?: PrayerCountdownTarget;
}

/** Persistent context; scroll and clock updates never change the reader's choice. */
export function HomePrayerSummary({
  models,
  language,
  dayKey,
  elapsedPercent,
  nextPrayerAt,
  desktopMinutes,
  compactMinutes,
  onGlass = false,
  expanded,
  onToggleExpanded,
  disclosureDisabled,
  qibla,
  compactMobile = false,
  location,
  prayerStripVariant = "classic",
  countdownTarget,
}: SummaryProps) {
  const refinedPhone = compactMobile && prayerStripVariant === "refined";
  const desktopSummary = !compactMobile && desktopMinutes !== undefined;
  const next = models.find((model) => model.state === "next");
  const Icon = next ? PRAYER_ICON[next.prayer] : null;
  const supportingMoment = countdownTarget && countdownTarget.kind !== "prayer";
  const elapsed = Number.isFinite(elapsedPercent) ? Math.max(0, Math.min(100, elapsedPercent)) : 0;
  const nextName = next ? prayerDisplayName(next.prayer, language, dayKey) : "";
  const targetName = countdownTarget
    ? countdownTarget.kind === "prayer" && countdownTarget.prayer
      ? prayerDisplayName(countdownTarget.prayer, language, dayKey)
      : t(
          language,
          countdownTarget.kind === "shrouk"
            ? "notifications.shrouk"
            : countdownTarget.kind === "dhuha"
              ? "home.duhaStarts"
              : "home.lastThirdStart",
        )
    : nextName;
  const targetShortName = countdownTarget?.kind === "lastThird" ? t(language, "home.lastThirdShort") : targetName;
  const targetTime = countdownTarget?.time ?? next?.time;
  const TargetIcon = countdownTarget?.kind === "shrouk" ? Sunrise : countdownTarget?.kind === "dhuha" ? Sun : Moon;
  const desktopDuration = desktopSummary ? formatDesktopPrayerDuration(desktopMinutes, language) : undefined;
  const compactDuration =
    supportingMoment && compactMinutes !== undefined
      ? compactMinutes <= 0
        ? t(language, "prayerTracking.remainingUnderMinute")
        : formatNumerals(
            `${String(Math.floor(compactMinutes / 60)).padStart(2, "0")}:${String(compactMinutes % 60).padStart(2, "0")}`,
            language,
          )
      : (next?.countdownCompact ?? next?.countdown);
  const countdown = next && targetName && (
    <span
      className="home-prayer-summary-stat home-prayer-remaining"
      data-prayer-countdown-line
      data-summary-cell="countdown"
    >
      <span className="home-prayer-summary-label">
        {t(language, compactMobile ? "home.remainingForNextPrayer" : "prayerTracking.remainingLabel", {
          prayer: targetName,
        })}
      </span>
      {desktopDuration !== undefined ? (
        <span
          id="home-prayer-countdown"
          className="home-prayer-summary-countdown"
          role="timer"
          aria-label={t(language, "prayerTracking.desktopCountdownDescription", {
            prayer: targetName,
            duration: desktopDuration,
          })}
        >
          {desktopDuration}
        </span>
      ) : compactMobile || nextPrayerAt === undefined ? (
        <bdi
          id="home-prayer-countdown"
          role="timer"
          dir="ltr"
          className="home-prayer-summary-countdown"
          aria-label={
            supportingMoment && compactMinutes !== undefined
              ? t(language, "prayerTracking.desktopCountdownDescription", {
                  prayer: targetName,
                  duration: formatDesktopPrayerDuration(compactMinutes, language),
                })
              : next.countdown
          }
        >
          {compactDuration}
        </bdi>
      ) : (
        <LivePrayerCountdown deadline={countdownTarget?.at ?? nextPrayerAt} language={language} prayer={targetName} />
      )}
    </span>
  );
  const disclosure = (
    <button
      type="button"
      className="home-prayer-disclosure"
      data-testid="home-prayer-disclosure"
      aria-expanded={expanded}
      aria-controls="home-prayer-timings"
      aria-describedby={compactMobile && next ? "home-prayer-countdown" : undefined}
      aria-label={t(language, expanded ? "home.hidePrayerTimes" : "home.showPrayerTimes")}
      title={t(language, expanded ? "home.hidePrayerTimes" : "home.showPrayerTimes")}
      disabled={disclosureDisabled}
      onClick={onToggleExpanded}
    >
      <span className="home-prayer-disclosure-label">
        {t(language, expanded ? "home.hidePrayerTimes" : "home.showPrayerTimes")}
      </span>
      <ChevronDown size={16} aria-hidden="true" />
    </button>
  );
  return (
    <div className="home-prayer-status-stack" data-testid="home-prayer-status" data-on-glass={onGlass || undefined}>
      <div
        className={`home-prayer-interval ${onGlass ? "hero-glass home-glass-surface" : ""}`}
        data-testid="home-prayer-interval"
        data-has-qibla={qibla ? "true" : undefined}
        data-mobile-compact={compactMobile || undefined}
        data-desktop-summary={desktopSummary || undefined}
        data-supporting-moment={supportingMoment || undefined}
        data-prayer-strip-variant={prayerStripVariant}
      >
        {next && !supportingMoment && (
          <ProgressBar
            value={elapsed}
            max={100}
            height={3}
            direction={language === "ar" ? "rtl" : "ltr"}
            fillColor="var(--overview-accent)"
            trackColor="var(--border)"
            animateOnMount={false}
            aria-label={t(language, "prayerTracking.intervalElapsed")}
            aria-valuetext={`${formatNumerals(Math.round(elapsed), language)}%`}
            className="home-prayer-time-progress"
          />
        )}
        {compactMobile && !refinedPhone && disclosure}
        <div className="home-prayer-summary-context">
          {compactMobile && <div className="home-prayer-countdown-control">{countdown}</div>}
          {next && !compactMobile && (
            <>
              <div className="home-prayer-summary-stat home-prayer-identity" data-prayer-summary-state="next">
                {countdownTarget && countdownTarget.kind !== "prayer" ? (
                  <span className="home-prayer-summary-icon-frame" aria-hidden="true">
                    <TargetIcon size={26} className="home-prayer-summary-icon" aria-hidden="true" />
                  </span>
                ) : Icon ? (
                  <span className="home-prayer-summary-icon-frame" aria-hidden="true">
                    <Icon
                      size={26}
                      className="home-prayer-summary-icon"
                      aria-hidden="true"
                      data-summary-prayer-icon={next.prayer}
                    />
                  </span>
                ) : null}
                <div className="home-prayer-summary-value" data-summary-cell="prayer">
                  {!supportingMoment && <span className="sr-only">{t(language, "prayerTracking.next")}</span>}
                  <strong
                    className="home-prayer-summary-name home-prayer-next-label"
                    aria-hidden={supportingMoment || undefined}
                  >
                    {targetShortName}
                  </strong>
                  {supportingMoment && <span className="sr-only">{targetName}</span>}
                  <bdi className="home-prayer-summary-time">
                    {targetTime && formatPrayerTimeLabel(targetTime, language === "ar")}
                  </bdi>
                </div>
              </div>
              {countdown}
            </>
          )}
          {qibla}
          {compactMobile && location}
        </div>
        {(!compactMobile || refinedPhone) && disclosure}
      </div>
    </div>
  );
}

function formatDesktopPrayerDuration(minutes: number, language: AppLanguage) {
  if (minutes <= 0) return t(language, "prayerTracking.remainingUnderMinute");
  const unit = (value: number, name: "hour" | "minute") =>
    new Intl.NumberFormat(language, {
      style: "unit",
      unit: name,
      unitDisplay: "long",
      numberingSystem: language === "ar" ? "arab" : "latn",
    }).format(value);
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (!hours) return unit(remainder, "minute");
  if (!remainder) return unit(hours, "hour");
  return t(language, "prayerTracking.desktopDuration", {
    hours: unit(hours, "hour"),
    minutes: unit(remainder, "minute"),
  });
}

/** The tablet timer ticks locally while the Home minute clock owns prayer rollover. */
function LivePrayerCountdown({
  deadline,
  language,
  prayer,
}: {
  deadline: number;
  language: AppLanguage;
  prayer: string;
}) {
  const [remaining, setRemaining] = useState(() => Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));

  useEffect(() => {
    let timer: number | undefined;
    const tick = () => {
      if (document.hidden) return;
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds > 0) timer = window.setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    const resync = () => {
      window.clearTimeout(timer);
      tick();
    };
    resync();
    document.addEventListener("visibilitychange", resync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", resync);
    };
  }, [deadline]);

  const hours = String(Math.floor(remaining / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((remaining % 3600) / 60)).padStart(2, "0");
  const seconds = String(remaining % 60).padStart(2, "0");
  const display = formatNumerals(`${hours}:${minutes}:${seconds}`, language);
  return (
    <bdi
      id="home-prayer-countdown"
      role="timer"
      dir="ltr"
      className="home-prayer-summary-countdown home-prayer-live-countdown"
      aria-label={`${t(language, "prayerTracking.timeRemainingUntil", { prayer })}: ${display}`}
    >
      {display}
    </bdi>
  );
}

/** Presentation only. Dated calculation, recording and persistence stay upstream. */
export function HomePrayerOverview({
  models,
  language,
  dayKey,
  selectedPrayer,
  onOpen,
  onGlass = false,
  location,
  records = [],
  morningSchedule,
  showPrayerCards = true,
  countdownMatchesPrayer = true,
}: {
  models: readonly PrayerCardModel[];
  language: AppLanguage;
  dayKey: string;
  selectedPrayer: PrayerName | null;
  onOpen: (prayer: PrayerName) => void;
  onGlass?: boolean;
  location?: ReactNode;
  records?: readonly PrayerTrackingRecord[];
  morningSchedule?: { sunrise: string; duha?: string } | null;
  showPrayerCards?: boolean;
  countdownMatchesPrayer?: boolean;
}) {
  const individualCards = useMediaQuery("(min-width: 768px)");
  const glassClass = onGlass ? "hero-glass home-glass-surface" : "";
  const showCards = showPrayerCards !== false;
  return (
    <div
      className="home-prayer-overview-v2"
      data-grouped={!individualCards || undefined}
      data-on-glass={onGlass || undefined}
      data-testid="prayer-tracker-cards"
    >
      {showCards && (
        <div className="home-prayer-grid" data-testid="home-all-prayers-row">
          {models.map((model) => {
            const name = prayerDisplayName(model.prayer, language, dayKey);
            const Icon = PRAYER_ICON[model.prayer];
            const selected = selectedPrayer === model.prayer;
            const time = formatPrayerTimeLabel(model.time, language === "ar");
            const periodAt = time.lastIndexOf(" ");
            const unavailable = `home-prayer-unavailable-${model.prayer}`;
            const record = records.find((item) => item.dayKey === dayKey && item.prayer === model.prayer);
            const recorded = Boolean(trackedLocation(record));
            const statusId = `home-prayer-status-${model.prayer}`;
            const temporalLabel =
              model.state === "current"
                ? t(language, "prayerTracking.nowPill")
                : model.state === "next"
                  ? t(language, "prayerTracking.nextShort")
                  : model.state === "upcoming"
                    ? t(language, "prayerTracking.upcoming")
                    : "";
            const recordingLabel = recorded
              ? t(language, "home.prayerRecorded")
              : model.isRecordable
                ? t(language, "prayerTracking.notRecorded")
                : "";
            const statusLabel = [temporalLabel, recordingLabel].filter(Boolean).join(". ");
            return (
              <article
                key={model.prayer}
                data-testid={`prayer-card-${model.prayer}`}
                data-prayer={model.prayer}
                data-prayer-state={model.state}
                data-density="summary"
                data-selected={selected || undefined}
                data-recorded={recorded || undefined}
                className={`home-prayer-tile ${glassClass}`}
                aria-labelledby={`home-prayer-name-${model.prayer}`}
                aria-current={model.state === "current" ? "step" : undefined}
              >
                <button
                  type="button"
                  data-prayer-trigger={model.prayer}
                  disabled={!model.isOpenable}
                  aria-haspopup="dialog"
                  aria-label={t(language, "prayerTracking.openPrayer", { prayer: name })}
                  title={[name, time, statusLabel].filter(Boolean).join(" · ")}
                  aria-describedby={[
                    `prayer-summary-time-${model.prayer}`,
                    statusId,
                    !model.isOpenable && unavailable,
                    model.state === "next" && countdownMatchesPrayer && "home-prayer-countdown",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={(event) => {
                    event.currentTarget.focus({ preventScroll: true });
                    onOpen(model.prayer);
                  }}
                >
                  <Icon size={20} data-prayer-icon aria-hidden="true" />
                  <h3 id={`home-prayer-name-${model.prayer}`}>{name}</h3>
                  <bdi data-prayer-time id={`prayer-summary-time-${model.prayer}`}>
                    <span data-prayer-time-digits>{periodAt > 0 ? time.slice(0, periodAt) : time}</span>
                    {periodAt > 0 && (
                      <>
                        {" "}
                        <span className="home-prayer-period">{time.slice(periodAt + 1)}</span>
                      </>
                    )}
                  </bdi>
                  {recorded && (
                    <span
                      className="home-prayer-status-badge"
                      data-status={recorded ? "recorded" : "next"}
                      aria-hidden="true"
                    >
                      <span className="home-prayer-recorded" data-testid={`prayer-recorded-${model.prayer}`}>
                        <CheckCircle2 size={16} aria-hidden="true" />
                      </span>
                    </span>
                  )}
                  <span className="sr-only" id={statusId}>
                    {statusLabel}
                  </span>
                </button>
                {!model.isOpenable && (
                  <span id={unavailable} className="sr-only">
                    {t(language, "home.prayerUnavailable")}
                  </span>
                )}
              </article>
            );
          })}
        </div>
      )}
      {morningSchedule && (
        <div
          className={`home-morning-times ${glassClass}`}
          data-single-moment={morningSchedule.duha === undefined || undefined}
          data-testid="home-morning-times"
          role="group"
          aria-label={t(language, "home.morningTimes")}
        >
          <span>
            <span className="home-morning-times-label">
              <Sunrise size={17} aria-hidden="true" />
              {t(language, "notifications.shrouk")}
            </span>
            <bdi>{formatPrayerTimeLabel(morningSchedule.sunrise, language === "ar")}</bdi>
          </span>
          {morningSchedule.duha && (
            <span title={t(language, "home.duhaEstimateHint")}>
              <span className="home-morning-times-label">
                <Sun size={17} aria-hidden="true" />
                {t(language, "home.duhaStarts")}
              </span>
              <bdi>{formatPrayerTimeLabel(morningSchedule.duha, language === "ar")}</bdi>
              <span className="sr-only">{t(language, "home.duhaEstimateHint")}</span>
            </span>
          )}
        </div>
      )}
      {location && (
        <div className={`home-prayer-location ${onGlass ? "hero-glass home-glass-surface" : ""}`}>{location}</div>
      )}
    </div>
  );
}
