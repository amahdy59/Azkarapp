import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { t } from "../src/app/i18n";

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser one card image switch controls Library and Home in ${language}`, async ({ page }, testInfo) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: {
              language,
              categoryImages: false,
              homeWirdImages: false,
              reduceMotion: true,
              themeMode: "midnight",
            },
            profile: { isGuest: true },
          }),
        );
    }, language);
    const requests: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/category-photography/")) requests.push(request.url());
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/settings/appearance");
    const toggle = page.getByRole("switch", { name: t(language, "settings.categoryImages"), exact: true });
    await expect(toggle).not.toBeChecked();
    await expect(page.getByRole("radio", { name: t(language, "settings.cardIcons"), exact: true })).toHaveCount(0);
    expect(requests).toEqual([]);
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(toggle).toBeChecked();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const settings = JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings;
          return [settings.categoryImages, settings.homeWirdImages];
        }),
      )
      .toEqual([true, true]);
    await page.goto("/#/home");
    await expect(page.getByTestId("today-garden-card").locator('[data-images="true"]')).not.toHaveCount(0);
    await page.goto("/#/azkar");
    await expect(page.getByTestId("category-card-morning").locator("picture")).toHaveCount(1);
    await page.goto("/#/settings/appearance");
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const settings = JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings;
          return [settings.categoryImages, settings.homeWirdImages];
        }),
      )
      .toEqual([false, false]);
    requests.length = 0;
    await page.reload();
    await expect(toggle).not.toBeChecked();
    for (const [width, scale] of [
      [320, 2],
      [834, 1],
      [1440, 1],
    ] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await page.locator("html").evaluate((element, scale) => {
        element.style.fontSize = `${scale * 100}%`;
      }, scale);
      // Responsive shell changes may remount the panel. Trial activation
      // retries detached targets while checking visibility and hit testing.
      await toggle.click({ trial: true });
      const bounds = await toggle.boundingBox();
      expect(bounds!.width).toBeGreaterThanOrEqual(44);
      expect(bounds!.height).toBeGreaterThanOrEqual(44);
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width + 1);
      await page.screenshot({ path: testInfo.outputPath(`card-images-${language}-${width}.png`) });
    }
    for (const route of ["/#/home", "/#/azkar", "/#/azkar/morning/1"]) {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByTestId("category-discovery-image")).toHaveCount(0);
    }
    expect(requests).toEqual([]);
  });

  test(`@cross-browser unified image settings accessibility in ${language}`, async ({ page }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            categoryImages: false,
            homeWirdImages: false,
            reduceMotion: true,
            themeMode: "midnight",
          },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/#/settings/appearance");
    await expect(
      page.getByRole("switch", { name: t(language, "settings.categoryImages"), exact: true }),
    ).not.toBeChecked();
    // Keep the complete main-region scan separate from the navigation/resize
    // journey, with the same rule set and unchanged per-test deadline.
    const scan = await new AxeBuilder({ page }).include("main").analyze();
    expect(scan.violations).toEqual([]);
  });
}
