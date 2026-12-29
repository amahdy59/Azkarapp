import { expectLessonDock } from "./lessonDock";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const config of [
  { language: "ar", width: 1440, scale: 100 },
  { language: "en", width: 1440, scale: 100 },
  { language: "ar", width: 390, scale: 100 },
  { language: "en", width: 390, scale: 100 },
  { language: "ar", width: 320, scale: 200 },
  { language: "en", width: 320, scale: 200 },
]) {
  test(`@cross-browser compact polish ${config.language} ${config.width} ${config.scale}`, async ({ page }, info) => {
    const ar = config.language === "ar";
    await page.setViewportSize({ width: config.width, height: 900 });
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, reduceMotion: true, themeMode: "midnight", appMaterial: "glass" } }),
      );
    }, config.language);
    for (const guide of ["wudu", "prayer"]) {
      await page.goto(`/#/learn/guides/${guide}/lesson-${guide === "wudu" ? "W-00" : "P-00"}`);
      const heading = page.locator("#curriculum-step-heading");
      await expect(heading).toBeVisible();
      await page.evaluate((scale) => (document.documentElement.style.fontSize = `${scale}%`), config.scale);
      await page.evaluate(() => document.fonts.ready);
      const controls = page.locator(".worship-step-controls");
      const initial = await expectLessonDock(controls);
      if (config.width === 1440) {
        const viewport = (await page.locator(".worship-lesson-viewport").boundingBox())!;
        expect(viewport.width).toBe(1088);
        const title = (await page.locator(".worship-navigation h1").boundingBox())!;
        expect(Math.abs(title.x + title.width / 2 - viewport.x - viewport.width / 2)).toBeLessThanOrEqual(1);
        const reading = (await heading.boundingBox())!;
        const prose = (await page.locator(".curriculum-instruction-text").first().boundingBox())!;
        expect(
          Math.abs(ar ? prose.x + prose.width - reading.x - reading.width : prose.x - reading.x),
        ).toBeLessThanOrEqual(1);
      }
      const media = page.locator("[data-lesson-media]");
      const toolbar = media.locator(".worship-view-choices");
      await expect(toolbar).toBeVisible();
      const bounds = await toolbar.evaluate((el) => ({
        width: el.clientWidth,
        overflow: el.scrollWidth - el.clientWidth,
      }));
      expect(bounds.overflow).toBeLessThanOrEqual(1);
      if (guide === "wudu")
        await expect(toolbar.locator(".worship-view-count")).toHaveText(ar ? /الصورة [١1] من [٢2]/ : "Image 1 of 2");
      if (info.project.name === "desktop-chromium")
        await page.screenshot({
          path: info.outputPath(`${guide}-first-${config.language}-${config.width}-${config.scale}.png`),
        });
      if (config.width < 768) {
        const trigger = page.locator(".curriculum-inline-step button");
        await trigger.click();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await expect(dialog.locator('[aria-current="step"]')).toHaveCount(1);
        const dialogBounds = (await dialog.boundingBox())!;
        expect(dialogBounds.x).toBeGreaterThanOrEqual(0);
        expect(dialogBounds.x + dialogBounds.width).toBeLessThanOrEqual(config.width + 1);
        expect(dialogBounds.y + dialogBounds.height).toBeLessThanOrEqual(901);
        expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
        if (info.project.name === "desktop-chromium")
          await page.screenshot({
            path: info.outputPath(`${guide}-steps-${config.language}-${config.width}-${config.scale}.png`),
          });
        for (const button of await dialog.locator(".worship-step-picker-list button").all()) {
          expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          expect((await button.locator("span").nth(1).boundingBox())!.width).toBeGreaterThanOrEqual(100);
        }
        await page.keyboard.press("Escape");
        await expect(trigger).toBeFocused();
        await trigger.press("Enter");
        await dialog.locator(".worship-step-picker-list button").last().click();
        await expect(dialog).toBeHidden();
        await expect(heading).toBeFocused();
      } else await page.locator(".curriculum-step-header button").last().click();
      const finalStep = guide === "wudu" ? 5 : 8;
      await expect(heading).toHaveAttribute("aria-label", new RegExp(ar ? `الخطوة ${finalStep}` : `Step ${finalStep}`));
      await expect(controls.getByRole("button").last()).toContainText(ar ? "الدرس التالي" : "Next lesson");
      expect(await expectLessonDock(controls)).toEqual(initial);
      if (guide === "prayer" && ar) {
        await expect(page.locator(".curriculum-note-icon")).toHaveCount(1);
        await expect(page.locator('[data-clause-kind="caution"]')).toHaveCount(2);
      }
      expect(
        await page.locator("[data-worship-scroll]").evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.scrollingElement?.scrollTop)).toBe(0);
      const results = await new AxeBuilder({ page })
        .include(".worship-lesson-shell")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
      if (info.project.name === "desktop-chromium")
        await page.screenshot({
          path: info.outputPath(`${guide}-final-${config.language}-${config.width}-${config.scale}.png`),
        });
    }
    await page.goto("/#/learn/guides/wudu/w00");
    const basic = page.locator(".worship-step-picker-trigger");
    await basic.click();
    await page.getByRole("dialog").locator(".worship-step-picker-list button").nth(1).click();
    await expect(page).toHaveURL(/\/w01$/);
    await expect(page.locator(".worship-stage-title")).toBeFocused();
  });
}
