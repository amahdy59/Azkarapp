import { reminderOccurrences } from "../../reminderOccurrences";
import { useNotificationReadiness } from "../../hooks/useNotificationReadiness";
import { NotificationUpcoming } from "../../components/NotificationUpcoming";
import type { DailyCollectionCompletion } from "../../types";
import { displayLocationName } from "../../content/prayerLocations";
import { DEFAULT_LOCATION } from "../../content/prayerCalculation";
import type { LocationSettings } from "../../types";
import { isNativeAndroid } from "../../native/platform";
import { CONTEXT_REMINDER_KINDS, recommendedReminders } from "../../contextReminders";
import { refreshNativeNotificationPermission } from "../../native/reminders";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  readNotificationPermission,
  requestNotificationPermission,
  showBrowserNotification,
  type BrowserNotificationPermission,
} from "../../notifications";
import { ToggleTrack } from "../../components/SettingsRow";
import { ReminderTimePicker } from "../../components/ReminderTimePicker";
import { Button } from "../../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Bell, CheckCircle2, ChevronDown, Clock } from "../../components/icons";
import { t } from "../../i18n";
import { formatNumerals } from "../../formatting";
import { playReminderAudio } from "../../reminderAudio";

import type { AppLanguage, PrayerName, PrayerReminderLeadMinutes, ReminderSettings } from "../../types";
import { SubHeader } from "./SettingsPrimitives";

const EMPTY_COMPLETIONS: DailyCollectionCompletion[] = [];

type ReminderKind = "morning" | "evening" | "before_sleep" | "after_prayer";

function permissionCopy(permission: BrowserNotificationPermission, language: AppLanguage) {
  switch (permission) {
    case "granted":
      return t(language, "notifications.permissionGranted");
    case "denied":
      return t(language, "notifications.permissionDenied");
    case "unsupported":
      return t(language, "notifications.permissionUnsupported");
    default:
      return t(language, "notifications.permissionDefault");
  }
}

function ReminderScheduleRow({
  kind,
  language,
  schedule,
  onToggle,
  onTimeChange,
  busy,
}: {
  kind: ReminderKind;
  language: AppLanguage;
  schedule: ReminderSettings[ReminderKind];
  onToggle: () => void;
  onTimeChange: (time: string) => void;
  busy: boolean;
}) {
  const label = t(language, `notifications.${kind}`);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border/40 p-4 last:border-b-0">
      <div className="flex min-w-0 flex-[1_1_15rem] items-center gap-3">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
          aria-hidden="true"
        >
          <Bell size={19} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-subtitle font-bold text-foreground">{label}</span>
          <span className="mt-0.5 block text-label text-muted-foreground">
            {schedule.enabled ? t(language, "notifications.enabled") : t(language, "notifications.disabled")}
          </span>
        </span>
        <button
          type="button"
          role="switch"
          aria-label={label}
          aria-checked={schedule.enabled}
          disabled={busy}
          onClick={onToggle}
          className="flex h-11 w-12 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring"
        >
          <ToggleTrack checked={schedule.enabled} />
        </button>
      </div>
      <div className="min-w-0 flex-[1_1_9rem]">
        <ReminderTimePicker
          language={language}
          label={label}
          value={schedule.time}
          disabled={!schedule.enabled}
          onChange={onTimeChange}
        />
      </div>
    </div>
  );
}

export function NotificationsPanel({
  language,
  reminders,
  onRemindersChange,
  onBack,
  locationSettings,
  onOpenLocation,
  dailyCompletions = EMPTY_COMPLETIONS,
  progressDayStartHour = 4,
  hijriDateOffset = 0,
  localSaveStatus,
  onRetrySave,
}: {
  localSaveStatus?: "pending" | "saved" | "error";
  onRetrySave?: () => void;
  dailyCompletions?: DailyCollectionCompletion[];
  progressDayStartHour?: number;
  hijriDateOffset?: number;
  locationSettings?: LocationSettings;
  onOpenLocation?: () => void;
  language: AppLanguage;
  reminders: ReminderSettings;
  onRemindersChange: (value: ReminderSettings) => void;
  onBack: () => void;
}) {
  const latestReminders = useRef(reminders);
  latestReminders.current = reminders;
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") setNow(new Date());
    };
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const timeZone = locationSettings?.timeZone || DEFAULT_LOCATION.timeZone;
  const upcoming = useMemo(
    () =>
      reminderOccurrences(
        reminders,
        dailyCompletions,
        locationSettings,
        progressDayStartHour,
        now,
        7,
        hijriDateOffset,
      ).filter((event) => event.at > now.getTime()),
    [reminders, dailyCompletions, locationSettings, progressDayStartHour, now, hijriDateOffset],
  );
  const nativeReady = useNotificationReadiness();
  const isArabic = language === "ar";
  const [permission, setPermission] = useState<BrowserNotificationPermission>(readNotificationPermission);
  const [isRequesting, setIsRequesting] = useState(false);
  const [hasRequestError, setHasRequestError] = useState(false);
  const [permissionAttemptBlocked, setPermissionAttemptBlocked] = useState(false);
  const [testStatus, setTestStatus] = useState<string | null>(null);
  const [prayerExpanded, setPrayerExpanded] = useState(false);
  const [audioPreviewFailed, setAudioPreviewFailed] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const testPending = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const refreshPermission = () => {
      if (document.visibilityState !== "visible") return;
      if (isNativeAndroid())
        void refreshNativeNotificationPermission()
          .then(setPermission)
          .catch(() => setHasRequestError(true));
      else setPermission(readNotificationPermission());
      setPermissionAttemptBlocked(false);
      setHasRequestError(false);
    };
    refreshPermission();
    const nativePermissionChanged = () => setPermission(readNotificationPermission());
    window.addEventListener("azkar-notification-permission", nativePermissionChanged);
    window.addEventListener("focus", refreshPermission);
    document.addEventListener("visibilitychange", refreshPermission);
    return () => {
      mounted.current = false;
      window.removeEventListener("azkar-notification-permission", nativePermissionChanged);
      window.removeEventListener("focus", refreshPermission);
      document.removeEventListener("visibilitychange", refreshPermission);
    };
  }, []);

  const requestPermission = async () => {
    if (!isNativeAndroid() && !("Notification" in window)) {
      setPermission("unsupported");
      return "unsupported" as const;
    }

    try {
      setHasRequestError(false);
      setPermissionAttemptBlocked(false);
      setIsRequesting(true);
      const next = await requestNotificationPermission();
      setPermission(next);
      setPermissionAttemptBlocked(next !== "granted");
      return next;
    } catch {
      setHasRequestError(true);
      return permission;
    } finally {
      setIsRequesting(false);
    }
  };

  const sendTestNotification = async () => {
    if (testPending.current) return;
    testPending.current = true;
    setIsTesting(true);
    setTestStatus(null);
    try {
      const options: NotificationOptions = {
        body: t(language, "notifications.testBody"),
        icon: `${window.location.origin}${import.meta.env.BASE_URL}192.png`,
        badge: `${window.location.origin}${import.meta.env.BASE_URL}192.png`,
        tag: "azkar-test",
        data: { url: `${import.meta.env.BASE_URL}#/settings/notifications` },
      };
      const sent = await showBrowserNotification(
        t(language, "notifications.testTitle"),
        options,
        () => mounted.current,
      );
      if (mounted.current) {
        setPermission(readNotificationPermission());
        setTestStatus(t(language, sent ? "notifications.testSent" : "notifications.testFailed"));
      }
    } finally {
      testPending.current = false;
      if (mounted.current) setIsTesting(false);
    }
  };

  const updateSchedule = (kind: ReminderKind, update: Partial<ReminderSettings[ReminderKind]>) => {
    onRemindersChange({
      ...latestReminders.current,
      [kind]: { ...latestReminders.current[kind], ...update },
    });
  };

  const toggleSchedule = async (kind: ReminderKind) => {
    const enabling = !reminders[kind].enabled;
    const effectivePermission = enabling && permission === "default" ? await requestPermission() : permission;
    if (enabling && effectivePermission !== "granted") {
      setPermissionAttemptBlocked(true);
      return;
    }
    if (mounted.current) updateSchedule(kind, { enabled: enabling });
  };

  const togglePrayerReminder = async () => {
    const enabling = !reminders.prayer.enabled;
    const effectivePermission = enabling && permission === "default" ? await requestPermission() : permission;
    if (enabling && effectivePermission !== "granted") {
      setPermissionAttemptBlocked(true);
      return;
    }
    if (mounted.current)
      onRemindersChange({
        ...latestReminders.current,
        prayer: { ...latestReminders.current.prayer, enabled: enabling },
      });
  };

  const anyReminderEnabled =
    reminders.prayer.enabled ||
    reminders.morning.enabled ||
    reminders.evening.enabled ||
    reminders.before_sleep.enabled ||
    reminders.after_prayer.enabled ||
    CONTEXT_REMINDER_KINDS.some((kind) => reminders[kind]?.enabled);

  const allSelected =
    reminders.prayer.enabled &&
    (reminders.prayer.prayers ?? ["fajr", "dhuhr", "asr", "maghrib", "isha"]).length === 5 &&
    (["morning", "evening", "before_sleep", "after_prayer"] as const).every((kind) => reminders[kind].enabled) &&
    CONTEXT_REMINDER_KINDS.every((kind) => reminders[kind]?.enabled);
  const selectAll = async () => {
    if (!allSelected && (permission === "default" ? await requestPermission() : permission) !== "granted") {
      setPermissionAttemptBlocked(true);
      return;
    }
    if (!mounted.current) return;
    const current = latestReminders.current;
    if (!allSelected) onRemindersChange(recommendedReminders(current));
    else
      onRemindersChange({
        ...current,
        prayer: { ...current.prayer, enabled: false },
        morning: { ...current.morning, enabled: false },
        evening: { ...current.evening, enabled: false },
        before_sleep: { ...current.before_sleep, enabled: false },
        after_prayer: { ...current.after_prayer, enabled: false },
        ...Object.fromEntries(CONTEXT_REMINDER_KINDS.map((kind) => [kind, { enabled: false }])),
      });
  };
  const prayerSummary = [
    t(language, "notifications.selectedPrayerCount", {
      count: formatNumerals(reminders.prayer.prayers?.length ?? 5, language),
    }),
    reminders.prayer.leadMinutes === 0
      ? t(language, "notifications.atPrayerTime")
      : t(language, "notifications.minutesBefore", { minutes: formatNumerals(reminders.prayer.leadMinutes, language) }),
    t(
      language,
      reminders.audio === "spoken"
        ? "notifications.prayerAudioSpoken"
        : reminders.audio === "chime"
          ? "notifications.prayerAudioChime"
          : "notifications.prayerAudioSilent",
    ),
  ].join(" · ");

  const nativeQueueEmpty = nativeReady.status === "ready" && nativeReady.count === 0 && upcoming.length > 0;
  const nativeQueueNeedsRetry = nativeReady.status === "error" || nativeQueueEmpty;

  return (
    <div className="notification-settings slide-in-from-right flex h-full flex-col bg-background/50 backdrop-blur-md">
      <SubHeader title={t(language, "notifications.title")} onBack={onBack} language={language} />
      <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-8 pt-3">
        <section
          className="rounded-3xl border border-border/40 bg-card p-5 shadow-raised"
          data-material-card="dense"
          aria-labelledby="notification-permission"
        >
          <dl className="space-y-3 text-sm" data-testid="reminder-readiness">
            <div>
              <dt className="flex items-center gap-2 font-semibold text-muted-foreground">
                <Clock size={19} className="shrink-0 text-primary" aria-hidden="true" />
                {t(language, "readiness.next")}
              </dt>
              <dd className="mt-1">
                <NotificationUpcoming events={upcoming} language={language} timeZone={timeZone!} />
              </dd>
            </div>
            <div>
              <dt className="sr-only">{t(language, "readiness.location")}</dt>
              <dd className="text-label text-muted-foreground [overflow-wrap:anywhere]">
                {onOpenLocation ? (
                  <button
                    type="button"
                    onClick={onOpenLocation}
                    aria-label={t(language, "readiness.changeLocation")}
                    className="flex min-h-11 max-w-full flex-wrap items-center gap-2 rounded-lg text-start underline decoration-border underline-offset-4 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                  >
                    {displayLocationName(locationSettings, language)} · <bdi>{timeZone}</bdi>
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                ) : (
                  <>
                    {displayLocationName(locationSettings, language)} · <bdi>{timeZone}</bdi>
                  </>
                )}
              </dd>
            </div>
          </dl>

          <details
            className="mt-3 border-t border-border/60 pt-2"
            data-testid="notification-permission-details"
            open={permission === "granted" ? undefined : true}
          >
            <summary className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
              {permission === "granted" ? (
                <CheckCircle2 size={22} className="shrink-0 text-primary" />
              ) : (
                <Bell size={22} className="shrink-0 text-primary" />
              )}
              <h2 id="notification-permission" className="min-w-0 flex-1 text-sm font-semibold">
                {permissionCopy(permission, language)}
                {permission === "granted" &&
                  isNativeAndroid() &&
                  nativeReady.status !== "checking" &&
                  (nativeQueueNeedsRetry || nativeReady.exact !== "granted") && (
                    <span className="mt-1 block font-normal text-muted-foreground">
                      {t(language, "notifications.androidNeedsReview")}
                    </span>
                  )}
              </h2>
              <ChevronDown size={16} className="shrink-0" aria-hidden="true" />
            </summary>
            {permission === "granted" && (
              <Button
                type="button"
                variant="outline"
                className="mt-4 w-full"
                disabled={isTesting}
                onClick={() => void sendTestNotification()}
              >
                {t(language, isTesting ? "notifications.testSending" : "notifications.testNotification")}
              </Button>
            )}
            {testStatus && (
              <p className="mt-2 text-label text-muted-foreground" role="status">
                {testStatus}
              </p>
            )}
            {permission === "default" && (
              <Button
                type="button"
                onClick={() => void requestPermission()}
                disabled={isRequesting}
                className="mt-4 w-full"
              >
                {isRequesting
                  ? t(language, "notifications.requestingPermission")
                  : t(language, "notifications.requestPermission")}
              </Button>
            )}

            {hasRequestError && (
              <p className="mt-3 text-sm text-destructive" role="alert">
                {t(language, "notifications.permissionError")}
              </p>
            )}
            {(permission === "denied" || permission === "unsupported") && (
              <p className="mt-3 rounded-xl bg-muted px-3 py-2 text-label leading-5 text-foreground">
                {t(
                  language,
                  isNativeAndroid()
                    ? "notifications.nativePermissionBlockedAction"
                    : "notifications.permissionBlockedAction",
                )}
              </p>
            )}
            {permissionAttemptBlocked && (
              <p className="mt-3 text-sm font-semibold text-destructive" role="alert">
                {t(language, "notifications.permissionRequired")}
              </p>
            )}
            {isNativeAndroid() && (
              <div className="mt-3 space-y-2 text-sm" data-testid="native-reminder-readiness">
                <p role="status">
                  {t(
                    language,
                    nativeReady.status === "error"
                      ? "notifications.queueError"
                      : nativeReady.status === "checking"
                        ? "common.loading"
                        : "notifications.queueCount",
                    { count: formatNumerals(nativeReady.count, language) },
                  )}
                </p>
                {nativeReady.status !== "checking" && (
                  <p>
                    {t(
                      language,
                      nativeReady.exact === "granted" ? "notifications.exactGranted" : "notifications.exactNeeded",
                    )}
                  </p>
                )}
                {nativeReady.status !== "checking" && nativeReady.exact !== "granted" && (
                  <Button variant="outline" onClick={() => void nativeReady.refresh(true)}>
                    {t(language, "notifications.allowExact")}
                  </Button>
                )}
                {nativeQueueNeedsRetry && permission === "granted" && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      window.dispatchEvent(new Event("azkar-retry-native-reminders"));
                      void nativeReady.refresh();
                    }}
                  >
                    {t(language, "mushaf.retry")}
                  </Button>
                )}
              </div>
            )}
            <p className="mt-3 text-label text-muted-foreground">
              {t(language, isNativeAndroid() ? "readiness.native" : "readiness.browser")}
            </p>
          </details>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h2 className="text-title font-bold">{t(language, "notifications.remindersHeading")}</h2>
            {allSelected && (
              <p className="text-label text-muted-foreground">{t(language, "notifications.allSelected")}</p>
            )}
          </div>
          <Button variant="outline" disabled={isRequesting} onClick={() => void selectAll()}>
            {t(language, allSelected ? "notifications.deselectAll" : "notifications.selectAll")}
          </Button>
        </div>
        <section
          className="rounded-3xl border border-border/40 bg-card p-5 shadow-raised"
          data-material-card="dense"
          aria-labelledby="prayer-reminders-title"
        >
          <div className="flex items-center gap-3">
            <span
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
              aria-hidden="true"
            >
              <Bell size={21} />
            </span>
            <span className="min-w-0 flex-1 text-start">
              <h2 id="prayer-reminders-title" className="text-title font-bold text-foreground">
                {t(language, "notifications.prayerReminders")}
              </h2>
              <p className="mt-1 text-label font-normal text-muted-foreground">{prayerSummary}</p>
            </span>
            <button
              type="button"
              role="switch"
              aria-label={t(language, "notifications.prayerReminders")}
              aria-checked={reminders.prayer.enabled}
              disabled={isRequesting}
              onClick={() => void togglePrayerReminder()}
              className="flex h-11 w-12 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring"
            >
              <ToggleTrack checked={reminders.prayer.enabled} />
            </button>
          </div>

          <button
            type="button"
            aria-expanded={prayerExpanded}
            aria-controls="prayer-customization"
            className="mt-2 flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            onClick={() => setPrayerExpanded((value) => !value)}
          >
            {t(language, prayerExpanded ? "notifications.closeCustomization" : "notifications.customize")}
            <ChevronDown size={16} aria-hidden="true" className={prayerExpanded ? "rotate-180" : ""} />
          </button>
          <div id="prayer-customization" hidden={!prayerExpanded}>
            <fieldset className="mt-4 space-y-2">
              <legend className="text-label font-bold text-foreground">
                {t(language, "notifications.prayerSelection")}
              </legend>
              <div className="notification-prayer-options grid gap-2">
                {(["fajr", "dhuhr", "asr", "maghrib", "isha"] as const).map((prayer: PrayerName) => {
                  const selected = reminders.prayer.prayers?.includes(prayer) ?? true;
                  return (
                    <label
                      key={prayer}
                      className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold ${selected ? "border-primary/60 bg-primary/10" : "border-border/50"}`}
                    >
                      <input
                        type="checkbox"
                        disabled={!reminders.prayer.enabled}
                        checked={selected}
                        onChange={() =>
                          onRemindersChange({
                            ...reminders,
                            prayer: {
                              ...reminders.prayer,
                              prayers: selected
                                ? (reminders.prayer.prayers ?? ["fajr", "dhuhr", "asr", "maghrib", "isha"]).filter(
                                    (item) => item !== prayer,
                                  )
                                : [...(reminders.prayer.prayers ?? []), prayer],
                            },
                          })
                        }
                        className="size-4 accent-primary"
                      />
                      {t(language, `notifications.${prayer}`)}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className="mt-4 flex flex-col gap-1.5 text-label font-bold text-foreground">
              <span id="prayer-reminder-lead-label">{t(language, "notifications.prayerReminderLead")}</span>
              <Select
                value={String(reminders.prayer.leadMinutes)}
                disabled={!reminders.prayer.enabled}
                onValueChange={(value) =>
                  onRemindersChange({
                    ...reminders,
                    prayer: {
                      ...reminders.prayer,
                      leadMinutes: Number(value) as PrayerReminderLeadMinutes,
                    },
                  })
                }
                dir={isArabic ? "rtl" : "ltr"}
              >
                <SelectTrigger
                  id="prayer-reminder-lead"
                  aria-labelledby="prayer-reminder-lead-label"
                  className="font-semibold"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[0, 5, 10, 15, 20, 30].map((minutes) => (
                    <SelectItem key={minutes} value={String(minutes)}>
                      {minutes === 0
                        ? t(language, "notifications.atPrayerTime")
                        : t(language, "notifications.minutesBefore", { minutes: formatNumerals(minutes, language) })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <fieldset className="mt-4 border-t border-border/50 pt-4">
              <legend className="text-sm font-bold">{t(language, "notifications.prayerAudioTitle")}</legend>
              <p className="mt-1 text-label text-muted-foreground">{t(language, "notifications.prayerAudioHint")}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {(["silent", "chime", "spoken"] as const).map((mode) => (
                  <label
                    key={mode}
                    className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-label font-semibold ${(reminders.audio ?? "silent") === mode ? "border-primary/60 bg-primary/10" : "border-border/50"}`}
                  >
                    <input
                      type="radio"
                      name="prayer-reminder-audio"
                      value={mode}
                      checked={(reminders.audio ?? "silent") === mode}
                      onChange={() => onRemindersChange({ ...reminders, audio: mode })}
                    />
                    {t(
                      language,
                      mode === "silent"
                        ? "notifications.prayerAudioSilent"
                        : mode === "chime"
                          ? "notifications.prayerAudioChime"
                          : "notifications.prayerAudioSpoken",
                    )}
                  </label>
                ))}
              </div>
              {(reminders.audio ?? "silent") !== "silent" && (
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3 w-full"
                  onClick={() =>
                    void playReminderAudio(language, reminders.prayer.leadMinutes, reminders.audio ?? "silent").then(
                      (played) => setAudioPreviewFailed(!played),
                    )
                  }
                >
                  {t(language, "notifications.prayerAudioPreview")}
                </Button>
              )}
              {audioPreviewFailed && (
                <p className="mt-2 text-label text-destructive" role="status">
                  {t(language, "notifications.prayerAudioPreviewFailed")}
                </p>
              )}
            </fieldset>

            {reminders.prayer.enabled && reminders.prayer.prayers?.length === 0 && (
              <p className="mt-3 text-sm text-destructive" role="status">
                {t(language, "notifications.choosePrayer")}
              </p>
            )}
            <p className="mt-3 text-label text-muted-foreground">{t(language, "notifications.locationClock")}</p>
          </div>
        </section>

        <section aria-labelledby="gentle-reminders-title">
          <div className="mb-3 px-1">
            <h2 id="gentle-reminders-title" className="text-title font-bold text-foreground">
              {t(language, "notifications.scheduleTitle")}
            </h2>
            <p className="mt-1 text-label text-muted-foreground">{t(language, "notifications.deviceClock")}</p>
          </div>
          <div
            className="overflow-hidden rounded-3xl border border-border/40 bg-card shadow-raised"
            data-material-card="dense"
          >
            {(["morning", "evening", "before_sleep", "after_prayer"] as const).map((kind) => (
              <ReminderScheduleRow
                key={kind}
                kind={kind}
                language={language}
                schedule={reminders[kind]}
                busy={isRequesting}
                onToggle={() => void toggleSchedule(kind)}
                onTimeChange={(time) => updateSchedule(kind, { time })}
              />
            ))}
          </div>
          <label
            htmlFor="only-when-incomplete"
            className="mt-3 flex min-h-11 cursor-pointer items-start gap-3 rounded-3xl border border-border/40 bg-card p-4 text-start shadow-raised focus-within:ring-[3px] focus-within:ring-ring"
          >
            <input
              id="only-when-incomplete"
              type="checkbox"
              aria-label={t(language, "notifications.onlyIfIncomplete")}
              checked={reminders.onlyWhenIncomplete}
              onChange={(event) => onRemindersChange({ ...reminders, onlyWhenIncomplete: event.target.checked })}
              className="mt-0.5 size-5 accent-primary"
            />
            <span>
              <span className="block text-sm font-bold text-foreground">
                {t(language, "notifications.onlyIfIncomplete")}
              </span>
              <span className="mt-1 block text-label leading-5 text-muted-foreground">
                {t(language, "notifications.onlyIfIncompleteHint")}
              </span>
            </span>
          </label>
          {anyReminderEnabled && permission === "granted" && (
            <p className="mt-3 rounded-xl bg-primary/10 px-4 py-3 text-label leading-5 text-foreground" role="status">
              {t(language, isNativeAndroid() ? "notifications.nativeActiveNotice" : "notifications.activeNotice")}
            </p>
          )}
        </section>
        <section
          className="rounded-3xl border border-border/40 bg-card p-4"
          aria-label={t(language, "notifications.specialReminders")}
        >
          <h2 className="mb-2 text-title font-bold">{t(language, "notifications.specialReminders")}</h2>
          {CONTEXT_REMINDER_KINDS.map((kind) => (
            <div key={kind} className="flex items-center gap-3 border-b border-border/40 py-3 last:border-b-0">
              <div className="min-w-0 flex-1">
                <p className="font-bold">{t(language, `notifications.${kind}`)}</p>
                <p className="text-sm text-muted-foreground">
                  {t(language, kind === "beforeFajrDua" ? "notifications.overnightHelp" : `notifications.${kind}Help`)}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-label={t(language, `notifications.${kind}`)}
                aria-checked={reminders[kind]?.enabled === true}
                disabled={isRequesting}
                className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring"
                onClick={async () => {
                  const enabling = !reminders[kind]?.enabled;
                  if (enabling && (permission === "default" ? await requestPermission() : permission) !== "granted") {
                    setPermissionAttemptBlocked(true);
                    return;
                  }
                  if (mounted.current) onRemindersChange({ ...latestReminders.current, [kind]: { enabled: enabling } });
                }}
              >
                <ToggleTrack checked={reminders[kind]?.enabled === true} />
              </button>
            </div>
          ))}
        </section>
        {localSaveStatus && (
          <div role="status" className="text-sm text-muted-foreground">
            {t(
              language,
              localSaveStatus === "saved"
                ? "notifications.saved"
                : localSaveStatus === "pending"
                  ? "notifications.saving"
                  : "notifications.saveError",
            )}
            {localSaveStatus === "error" && onRetrySave && (
              <Button variant="outline" onClick={onRetrySave}>
                {t(language, "mushaf.retry")}
              </Button>
            )}
          </div>
        )}
        <details className="group border-t border-border/40">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between rounded-lg text-sm font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring">
            {t(language, "settings.moreDetails")}
            <ChevronDown size={16} aria-hidden="true" className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-2 pb-2 text-label text-muted-foreground">
            <p>
              {t(
                language,
                isNativeAndroid() ? "notifications.nativeAvailabilityBody" : "notifications.availabilityBody",
              )}
            </p>
            <p>{t(language, "readiness.testHelp")}</p>
          </div>
        </details>
      </div>
    </div>
  );
}
