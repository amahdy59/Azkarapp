import type { MushafPageTheme } from "../types";
export const tajweedPalette = (theme: MushafPageTheme) => (theme === "light" ? "light" : "dark");
/** Uniform CSS presentation keeps source hue groups; source font bytes stay unchanged. */
export const tajweedInkFilter = (theme: MushafPageTheme) =>
  theme === "light" ? "brightness(0.6)" : "contrast(0.4) brightness(1.45)";
