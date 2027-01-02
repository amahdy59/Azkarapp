import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type RefObject } from "react";
import "./scroll-edge.css";

interface ScrollEdgeViewportProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "section";
  frameClassName?: string;
  viewportRef?: RefObject<HTMLElement>;
  edgeSurface?: string;
}

/** Decorates the existing native scroll owner without changing its focus or scroll position. */
export function ScrollEdgeViewport({
  as: Viewport = "div",
  children,
  viewportRef,
  frameClassName,
  edgeSurface,
  className,
  ...props
}: ScrollEdgeViewportProps) {
  const localRef = useRef<HTMLElement>(null);
  const scrollRef = viewportRef ?? localRef;

  useEffect(() => {
    const viewport = scrollRef.current;
    if (!viewport) return;
    const update = () => {
      const distance = viewport.scrollHeight - viewport.clientHeight;
      const before = viewport.scrollTop > 1;
      const after = distance - viewport.scrollTop > 1;
      if (viewport.hasAttribute("data-scroll-before") !== before)
        viewport.toggleAttribute("data-scroll-before", before);
      if (viewport.hasAttribute("data-scroll-after") !== after) viewport.toggleAttribute("data-scroll-after", after);
    };
    update();
    viewport.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    observer?.observe(viewport);
    if (viewport.firstElementChild) observer?.observe(viewport.firstElementChild);
    return () => {
      viewport.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [scrollRef]);

  return (
    <div
      className={frameClassName ? `scroll-edge-frame ${frameClassName}` : "scroll-edge-frame"}
      style={edgeSurface ? ({ "--scroll-edge-surface": edgeSurface } as CSSProperties) : undefined}
    >
      <Viewport
        {...props}
        ref={scrollRef as RefObject<HTMLDivElement>}
        className={className}
        data-scroll-edge-viewport=""
      >
        {children}
      </Viewport>
    </div>
  );
}
