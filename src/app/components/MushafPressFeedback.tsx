import { useEffect, useRef, useState, type CSSProperties } from "react";
import { shouldReduceMotion } from "../motionPreferences";
import "./mushaf-press-feedback.css";

/** Decoration only: native activation and the existing action remain in charge. */
export function MushafPressFeedback() {
  const surface = useRef<HTMLSpanElement>(null);
  const sequence = useRef(0);
  const [pulse, setPulse] = useState<{ id: number; x: number; y: number; size: number } | null>(null);
  useEffect(() => {
    const layer = surface.current;
    const button = layer?.closest("button");
    if (!button || !layer) return;
    const activate = (event: MouseEvent) => {
      if (button.disabled || shouldReduceMotion()) {
        setPulse(null);
        return;
      }
      const bounds = surface.current!.getBoundingClientRect();
      setPulse({
        id: ++sequence.current,
        x: event.detail ? Math.max(0, Math.min(bounds.width, event.clientX - bounds.left)) : bounds.width / 2,
        y: event.detail ? Math.max(0, Math.min(bounds.height, event.clientY - bounds.top)) : bounds.height / 2,
        size: Math.hypot(bounds.width, bounds.height) * 2,
      });
    };
    const complete = (event: AnimationEvent) => {
      if (event.target === layer.firstElementChild) setPulse(null);
    };
    button.addEventListener("click", activate);
    layer.addEventListener("animationend", complete);
    return () => {
      button.removeEventListener("click", activate);
      layer.removeEventListener("animationend", complete);
    };
  }, []);
  return (
    <span ref={surface} className="mushaf-press-feedback" aria-hidden="true">
      {pulse && (
        <span
          key={pulse.id}
          className="mushaf-press-wave"
          style={
            {
              "--press-x": `${pulse.x}px`,
              "--press-y": `${pulse.y}px`,
              "--press-size": `${pulse.size}px`,
            } as CSSProperties
          }
        />
      )}
    </span>
  );
}
