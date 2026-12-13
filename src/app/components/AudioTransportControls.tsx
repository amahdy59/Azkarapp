import { PauseBars, Play, X, RotateCcw, ClockRewind, ClockFastForward } from "./icons";
import type { AppLanguage } from "../types";
import { formatNumerals } from "../formatting";
import "./floating-audio-player.css";
export function AudioPlayButton({
  state,
  label,
  onClick,
  compact = true,
}: {
  state: "play" | "pause" | "cancel" | "retry";
  label: string;
  onClick: () => void;
  compact?: boolean;
}) {
  const Icon = state === "pause" ? PauseBars : state === "cancel" ? X : state === "retry" ? RotateCcw : Play;
  return (
    <button
      style={{ borderRadius: 9999 }}
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`audio-primary-play flex ${compact ? "size-12" : "size-16"} shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-transform duration-fast active:scale-95 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring`}
    >
      <Icon size={compact ? 22 : 24} aria-hidden="true" />
    </button>
  );
}
export function AudioSeekIcon({ forward = false, language }: { forward?: boolean; language: AppLanguage }) {
  const Icon = forward ? ClockFastForward : ClockRewind;
  return (
    <span className="audio-ten-second-icon" aria-hidden="true">
      <Icon className="size-5" data-rtl-flip />
      <span>{formatNumerals(10, language)}</span>
    </span>
  );
}
