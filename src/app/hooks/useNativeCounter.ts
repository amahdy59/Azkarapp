import { useCallback, useEffect, useRef, useState } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { App as NativeApp } from "@capacitor/app";
import { isNativeAndroid } from "../native/platform";
import { applyNativeCounterSession, parseNativeCounterSession } from "../native/counterSession";
import { counterOwnerScope } from "../native/counterScope";
import { saveAppState } from "../state";
import { refreshNativeNotificationPermission } from "../native/reminders";
import { getProgressDayKey, millisecondsUntilNextProgressDay } from "../progress";
import { reportError } from "../../lib/observability";
import type { AppStateSnapshot } from "../types";

const Counter = registerPlugin<{
  start(options: Record<string, unknown>): Promise<void>;
  take(): Promise<{ session?: unknown }>;
  acknowledge(options: { sessionId: string }): Promise<void>;
}>("AzkarCounter");
const available = () => isNativeAndroid() && Capacitor.isPluginAvailable("AzkarCounter");

export function useNativeCounter(
  snapshot: AppStateSnapshot,
  onRestore: (state: NonNullable<AppStateSnapshot["masbahaState"]>) => void,
  view: string,
) {
  const latest = useRef({ snapshot, onRestore });
  latest.current = { snapshot, onRestore };
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(available);
  const [error, setError] = useState(false);
  const queue = useRef(Promise.resolve());
  const starting = useRef(false);

  const recover = useCallback(() => {
    if (!available()) return Promise.resolve();
    const result = queue.current
      .catch(() => {})
      .then(async () => {
        setBusy(true);
        try {
          const { session: raw } = await Counter.take();
          if (raw) {
            const session = parseNativeCounterSession(raw);
            if (!session) throw new Error("Invalid native counter handoff");
            const ownerProfile = latest.current.snapshot.profile;
            if (session.ownerScope && session.ownerScope !== (await counterOwnerScope(ownerProfile)))
              throw new Error("Counter belongs to another local account; retained for its owner");
            const { snapshot: current, onRestore } = latest.current;
            if (
              current.profile.accountUserId !== ownerProfile.accountUserId ||
              current.profile.isGuest !== ownerProfile.isGuest
            )
              throw new Error("Account changed during counter recovery; journal retained");
            const restored = applyNativeCounterSession(
              current.masbahaState,
              session,
              getProgressDayKey(new Date(), current.settings.progressDayStartHour),
            );
            // Persist the result AND receipt before deleting the native journal.
            const next = { ...current, masbahaState: restored };
            if (!saveAppState(next)) throw new Error("Could not save native counter handoff");
            latest.current = { snapshot: next, onRestore };
            onRestore(restored);
            await Counter.acknowledge({ sessionId: session.sessionId });
          }
          setActive(false);
          setError(false);
        } catch (cause) {
          setError(true);
          reportError(cause, "native-counter-recovery");
        } finally {
          setBusy(false);
        }
      });
    queue.current = result;
    return result;
  }, []);

  useEffect(() => {
    if (!available()) return;
    void recover();
    const resume = () => {
      if (document.visibilityState === "visible" && !starting.current) void recover();
    };
    document.addEventListener("visibilitychange", resume);
    const listener = NativeApp.addListener("appStateChange", ({ isActive }) => {
      if (isActive && !starting.current) void recover();
    });
    return () => {
      document.removeEventListener("visibilitychange", resume);
      void listener.then((handle) => handle.remove());
    };
  }, [recover, view]);

  const start = useCallback(async (state: NonNullable<AppStateSnapshot["masbahaState"]>, text: string) => {
    if (!available()) return false;
    if (starting.current) return false;
    starting.current = true;
    setBusy(true);
    try {
      await queue.current;
      if ((await refreshNativeNotificationPermission(true)) !== "granted")
        throw new Error("Notification permission unavailable");
      const current = latest.current.snapshot;
      if (
        !saveAppState({
          ...current,
          masbahaState: { ...state, nativeSessionId: current.masbahaState?.nativeSessionId },
        })
      ) {
        throw new Error("Could not save counter before handoff");
      }
      await Counter.start({
        ...state,
        text,
        language: current.settings.language,
        expiresAt: Date.now() + millisecondsUntilNextProgressDay(new Date(), current.settings.progressDayStartHour),
      });
      setActive(true);
      setError(false);
      return true;
    } catch (cause) {
      setError(true);
      reportError(cause, "native-counter-start");
      return false;
    } finally {
      starting.current = false;
      setBusy(false);
    }
  }, []);
  return { available: available(), active, busy, error, start, recover };
}
