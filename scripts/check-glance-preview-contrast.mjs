import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { URL } from "node:url";

const sources = [
  "../android/app/src/glanceFeasibility/res/values/glance_feasibility.xml",
  "../android/app/src/glanceFeasibility/res/values/glance_palettes.xml",
];
const xml = sources.map((path) => readFileSync(new URL(path, import.meta.url), "utf8")).join("");
const colors = Object.fromEntries(
  [...xml.matchAll(/<color name="([^"]+)">#([0-9a-f]{6})<\/color>/gi)].map((match) => [match[1], match[2]]),
);

function luminance(hex) {
  assert.ok(hex, "Missing color resource");
  const channels = hex.match(/../g).map((value) => {
    const channel = parseInt(value, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function verify(label, foreground, background) {
  const a = luminance(colors[foreground]);
  const b = luminance(colors[background]);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  assert.ok(ratio >= 4.5, label + " contrast is " + ratio.toFixed(2) + ":1");
  return ratio;
}

const ratios = [];
for (const mode of [
  "light",
  "dark",
  "night",
  "emerald",
  "ivory",
  "graphite",
  "amoled",
  "material_light",
  "material_dark",
]) {
  const status = ["light", "dark", "night"].includes(mode) ? (mode === "light" ? "light" : "dark") : mode;
  const surface = "glance_surface_" + mode;
  for (const foreground of [
    "glance_text_" + mode,
    "glance_muted_" + mode,
    "glance_gold_text_" + mode,
    "glance_upcoming_" + status,
    "glance_prepare_" + status,
    "glance_soon_" + status,
  ]) {
    ratios.push(verify(mode + " " + foreground, foreground, surface));
  }
  for (const foreground of ["glance_text_" + mode, "glance_muted_" + mode, "glance_gold_text_" + mode]) {
    ratios.push(verify(mode + " raised " + foreground, foreground, "glance_raised_" + mode));
  }
  ratios.push(
    verify(
      mode + " selected",
      ["light", "dark", "night"].includes(mode) ? "glance_selected_text" : "glance_selected_text_" + mode,
      "glance_selected_" + status,
    ),
  );
}
console.log(ratios.length + " contrast pairs passed. Minimum " + Math.min(...ratios).toFixed(2) + ":1.");
