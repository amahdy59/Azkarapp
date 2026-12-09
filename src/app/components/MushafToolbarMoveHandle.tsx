import { useEffect, useRef } from "react";
import { ControlTooltip } from "./ControlTooltip";
import { GripHorizontal } from "./mushafToolbarIcons";
import { readerOptionsText } from "../i18n/mushafReaderOptions";
import type { AppLanguage } from "../types";

/** Visit-local toolbar movement; the reader and its content never move with it. */
export function MushafToolbarMoveHandle({ language }: { language: AppLanguage }) {
  const handle = useRef<HTMLButtonElement>(null);
  const offset = useRef({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const move = (dx: number, dy: number, reset = false) => {
    const rail = handle.current?.closest<HTMLElement>('[data-mushaf-chrome="rail"]');
    const reader = rail?.closest<HTMLElement>(".mushaf-reader-viewer");
    if (!rail || !reader) return;
    if (reset) offset.current = { x: 0, y: 0 };
    else {
      const r = rail.getBoundingClientRect(),
        frame = reader.getBoundingClientRect();
      offset.current.x += Math.max(frame.left + 8 - r.left, Math.min(dx, frame.right - 8 - r.right));
      offset.current.y += Math.max(frame.top + 8 - r.top, Math.min(dy, frame.bottom - 8 - r.bottom));
    }
    rail.style.translate = `${offset.current.x}px ${offset.current.y}px`;
  };
  useEffect(() => {
    const rail = handle.current?.closest<HTMLElement>('[data-mushaf-chrome="rail"]');
    const reset = () => {
      offset.current = { x: 0, y: 0 };
      if (rail) rail.style.translate = "";
    };
    window.addEventListener("resize", reset);
    return () => {
      window.removeEventListener("resize", reset);
      reset();
    };
  }, []);
  const label = readerOptionsText(language, "moveToolbar");
  return (
    <ControlTooltip label={label} direction={language === "ar" ? "rtl" : "ltr"}>
      {(help) => (
        <button
          {...help}
          ref={handle}
          type="button"
          className="mushaf-toolbar-move"
          data-testid="mushaf-toolbar-move"
          aria-label={label}
          aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Home"
          onDoubleClick={() => move(0, 0, true)}
          onKeyDown={(event) => {
            const steps: Record<string, [number, number]> = {
              ArrowLeft: [-16, 0],
              ArrowRight: [16, 0],
              ArrowUp: [0, -16],
              ArrowDown: [0, 16],
            };
            if (event.key === "Home" || steps[event.key]) {
              event.preventDefault();
              event.stopPropagation();
              if (event.key === "Home") move(0, 0, true);
              else move(...steps[event.key]!);
            }
          }}
          onPointerDown={(event) => {
            help.onPointerDown?.(event);
            if (event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerMove={(event) => {
            if (!drag.current) return;
            move(event.clientX - drag.current.x, event.clientY - drag.current.y);
            drag.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        >
          <GripHorizontal />
        </button>
      )}
    </ControlTooltip>
  );
}
