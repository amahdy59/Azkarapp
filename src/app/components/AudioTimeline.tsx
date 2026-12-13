import { memo, type CSSProperties, type KeyboardEventHandler } from "react";
import type { AppLanguage } from "../types";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";

function formatTime(seconds: number, language: AppLanguage) {
  const safeSeconds = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainder = safeSeconds % 60;
  if (hours > 0) {
    return formatNumerals(
      `${hours}:${minutes.toString().padStart(2, "0")}:${remainder.toString().padStart(2, "0")}`,
      language,
    );
  }
  return formatNumerals(`${minutes}:${remainder.toString().padStart(2, "0")}`, language);
}

function accessibleTime(current: number, duration: number, language: AppLanguage) {
  const describe = (seconds: number) => {
    const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const remainder = Math.floor(safe % 60);
    if (hours > 0) {
      return language === "ar"
        ? `${formatNumerals(hours, language)} ساعة و${formatNumerals(minutes, language)} دقيقة و${formatNumerals(remainder, language)} ثانية`
        : `${hours} hour${hours === 1 ? "" : "s"} ${minutes} minute${minutes === 1 ? "" : "s"} ${remainder} second${remainder === 1 ? "" : "s"}`;
    }
    return language === "ar"
      ? `${formatNumerals(minutes, language)} دقيقة و${formatNumerals(remainder, language)} ثانية`
      : `${minutes} minute${minutes === 1 ? "" : "s"} ${remainder} second${remainder === 1 ? "" : "s"}`;
  };
  return language === "ar"
    ? `${describe(current)} من ${describe(duration)}`
    : `${describe(current)} of ${describe(duration)}`;
}

// The recording's peaks are immutable. A clock tick moves only the clip and playhead.
const Peaks = memo(function Peaks({ peaks }: { peaks: readonly number[] }) {
  const height = 18;
  let minPeak = 255;
  let maxPeak = 0;
  for (let i = 0; i < peaks.length; i++) {
    const p = peaks[i]!;
    if (p < minPeak) minPeak = p;
    if (p > maxPeak) maxPeak = p;
  }
  const peakRange = maxPeak - minPeak;
  const calcHeight = (peak: number) => {
    if (peakRange > 15) {
      const normalized = (peak - minPeak) / peakRange;
      return Math.max(2.5, (0.18 + 0.82 * normalized) * height);
    }
    return Math.max(2, (peak / 255) * height);
  };

  return (
    <>
      {peaks.map((peak, index) => (
        <span key={index} style={{ height: calcHeight(peak) }} />
      ))}
    </>
  );
});

type Props = {
  language: AppLanguage;
  direction: "rtl" | "ltr";
  compact: boolean;
  currentTime: number;
  duration: number;
  peaks?: readonly number[] | null;
  seek: (seconds: number) => void;
  onKeyDown: KeyboardEventHandler<HTMLInputElement>;
};

export function AudioTimeline({
  language,
  direction,
  compact,
  currentTime,
  duration: rawDuration,
  peaks,
  seek,
  onKeyDown,
}: Props) {
  const duration = Number.isFinite(rawDuration) && rawDuration > 0 ? rawDuration : 0;
  const elapsed = Number.isFinite(currentTime) ? Math.max(0, Math.min(currentTime, duration)) : 0;
  const progressPercent = duration ? (elapsed / duration) * 100 : 0;
  const unavailable = t(language, "audioPlayer.durationUnknown");
  const range = (
    <input
      type="range"
      min={0}
      max={duration}
      step="any"
      value={elapsed}
      disabled={!duration}
      onChange={(event) => seek(Number(event.currentTarget.value))}
      onKeyDown={onKeyDown}
      aria-label={t(language, "audioPlayer.seek")}
      aria-keyshortcuts="PageUp PageDown Home End"
      aria-valuetext={duration ? accessibleTime(elapsed, duration, language) : unavailable}
      style={
        {
          "--audio-range-fill": `linear-gradient(to ${direction === "rtl" ? "left" : "right"}, var(--primary) ${progressPercent}%, var(--muted-foreground) ${progressPercent}%)`,
        } as CSSProperties
      }
      className={`audio-timeline-range ${compact ? "audio-compact-range min-w-0 flex-1" : "h-11 w-full"} cursor-pointer appearance-none rounded-lg accent-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:cursor-default disabled:opacity-50`}
    />
  );
  const timeClass = compact
    ? "audio-compact-time text-xs tabular-nums text-muted-foreground"
    : "text-center text-xs font-medium tabular-nums text-muted-foreground";
  return (
    <div
      data-testid={compact ? "audio-compact-progress" : undefined}
      className={compact ? "audio-compact-progress" : "audio-seek-row flex items-center gap-2 px-1"}
      dir={direction}
    >
      <span dir="ltr" className={timeClass + (compact ? " audio-compact-time--elapsed" : "")}>
        <span className="sr-only">{t(language, "audioPlayer.elapsed")}: </span>
        {formatTime(elapsed, language)}
      </span>
      {compact ? (
        range
      ) : (
        <div
          className={`audio-seek-control relative flex min-w-0 flex-1 items-center h-11 ${peaks ? "audio-seek-control--waveform" : ""}`}
        >
          {peaks && duration > 0 && (
            <div className="audio-seek-waveform" aria-hidden="true" data-testid="audio-seek-waveform">
              <Peaks peaks={peaks} />
              <div
                className="audio-seek-waveform-played"
                style={{
                  clipPath:
                    direction === "rtl"
                      ? `inset(0 0 0 ${100 - progressPercent}%)`
                      : `inset(0 ${100 - progressPercent}% 0 0)`,
                }}
              >
                <Peaks peaks={peaks} />
              </div>
              <div
                className="audio-seek-waveform-playhead"
                data-testid="audio-seek-waveform-playhead"
                style={{
                  height: "20px",
                  insetInlineStart: `clamp(1px, ${progressPercent}%, calc(100% - 1px))`,
                }}
              />
            </div>
          )}
          {range}
        </div>
      )}
      <span
        dir="ltr"
        title={duration ? undefined : unavailable}
        className={timeClass + (compact ? " audio-compact-time--duration" : "")}
      >
        <span className="sr-only">{duration ? t(language, "audioPlayer.totalTime") : unavailable}: </span>
        {duration ? formatTime(duration, language) : <span aria-hidden="true">–:––</span>}
      </span>
    </div>
  );
}
