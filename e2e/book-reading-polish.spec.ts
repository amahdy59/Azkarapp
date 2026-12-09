import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const variant of [
  { themeMode: "light", width: 320, height: 900, language: "ar", enlarged: true },
  { themeMode: "dark", width: 390, height: 844, language: "ar", enlarged: false },
  { themeMode: "light", width: 768, height: 1024, language: "en", enlarged: false },
  { themeMode: "navy", width: 1280, height: 900, language: "en", enlarged: false },
]) {
  test(`@cross-browser calm book reading ${variant.themeMode} ${variant.width}`, async ({ page }, testInfo) => {
    await page.setViewportSize(variant);
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript((settings) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { ...settings, appMaterial: "glass" } }));
    }, variant);

    for (const sample of [
      { book: "al-mukhtar", page: 15 },
      { book: "al-wird-an-nabawi", page: 75 },
      { book: "dalil-al-mutamir-full", page: 103 },
    ]) {
      await page.goto(`/#/learn/${sample.book}/p-${sample.page}`);
      const content = page.getByTestId("learning-content");
      await expect(content).toHaveAttribute("lang", "ar");
      if (variant.enlarged) await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
      await page.evaluate(() => document.fonts.ready);
      const chapter = content.locator("h2:not(.learn-page-boundary)").first();
      const ornament = chapter.locator(".book-section-ornament");
      await expect(ornament).toHaveAttribute("aria-hidden", "true");
      await expect(ornament).toHaveAttribute("focusable", "false");
      if (sample.book === "dalil-al-mutamir-full") {
        // Its source heading already belongs to the full-guide context;
        // the redundant inline ornament is deliberately suppressed.
        await expect(ornament).toBeHidden();
      } else
        expect(
          await ornament.evaluate((node) => {
            const graphic = node.getBoundingClientRect();
            const heading = node.parentElement!.getBoundingClientRect();
            return graphic.left >= heading.left - 1 && graphic.right <= heading.right + 1;
          }),
        ).toBe(true);
      expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
      const geometry = await page.locator(".learn-reading-scroll").boundingBox();
      expect(geometry!.height).toBeGreaterThan(variant.height * 0.35);
      expect(
        await page.locator(".learn-reading-measure").evaluate((element) => element.getBoundingClientRect().width),
      ).toBeLessThanOrEqual(769);
      const results = await new AxeBuilder({ page }).include('[data-testid="learning-content"]').analyze();
      expect(results.violations).toEqual([]);
      await page.locator(".learn-reading-scroll").focus();
      await expect(page.locator(".learn-reading-scroll")).toBeFocused();
      await page.keyboard.press("End");
      await expect(content).toBeVisible();
      await page.keyboard.press("Home");
      await page.locator(".learn-reading-scroll").evaluate((element) => {
        element.scrollTop = 0;
        (element as HTMLElement).blur();
      });
      await page.screenshot({ path: testInfo.outputPath(`${sample.book}-${variant.width}.png`), fullPage: true });
    }
  });
}
