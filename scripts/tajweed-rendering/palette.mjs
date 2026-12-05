// Quran Foundation's published V4 colour key; these indices are checked against exact font CPAL bytes.
export const COLOUR_KEY = [
  { index: 1, name: "Silent letter", light: "#A5A5A5", dark: "#999999" },
  { index: 5, name: "Normal madd", light: "#CE9E00", dark: "#FFC1E0" },
  { index: 4, name: "Separated madd", light: "#FF7B00", dark: "#FF8E3B" },
  { index: 9, name: "Connected madd", light: "#F40000", dark: "#FF5E8E" },
  { index: 3, name: "Necessary madd", light: "#B50000", dark: "#E30000" },
  { index: 6, name: "Ghunna / ikhfa", light: "#09B000", dark: "#26B55D" },
  { index: 8, name: "Qalqala", light: "#2FADFF", dark: "#00DEFF" },
  { index: 7, name: "Tafkhim", light: "#3F48E6", dark: "#3C84D5" },
];
export const GROUNDS = { light: "#fffdf8", dark: "#292d30", midnight: "#10151d" };
export function rgb(hex) {
  if (!/^#[a-f\d]{6}$/i.test(hex)) throw Error("Invalid colour");
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}
export function luminance(colour) {
  const c = rgb(colour).map((x) => {
    const s = x / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
}
export function contrast(a, b) {
  const x = [luminance(a), luminance(b)].sort((a, b) => a - b);
  return (x[1] + 0.05) / (x[0] + 0.05);
}
export function adjustColour(colour, ground, target = 4.6) {
  if (!Number.isFinite(target) || target < 4.5 || target > 21) throw Error("Invalid contrast target");
  if (contrast(colour, ground) >= target) return colour.toUpperCase();
  const towards = contrast("#000000", ground) > contrast("#FFFFFF", ground) ? 0 : 255;
  const base = rgb(colour);
  for (let step = 1; step <= 1000; step++) {
    const h =
      "#" +
      base
        .map((v) =>
          Math.round(v + ((towards - v) * step) / 1000)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    if (contrast(h, ground) >= target) return h.toUpperCase();
  }
  throw Error("Unreachable contrast");
}
export function proposePalette(theme) {
  const ground = GROUNDS[theme];
  if (!ground) throw Error("Unknown theme");
  return COLOUR_KEY.map((row) => {
    const original = row[theme === "light" ? "light" : "dark"],
      adjusted = adjustColour(original, ground);
    return { ...row, original, adjusted, ratio: contrast(adjusted, ground) };
  });
}
/** Remaining ordinary ink layers are paint, not additional named rule groups.
 * Indices 10/11/12 occur only in verse-marker ornaments/backgrounds; leave
 * those source layers intact. Index 13 also contains verse numerals.
 */
export function proposeCompletePalette(theme) {
  const ground = GROUNDS[theme];
  if (!ground) throw Error("Unknown theme");
  const ink = theme === "light" ? "#000000" : "#FFFFFF";
  const gray = adjustColour(theme === "light" ? "#A5A5A5" : "#999999", ground);
  return [
    ...proposePalette(theme).map(({ index, adjusted }) => ({ index, adjusted })),
    ...[0, 13, 14].map((index) => ({ index, adjusted: ink })),
    ...[2, 15].map((index) => ({ index, adjusted: gray })),
  ];
}
export function proposalCss(family, theme) {
  if (!/^lab-[1-9]\d{0,2}-(v4|colrv1)(-(light|dark|midnight))?$/.test(family)) throw Error("Unknown family");
  return `@font-palette-values --phase4-${theme}-${family}{font-family:"${family}";base-palette:${theme === "light" ? 0 : 1};override-colors:${proposePalette(
    theme,
  )
    .map((r) => `${r.index} ${r.adjusted}`)
    .join(",")}}:root[data-theme="${theme}"] #candidate .ink{font-palette:--phase4-${theme}-${family} !important}`;
}
