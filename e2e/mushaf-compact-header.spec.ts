import { expect, test } from "@playwright/test";
import { openMushafResource } from "./helpers/mushaf-options";
import { studyText } from "../src/app/i18n/mushafStudy";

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
    const bookmark = page.locator(
      '[data-testid="mushaf-page-bookmark"]:visible, [data-testid="mushaf-rail-page-bookmark"]:visible',
    );
    await expect(bookmark).toBeVisible();
    if ("enlarged" in scenario) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await bookmark.click();
    await expect(bookmark).toHaveAttribute("aria-checked", "true");
    const contrast = await bookmark.locator(".mushaf-furniture-pill").evaluate((node) => {
      const style = getComputedStyle(node);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d", { willReadFrequently: true })!;
      const resolve = (color: string, background: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = background;
        context.fillRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      const paper = getComputedStyle(node.closest(".mushaf-reader-viewer")!).backgroundColor;
      const luminance = (channels: number[]) => {
        const linear = channels.map((value) => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return linear[0]! * 0.2126 + linear[1]! * 0.7152 + linear[2]! * 0.0722;
      };
      const background = luminance(resolve(style.backgroundColor, paper));
      const foreground = luminance(resolve(style.color, paper));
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
      await expect(async () => {
        const resource = await label.innerText();
        expect(resource.trim()).not.toBe("");
        await expect(header.getByTestId("mushaf-study-resource")).toHaveAccessibleName(
          `${studyText(scenario.language, "resource")} — ${resource}`,
          { timeout: 500 },
        );
      }).toPass({ timeout: 15_000 });
      if ("enlarged" in scenario) await expect(label).toHaveCSS("text-overflow", "ellipsis");
      else expect(await label.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      await page.screenshot({ path: info.outputPath(`header-${mode}-${scenario.width}.png`) });
    }
  });
}
