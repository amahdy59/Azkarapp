import { useEffect, useState } from "react";
import type { AppLanguage } from "../types";
import { t } from "../i18n";

/** On-demand provenance/availability, never a permanent caption over reading. */
export function ListeningTimingDetails({
  language,
  available,
  loading,
  estimated,
  onRetry,
}: {
  language: AppLanguage;
  available: boolean;
  loading: boolean;
  estimated: boolean;
  onRetry?: () => void;
}) {
  const [online, setOnline] = useState(() => typeof navigator === "undefined" || navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return (
    <details className="audio-timing-details">
      <summary className="min-h-11 cursor-pointer rounded-lg py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
        {t(language, "audioPlayer.highlightingDetails")}
      </summary>
      <p role="status" className="text-sm text-muted-foreground">
        {t(
          language,
          loading
            ? "quranListening.loadingTimings"
            : available
              ? estimated
                ? "quranListening.estimatedWords"
                : "quranListening.words"
              : online
                ? "audioPlayer.highlightingUnavailable"
                : "audioPlayer.highlightingOffline",
        )}
      </p>
      <p className="text-sm text-muted-foreground">{t(language, "audioPlayer.highlightingHelp")}</p>
      {!loading && !available && onRetry && (
        <button
          type="button"
          className="min-h-11 rounded-lg px-3 text-sm underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          onClick={onRetry}
        >
          {t(language, "quranListening.retryTimings")}
        </button>
      )}
    </details>
  );
}
