import { useEffect, useState } from "react";
import { progressFillStyle } from "./progressFillStyle";
import { shouldReduceMotion } from "../motionPreferences";

export function ProgressBar({
  value,
  max,
  height = 8,
  trackColor = "var(--muted)",
  fillColor = "var(--primary)",
  direction,
  "aria-label": ariaLabel,
  "aria-valuetext": ariaValueText,
  className,
  animateOnMount = true,
}: {
  value: number;
  max: number;
  height?: number;
  trackColor?: string;
  fillColor?: string;
  direction?: "ltr" | "rtl";
  "aria-label": string;
  "aria-valuetext"?: string;
  className?: string;
  animateOnMount?: boolean;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  // The bar fills in from empty when it first appears, so arriving on a screen
  // shows the progress being made rather than a bar that was always there.
  // After that first paint `pct` drives it directly, and the transform
  // transition carries every later change — so counting up mid-session still
  // animates from wherever the bar already was, not from zero.
  const still = shouldReduceMotion();
  const [hasEntered, setHasEntered] = useState(!animateOnMount || still);
  useEffect(() => {
    if (!animateOnMount || still) return;
    const frame = requestAnimationFrame(() => setHasEntered(true));
    return () => cancelAnimationFrame(frame);
  }, [animateOnMount, still]);

  return (
    <div
      className={
        className ? `flex w-full overflow-hidden rounded-full ${className}` : "flex w-full overflow-hidden rounded-full"
      }
      data-slot="progress-track"
      style={{ height, background: trackColor }}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={ariaValueText}
      aria-label={ariaLabel}
      dir={direction}
      {...({ value } as Record<string, unknown>)}
    >
      <div
        className="progress-fill-transform h-full rounded-full"
        data-slot="progress-fill"
        style={{ ...progressFillStyle(hasEntered ? pct / 100 : 0), background: fillColor }}
      />
    </div>
  );
}
