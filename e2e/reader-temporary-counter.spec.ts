import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { getAzkarForMode } from "../src/app/content/azkar";
import { formatNumerals } from "../src/app/formatting";
import { t } from "../src/app/i18n";
import { installStableLayoutAudio } from "./helpers/stable-layout-audio";

const entries = getAzkarForMode("evening", "complete");
const index = entries.findIndex((zikr) => zikr.repetitionCount >= 10 && zikr.audioAssetId);
const current = entries[index];
const scenarios = [
  { width: 390, height: 844, themeMode: "midnight", appMaterial: "glass", enlarged: false },
  { width: 320, height: 800, themeMode: "dark", appMaterial: "glass", enlarged: true },
  { width: 834, height: 1112, themeMode: "light", appMaterial: "solid", enlarged: false },
  { width: 1440, height: 900, themeMode: "dark", appMaterial: "glass", enlarged: false },
] as const;

for (const language of ["ar", "en"] as const) {
  test(`temporary counter for a different collection's floating recording ${language} @cross-browser`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await installStableLayoutAudio(page);
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "midnight", appMaterial: "glass", reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.goto(`/#/azkar/evening/${index + 1}`);
    await page.getByTestId("counter-surface").click();
    await page.getByTestId("reader-audio-dock-button").click();
    const player = page.getByRole("region", { name: t(language, "audioPlayer.region"), exact: true });
    const recording = await player.getByTestId("audio-compact-title").textContent();
    const morning = getAzkarForMode("morning", "complete");
    const otherIndex = morning.findIndex(
      (zikr) => zikr.repetitionCount >= 10 && zikr.canonicalKey !== current.canonicalKey,
    );
    const other = morning[otherIndex];
    await page.evaluate(
      (hash) => {
        location.hash = hash;
      },
      `#/azkar/morning/${otherIndex + 1}`,
    );
    const temporary = page.getByTestId("temporary-counter-surface");
    await expect(page.getByTestId("reader-screen")).toHaveAttribute("data-zikr-id", other.id);
    await expect(temporary).toBeVisible();
    await expect(page.getByTestId("counter-surface")).not.toBeVisible();
    await expect(temporary).toHaveAccessibleName(
      `${t(language, "counter.countDisplayedDhikr")} ${formatNumerals(0, language)} / ${formatNumerals(other.repetitionCount, language)}`,
    );
    await temporary.click();
    await expect(player.getByTestId("audio-compact-title")).toHaveText(recording!);
    // If the ordinary counter is no longer covered, the extra control must go.
    await player.evaluate((element) => {
      element.style.bottom = "440px";
      window.dispatchEvent(new Event("resize"));
    });
    await expect(temporary).toHaveCount(0);
    await expect(page.getByTestId("reader-counter-stack")).not.toHaveAttribute("inert");
    await expect(page.getByTestId("counter-surface")).toBeVisible();
    await player.evaluate((element) => {
      element.style.removeProperty("bottom");
      window.dispatchEvent(new Event("resize"));
    });
    await expect(temporary).toBeVisible();
    await expect(page.getByTestId("reader-counter-stack")).toHaveAttribute("inert");
    expect(
      await page.getByTestId("reader-support-actions").evaluate((element) => {
        const stack = element.closest('[data-testid="reader-counter-stack"]')!;
        return getComputedStyle(stack).opacity;
      }),
    ).toBe("0");
    const counterBounds = (await temporary.boundingBox())!;
    const cardBounds = (await player.locator(".audio-compact-card").boundingBox())!;
    expect(counterBounds.y + counterBounds.height).toBeLessThanOrEqual(cardBounds.y - 8);
    await page.screenshot({
      path: testInfo.outputPath(`temporary-counter-global-${language}.png`),
      scale: "css",
      animations: "disabled",
    });
    await player.getByRole("button", { name: t(language, "audioPlayer.expand"), exact: true }).click();
    await expect(temporary).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(temporary).toBeVisible();
    await page.evaluate(() => {
      location.hash = "#/settings";
    });
    await expect(temporary).toHaveCount(0);
    await expect(player).toBeVisible();
    await page.evaluate(
      (hash) => {
        location.hash = hash;
      },
      `#/azkar/morning/${otherIndex + 1}`,
    );
    await expect(temporary).toBeVisible();
    await player.getByRole("button", { name: t(language, "audioPlayer.stop"), exact: true }).click();
    await expect(temporary).toHaveCount(0);
    await expect(page.getByTestId("counter-surface")).toBeVisible();
    await expect(page.getByTestId("counter-surface")).toHaveAccessibleName(
      new RegExp(`${formatNumerals(1, language)} / ${formatNumerals(other.repetitionCount, language)}$`),
    );
    await page.evaluate(
      (hash) => {
        location.hash = hash;
      },
      `#/azkar/evening/${index + 1}`,
    );
    await expect(page.getByTestId("counter-surface")).toHaveAccessibleName(
      new RegExp(`${formatNumerals(1, language)} / ${formatNumerals(current.repetitionCount, language)}$`),
    );
  });
  for (const scenario of scenarios) {
    test(`temporary counter lifecycle ${language} ${scenario.width}px @cross-browser`, async ({ page }, testInfo) => {
      expect(index).toBeGreaterThanOrEqual(0);
      await page.setViewportSize(scenario);
      await page.emulateMedia({ reducedMotion: scenario.width === 390 ? "no-preference" : "reduce" });
      await installStableLayoutAudio(page);
      await page.addInitScript(
        ({ language, scenario }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          if (!localStorage.getItem("azkarapp.state.v1"))
            localStorage.setItem(
              "azkarapp.state.v1",
              JSON.stringify({
                settings: {
                  language,
                  ...scenario,
                  reduceMotion: scenario.width !== 390,
                  highContrast: scenario.enlarged,
                  reduceTransparency: scenario.enlarged,
                },
                profile: { isGuest: true },
              }),
            );
        },
        { language, scenario },
      );
      await page.goto(`/#/azkar/evening/${index + 1}`);
      const normal = page.getByTestId("counter-surface");
      const temporary = page.getByTestId("temporary-counter-surface");
      const ratio = (count: number) =>
        `${formatNumerals(count, language)} / ${formatNumerals(current.repetitionCount, language)}`;
      await expect(temporary).toHaveCount(0);
      await normal.click();
      await expect(normal).toHaveAccessibleName(new RegExp(`${ratio(1)}$`));
      await page.getByTestId("reader-audio-dock-button").click();
      const player = page.getByRole("region", { name: t(language, "audioPlayer.region"), exact: true });
      await expect(player).toHaveAttribute("data-variant", "compact");
      await expect(normal).toHaveCount(0);
      await expect(temporary).toHaveAccessibleName(`${t(language, "counter.countDisplayedDhikr")} ${ratio(1)}`);
      if (scenario.enlarged)
        await page.locator("html").evaluate((element) => {
          element.style.fontSize = "32px";
        });
      await temporary.click();
      await temporary.focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Space");
      await expect(temporary).toHaveAccessibleName(`${t(language, "counter.countDisplayedDhikr")} ${ratio(4)}`);
      // Enlarged/short views recover through native scrolling; both the whole
      // player and the adjacent counter must then remain visible and hit-testable.
      await player.scrollIntoViewIfNeeded();
      const counterBounds = (await temporary.boundingBox())!;
      const playerBounds = (await player.boundingBox())!;
      expect(counterBounds.width).toBeGreaterThanOrEqual(44);
      expect(counterBounds.height).toBeGreaterThanOrEqual(44);
      expect(counterBounds.x).toBeGreaterThanOrEqual(0);
      expect(counterBounds.y).toBeGreaterThanOrEqual(0);
      expect(counterBounds.x + counterBounds.width).toBeLessThanOrEqual(scenario.width);
      expect(counterBounds.y + counterBounds.height).toBeLessThanOrEqual(playerBounds.y - 8);
      expect(playerBounds.y + playerBounds.height).toBeLessThanOrEqual(scenario.height + 1);
      expect(
        await temporary.evaluate((button) => {
          const r = button.getBoundingClientRect();
          return button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        }),
      ).toBe(true);
      expect(await page.locator("html").evaluate((element) => element.scrollWidth <= window.innerWidth)).toBe(true);
      await page.screenshot({
        path: testInfo.outputPath(`temporary-counter-${language}-${scenario.width}.png`),
        scale: "css",
        animations: "disabled",
      });
      await player.getByRole("button", { name: t(language, "audioPlayer.pause"), exact: true }).click();
      await expect(temporary).toBeVisible();
      await player.getByRole("button", { name: t(language, "audioPlayer.expand"), exact: true }).click();
      await expect(temporary).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(temporary).toHaveAccessibleName(`${t(language, "counter.countDisplayedDhikr")} ${ratio(4)}`);
      const a11y = await new AxeBuilder({ page }).include('[data-testid="reader-temporary-counter"]').analyze();
      expect(a11y.violations).toEqual([]);
      if (scenario.width === 834) {
        await page.emulateMedia({ forcedColors: "active" });
        await temporary.focus();
        await expect(temporary).toBeFocused();
        await page.screenshot({
          path: testInfo.outputPath(`temporary-counter-forced-colors-${language}.png`),
          scale: "css",
        });
        await page.emulateMedia({ forcedColors: "none" });
      }
      await player.getByRole("button", { name: t(language, "audioPlayer.stop"), exact: true }).click();
      await expect(temporary).toHaveCount(0);
      await expect(normal).toHaveAccessibleName(new RegExp(`${ratio(4)}$`));
      await expect(normal).toBeFocused();
      await page.reload();
      await expect(temporary).toHaveCount(0);
      await expect(normal).toHaveAccessibleName(new RegExp(`${ratio(4)}$`));
    });
  }
}
