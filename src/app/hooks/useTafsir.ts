import { useEffect, useRef, useState } from "react";
import { adjacentAyahKey } from "../content/tafsir";
import { offlineTafsir } from "../content/tafsirOffline";
import { adjacentAyahPage } from "../content/ayahNavigation";

type Reading = Awaited<ReturnType<typeof offlineTafsir.read>>;
type Result = { key: string; value?: Reading; error?: boolean };
export function useTafsir(
  verseKey: string,
  pageNumber?: number,
  onNavigate?: (key: string, page: number) => void,
  offlineOpen = false,
  pageKeys?: readonly string[],
) {
  const [retry, setRetry] = useState(0);
  const scope = pageKeys?.join(",") || verseKey;
  const [readings, setReadings] = useState<{ scope: string; entries: Record<string, Result> } | null>(null);
  const [navigating, setNavigating] = useState(false);
  const [navigationError, setNavigationError] = useState(false);
  const navigation = useRef<AbortController | null>(null);
  const transfer = useRef<AbortController | null>(null);
  const [offline, setOffline] = useState<Awaited<ReturnType<typeof offlineTafsir.status>>>({
    available: true,
    hasFiles: false,
    saved: [],
    update: false,
    unknown: false,
  });
  const [operation, setOperation] = useState<"save" | "all" | "update" | null>(null);
  const [progress, setProgress] = useState({ completed: 0, total: 0 });
  const [offlineError, setOfflineError] = useState(false);
  const [offlineLoading, setOfflineLoading] = useState(false);
  useEffect(() => {
    const unsubscribe = offlineTafsir.subscribe(() => setRetry((value) => value + 1));
    return () => {
      unsubscribe();
      transfer.current?.abort();
      transfer.current = null;
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setReadings(null);
    setNavigating(false);
    setNavigationError(false);
    // Ordered reads reuse verified chapter memory without parallel duplicate acquisitions.
    void (async () => {
      for (const key of scope.split(",")) {
        if (controller.signal.aborted) return;
        let entry: Result;
        try {
          entry = { key, value: await offlineTafsir.read(key, controller.signal) };
        } catch {
          entry = { key, error: true };
        }
        if (controller.signal.aborted) return;
        setReadings((previous) => ({
          scope,
          entries: { ...(previous?.scope === scope ? previous.entries : {}), [key]: entry },
        }));
      }
    })();
    return () => {
      controller.abort();
      navigation.current?.abort();
    };
  }, [scope, retry]);
  useEffect(() => {
    setNavigating(false);
    setNavigationError(false);
    return () => navigation.current?.abort();
  }, [verseKey, pageNumber]);
  useEffect(() => {
    if (!offlineOpen) return;
    let current = true;
    setOfflineLoading(true);
    void offlineTafsir.status().then(
      (value) => {
        if (current) {
          setOffline(value);
          setOfflineLoading(false);
        }
      },
      () => {
        if (current) {
          setOfflineError(true);
          setOffline((previous) => ({ ...previous, available: false }));
          setOfflineLoading(false);
        }
      },
    );
    return () => {
      current = false;
    };
  }, [offlineOpen, retry]);
  async function navigate(delta: -1 | 1) {
    if (!onNavigate || !pageNumber || navigating || !adjacentAyahKey(verseKey, delta)) return;
    const controller = new AbortController();
    navigation.current?.abort();
    navigation.current = controller;
    setNavigating(true);
    setNavigationError(false);
    try {
      const target = await adjacentAyahPage(verseKey, pageNumber, delta, controller.signal);
      if (!controller.signal.aborted) onNavigate(target.verseKey, target.pageNumber);
    } catch {
      if (!controller.signal.aborted) setNavigationError(true);
    } finally {
      if (!controller.signal.aborted) setNavigating(false);
    }
  }
  async function download(mode: "save" | "all" | "update") {
    if (transfer.current) return;
    const controller = new AbortController();
    transfer.current = controller;
    setOperation(mode);
    setOfflineError(false);
    setProgress({ completed: 0, total: mode === "all" ? 114 : 1 });
    const onProgress = (completed: number, total: number) => {
      if (!controller.signal.aborted) setProgress({ completed, total });
    };
    try {
      if (mode === "update") await offlineTafsir.update(controller.signal, onProgress);
      else await offlineTafsir.save(verseKey, mode === "all", controller.signal, onProgress);
    } catch {
      if (!controller.signal.aborted) setOfflineError(true);
    } finally {
      if (transfer.current === controller) {
        transfer.current = null;
        setOperation(null);
        setRetry((v) => v + 1);
      }
    }
  }
  async function cancel() {
    transfer.current?.abort();
    transfer.current = null;
    setOperation(null);
    try {
      await offlineTafsir.cancel();
    } catch {
      setOfflineError(true);
    }
    setRetry((v) => v + 1);
  }
  async function remove() {
    transfer.current?.abort();
    transfer.current = null;
    setOperation(null);
    try {
      await offlineTafsir.remove();
      setOfflineError(false);
    } catch {
      setOfflineError(true);
      throw new Error("Tafsir removal failed");
    }
    setRetry((v) => v + 1);
  }
  return {
    result: readings?.scope === scope ? (readings.entries[verseKey] ?? null) : null,
    readings: readings?.scope === scope ? readings.entries : {},
    retry: () => setRetry((v) => v + 1),
    navigate,
    navigating,
    navigationError,
    offline,
    offlineLoading,
    operation,
    progress,
    offlineError,
    download,
    cancel,
    remove,
  };
}
