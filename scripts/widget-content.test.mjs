import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { test } from "vitest";
import assert from "node:assert/strict";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";

test("prayer overview keeps its next-prayer and countdown hierarchy in both densities", () => {
  for (const suffix of ["", "_fill"]) {
    const layout = readFileSync(
      `android/app/src/main/res/layout/widget_countdown_overview_minimal${suffix}.xml`,
      "utf8",
    );
    assert.match(layout, /id="@\+id\/prayer_summary"[^>]*orientation="horizontal"[^>]*gravity="center_vertical"/);
    assert.match(
      layout,
      /id="@\+id\/prayer_summary_text"[^>]*orientation="vertical"[^>]*gravity="start\|center_vertical"/,
    );
    assert.match(layout, /id="@\+id\/prayer_countdown_group"[^>]*layout_marginStart="6dp"/);
  }
  const strip = readFileSync("android/app/src/main/res/layout/widget_countdown_strip.xml", "utf8");
  assert.match(strip, /id="@\+id\/prayer_morning_strip"/);
  const expanded = readFileSync("android/app/src/main/res/layout/widget_countdown_expanded.xml", "utf8");
  assert.match(expanded, /id="@\+id\/prayer_expanded_hero"[\s\S]*id="@\+id\/prayer_countdown_group"/);
});

test("owner artwork retains source SVGs and gradient vectors without runtime raster exports", () => {
  const manifest = JSON.parse(
    readFileSync("docs/agent/evidence/widget-program-2026-12-14/references/artwork-svg/manifest.json", "utf8"),
  );
  assert.equal(manifest.entries.length, 21);
  for (const entry of manifest.entries) {
    for (const [path, expected] of [
      [entry.source, entry.sourceSha256],
      [entry.target, entry.targetSha256],
    ]) {
      assert.equal(createHash("sha256").update(readFileSync(path)).digest("hex"), expected, path);
    }
    const vector = readFileSync(entry.target, "utf8");
    assert.match(vector, /<vector /);
    assert.match(vector, entry.target.includes("geometric_pattern") ? /android:strokeColor/ : /<gradient/);
    assert.doesNotMatch(vector, /<bitmap/);
  }
});

test("dhikr and ayah widget records preserve complete source text and attribution", () => {
  const asset = JSON.parse(readFileSync("android/app/src/main/assets/widget-content.json", "utf8"));
  const { AUTHENTIC_AZKAR_COLLECTION } = loadTypeScriptModule("src/app/content/authenticAzkar.ts");
  const { RELEVANT_NOW_VERSES } = loadTypeScriptModule("src/app/content/relevantNowVerses.ts");
  for (const item of AUTHENTIC_AZKAR_COLLECTION) {
    const entry = asset.dhikr.find((entry) => entry.id === item.id);
    assert.equal(entry.ar.text, item.textAr);
    assert.equal(entry.en.text, item.textEn);
    assert.equal(entry.ar.reference, item.sourceRefAr);
    assert.equal(entry.en.reference, item.sourceRefEn);
  }
  for (const item of RELEVANT_NOW_VERSES) {
    const entry = asset.ayah.find((entry) => entry.id === item.id);
    assert.equal(entry.ar.text, item.arabic);
    assert.equal(entry.en.text, item.english);
    assert.equal(entry.ar.reference, item.referenceArabic);
    assert.equal(entry.en.reference, item.reference);
  }
});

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
  const luminance = (hex) => {
    const linear = hex
      .slice(1)
      .match(/../g)
      .map((channel) => parseInt(channel, 16) / 255)
      .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  for (const mode of ["light", "dark", "midnight"]) {
    const paper = readFileSync(`android/app/src/main/res/drawable/widget_paper_${mode}.xml`, "utf8");
    for (const match of paper.matchAll(/android:(?:start|center|end)Color="(#[a-f0-9]{6})"/gi)) {
      for (const role of ["foreground", "muted", "primary"]) {
        const a = luminance(color(mode, role)),
          b = luminance(match[1]);
        assert.ok(
          (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5,
          `${mode}/${role}: native gradient contrast`,
        );
      }
    }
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
      for (const ground of [
        surface,
        composite(surface, fill("glass_tile")),
        composite(surface, fill("glass_selected")),
      ]) {
        const background = luminance("#" + ground.map((v) => v.toString(16).padStart(2, "0")).join(""));
        for (const role of ["primary", "foreground", "muted"]) {
          const ink = luminance(color(mode, mode !== "light" ? (role === "primary" ? "accent" : "foreground") : role));
          assert.ok((Math.max(ink, background) + 0.05) / (Math.min(ink, background) + 0.05) >= 4.5, mode + "/" + role);
        }
      }
    }
    for (const [foreground, background] of [
      ["foreground", "surface"],
      ["muted", "surface"],
      ["foreground", "tile"],
      ["primary", "tile"],
      ["on_primary", "primary"],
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
