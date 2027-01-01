import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import "./scroll-edge.css";

export interface ScrollEdgeViewportProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Opaque fallback surface used when transparency is reduced. */
  edgeSurface?: string;
}

/**
 * A native scrolling region with small, state-aware edge fades outside its
 * content flow. The scroll element stays keyboard-focusable and keeps the
 * caller's role, label, test id, and overflow classes.
 */
export function ScrollEdgeViewport({ children, className = "", edgeSurface, style, ...rest }: ScrollEdgeViewportProps) {
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const update = () => {
      const overflow = viewport.scrollHeight > viewport.clientHeight + 1;
      const atStart = viewport.scrollTop <= 1;
      const atEnd = viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop <= 1;
      viewport.dataset.scrollEdgeOverflow = overflow ? "true" : "false";
      viewport.dataset.scrollEdgeStart = atStart ? "true" : "false";
      viewport.dataset.scrollEdgeEnd = atEnd ? "true" : "false";
    };

    update();
    viewport.addEventListener("scroll", update, { passive: true });
    const resizeObserver = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    resizeObserver?.observe(viewport);
    if (viewport.firstElementChild instanceof HTMLElement) resizeObserver?.observe(viewport.firstElementChild);
    return () => {
      viewport.removeEventListener("scroll", update);
      resizeObserver?.disconnect();
    };
  }, []);

  const frameStyle = edgeSurface ? ({ "--scroll-edge-surface": edgeSurface } as CSSProperties) : undefined;

  return (
    <div className="scroll-edge-frame" style={frameStyle}>
      <div
        {...rest}
        ref={viewportRef}
        data-scroll-edge-viewport=""
        className={`scroll-edge-viewport ${className}`.trim()}
        style={style}
      >
        {children}
      </div>
      <span data-scroll-edge-fade="top" aria-hidden="true" />
      <span data-scroll-edge-fade="bottom" aria-hidden="true" />
    </div>
  );
}
