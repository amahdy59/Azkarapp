import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";
import { formatNumerals } from "../src/app/formatting";
import { getAzkarForMode } from "../src/app/content/azkar";
import { listeningCases, listeningTiming, openListeningPage } from "./helpers/quran-listening";
import { revealAudioReadingOptions } from "./helpers/audio-reading-options";

test.use({ serviceWorkers: "block" });

const contrastExpression = (node: Element) => {
  const rect = node.getBoundingClientRect();
  const css = getComputedStyle(node);
  const luminance = (color: string) => {
    const rgb = color
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map(Number)
      .map((c) => c / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return rgb[0]! * 0.2126 + rgb[1]! * 0.7152 + rgb[2]! * 0.0722;
  };
  const fill = luminance(css.backgroundColor);
  const ink = luminance(css.color);
  return {
    width: rect.width,
    height: rect.height,
    font: css.font,
    spacing: css.letterSpacing,
    fill: css.backgroundColor,
    ink: css.color,
    contrast: (Math.max(fill, ink) + 0.05) / (Math.min(fill, ink) + 0.05),
    underline: css.textDecorationLine,
  };
};

for (const language of ["ar", "en"] as const)
  for (const width of [320, 390, 834, 1440]) {
    test(`reading tracking settings ${language}-${width} @cross-browser`, async ({ page }, info) => {
      test.skip(
        info.project.name === "mobile-webkit-smoke" && width >= 834,
        "Desktop and tablet widths are verified on desktop Chromium and Firefox",
      );
      const item = listeningCases[0];
      const themeMode = language === "ar" ? "midnight" : "light";
      const player = await openListeningPage(
        page,
        item,
        language,
        { themeMode, appMaterial: language === "ar" ? "glass" : "solid" },
        { width, height: width === 320 ? 700 : 1000 },
      );
      if (width === 320)
        await page.locator("html").evaluate((node) => {
          node.style.fontSize = "32px";
        });
      const verse = listeningTiming(item).verses.find((verse) => verse.words?.length)!;
      await page.evaluate(
        (time) => {
          const audio = (window as unknown as { __listeningAudio: HTMLAudioElement }).__listeningAudio;
          audio.currentTime = time;
          audio.dispatchEvent(new Event("timeupdate"));
        },
        (verse.words![0]!.startMs + 1) / 1000,
      );
      const active = player.locator('[data-playback-word="true"]');
      await expect(active).toHaveCount(1);
      await expect(player).toHaveAttribute("data-word-emphasis", "high");
      await page.evaluate(() =>
        document.fonts.ready.then(
          () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
        ),
      );
      const text = await player.locator(".audio-expanded-text").textContent();
      const metrics = await active.evaluate((node) => {
        const rect = node.getBoundingClientRect(),
          css = getComputedStyle(node);
        return { width: rect.width, height: rect.height, font: css.font, spacing: css.letterSpacing };
      });
      const trigger = player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true });
      await trigger.click();
      await revealAudioReadingOptions(page);
      const reading = page.locator(".audio-reading-options");
      const follow = reading.getByRole("switch", { name: t(language, "quranListening.follow"), exact: true });
      const words = reading.getByRole("switch", { name: t(language, "quranListening.words"), exact: true });
      await expect(follow).toBeChecked();
      await expect(words).toBeChecked();
      const high = reading.getByRole("radio", { name: t(language, "audioPlayer.highVisibility"), exact: true });
      const calm = reading.getByRole("radio", { name: t(language, "audioPlayer.subtleHighlight"), exact: true });
      await expect(high).toBeChecked();
      await expect(high).toHaveAccessibleDescription(t(language, "audioPlayer.highVisibilityHint"));
      const choices = reading.locator(".audio-word-emphasis-choice");
      for (const choice of await choices.all()) {
        const bounds = (await choice.boundingBox())!;
        expect(bounds.width).toBeGreaterThanOrEqual(44);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
      }
      const previewGrounds = await reading
        .locator(".audio-word-preview")
        .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundColor));
      expect(previewGrounds.every((bg) => !bg.includes("rgba") && bg !== "transparent")).toBe(true);
      await high.scrollIntoViewIfNeeded();
      await high.focus();
      await page.keyboard.press("ArrowDown");
      await expect(calm).toBeChecked();
      await expect(calm).toBeFocused();
      const previewPaints = await reading.locator("[data-word-preview-active]").evaluateAll((nodes) =>
        nodes.map((node) => {
          const css = getComputedStyle(node);
          const luminance = (color: string) => {
            const rgb = color
              .match(/[\d.]+/g)!
              .slice(0, 3)
              .map(Number)
              .map((c) => c / 255)
              .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
            return rgb[0]! * 0.2126 + rgb[1]! * 0.7152 + rgb[2]! * 0.0722;
          };
          const fill = luminance(css.backgroundColor),
            ink = luminance(css.color);
          return {
            fill: css.backgroundColor,
            ink: css.color,
            underline: css.textDecorationLine,
            contrast: (Math.max(fill, ink) + 0.05) / (Math.min(fill, ink) + 0.05),
          };
        }),
      );
      expect(previewPaints[0]!.fill).not.toBe(previewPaints[1]!.fill);
      expect(previewPaints.every((paint) => paint.underline === "underline" && paint.contrast >= 7)).toBe(true);
      const calmActive = await active.evaluate(contrastExpression);
      expect(calmActive.contrast).toBeGreaterThanOrEqual(7);
      expect(calmActive.underline).toBe("underline");
      await high.check();
      await reading.locator(".audio-reading-tracking").scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `output/playwright/reading-tracking-2026-12-06/${info.project.name}/${language}-${width}-settings.png`,
        scale: "css",
      });
      expect((await new AxeBuilder({ page }).include(".audio-options-menu").analyze()).violations).toEqual([]);
      const next = reading.getByRole("combobox", { name: t(language, "quranListening.browsePage"), exact: true });
      await next.click();
      const options = page.getByRole("listbox");
      const protectedMenu = options.locator("xpath=ancestor-or-self::*[@data-dropdown-surface][1]");
      await expect(protectedMenu).toBeVisible();
      expect(
        await protectedMenu.evaluate((node) => {
          const rect = node.getBoundingClientRect(),
            css = getComputedStyle(node);
          return {
            inside: rect.left >= 0 && rect.right <= innerWidth + 1 && rect.top >= 0 && rect.bottom <= innerHeight + 1,
            opaque: !css.backgroundColor.includes("rgba") && css.opacity === "1",
            hit: node.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)),
          };
        }),
      ).toEqual({ inside: true, opaque: true, hit: true });
      await page.screenshot({
        path: `output/playwright/reading-tracking-2026-12-06/${info.project.name}/${language}-${width}-pages.png`,
        scale: "css",
      });
      await page.getByRole("option", { name: formatNumerals(item.next, language), exact: true }).click();
      await expect(next).toBeFocused();
      await expect(follow).not.toBeChecked();
      await follow.click();
      await expect(follow).toBeChecked();
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await expect(active).toHaveCount(1);
      const after = await active.evaluate(contrastExpression);
      expect(after).toMatchObject(metrics);
      expect(after.contrast).toBeGreaterThanOrEqual(7);
      expect(after.underline).toBe("underline");
      expect(after.fill).not.toBe(calmActive.fill);
      expect(await player.locator(".audio-expanded-text").textContent()).toBe(text);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await page.screenshot({
        path: `output/playwright/reading-tracking-2026-12-06/${info.project.name}/${language}-${width}-tracking.png`,
        scale: "css",
      });
    });
  }

test("calm and high visibility stay legible on light Mushaf paper in Glass mode @cross-browser", async ({
  page,
}, info) => {
  const item = listeningCases[0];
  const player = await openListeningPage(
    page,
    item,
    "ar",
    { themeMode: "midnight", appMaterial: "glass", mushafTheme: "light" },
    { width: 390, height: 844 },
  );
  const verse = listeningTiming(item).verses.find((v) => v.words?.length)!;
  await page.evaluate(
    (time) => {
      const audio = (window as unknown as { __listeningAudio: HTMLAudioElement }).__listeningAudio;
      audio.currentTime = time;
      audio.dispatchEvent(new Event("timeupdate"));
    },
    (verse.words![0]!.startMs + 1) / 1000,
  );
  const active = player.locator('[data-playback-word="true"]');
  await expect(active).toHaveCount(1);
  const highPaint = await active.evaluate(contrastExpression);
  expect(highPaint.contrast).toBeGreaterThanOrEqual(7);

  await player.getByRole("button", { name: t("ar", "audioPlayer.options"), exact: true }).click();
  await revealAudioReadingOptions(page);
  await page.getByRole("radio", { name: t("ar", "audioPlayer.subtleHighlight"), exact: true }).check();
  await page.keyboard.press("Escape");
  const calmPaint = await active.evaluate(contrastExpression);
  expect(calmPaint.contrast).toBeGreaterThanOrEqual(7);
  expect(calmPaint.underline).toBe("underline");
  expect(calmPaint.fill).not.toBe(highPaint.fill);
  await page.screenshot({
    path: `output/playwright/reading-tracking-2026-12-06/${info.project.name}/ar-glass-light-mushaf-calm.png`,
    scale: "css",
  });
});

test("devotional zikr listening uses High visibility default and clear Calm alternative", async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", reduceMotion: true, appMaterial: "solid", themeMode: "midnight" },
        routineMode: "complete",
        profile: { isGuest: true },
      }),
    );
    class DevotionalAudio extends EventTarget {
      private source = "";
      get src() {
        return this.source;
      }
      set src(value: string) {
        this.source = value ? new URL(value, location.href).href : "";
      }
      currentTime = 0.9;
      duration = 120;
      volume = 1;
      muted = false;
      playbackRate = 1;
      paused = true;
      ended = false;
      constructor() {
        super();
        Object.assign(window, { __devotionalAudio: this });
      }
      load() {
        this.dispatchEvent(new Event("loadedmetadata"));
        this.dispatchEvent(new Event("canplay"));
      }
      play() {
        this.paused = false;
        this.dispatchEvent(new Event("playing"));
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
        this.dispatchEvent(new Event("pause"));
      }
      removeAttribute(name: string) {
        if (name === "src") this.src = "";
      }
    }
    Object.defineProperty(window, "Audio", { value: DevotionalAudio });
  });
  const index = getAzkarForMode("evening", "complete").findIndex((item) => item.id === "e-hm-91");
  await page.goto(`./#/azkar/evening/${index + 1}`);
  await page.getByTestId("reader-audio-dock-button").click();
  const player = page.getByRole("region", { name: t("ar", "audioPlayer.region"), exact: true });
  await player.getByTestId("reader-audio-expand").click();
  await expect(player).toHaveAttribute("data-word-emphasis", "high");
  await page.evaluate(() => {
    const audio = (window as unknown as { __devotionalAudio: HTMLAudioElement }).__devotionalAudio;
    audio.currentTime = 0.9;
    audio.dispatchEvent(new Event("timeupdate"));
  });
  const active = player.locator("[data-listening-word]");
  await expect(active).toHaveCount(1);
  const highPaint = await active.evaluate(contrastExpression);
  expect(highPaint.contrast).toBeGreaterThanOrEqual(7);
  expect(highPaint.underline).toBe("underline");
  await page.screenshot({
    path: `output/playwright/reading-tracking-2026-12-06/${info.project.name}/ar-zikr-high-tracking.png`,
    scale: "css",
  });

  await player.getByRole("button", { name: t("ar", "audioPlayer.options"), exact: true }).click();
  await revealAudioReadingOptions(page);
  await page.getByRole("radio", { name: t("ar", "audioPlayer.subtleHighlight"), exact: true }).check();
  await page.keyboard.press("Escape");
  await expect(player).toHaveAttribute("data-word-emphasis", "subtle");
  const calmPaint = await active.evaluate(contrastExpression);
  expect(calmPaint.contrast).toBeGreaterThanOrEqual(7);
  expect(calmPaint.underline).toBe("underline");
  expect(calmPaint.fill).not.toBe(highPaint.fill);
  await page.screenshot({
    path: `output/playwright/reading-tracking-2026-12-06/${info.project.name}/ar-zikr-calm-tracking.png`,
    scale: "css",
  });
});
