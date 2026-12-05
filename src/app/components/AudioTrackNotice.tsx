import type { AudioController } from "../audio/AudioProvider";
import type { AppLanguage } from "../types";
import { t } from "../i18n";
import { useLayoutEffect, useRef } from "react";

/** The same preparation/recovery remains available in both player sizes. */
export function AudioTrackNotice({ controller, language }: { controller: AudioController; language: AppLanguage }) {
  const root = useRef<HTMLDivElement>(null);
  const recoveryPlayer = useRef<Element | null>(null);
  const navigation = controller.surahNavigation;
  const pending = navigation?.pendingIndex;
  const failed = navigation?.errorIndex;
  const busy = controller.state.status === "loading" || controller.state.status === "buffering";
  useLayoutEffect(() => {
    const player = recoveryPlayer.current;
    if (!player) return;
    recoveryPlayer.current = null;
    const target =
      root.current?.querySelector<HTMLElement>("button") ??
      player.querySelector<HTMLElement>('[data-testid="reader-audio-expand"], [data-audio-initial-focus]');
    target?.focus({ preventScroll: true });
  }, [pending, failed, busy]);
  const recover = (action: () => void) => {
    recoveryPlayer.current = root.current?.closest("[data-variant]") ?? null;
    action();
  };
  if (pending == null && failed == null && !busy) return null;
  const actionClass =
    "min-h-11 min-w-11 rounded-lg border border-border-control px-3 text-sm font-semibold hover:bg-muted focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring";
  return (
    <div ref={root} className="audio-track-notice" data-testid="audio-track-notice">
      <p role="status" aria-atomic="true">
        {pending != null && navigation
          ? t(language, "audioPlayer.loadingTrack", {
              title:
                language === "ar" ? navigation.tracks[pending]!.nameArabic : navigation.tracks[pending]!.nameEnglish,
            })
          : failed != null
            ? t(language, "audioPlayer.trackLoadFailed")
            : t(language, controller.state.status === "buffering" ? "audioPlayer.buffering" : "audioPlayer.loading")}
      </p>
      {pending != null && navigation?.cancelPending && (
        <button type="button" className={actionClass} onClick={() => recover(navigation.cancelPending!)}>
          {t(language, "common.cancel")}
        </button>
      )}
      {failed != null && navigation && (
        <div className="audio-notice-actions">
          <button type="button" className={actionClass} onClick={() => recover(navigation.retry)}>
            {t(language, "audioPlayer.retry")}
          </button>
          <button type="button" className={actionClass} onClick={() => recover(navigation.dismissError)}>
            {t(language, "audioPlayer.keepListening")}
          </button>
        </div>
      )}
    </div>
  );
}
