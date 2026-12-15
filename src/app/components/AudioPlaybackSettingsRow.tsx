import type { AudioController } from "../audio/AudioProvider";
import type { AppLanguage } from "../types";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import { BookOpen, ChevronDown, Clock, Repeat } from "./icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

/** Presentation for the existing controller's secondary playback settings. */
export function AudioPlaybackSettingsRow({
  controller,
  language,
  direction,
  repeatEnabled,
  canRepeat,
  repeatLabel,
  onOpenQueue,
  queueOpen,
}: {
  controller: AudioController;
  language: AppLanguage;
  direction: "rtl" | "ltr";
  repeatEnabled: boolean;
  canRepeat: boolean;
  repeatLabel: string;
  onOpenQueue: (trigger: HTMLButtonElement) => void;
  queueOpen: boolean;
}) {
  const time = controller.sleepDeadline
    ? new Intl.DateTimeFormat(language, { hour: "numeric", minute: "2-digit" }).format(controller.sleepDeadline)
    : null;
  const timerTitle = time ? t(language, "listening.sleepAt", { time }) : t(language, "listening.sleep");
  const queueLabel = t(language, controller.surahNavigation ? "mushafDestinations.surah" : "listening.queueShort");
  return (
    <div className="audio-reference-settings">
      {canRepeat && (
        <button
          type="button"
          role="switch"
          aria-checked={repeatEnabled}
          aria-label={repeatLabel}
          title={repeatLabel}
          onClick={() => controller.setPlaybackMode(repeatEnabled ? "play-once" : "repeat-prescribed-count")}
          className="audio-reference-setting"
        >
          <Repeat size={18} aria-hidden="true" />
          <span className="audio-setting-label">{t(language, "audioPlayer.repeatShort")}</span>
        </button>
      )}
      {controller.setSleepTimer && (
        <Select
          value={time ? "active" : "off"}
          onValueChange={(value) => {
            if (value !== "active") controller.setSleepTimer?.(value === "off" ? null : Number(value));
          }}
          dir={direction}
        >
          <SelectTrigger
            aria-label={t(language, "listening.sleep")}
            title={timerTitle}
            data-active={Boolean(time) || undefined}
            className="audio-reference-setting"
          >
            <Clock size={18} aria-hidden="true" />
            <span className="audio-setting-label">
              <SelectValue>{time ?? t(language, "listening.timerShort")}</SelectValue>
            </span>
          </SelectTrigger>
          <SelectContent data-audio-options-child="" className="audio-option-list">
            {time && <SelectItem value="active">{t(language, "listening.sleepAt", { time })}</SelectItem>}
            <SelectItem value="off">{t(language, "listening.sleepOff")}</SelectItem>
            {[15, 30, 60].map((minutes) => (
              <SelectItem key={minutes} value={String(minutes)}>
                {t(language, "listening.minutes", { minutes: formatNumerals(minutes, language) })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <button
        type="button"
        className="audio-reference-setting"
        aria-label={queueLabel}
        title={queueLabel}
        aria-haspopup="dialog"
        aria-expanded={queueOpen}
        onClick={(event) => onOpenQueue(event.currentTarget)}
      >
        <BookOpen size={18} aria-hidden="true" />
        <span className="audio-setting-label">{queueLabel}</span>
        <ChevronDown size={16} aria-hidden="true" className="audio-setting-chevron" />
      </button>
    </div>
  );
}
