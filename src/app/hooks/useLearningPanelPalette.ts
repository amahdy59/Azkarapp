import { useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

const paletteProperties = [
  "--reading-canvas",
  "--background",
  "--card",
  "--popover",
  "--foreground",
  "--card-foreground",
  "--popover-foreground",
  "--muted",
  "--muted-foreground",
  "--secondary",
  "--secondary-foreground",
  "--accent",
  "--accent-foreground",
  "--primary",
  "--primary-foreground",
  "--ring",
  "--border",
  "--border-control",
] as const;

/** The book's opaque palette follows its portalled tools. Inline custom
 * properties prevent the global Glass dialog palette from replacing it. */
export function useLearningPanelPalette(canvas: RefObject<HTMLElement>, open: boolean, theme: string) {
  const [palette, setPalette] = useState<CSSProperties>();
  useLayoutEffect(() => {
    if (!open || !canvas.current) return;
    const style = getComputedStyle(canvas.current);
    const values = Object.fromEntries(paletteProperties.map((key) => [key, style.getPropertyValue(key).trim()]));
    setPalette(values as CSSProperties);
  }, [canvas, open, theme]);
  return palette;
}
