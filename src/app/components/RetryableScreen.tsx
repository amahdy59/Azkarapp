import { createElement, type ComponentProps, type ComponentType, useEffect, useRef, useState } from "react";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
import { reportError } from "../../lib/observability";
import { ScreenFallback } from "./ScreenFallback";
import { StatePanel } from "./StatePanel";

function documentLanguage(): AppLanguage {
  return typeof document !== "undefined" && document.documentElement.lang === "ar" ? "ar" : "en";
}

/** Code-splits a screen while keeping chunk failures recoverable without discarding local state. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function retryableScreen<Loaded extends ComponentType<any>>(loader: () => Promise<{ default: Loaded }>) {
  type Props = ComponentProps<Loaded>;
  // Cache code, not mounted screens or user data. Return visits must not flash
  // a loading screen while a previously resolved import settles again.
  let loaded: Loaded | null = null;
  let pending: Promise<{ default: Loaded }> | null = null;
  const load = () => {
    if (loaded) return Promise.resolve({ default: loaded });
    if (!pending) {
      pending = Promise.resolve()
        .then(loader)
        .then(
          (module) => {
            loaded = module.default;
            pending = null;
            return module;
          },
          (error: unknown) => {
            pending = null;
            throw error;
          },
        );
    }
    return pending;
  };
  return function RetryableScreen(props: Props) {
    const language =
      "language" in props && (props.language === "ar" || props.language === "en") ? props.language : documentLanguage();
    const [attempt, setAttempt] = useState(0);
    const [Screen, setScreen] = useState<Loaded | null>(() => loaded);
    const [failed, setFailed] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const fallbackReloadTimer = useRef<number | null>(null);

    useEffect(
      () => () => {
        if (fallbackReloadTimer.current !== null) window.clearTimeout(fallbackReloadTimer.current);
      },
      [],
    );

    useEffect(() => {
      let active = true;
      setFailed(false);
      void load()
        .then((module) => {
          if (active) setScreen(() => module.default);
        })
        .catch((error) => {
          reportError(error, "screen-chunk-load");
          if (active) setFailed(true);
        });
      return () => {
        active = false;
      };
    }, [attempt]);

    if (failed) {
      const retried = attempt > 0;
      const failedLibrary = /^#\/azkar(?:[/?]|$)/.test(window.location.hash);
      const refreshApp = () => {
        setRefreshing(true);
        window.dispatchEvent(new Event("azkar-apply-update"));
        fallbackReloadTimer.current = window.setTimeout(() => window.location.reload(), 3_000);
      };
      return (
        <div className="flex h-full items-center justify-center bg-background p-4">
          <StatePanel
            kind="route-error"
            language={language}
            focusOnMount
            actionLabel={t(language, refreshing ? "pwa.updating" : retried ? "common.refreshApp" : "common.tryAgain")}
            onAction={retried ? refreshApp : () => setAttempt((value) => value + 1)}
            isBusy={refreshing}
            secondaryActionLabel={t(language, failedLibrary ? "common.home" : "common.goToLibrary")}
            onSecondaryAction={() => {
              window.location.hash = failedLibrary ? "#/home" : "#/azkar";
            }}
          />
        </div>
      );
    }

    if (!Screen) return <ScreenFallback language={language} />;
    return createElement(Screen, props);
  };
}
