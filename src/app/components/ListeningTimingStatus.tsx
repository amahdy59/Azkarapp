import { t } from "../i18n";
import type { AppLanguage } from "../types";
import type { QuranTimingAnnotation } from "../audio/quranTimings";

/** Quiet status is separate from scripture; cues never become live messages. */
export function ListeningTimingStatus({
  timing,
  loading,
  following,
  language,
}: {
  timing: QuranTimingAnnotation | null;
  loading: boolean;
  following: boolean;
  language: AppLanguage;
}) {
  return (
    <p role="status" data-testid="listening-timing-status" className="text-center text-xs text-muted-foreground">
      {t(
        language,
        loading
          ? "quranListening.loadingTimings"
          : !timing
            ? "quranListening.unavailableShort"
            : !following
              ? "quranListening.followingPaused"
              : timing.reviewStatus === "owner-preview"
                ? "quranListening.estimatedWords"
                : "quranListening.follow",
      )}
    </p>
  );
}
