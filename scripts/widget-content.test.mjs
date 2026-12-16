import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { test } from "vitest";
import assert from "node:assert/strict";

test("native widget asset is current and preserves every complete reviewed quotation and meaning", () => {
  execFileSync(process.execPath, ["scripts/pack-widget-content.mjs", "--check"], { stdio: "pipe" });
  const asset = JSON.parse(readFileSync("android/app/src/main/assets/widget-content.json", "utf8"));
  const source = JSON.parse(readFileSync("src/app/content/homeReminderReadings.json", "utf8"));
  const index = JSON.parse(readFileSync("src/app/native/widgetHadithIndex.json", "utf8"));
  assert.equal(new Set(asset.hadith.map((entry) => entry.id)).size, asset.hadith.length);
  assert.deepEqual(
    asset.hadith.map(({ id, contexts }) => ({ id, contexts })),
    index,
  );
  for (const entry of asset.hadith) {
    assert.equal(entry.ar.text, source[entry.id].arabic);
    assert.equal(entry.en.text, source[entry.id].english);
    assert.equal(entry.ar.meaning, source[entry.id].meaningArabic);
    assert.equal(entry.en.meaning, source[entry.id].meaningEnglish);
    assert.ok(entry.ar.reference && entry.en.reference);
    assert.match(entry.url, /^https:\/\/sunnah\.com\//);
  }
  assert.ok(asset.hadith.some((entry) => entry.id === "N02"));
});

test("native widget palettes and product icons remain bound to the app design system", () => {
  execFileSync(process.execPath, ["scripts/pack-widget-design.mjs", "--check"], { stdio: "pipe" });
  const resources = readFileSync("android/app/src/main/res/values/widget_colors.xml", "utf8");
  const color = (mode, role) => resources.match(new RegExp(`name="widget_${mode}_${role}">(#[a-fA-F0-9]+)<`))[1];
  const design = JSON.parse(readFileSync("docs/agent/specs/widget-design-tokens-v2.json", "utf8"));
  const luminance = (hex) => {
    const linear = hex
      .slice(1)
      .match(/../g)
      .map((channel) => parseInt(channel, 16) / 255)
      .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  for (const mode of ["light", "dark", "midnight"]) {
    const sourceMode = mode === "midnight" ? "night" : mode;
    assert.equal(color(mode, "surface").toLowerCase(), design.colors.surface[sourceMode].toLowerCase());
    assert.equal(
      color(mode, "primary").toLowerCase(),
      design.colors[mode === "light" ? "goldLight" : "gold"][sourceMode].toLowerCase(),
    );
    // Composite actual Android ARGB fills over both wallpaper extremes.
    // Every channel is monotone between these bounds.
    const rgb = (hex) => hex.match(/[a-f0-9]{2}/gi).map((pair) => parseInt(pair, 16));
    const composite = (back, argb) => {
      const [alpha, ...fill] = rgb(argb);
      return back.map((value, i) => Math.round(value + ((fill[i] - value) * alpha) / 255));
    };
    const fill = (kind) =>
      readFileSync(`android/app/src/main/res/drawable/widget_${kind}_${mode}.xml`, "utf8").match(
        /<solid android:color="#([a-f0-9]{8})"/i,
      )[1];
    for (const wallpaper of [
      [0, 0, 0],
      [255, 255, 255],
    ]) {
      const surface = composite(wallpaper, fill("glass"));
      for (const [ground, roles] of [
        [surface, [mode === "light" ? "primary" : "accent", "foreground", "muted"]],
        [composite(surface, fill("glass_tile")), [mode === "light" ? "primary" : "accent", "foreground", "muted"]],
        [composite(surface, fill("glass_selected")), ["on_primary"]],
      ]) {
        const background = luminance("#" + ground.map((v) => v.toString(16).padStart(2, "0")).join(""));
        for (const role of roles) {
          const ink = luminance(color(mode, role));
          assert.ok((Math.max(ink, background) + 0.05) / (Math.min(ink, background) + 0.05) >= 4.5, mode + "/" + role);
        }
      }
    }
    for (const [foreground, background] of [
      ["foreground", "surface"],
      ["muted", "surface"],
      ["foreground", "tile"],
      ["primary", "tile"],
      ["on_primary", "active_fill"],
    ]) {
      const a = luminance(color(mode, foreground)),
        b = luminance(color(mode, background));
      assert.ok(
        (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5,
        `${mode}: ${foreground}/${background} contrast`,
      );
    }
  }
});
