import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { getAzkarForMode } from "../src/app/content/azkar";
import { t } from "../src/app/i18n";
import { formatNumerals } from "../src/app/formatting";
import { installStableLayoutAudio } from "./helpers/stable-layout-audio";

test.use({ serviceWorkers: "block" });

for (const language of ["ar", "en"] as const)
  for (const scenario of [
    { width: 320, height: 900, scale: 2, material: "solid" },
    { width: 390, height: 844, scale: 1, material: "glass" },
    { width: 834, height: 1000, scale: 1, material: "solid" },
    { width: 1440, height: 1000, scale: 1, material: "glass" },
  ])
    for (const expanded of [false, true]) {
      test(`nested audio controls stay open ${language}-${scenario.width} ${expanded ? "expanded" : "compact"} @cross-browser`, async ({
        page,
      }, info) => {
        await page.setViewportSize(scenario);
        await installStableLayoutAudio(page);
        await page.addInitScript(
          ({ language, scenario }) => {
            localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
            localStorage.setItem(
              "azkarapp.state.v1",
              JSON.stringify({
                settings: { language, reduceMotion: true, appMaterial: scenario.material, themeMode: "midnight" },
                profile: { isGuest: true },
              }),
            );
            // Desktop WebKit exercises software volume; real iOS intentionally uses hardware volume.
            Object.defineProperty(navigator, "platform", { value: "Win32" });
            Object.defineProperty(navigator, "userAgent", { value: "Overlay interaction regression" });
          },
          { language, scenario },
        );
        await page.goto("/#/azkar/evening/1");
        await page.locator("html").evaluate((node, scale) => {
          node.style.fontSize = `${scale * 100}%`;
        }, scenario.scale);
        await page.getByTestId("reader-audio-dock-button").click();
        const player = page.getByRole("region", { name: t(language, "audioPlayer.region"), exact: true });
        if (expanded) await page.getByTestId("reader-audio-expand").click();
        const reading = player.locator(".audio-expanded-text");
        const passage = reading.getByTestId("reading-text-transition");
        if (expanded) {
          await expect
            .poll(() =>
              reading.evaluate((node) => {
                const region = node.getBoundingClientRect();
                const text = node.querySelector('[data-testid="reading-text-transition"]')!.getBoundingClientRect();
                const style = getComputedStyle(node);
                const top = parseFloat(style.paddingTop),
                  bottom = parseFloat(style.paddingBottom);
                const fits = text.height <= node.clientHeight - top - bottom;
                return Math.max(
                  Math.abs(text.x + text.width / 2 - region.x - region.width / 2),
                  fits
                    ? Math.abs(text.y + text.height / 2 - region.y - node.clientHeight / 2)
                    : Math.abs(text.top - region.top - top),
                );
              }),
            )
            .toBeLessThanOrEqual(1);
          await page.screenshot({ path: info.outputPath(`centered-zikr-${language}-${scenario.width}.png`) });
        }
        const beforePopup = expanded ? await passage.boundingBox() : null;
        const trigger = page.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true });
        await trigger.click();
        // A modal Select temporarily hides its parent from the accessibility
        // tree; assert the actual surface survives rather than querying that tree.
        const panel = page.locator('.audio-options-menu[role="dialog"]');
        await expect(panel).toBeVisible();
        if (beforePopup) {
          const afterPopup = (await passage.boundingBox())!;
          expect(Math.abs(afterPopup.x - beforePopup.x)).toBeLessThanOrEqual(1);
          expect(Math.abs(afterPopup.y - beforePopup.y)).toBeLessThanOrEqual(1);
        }
        await panel.getByRole("tab").last().click();

        const speed = panel.locator(".audio-speed-select");
        await speed.click();
        const option = page.getByRole("option", { name: `${formatNumerals(1.25, language)}×`, exact: true });
        await option.hover();
        await expect(panel).toBeVisible();
        await option.click();
        await expect(panel).toBeVisible();
        await expect(speed).toContainText(formatNumerals(1.25, language));
        await expect(speed).toBeFocused();

        const volume = panel.getByRole("button", { name: t(language, "audioPlayer.volume"), exact: true });
        await volume.click();
        const popup = page.getByTestId("audio-volume-popover");
        const slider = popup.getByRole("slider");
        await expect(slider).toBeVisible();
        await slider.evaluate((node) =>
          Promise.all(node.getAnimations({ subtree: true }).map((animation) => animation.finished)),
        );
        await popup.evaluate((node) => Promise.all(node.getAnimations().map((animation) => animation.finished)));
        // Real pointer input catches focus/layer conflicts that range.fill() misses.
        await slider.click({ trial: true });
        const clickBounds = (await slider.boundingBox())!;
        await slider.click({ position: { x: clickBounds.width / 2, y: clickBounds.height * 0.65 } });
        await expect(popup).toBeVisible();
        await expect(panel).toBeVisible();
        await expect.poll(async () => Number(await slider.inputValue())).toBeLessThan(1);
        const start = Number(await slider.inputValue());
        expect(start).toBeGreaterThan(0);
        expect(start).toBeLessThan(1);
        const bounds = (await slider.boundingBox())!;
        await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height * 0.65);
        await page.mouse.down();
        await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height * 0.3, { steps: 8 });
        await page.mouse.up();
        await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(start);
        await slider.focus();
        await expect(slider).toBeFocused();
        await page.keyboard.press("Home");
        await expect(slider).toHaveValue("0");
        await page.keyboard.press("End");
        await expect(slider).toHaveValue("1");
        await popup.getByRole("button", { name: t(language, "audioPlayer.mute"), exact: true }).click();
        await expect(slider).toHaveValue("0");
        await popup.getByRole("button", { name: t(language, "audioPlayer.unmute"), exact: true }).click();
        await expect(slider).toHaveValue("1");
        await page.screenshot({ path: info.outputPath(`nested-volume-${language}-${scenario.width}-${expanded}.png`) });
        await page.keyboard.press("Escape");
        await expect(popup).toHaveCount(0);
        await expect(panel).toBeVisible();
        await expect(volume).toBeFocused();
        await volume.click();
        await panel.getByRole("tab").first().click();
        await expect(popup).toHaveCount(0);
        await expect(panel).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(panel).toHaveCount(0);
        await expect(trigger).toBeFocused();
        await expect(player).toHaveAttribute("data-variant", expanded ? "expanded" : "compact");
      });
    }

for (const language of ["ar", "en"] as const)
  for (const scenario of [
    { width: 320, height: 900, scale: 2, material: "solid" },
    { width: 390, height: 844, scale: 1, material: "glass" },
    { width: 834, height: 1000, scale: 1, material: "solid" },
    { width: 1440, height: 1000, scale: 1, material: "glass" },
  ]) {
    test(`protected audio options hierarchy ${language}-${scenario.width} @cross-browser`, async ({ page }, info) => {
      await page.setViewportSize(scenario);
      await installStableLayoutAudio(page);
      await page.addInitScript(
        ({ language, scenario }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: {
                language,
                reduceMotion: true,
                appMaterial: scenario.material,
                themeMode: scenario.material === "glass" ? "midnight" : "light",
              },
              profile: { isGuest: true },
            }),
          );
        },
        { language, scenario },
      );
      const index = getAzkarForMode("before_sleep", "complete").findIndex((item) => item.id === "s-hm-110b");
      await page.goto(`/#/azkar/before-sleep/${index + 1}?mode=complete`);
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
      }, scenario.scale);
      await page.getByRole("button", { name: t(language, "reader.listenToSurah"), exact: true }).click();
      const player = page.getByRole("region", { name: t(language, "audioPlayer.region"), exact: true });
      await expect(player).toBeVisible();
      await page.getByTestId("reader-audio-expand").click();
      const trigger = page.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true });
      const docked = await player.getByTestId("audio-options-sidebar").isVisible();
      if (!docked) await trigger.click();
      const panel = page
        .getByRole("dialog", { name: t(language, "audioPlayer.options"), exact: true })
        .or(player.getByTestId("audio-options-sidebar"));
      const reading = panel.locator(".audio-reading-options");
      await expect(reading).not.toHaveAttribute("open");
      const tabs = await panel.getByRole("tab").all();
      const [queue, playback] = await Promise.all(tabs.map((tab) => tab.boundingBox()));
      expect(Math.abs(queue!.width - playback!.width)).toBeLessThanOrEqual(1);
      await page.screenshot({ path: info.outputPath(`options-default-${language}-${scenario.width}.png`) });
      await expect(panel.locator(".audio-speed-select")).toContainText("×");
      const reciter = panel.getByTestId("audio-reciter-select");
      await reciter.click();
      const menu = page.getByRole("listbox");
      await expect(page.getByRole("option")).toHaveCount(7);
      await expect
        .poll(() =>
          menu.evaluate((element) => {
            const box = element.getBoundingClientRect(),
              css = getComputedStyle(element.closest("[data-dropdown-surface]")!);
            return {
              opaque: /^(?:rgb|color)\([^/]+\)$/.test(css.backgroundColor) && Number(css.opacity) === 1,
              inside: box.left >= 0 && box.right <= innerWidth + 1 && box.top >= 0 && box.bottom <= innerHeight + 1,
              hit: element.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)),
              overflow: element.scrollWidth - element.clientWidth <= 1,
            };
          }),
        )
        .toEqual({ opaque: true, inside: true, hit: true, overflow: true });
      await page.screenshot({ path: info.outputPath(`reciters-${language}-${scenario.width}.png`) });
      await page.keyboard.press("Escape");
      await expect(reciter).toBeFocused();
      await expect(panel).toBeVisible();
      await reading.locator(":scope > summary").click();
      await expect(reading).toHaveAttribute("open", "");
      await expect(reading.getByRole("slider", { name: t(language, "quranZoom.size"), exact: true })).toBeVisible();
      await page.screenshot({ path: info.outputPath(`options-${language}-${scenario.width}.png`) });
      expect((await new AxeBuilder({ page }).include(".audio-options-menu").analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await page.keyboard.press("Escape");
      await expect(panel).toHaveCount(0);
      if (docked) await expect(player).toHaveAttribute("data-variant", "compact");
      else await expect(trigger).toBeFocused();
    });
  }
