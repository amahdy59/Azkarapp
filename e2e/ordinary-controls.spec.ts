import { openMushafOptions } from "./helpers/mushaf-options";
import { expect, test, type Locator } from "@playwright/test";
import { t } from "../src/app/i18n";

test.use({ isMobile: false, hasTouch: false, deviceScaleFactor: 1 });

async function expectOrdinaryHeight(control: Locator) {
  await expect(control).toBeVisible();
  await expect.poll(async () => (await control.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  await expect.poll(async () => (await control.boundingBox())?.height ?? Infinity).toBeLessThanOrEqual(44.5);
}

for (const language of ["ar", "en"] as const) {
  test(`ordinary single-line controls share 44px and recover at 200% ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, themeMode: "light", reduceMotion: true }, profile: { isGuest: true } }),
      );
    }, language);
    await page.goto("/#/search");
    const field = page.locator(".field-shell");
    await expectOrdinaryHeight(field);
    await page.goto("/#/settings/help");
    const help = page.locator("summary").first();
    await expectOrdinaryHeight(help);
    await page.goto("/#/azkar/friday-kahf/1");
    const button = page.getByTestId("reader-mushaf-button");
    // The source reading entry keeps its documented larger primary target.
    await expect(button).toBeVisible();
    await page.goto("/#/quran/42");
    await page.getByTestId("mushaf-more-actions").click();
    await openMushafOptions(page, "appearance");
    const gesture = page.getByRole("switch", { name: t(language, "mushaf.themeFollowApp"), exact: true });
    // Fit the complete single-line label on the desktop settings surface.
    await page.setViewportSize({ width: 1440, height: 900 });
    await expectOrdinaryHeight(gesture);
    await page.screenshot({ path: info.outputPath(`controls-${language}-44px.png`) });
    await page.locator("html").evaluate((el) => (el.style.fontSize = "200%"));
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByTestId("mushaf-settings-sheet")).toHaveAttribute("data-overlay-surface", "sheet");
    await gesture.focus();
    await expect(gesture).toBeInViewport();
    expect(await gesture.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`controls-${language}-enlarged.png`) });
  });
}
