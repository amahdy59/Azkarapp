import { useEffect, useRef, useState } from "react";
import { registerPlugin, type PluginListenerHandle } from "@capacitor/core";
import { isNativeAndroid } from "../native/platform";
import { buildWidgetSnapshot, type WidgetSnapshot } from "../native/widgetSnapshot";
import { buildNativeReminderPlan } from "../native/reminderPlan";
import { replaceNativeReminders } from "../native/reminders";
import { reportError } from "../../lib/observability";
import type { AppStateSnapshot } from "../types";
import type { WidgetPlan } from "../native/widgetPlan";

const Widgets = registerPlugin<{
  capabilities(): Promise<{ version: number }>;
  publishV2(options: { snapshot: WidgetPlan }): Promise<void>;
  publish(options: { snapshot: WidgetSnapshot }): Promise<void>;
  consumeRoute(): Promise<{ route?: string }>;
  addListener(event: "route", callback: (data: { route?: string }) => void): Promise<PluginListenerHandle>;
}>("AzkarWidgets");

let widgetVersion: Promise<number> | undefined;
function nativeWidgetVersion() {
  // Older installed hosts keep their existing v1 contract and destinations.
  return (widgetVersion ??= Widgets.capabilities()
    .then(({ version }) => version)
    .catch(() => 1));
}

export function useNativeServices(state: AppStateSnapshot) {
  const latest = useRef(state);
  latest.current = state;
  const rebuildReminders = useRef(false);
  const [generation, setGeneration] = useState(0);
  const { language, reminders, location, progressDayStartHour, hijriDateOffset } = state.settings;
  const widgetState = isNativeAndroid()
    ? JSON.stringify({
        language: state.settings.language,
        theme: state.settings.themeMode,
        material: state.settings.appMaterial,
        highContrast: state.settings.highContrast,
        reduceTransparency: state.settings.reduceTransparency,
        location: state.settings.location,
        quranReadingPosition: state.quranReadingPosition,
        khatmahPage: state.khatmahPage,
        masbahaState: state.masbahaState,
        masbahaAppearance: state.settings.masbahaAppearance,
        counterOwner: { isGuest: state.profile.isGuest, accountUserId: state.profile.accountUserId },
        dailyCompletions: state.dailyCompletions,
        completed: state.completed,
        partialZikrCounts: state.partialZikrCounts,
        lastActiveDayKey: state.lastActiveDayKey,
        routineModes: state.settings.routineModes,
        wirdHistory: state.wirdHistory,
        quranWirdPlan: state.quranWirdPlan,
        quranWirdDailyGoals: state.quranWirdDailyGoals,
        quietProgressEnabled: state.settings.quietProgressEnabled,
        progressDayStartHour,
        hijriDateOffset,
      })
    : "";
  const reminderState = isNativeAndroid()
    ? JSON.stringify({
        language,
        reminders,
        location,
        progressDayStartHour,
        hijriDateOffset,
        dailyCompletions: state.dailyCompletions,
      })
    : "";

  useEffect(() => {
    if (!isNativeAndroid()) return;
    let active = true;
    let routeListener: PluginListenerHandle | undefined;
    const navigate = ({ route }: { route?: string }) => {
      if (active && route && /^#\/(home|azkar|counter|quran|prayer)(\/|$)/.test(route)) window.location.hash = route;
    };
    void Widgets.addListener("route", navigate)
      .then((listener) => {
        if (!active) void listener.remove();
        else routeListener = listener;
      })
      .catch((error) => reportError(error, "native-widget-route"));
    void Widgets.consumeRoute()
      .then(navigate)
      .catch((error) => reportError(error, "native-widget-launch"));
    const refresh = () => {
      if (document.visibilityState === "visible") setGeneration((value) => value + 1);
    };
    const rebuild = () => {
      rebuildReminders.current = true;
      refresh();
    };
    const accessibilityMedia = window.matchMedia?.("(prefers-reduced-transparency: reduce), (forced-colors: active)");
    accessibilityMedia?.addEventListener?.("change", refresh);
    const timer = window.setInterval(refresh, 60 * 60_000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("azkar-notification-permission", refresh);
    window.addEventListener("azkar-exact-alarm-permission", refresh);
    window.addEventListener("azkar-retry-native-reminders", rebuild);
    return () => {
      active = false;
      void routeListener?.remove();
      accessibilityMedia?.removeEventListener?.("change", refresh);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("azkar-notification-permission", refresh);
      window.removeEventListener("azkar-exact-alarm-permission", refresh);
      window.removeEventListener("azkar-retry-native-reminders", rebuild);
    };
  }, []);

  useEffect(() => {
    if (!isNativeAndroid()) return;
    let cancelled = false;
    const controller = new AbortController();
    // Widget publication never replaces the immediate, synchronous application persistence.
    const timer = window.setTimeout(() => {
      const snapshot = latest.current;
      void (async () => {
        if ((await nativeWidgetVersion()) >= 2) {
          const { buildWidgetPlan } = await import("../native/widgetPlan");
          if (cancelled) return;
          const plan = await buildWidgetPlan(snapshot, new Date(), controller.signal);
          if (!cancelled) await Widgets.publishV2({ snapshot: plan });
        } else if (!cancelled) await Widgets.publish({ snapshot: buildWidgetSnapshot(snapshot) });
      })().catch((error) => {
        if (!cancelled) reportError(error, "native-widget");
      });
    }, 250);
    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [widgetState, generation]);

  useEffect(() => {
    if (!isNativeAndroid()) return;
    const rebuild = rebuildReminders.current;
    rebuildReminders.current = false;
    void replaceNativeReminders(buildNativeReminderPlan(latest.current), rebuild).catch((error) =>
      reportError(error, "native-reminders"),
    );
  }, [reminderState, generation]);
}
