import { expect, test } from "@playwright/test";

test.use({ hasTouch: true, deviceScaleFactor: 1 });
for (const language of ["ar", "en"] as const) {
  test(`touch selected cues and page boundaries ${language} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "midnight", reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.goto("/#/quran/1");
    const bookmark = page.getByTestId("mushaf-page-bookmark");
    const paint = () =>
      bookmark.locator(".mushaf-furniture-pill").evaluate((node) => getComputedStyle(node).backgroundColor);
    await expect(bookmark).toBeVisible();
    const before = await paint();
    await bookmark.tap();
    await expect(bookmark).toHaveAttribute("aria-checked", "true");
    await expect(bookmark.locator(".mushaf-selected-dot")).toBeVisible();
    await bookmark.tap();
    await expect(bookmark).toHaveAttribute("aria-checked", "false");
    await expect(bookmark.locator(".mushaf-selected-dot")).toHaveCount(0);
    await expect.poll(paint).toBe(before);
    expect(await bookmark.evaluate((node) => node.matches(":focus-visible"))).toBe(false);
    await page.screenshot({ path: info.outputPath(`touch-${language}.png`) });
    await page.setViewportSize({ width: 1440, height: 1000 });
    const previous = page.getByTestId("mushaf-rail-previous");
    await expect(previous).toBeDisabled();
    await page.goto("/#/quran/604");
    await expect(page.getByTestId("mushaf-rail-next")).toBeDisabled();
  });
}
