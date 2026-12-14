import { useEffect, useState } from "react";
import { fullPageTajweedAvailable } from "../content/tajweedPageAvailability";
import type { MushafPageTheme } from "../types";
import type { resolveTajweedPages } from "../content/tajweedPages";
export type ResolvedTajweedPage = Awaited<ReturnType<typeof resolveTajweedPages>>[number];
export type TajweedPageStatus = "off" | "loading" | "saved" | "visit" | "error" | "mismatch";
export function useTajweedPages(enabled: boolean, current: number, facing: number | null, theme: MushafPageTheme) {
  enabled = enabled && fullPageTajweedAvailable();
  const [nonce, setNonce] = useState(0);
  const [state, setState] = useState<{ key: string; pages: ResolvedTajweedPage[]; status: TajweedPageStatus }>({
    key: "",
    pages: [],
    status: "off",
  });
  const key = `${enabled}:${current}:${facing}:${theme}:${nonce}`;
  useEffect(() => {
    if (!enabled) return;
    const refresh = () => {
      if (document.visibilityState === "visible" && navigator.onLine) setNonce((value) => value + 1);
    };
    window.addEventListener("online", refresh);
    window.addEventListener("azkar-tajweed-content", refresh);
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, 6 * 86400000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("online", refresh);
      window.removeEventListener("azkar-tajweed-content", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [enabled]);
  useEffect(() => {
    if (!enabled) return;
    let active = true,
      release: (() => void) | undefined;
    const abort = new AbortController();
    void import("../content/tajweedPages")
      .then(async (service) => {
        if (!active) return;
        const numbers = [...new Set([current, ...(facing === null ? [] : [facing])])];
        release = service.retainTajweedPages(numbers);
        try {
          const pages = await service.resolveTajweedPages(numbers, theme, abort.signal);
          if (active) setState({ key, pages, status: pages.every((page) => page.saved) ? "saved" : "visit" });
        } catch (error) {
          abort.abort();
          if (active)
            setState({
              key,
              pages: [],
              status: error instanceof service.TajweedEditionMismatch ? "mismatch" : "error",
            });
        }
      })
      .catch(() => {
        if (active) setState({ key, pages: [], status: "error" });
      });
    return () => {
      active = false;
      abort.abort();
      release?.();
    };
  }, [enabled, current, facing, theme, key]);
  return {
    pages: enabled && state.key === key ? state.pages : [],
    status: !enabled ? ("off" as const) : state.key === key ? state.status : ("loading" as const),
    retry: () => setNonce((value) => value + 1),
  };
}
