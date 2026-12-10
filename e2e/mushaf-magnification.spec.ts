import { openMushafOptions, setMushafReadingScale } from "./helpers/mushaf-options";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const scenario of [
  { width: 390, height: 844, language: "ar" },
  { width: 1440, height: 900, language: "en" },
] as const) {
  test(`Mushaf magnification preserves content with fitted portions at ${scenario.width}px @cross-browser`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize(scenario);
    await page.route("https://verses.quran.foundation/**", (route) => route.abort());
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, reduceMotion: true, mushafLayout: "single" },
          profile: { isGuest: true },
        }),
      );
    }, scenario.language);
    await page.goto("/#/quran/42");
    const paper = page.locator(".mushaf-paper");
    const line = paper.locator("[data-mushaf-line-content]").first();
    await expect(line).toBeVisible();
    // A slow bundled QCF font can replace the temporary Unicode fallback.
    // Compare zoom/reset within the same rendering mode, not across font faces.
    await expect(paper.locator("[data-mushaf-rendering]").first()).toHaveAttribute("data-mushaf-rendering", "qcf-v2");
    await page.evaluate(async () => {
      const line = document.querySelector<HTMLElement>("[data-mushaf-line-content]")!;
      const style = getComputedStyle(line);
      await document.fonts.load(`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`, line.textContent ?? "");
      await document.fonts.ready;
      // Font loading and ResizeObserver both schedule the line fitter. Wait
      // for its painted font size to settle before recording the reset baseline.
      await new Promise<void>((resolve) => {
        let previous = "";
        let unchanged = 0;
        const sample = () => {
          const size = getComputedStyle(line).fontSize;
          unchanged = size === previous ? unchanged + 1 : 0;
          previous = size;
          if (unchanged >= 12) resolve();
          else requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });
    });
    const fontSize = () => line.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    const originalFont = await fontSize();
    const originalText = await paper.locator("[data-mushaf-column]").allTextContents();
    const chromePosition = () =>
      page
        .locator(".mushaf-reader-viewer")
        .evaluate((node) =>
          [
            ...node.querySelectorAll(":scope > :is(.mushaf-control-band, .mushaf-desktop-top, .mushaf-desktop-bottom)"),
          ].map((bar) => [bar.getBoundingClientRect().top, bar.getBoundingClientRect().bottom]),
        );
    const originalChrome = await chromePosition();
    expect(originalChrome).toHaveLength(2);
    for (const scale of [125, 150, 175, 200]) {
      await setMushafReadingScale(page, scale);
      const region = page.getByTestId("quran-enlarged-reading");
      await expect(region).toBeVisible();
      await expect(region.getByTestId("quran-enlarged-text")).toHaveAttribute("data-layout-ready", "true");
      await expect(paper).toHaveAttribute("data-magnified", "false");
      await expect(region).toHaveAttribute("data-continuous", "true");
      expect(await region.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
      // The approved continuous zoom retains the whole source page in one
      // native scroll region. Its final word must remain reachable at every size.
      const finalWord = region.getByTestId("quran-enlarged-text").locator(":scope > span").last();
      await finalWord.scrollIntoViewIfNeeded();
      await expect(finalWord).toBeInViewport();
      await region.focus();
      await page.keyboard.press("Home");
      await expect.poll(() => region.evaluate((node) => node.scrollTop)).toBe(0);
      const enlargedFont = await region
        .locator(".quran-enlarged-viewport")
        .evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
      expect(enlargedFont).toBeGreaterThan(originalFont * (scale / 100) * 0.9);
      await page.screenshot({ path: testInfo.outputPath(`mushaf-${scale}-${scenario.width}.png`) });
      await page
        .getByRole("button", { name: scenario.language === "ar" ? "عرض الصفحة" : "Page view", exact: true })
        .click();
      await expect(region).toHaveCount(0);
      expect(await paper.locator("[data-mushaf-column]").allTextContents()).toEqual(originalText);
      await expect.poll(chromePosition).toEqual(originalChrome);
      await expect.poll(fontSize).toBeLessThanOrEqual(originalFont * 1.1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test(`Mushaf enlargement settings retain accessible reset at ${scenario.width}px @cross-browser`, async ({
    page,
  }) => {
    await page.setViewportSize(scenario);
    await page.route("https://verses.quran.foundation/**", (route) => route.abort());
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, reduceMotion: true, mushafLayout: "single" },
          profile: { isGuest: true },
        }),
      );
    }, scenario.language);
    await page.goto("/#/quran/42");
    await expect(page.locator("[data-mushaf-line-content]").first()).toBeVisible();
    const options = await openMushafOptions(page, "appearance");
    await expect(options.getByRole("slider")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await setMushafReadingScale(page, 150);
    await expect(
      page
        .getByTestId("quran-zoom-header")
        .getByRole("button", { name: scenario.language === "ar" ? "عرض الصفحة" : "Page view", exact: true }),
    ).toBeVisible();
    const scan = await new AxeBuilder({ page }).include('[data-testid="quran-zoom-header"]').analyze();
    expect(scan.violations).toEqual([]);
    await page
      .getByTestId("quran-zoom-header")
      .getByRole("button", { name: scenario.language === "ar" ? "عرض الصفحة" : "Page view", exact: true })
      .click();
    await expect(page.locator(".mushaf-paper")).toHaveAttribute("data-magnified", "false");
  });
}
