import { useEffect, useRef, useState } from "react";
import { fullPageTajweedAvailable } from "../content/tajweedPageAvailability";
import type { MushafPageTheme } from "../types";
import type { resolveTajweedPages } from "../content/tajweedPages";
export type ResolvedTajweedPage = Awaited<ReturnType<typeof resolveTajweedPages>>[number];
export type TajweedPageStatus = "off" | "loading" | "saved" | "visit" | "error" | "mismatch";
const MAX_SESSION_PAGES = 16;

export function useTajweedPages(enabled: boolean, current: number, facing: number | null, theme: MushafPageTheme) {
  enabled = enabled && fullPageTajweedAvailable();
  const [nonce, setNonce] = useState(0);
  const [state, setState] = useState<{ key: string; pages: ResolvedTajweedPage[]; status: TajweedPageStatus }>({
    key: "",
    pages: [],
    status: "off",
  });
  const cache = useRef(new Map<string, { pages: ResolvedTajweedPage[]; status: "saved" | "visit" }>());
  const cacheKey = `${current}:${facing}:${theme}`;
  const key = `${enabled}:${cacheKey}:${nonce}`;
  useEffect(() => {
    if (!enabled) {
      cache.current.clear();
      return;
    }
    const reload = () => {
      cache.current.clear();
      setNonce((value) => value + 1);
    };
    const retryIfErrored = () => {
      if (document.visibilityState === "visible" && navigator.onLine && state.status === "error") {
        setNonce((value) => value + 1);
      }
    };
    window.addEventListener("azkar-tajweed-content", reload);
    window.addEventListener("online", retryIfErrored);
    document.addEventListener("visibilitychange", retryIfErrored);
    return () => {
      window.removeEventListener("azkar-tajweed-content", reload);
      window.removeEventListener("online", retryIfErrored);
      document.removeEventListener("visibilitychange", retryIfErrored);
    };
  }, [enabled, state.status]);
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
          if (active) {
            const status = pages.every((page) => page.saved) ? ("saved" as const) : ("visit" as const);
            cache.current.delete(cacheKey);
            cache.current.set(cacheKey, { pages, status });
            while (cache.current.size > MAX_SESSION_PAGES) {
              const oldest = cache.current.keys().next().value;
              if (oldest === undefined) break;
              cache.current.delete(oldest);
            }
            setState({ key, pages, status });
          }
        } catch (error) {
          abort.abort();
          if (active) {
            cache.current.delete(cacheKey);
            setState({
              key,
              pages: [],
              status: error instanceof service.TajweedEditionMismatch ? "mismatch" : "error",
            });
          }
        }
      })
      .catch(() => {
        if (active) {
          cache.current.delete(cacheKey);
          setState({ key, pages: [], status: "error" });
        }
      });
    return () => {
      active = false;
      abort.abort();
      release?.();
    };
  }, [enabled, current, facing, theme, key, cacheKey]);
  const cached = enabled && state.key !== key ? cache.current.get(cacheKey) : undefined;
  return {
    pages: !enabled ? [] : state.key === key ? state.pages : (cached?.pages ?? []),
    status: !enabled ? ("off" as const) : state.key === key ? state.status : (cached?.status ?? ("loading" as const)),
    retry: () => {
      cache.current.delete(cacheKey);
      setNonce((value) => value + 1);
    },
  };
}
