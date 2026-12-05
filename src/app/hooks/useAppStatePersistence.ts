import { useEffect, useLayoutEffect, useRef } from "react";
import { APP_STATE_STORAGE_KEY, createAppStateWriter } from "../state";
import type { AppStateSnapshot } from "../types";

/** Coalesce rapid changes, but save before the browser can freeze the page. */
export function useAppStatePersistence(
  snapshot: AppStateSnapshot,
  onResult: (saved: boolean) => void,
  onPending?: () => void,
  onExternalState?: (snapshot: AppStateSnapshot) => void,
) {
  const latest = useRef({ snapshot, onResult, onExternalState });
  const writer = useRef<ReturnType<typeof createAppStateWriter> | null>(null);
  if (!writer.current)
    writer.current = createAppStateWriter(snapshot, (reconciled) => {
      latest.current.snapshot = reconciled;
      latest.current.onExternalState?.(reconciled);
    });
  const pending = useRef(false);
  const previousPartialCounts = useRef(snapshot.partialZikrCounts);

  useLayoutEffect(() => {
    // A reload may start as soon as updated progress is painted. Make its
    // snapshot available to pagehide before passive effects can be deferred.
    latest.current = { snapshot, onResult, onExternalState };
    pending.current = true;
    onPending?.();
    // A displayed tally must survive even a reload that skips lifecycle events.
    // Keep other snapshot changes coalesced, using the same normalized save boundary.
    if (previousPartialCounts.current !== snapshot.partialZikrCounts) {
      previousPartialCounts.current = snapshot.partialZikrCounts;
      pending.current = false;
      latest.current.onResult(writer.current!(latest.current.snapshot));
      return;
    }
    const timer = window.setTimeout(() => {
      if (!pending.current) return;
      pending.current = false;
      onResult(writer.current!(snapshot));
    }, 400);
    return () => window.clearTimeout(timer);
  }, [snapshot, onResult, onPending, onExternalState]);

  useEffect(() => {
    const flush = () => {
      if (!pending.current) return;
      pending.current = false;
      latest.current.onResult(writer.current!(latest.current.snapshot));
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== APP_STATE_STORAGE_KEY) return;
      if (event.storageArea && event.storageArea !== window.localStorage) return;
      pending.current = false;
      latest.current.onResult(writer.current!(latest.current.snapshot));
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibility);
      flush();
    };
  }, []);
}
