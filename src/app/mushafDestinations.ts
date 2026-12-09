/** Preference identities; no Quran text or page data is stored in this setting. */
export const DEFAULT_MUSHAF_SHORTCUTS = ["surah:1", "surah:2", "surah:18", "surah:36", "surah:67", "juz:30"];
export const MAX_MUSHAF_SHORTCUTS = 6;
export function normalizeMushafNumerals(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) - (digit <= "٩" ? 0x660 : 0x6f0)));
}

export function normalizeMushafShortcuts(value: unknown): string[] {
  if (!Array.isArray(value)) return [...DEFAULT_MUSHAF_SHORTCUTS];
  return [
    ...new Set(
      value.filter((item): item is string => {
        if (typeof item !== "string") return false;
        const match = /^(surah|juz):([1-9]\d*)$/.exec(item);
        return Boolean(match && Number(match[2]) <= (match[1] === "surah" ? 114 : 30));
      }),
    ),
  ].slice(0, MAX_MUSHAF_SHORTCUTS);
}

/** Landmarks across physical pages, not religious/textual division boundaries. */
export const MUSHAF_PAGE_POSITIONS = Array.from({ length: 9 }, (_, eighth) => ({
  eighth,
  page: 1 + Math.round((603 * eighth) / 8),
  percent: eighth * 12.5,
}));
