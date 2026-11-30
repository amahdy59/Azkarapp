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
  notifications.addListener.mockResolvedValue({ remove: vi.fn() });
});

describe("native reminder queue", () => {
  it("requests permissions only through the explicit request boundary", async () => {
    expect(await refreshNativeNotificationPermission()).toBe("granted");
    expect(notifications.requestPermissions).not.toHaveBeenCalled();
    expect(await refreshNativeNotificationPermission(true)).toBe("denied");
    expect(nativeNotificationPermission()).toBe("denied");
  });

  it("requests notification permission on the first native launch and only refreshes it later", async () => {
    const { initializeNativeNotifications } = await import("./reminders");
    await initializeNativeNotifications();
    expect(notifications.requestPermissions).toHaveBeenCalledOnce();

    notifications.requestPermissions.mockClear();
    await initializeNativeNotifications();
    expect(notifications.requestPermissions).not.toHaveBeenCalled();
    expect(notifications.checkPermissions).toHaveBeenCalled();
  });

  it("requests exact-alarm access on the first native launch and refreshes it later", async () => {
    expect(await refreshNativeExactAlarmPermission()).toBe("granted");
    expect(notifications.changeExactNotificationSetting).not.toHaveBeenCalled();
    expect(await refreshNativeExactAlarmPermission(true)).toBe("granted");
    expect(nativeExactAlarmPermission()).toBe("granted");

    const { initializeNativeNotifications } = await import("./reminders");
    notifications.changeExactNotificationSetting.mockClear();
    await initializeNativeNotifications();
    expect(notifications.changeExactNotificationSetting).toHaveBeenCalledOnce();

    notifications.changeExactNotificationSetting.mockClear();
    await initializeNativeNotifications();
    expect(notifications.changeExactNotificationSetting).not.toHaveBeenCalled();
    expect(notifications.checkExactNotificationSetting).toHaveBeenCalled();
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
        {
          id: 10_000,
          title: "Fajr",
          body: "Reminder",
          largeBody: "Reminder",
          schedule: { at: new Date(reminder.at), allowWhileIdle: true },
          extra: { route: reminder.route, azkarappAt: reminder.at, azkarappExact: "granted", azkarLanguage: "en" },
        },
      ],
    });
    await replaceNativeReminders([]);
    expect(notifications.schedule).toHaveBeenCalledTimes(1);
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
        { ...reminder, extra: { route: reminder.route, azkarappAt: reminder.at, azkarappExact: "granted" } },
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
        { ...reminder, extra: { route: reminder.route, azkarappAt: reminder.at, azkarappExact: "granted" } },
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
