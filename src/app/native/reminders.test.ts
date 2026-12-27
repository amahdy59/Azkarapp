import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  nativeExactAlarmPermission,
  nativeNotificationPermission,
  refreshNativeExactAlarmPermission,
  refreshNativeNotificationPermission,
  replaceNativeReminders,
} from "./reminders";

const notifications = vi.hoisted(() => ({
  checkPermissions: vi.fn(),
  requestPermissions: vi.fn(),
  checkExactNotificationSetting: vi.fn(),
  changeExactNotificationSetting: vi.fn(),
  getPending: vi.fn(),
  cancel: vi.fn(),
  schedule: vi.fn(),
  createChannel: vi.fn(),
  addListener: vi.fn(),
}));
vi.mock("@capacitor/local-notifications", () => ({ LocalNotifications: notifications }));
vi.mock("./platform", () => ({ isNativeAndroid: () => true }));

beforeEach(() => {
  vi.resetAllMocks();
  window.localStorage.removeItem("azkarapp.native-notification-permission-requested.v1");
  window.localStorage.removeItem("azkarapp.native-exact-alarm-permission-requested.v1");
  notifications.checkPermissions.mockResolvedValue({ display: "granted" });
  notifications.requestPermissions.mockResolvedValue({ display: "denied" });
  notifications.checkExactNotificationSetting.mockResolvedValue({ exact_alarm: "granted" });
  notifications.changeExactNotificationSetting.mockResolvedValue({ exact_alarm: "granted" });
  notifications.getPending.mockResolvedValue({ notifications: [{ id: 9999 }, { id: 10_001 }] });
  notifications.cancel.mockResolvedValue(undefined);
  notifications.schedule.mockResolvedValue(undefined);
  notifications.createChannel.mockResolvedValue(undefined);
  notifications.addListener.mockResolvedValue({ remove: vi.fn() });
});

describe("native reminder queue", () => {
  it("requests permissions only through the explicit request boundary", async () => {
    expect(await refreshNativeNotificationPermission()).toBe("granted");
    expect(notifications.requestPermissions).not.toHaveBeenCalled();
    expect(await refreshNativeNotificationPermission(true)).toBe("denied");
    expect(nativeNotificationPermission()).toBe("denied");
  });

  it("checks permissions on launch without opening system prompts", async () => {
    const { initializeNativeNotifications } = await import("./reminders");
    await initializeNativeNotifications();
    expect(notifications.requestPermissions).not.toHaveBeenCalled();
    expect(notifications.changeExactNotificationSetting).not.toHaveBeenCalled();
    expect(notifications.checkPermissions).toHaveBeenCalled();
    expect(notifications.checkExactNotificationSetting).toHaveBeenCalled();
  });

  it("requests exact-alarm access only through the explicit request boundary", async () => {
    expect(await refreshNativeExactAlarmPermission()).toBe("granted");
    expect(notifications.changeExactNotificationSetting).not.toHaveBeenCalled();
    expect(await refreshNativeExactAlarmPermission(true)).toBe("granted");
    expect(nativeExactAlarmPermission()).toBe("granted");

    expect(notifications.changeExactNotificationSetting).toHaveBeenCalledOnce();
  });

  it("replaces only owned pending alarms and retains internal click routes", async () => {
    const reminder = {
      id: 10_000,
      title: "Fajr",
      body: "Reminder",
      at: Date.now() + 60_000,
      route: "#/azkar/after-prayer",
    };
    await replaceNativeReminders([reminder]);
    expect(notifications.cancel).toHaveBeenCalledWith({ notifications: [{ id: 10_001 }] });
    expect(notifications.schedule).toHaveBeenCalledWith({
      notifications: [
        expect.objectContaining({
          id: 10_000,
          title: "Fajr",
          body: "Reminder",
          largeBody: "Reminder",
          channelId: "azkar-reminder-silent-v1",
          schedule: { at: new Date(reminder.at), allowWhileIdle: true },
          extra: expect.objectContaining({
            route: reminder.route,
            azkarappAt: reminder.at,
            azkarappExact: "granted",
            azkarLanguage: "en",
          }),
        }),
      ],
    });
    await replaceNativeReminders([]);
    expect(notifications.schedule).toHaveBeenCalledTimes(1);
  });
  it("routes spoken prayer reminders to the selected language and timing channel", async () => {
    const reminder = {
      id: 10_000,
      title: "Fajr",
      body: "Reminder",
      at: Date.now() + 60_000,
      route: "#/prayer/fajr",
      language: "ar" as const,
      audio: "spoken" as const,
      leadMinutes: 15,
    };
    await replaceNativeReminders([reminder]);
    expect(notifications.createChannel).toHaveBeenCalledWith(
      expect.objectContaining({ id: "azkar-prayer-ar-soon-v1", sound: "prayer_soon_ar.mp3" }),
    );
    expect(notifications.schedule).toHaveBeenCalledWith({
      notifications: [expect.objectContaining({ channelId: "azkar-prayer-ar-soon-v1" })],
    });
  });
  it("retains unchanged alarms and updates changed time, wording, route or exact access", async () => {
    const reminder = {
      id: 10_000,
      title: "Fajr",
      body: "Reminder",
      at: Date.now() + 60_000,
      route: "#/prayer/fajr",
    };
    notifications.getPending.mockResolvedValue({
      notifications: [
        {
          ...reminder,
          extra: {
            route: reminder.route,
            azkarappAt: reminder.at,
            azkarappExact: "granted",
            azkarappAudio: undefined,
            azkarappLead: undefined,
            azkarLanguage: undefined,
          },
        },
      ],
    });

    await replaceNativeReminders([reminder]);
    expect(notifications.cancel).not.toHaveBeenCalled();
    expect(notifications.schedule).not.toHaveBeenCalled();

    for (const change of [{ at: reminder.at + 60_000 }, { body: "Updated reminder" }, { route: "#/azkar/morning" }]) {
      await replaceNativeReminders([{ ...reminder, ...change }]);
    }
    expect(notifications.schedule).toHaveBeenCalledTimes(3);
    notifications.checkExactNotificationSetting.mockResolvedValueOnce({ exact_alarm: "denied" });
    await replaceNativeReminders([reminder]);
    expect(notifications.schedule).toHaveBeenLastCalledWith({
      notifications: [expect.objectContaining({ extra: expect.objectContaining({ azkarappExact: "denied" }) })],
    });
    expect(notifications.cancel).not.toHaveBeenCalled();
  });

  it("honors an explicit rebuild when a newer refresh supersedes it", async () => {
    const reminder = { id: 10_000, title: "Fajr", body: "Reminder", at: Date.now() + 60_000, route: "#/prayer/fajr" };
    notifications.getPending.mockResolvedValue({
      notifications: [
        {
          ...reminder,
          extra: {
            route: reminder.route,
            azkarappAt: reminder.at,
            azkarappExact: "granted",
            azkarappAudio: undefined,
            azkarappLead: undefined,
            azkarLanguage: undefined,
          },
        },
      ],
    });
    await Promise.all([replaceNativeReminders([reminder], true), replaceNativeReminders([reminder])]);
    expect(notifications.schedule).toHaveBeenCalledOnce();
  });
  it("cancels a pending contextual reminder when its choice is switched off", async () => {
    notifications.getPending.mockResolvedValue({ notifications: [{ id: 19_001 }, { id: 9999 }] });
    await replaceNativeReminders([]);
    expect(notifications.cancel).toHaveBeenCalledWith({ notifications: [{ id: 19_001 }] });
    expect(notifications.schedule).not.toHaveBeenCalled();
  });
  it("retires alarms from the previous competing scheduler", async () => {
    notifications.getPending.mockResolvedValue({
      notifications: [{ id: 123456789, extra: { azkarappReminder: true } }, { id: 9999 }, { id: 456 }],
    });
    await replaceNativeReminders([]);
    expect(notifications.cancel).toHaveBeenCalledWith({ notifications: [{ id: 123456789 }] });
  });
  it("opens the prayer selected by a native notification tap", async () => {
    const { initializeNativeNotifications } = await import("./reminders");
    await initializeNativeNotifications();
    const callback = notifications.addListener.mock.calls[0]![1];
    callback({ notification: { extra: { route: "#/prayer/asr" } } });
    expect(window.location.hash).toBe("#/prayer/asr");
    callback({ notification: { extra: { route: "https://example.com/" } } });
    expect(window.location.hash).toBe("#/prayer/asr");
    window.location.hash = "";
  });

  it("recovers after a failed native write and never schedules without permission", async () => {
    notifications.getPending.mockRejectedValueOnce(new Error("native failure"));
    await expect(replaceNativeReminders([])).rejects.toThrow("native failure");
    notifications.checkPermissions.mockResolvedValue({ display: "denied" });
    await replaceNativeReminders([
      { id: 10_000, title: "Routine", body: "Reminder", at: Date.now() + 60_000, route: "#/azkar/morning" },
    ]);
    expect(notifications.schedule).not.toHaveBeenCalled();
  });
});

it("retains exact evidence on native cold/warm taps and rejects malformed source context", async () => {
  const { initializeNativeNotifications } = await import("./reminders");
  await initializeNativeNotifications();
  const tap = notifications.addListener.mock.calls.find(([event]) => event === "localNotificationActionPerformed")![1];
  for (const id of ["P2", "P2b"]) {
    tap({ notification: { extra: { route: `#/prayer/dhuhr?evidence=${id}` } } });
    expect(window.location.hash).toBe(`#/prayer/dhuhr?evidence=${id}`);
  }
  for (const id of ["P1", "unknown", "__proto__", "P2&evidence=P2b"]) {
    tap({ notification: { extra: { route: `#/prayer/dhuhr?evidence=${id}` } } });
    expect(window.location.hash).toBe("#/prayer/dhuhr?evidence=P2b");
  }
  window.history.replaceState(null, "", "/");
});
