import { LocalNotifications } from "@capacitor/local-notifications";
import { isNativeAndroid } from "./platform";
import type { NativeReminder } from "./reminderPlan";
import { parseHash } from "../routing";
import { decorateNativeReminders } from "./notificationPresentation";
import { reminderAudioFile } from "../reminderAudio";

let permission: NotificationPermission = "default";
export const nativeNotificationPermission = () => permission;

let exactAlarmPermission: NotificationPermission = "default";
export const nativeExactAlarmPermission = () => exactAlarmPermission;

export async function refreshNativeNotificationPermission(request = false): Promise<NotificationPermission> {
  const result = await (request ? LocalNotifications.requestPermissions() : LocalNotifications.checkPermissions());
  const next = result.display === "granted" ? "granted" : result.display === "denied" ? "denied" : "default";
  if (next !== permission) {
    permission = next;
    window.dispatchEvent(new Event("azkar-notification-permission"));
  }
  return permission;
}

export async function refreshNativeExactAlarmPermission(request = false): Promise<NotificationPermission> {
  const result = await (request
    ? LocalNotifications.changeExactNotificationSetting()
    : LocalNotifications.checkExactNotificationSetting());
  const next = result.exact_alarm === "granted" ? "granted" : result.exact_alarm === "denied" ? "denied" : "default";
  if (next !== exactAlarmPermission) {
    exactAlarmPermission = next;
    window.dispatchEvent(new Event("azkar-exact-alarm-permission"));
  }
  return exactAlarmPermission;
}

let queue = Promise.resolve();
let revision = 0;
let queueFailed = false;
let rebuildRequested = false;

function isOwnedReminder({ id, extra }: { id: number; extra?: { azkarappReminder?: boolean } }) {
  return (id >= 10_000 && id < 20_000) || extra?.azkarappReminder === true;
}

export async function inspectNativeReminderQueue() {
  const pending = await LocalNotifications.getPending();
  return { failed: queueFailed, count: pending.notifications.filter(({ id }) => id >= 10_000 && id < 20_000).length };
}
export function replaceNativeReminders(plan: NativeReminder[], rebuild = false): Promise<void> {
  const current = ++revision;
  rebuildRequested ||= rebuild;
  queue = queue
    .catch(() => {})
    .then(async () => {
      if (!isNativeAndroid() || current !== revision) return;
      const [pending, permission, exact] = await Promise.all([
        LocalNotifications.getPending(),
        refreshNativeNotificationPermission(),
        refreshNativeExactAlarmPermission(),
      ]);
      if (current !== revision) return;

      const now = Date.now();
      const wanted = new Map(
        (permission === "granted" ? plan : []).filter(({ at }) => at > now).map((entry) => [entry.id, entry]),
      );
      const owned = pending.notifications.filter(isOwnedReminder);
      const previous = new Map(owned.map((entry) => [entry.id, entry]));
      const removed = owned.filter(({ id }) => !wanted.has(id));
      if (removed.length) await LocalNotifications.cancel({ notifications: removed.map(({ id }) => ({ id })) });
      if (current !== revision) return;

      // Android replaces a scheduled notification with the same ID. Retain
      // identical alarms, especially those close to their delivery time.
      const changed = [...wanted.values()].filter(({ id, at, route, title, body, audio, leadMinutes, language }) => {
        if (at <= Date.now()) return false;
        const saved = previous.get(id);
        return (
          rebuildRequested ||
          saved?.title !== title ||
          saved?.body !== body ||
          saved.extra?.route !== route ||
          saved.extra?.azkarappAt !== at ||
          saved.extra?.azkarappExact !== exact ||
          saved.extra?.azkarappAudio !== audio ||
          saved.extra?.azkarappLead !== leadMinutes ||
          saved.extra?.azkarLanguage !== language
        );
      });
      if (changed.length) {
        const channelIds = new Set(
          changed.map(({ audio = "silent", language = "en", leadMinutes = 0 }) =>
            audio === "spoken"
              ? `azkar-prayer-${language}-${leadMinutes === 0 ? "now" : "soon"}-v1`
              : `azkar-reminder-${audio}-v1`,
          ),
        );
        for (const id of channelIds) {
          const match = /^azkar-prayer-(ar|en)-(now|soon)-v1$/.exec(id);
          await LocalNotifications.createChannel({
            id,
            name: match
              ? `Spoken prayer reminders (${match[1]}, ${match[2]})`
              : id.includes("chime")
                ? "Reminder chime"
                : "Silent reminders",
            importance: 3,
            ...(match
              ? { sound: reminderAudioFile(match[1] as "ar" | "en", match[2] === "now" ? 0 : 15) }
              : id.includes("chime")
                ? { sound: "reminder_chime.wav" }
                : {}),
          });
        }
      }
      if (changed.length)
        await LocalNotifications.schedule({
          notifications: changed.map(({ at, route, language = "en", audio = "silent", leadMinutes = 0, ...entry }) => ({
            ...entry,
            channelId:
              audio === "spoken"
                ? `azkar-prayer-${language}-${leadMinutes === 0 ? "now" : "soon"}-v1`
                : `azkar-reminder-${audio}-v1`,
            largeBody: entry.body,
            schedule: { at: new Date(at), allowWhileIdle: true },
            extra: {
              route,
              azkarappAt: at,
              azkarappExact: exact,
              azkarLanguage: language,
              azkarappAudio: audio,
              azkarappLead: leadMinutes,
            },
          })),
        });
      await decorateNativeReminders([...wanted.keys()]);
      if (current === revision) rebuildRequested = false;
      queueFailed = false;
      window.dispatchEvent(new Event("azkar-reminder-queue"));
    })
    .catch((error) => {
      queueFailed = true;
      window.dispatchEvent(new Event("azkar-reminder-queue"));
      throw error;
    });
  return queue;
}

export async function initializeNativeNotifications() {
  if (!isNativeAndroid()) return;
  await LocalNotifications.addListener("localNotificationActionPerformed", ({ notification }) => {
    const route: unknown = notification.extra?.route;
    if (typeof route === "string" && parseHash(route)) window.location.hash = route;
  });
  await refreshNativeNotificationPermission();
  await refreshNativeExactAlarmPermission();
}
