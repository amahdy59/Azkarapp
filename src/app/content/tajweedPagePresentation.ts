import type { MushafPageTheme, TajweedRuleGroupId } from "../types";

export const TAJWEED_RULE_GROUPS: readonly TajweedRuleGroupId[] = [1, 5, 4, 9, 3, 6, 8, 7];

/** Base CPAL palette entries audited from Quran Foundation's V4 fonts (palette 0 = light, 1 = dark). */
export const TAJWEED_SOURCE_COLORS: Record<TajweedRuleGroupId, { light: string; dark: string }> = {
  1: { light: "#A5A5A5", dark: "#999999" },
  5: { light: "#CE9E00", dark: "#FFC1E0" },
  4: { light: "#FF7B00", dark: "#FF8E3B" },
  9: { light: "#F40000", dark: "#FF5E8E" },
  3: { light: "#B50000", dark: "#E30000" },
  6: { light: "#09B000", dark: "#26B55D" },
  8: { light: "#2FADFF", dark: "#00DEFF" },
  7: { light: "#3F48E6", dark: "#3C84D5" },
};

export const tajweedPalette = (theme: MushafPageTheme) => (theme === "light" ? "light" : "dark");

/** Uniform CSS presentation keeps source hue groups; source font bytes stay unchanged. */
export const tajweedInkFilter = (theme: MushafPageTheme) =>
  theme === "light" ? "brightness(0.6)" : "contrast(0.4) brightness(1.45)";

/**
 * Computes the exact rendered RGB hex color produced by `tajweedInkFilter(theme)` on the
 * source QF V4 CPAL palette color, matching `scripts/tajweed-rendering/audit-filter-contrast.py`.
 */
export function tajweedRenderedColor(groupId: TajweedRuleGroupId, theme: MushafPageTheme): string {
  const paletteKey = tajweedPalette(theme);
  const rawHex = TAJWEED_SOURCE_COLORS[groupId][paletteKey];
  const channels = [1, 3, 5].map((idx) => Number.parseInt(rawHex.slice(idx, idx + 2), 16));
  const transformed =
    paletteKey === "light"
      ? channels.map((c) => Math.round(c * 0.6))
      : channels.map((c) => Math.round(Math.min(255, (c * 0.4 + 76.5) * 1.45)));
  return (
    "#" +
    transformed
      .map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/**
 * SVG `feColorMatrix` values that turn COLR source ink into default monochrome Quran ink
 * without using `@font-palette-values override-colors` (which can crash Chromium Skia/COLR).
 */
export function tajweedMuteColorMatrix(theme: MushafPageTheme): string {
  const v = theme === "light" ? 0 : 1;
  return `0 0 0 0 ${v}  0 0 0 0 ${v}  0 0 0 0 ${v}  0 0 0 1 0`;
}
