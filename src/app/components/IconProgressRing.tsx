import type { ReactNode } from "react";
import "./icon-progress-ring.css";

/** Decorative companion to the card's readable progress label, never a second action. */
export function IconProgressRing({ value, max, children }: { value: number; max: number; children: ReactNode }) {
  const ratio = max > 0 && Number.isFinite(value) ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <div className="icon-progress-ring" aria-hidden="true" data-progress={ratio}>
      <svg viewBox="0 0 48 48" focusable="false">
        <circle className="icon-progress-ring-track" cx="24" cy="24" r="21" />
        <circle
          className="icon-progress-ring-underlay"
          cx="24"
          cy="24"
          r="21"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 * (1 - ratio)}
          strokeLinecap={ratio === 0 ? "butt" : "round"}
          style={{ opacity: ratio === 0 ? 0 : 1 }}
        />
        <circle
          className="icon-progress-ring-fill"
          cx="24"
          cy="24"
          r="21"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 * (1 - ratio)}
          strokeLinecap={ratio === 0 ? "butt" : "round"}
          style={{ opacity: ratio === 0 ? 0 : 1 }}
        />
      </svg>
      {children}
    </div>
  );
}
