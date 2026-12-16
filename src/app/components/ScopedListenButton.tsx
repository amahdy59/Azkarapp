import { Headphones, Pause } from "./icons";
import { READING_HEADER_ACTION_CLASS } from "./ReadingHeaderSurface";
import { t } from "../i18n";
import type { AppLanguage } from "../types";

export function ScopedListenButton({
  language,
  isPlaying,
  isLoading,
  unavailable = false,
  disabled = false,
  testId,
  onClick,
}: {
  language: AppLanguage;
  isPlaying: boolean;
  isLoading: boolean;
  unavailable?: boolean;
  disabled?: boolean;
  testId: string;
  onClick: () => void;
}) {
  const label = isPlaying
    ? t(language, "audioPlayer.pause")
    : unavailable
      ? t(language, "audioPlayer.retryListen")
      : isLoading
        ? t(language, "audioPlayer.loading")
        : t(language, "reader.listenCurrent");

  return (
    <button
      type="button"
      className={`${READING_HEADER_ACTION_CLASS} ${isPlaying || isLoading ? "bg-primary/12 text-primary" : ""}`}
      data-testid={testId}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={isPlaying}
      aria-busy={isLoading || undefined}
      onClick={onClick}
    >
      {isPlaying ? <Pause size={20} aria-hidden="true" /> : <Headphones size={20} aria-hidden="true" />}
    </button>
  );
}
