import { expect, test } from "@playwright/test";
import { openMushafResource } from "./helpers/mushaf-options";

for (const scenario of [
  { width: 390, language: "ar" },
  { width: 834, language: "en" },
  { width: 320, language: "ar", enlarged: true },
] as const) {
  test(`compact study header and selected controls ${scenario.width} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: scenario.width, height: 1000 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, reduceMotion: true },
          mushafTheme: "midnight",
          mushafLayout: "single",
          khatmahPage: 3,
        }),
      );
    }, scenario.language);
    await page.goto("/#/quran/3");
    const bookmark = page.getByTestId("mushaf-page-bookmark");
    await expect(bookmark).toBeVisible();
    if ("enlarged" in scenario) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await bookmark.click();
    await expect(bookmark).toHaveAttribute("aria-checked", "true");
    const contrast = await bookmark.locator(".mushaf-furniture-pill").evaluate((node) => {
      const style = getComputedStyle(node);
      const luminance = (color: string) => {
        const channels = color
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map(Number)
          .map((value) => {
            const channel = value / 255;
            return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
          });
        return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722;
      };
      const foreground = luminance(style.color);
      const background = luminance(style.backgroundColor);
      return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
    });
    expect(contrast).toBeGreaterThanOrEqual(4.5);
    await page.mouse.move(0, 0);
    for (const mode of ["tafsir", "translation"] as const) {
      await openMushafResource(page, mode);
      const header = page.getByTestId("mushaf-study-sheet").getByTestId("mushaf-study-header");
      const close = (await header.locator(".mushaf-study-close").boundingBox())!;
      const options = (await header.locator(".mushaf-study-more").boundingBox())!;
      expect(Math.abs(close.y + close.height / 2 - options.y - options.height / 2)).toBeLessThanOrEqual(1);
      expect(close.width).toBeGreaterThanOrEqual(44);
      expect(options.width).toBeGreaterThanOrEqual(44);
      expect(await header.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      const label = header.locator(".mushaf-study-resource-label");
      expect(await label.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      await page.screenshot({ path: info.outputPath(`header-${mode}-${scenario.width}.png`) });
    }
  });
}
