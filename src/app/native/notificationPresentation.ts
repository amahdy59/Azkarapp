import { Capacitor, registerPlugin } from "@capacitor/core";
import { isNativeAndroid } from "./platform";

const Presentation = registerPlugin<{
  decoratePending(options: { ids: number[] }): Promise<void>;
  show(options: { id: number; title: string; body: string; language: string; route: string }): Promise<void>;
}>("AzkarNotifications");

export async function decorateNativeReminders(ids: number[]) {
  if (isNativeAndroid() && Capacitor.isPluginAvailable("AzkarNotifications") && ids.length)
    await Presentation.decoratePending({ ids });
}

export async function showNativeReminder(title: string, body: string, language: string) {
  if (!Capacitor.isPluginAvailable("AzkarNotifications")) return false;
  await Presentation.show({ id: 9999, title, body, language, route: "#/settings/notifications" });
  return true;
}
