import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** Keep the complete identity on the top row only when both edge groups fit. */
export function AudioExpandedHeader({ children }: { children: ReactNode }) {
  const headerRef = useRef<HTMLDivElement>(null);
  const [inlineWidth, setInlineWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const stop = header.querySelector<HTMLElement>(".audio-header-stop");
    const actions = header.querySelector<HTMLElement>(".audio-expanded-end-actions");
    const names = Array.from(header.querySelectorAll<HTMLElement>(".audio-track-title, .audio-header-reciter"));
    const canvas = document.createElement("canvas");
    let active = true;
    const measure = () => {
      if (!active || !header.clientWidth) return;
      const context = canvas.getContext("2d");
      if (!context) return;
      const nameWidth =
        Math.ceil(
          Math.max(
            0,
            ...names.map((name) => {
              const css = getComputedStyle(name);
              context.font = css.font || `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
              const text = name.textContent ?? "";
              const spacing = Number.parseFloat(css.letterSpacing) || 0;
              return context.measureText(text).width + spacing * Math.max(0, Array.from(text).length - 1);
            }),
          ),
        ) + 4;
      const edgeWidth = Math.max(stop?.getBoundingClientRect().width ?? 0, actions?.getBoundingClientRect().width ?? 0);
      const gap = Number.parseFloat(getComputedStyle(header).columnGap) || 0;
      const next = nameWidth + 2 * (edgeWidth + gap) <= header.clientWidth ? nameWidth : null;
      setInlineWidth((previous) => (previous === next ? previous : next));
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    for (const node of [header, stop, actions, ...names]) if (node) observer?.observe(node);
    const mutation = new MutationObserver(measure);
    mutation.observe(header, { childList: true, subtree: true, characterData: true });
    document.fonts?.addEventListener("loadingdone", measure);
    void document.fonts?.ready.then(measure);
    return () => {
      active = false;
      observer?.disconnect();
      mutation.disconnect();
      document.fonts?.removeEventListener("loadingdone", measure);
    };
  }, []);
  return (
    <div
      ref={headerRef}
      className="audio-expanded-header relative grid shrink-0 items-center"
      data-audio-header-inline={inlineWidth !== null}
      style={inlineWidth === null ? undefined : ({ "--audio-header-name-width": `${inlineWidth}px` } as CSSProperties)}
    >
      {children}
    </div>
  );
}
