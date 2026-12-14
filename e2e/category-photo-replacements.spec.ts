import { expect, test } from "@playwright/test";
import photography from "../src/app/content/categoryPhotography.json" with { type: "json" };
import { t } from "../src/app/i18n";

test("offline theme switching and image opt-out preserve reading and saved settings", async ({ page, context }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (!localStorage.getItem("azkarapp.state.v1"))
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: "en",
            themeMode: "light",
            categoryImages: true,
            homeWirdImages: true,
            reduceMotion: true,
          },
          profile: { isGuest: true },
        }),
      );
  });
  await page.goto("/#/azkar/home/1");
  await expect(page.getByTestId("reader-screen")).toBeVisible();
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.goto("/#/settings/appearance");
  await page.getByTestId("theme-option-dark").click();
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.themeMode))
    .toBe("dark");
  await page.goto("/#/azkar/home/1");
  await expect(page.getByTestId("reader-screen")).toBeVisible();
  await expect(page.getByTestId("counter-surface")).toBeEnabled();
  await page.goto("/#/settings/appearance");
  await page.getByRole("switch", { name: t("en", "settings.categoryImages"), exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.categoryImages))
    .toBe(false);
  await page.reload();
  await expect(page.getByRole("switch", { name: t("en", "settings.categoryImages"), exact: true })).not.toBeChecked();
  await page.goto("/#/azkar/home/1");
  await expect(page.getByTestId("reader-screen")).toBeVisible();
  await expect(page.getByTestId("category-discovery-image")).toHaveCount(0);
});

for (const language of ["ar", "en"] as const) {
  for (const themeMode of ["light", "dark", "midnight"] as const) {
    for (const width of [390, 834, 1440]) {
      test(`@cross-browser replacement scenes load in ${language} ${themeMode} at ${width}`, async ({
        page,
      }, testInfo) => {
        await page.addInitScript(
          (settings) => {
            localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
            localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings, profile: { isGuest: true } }));
          },
          { language, themeMode, categoryImages: true, homeWirdImages: true, reduceMotion: true },
        );
        await page.setViewportSize({ width, height: 1000 });
        await page.goto("/#/azkar");
        for (const category of ["home", "mosque", "natural_events", "social_community"] as const) {
          const card = page.getByTestId(`category-card-${category}`);
          await card.scrollIntoViewIfNeeded();
          const image = card.locator("img");
          await expect(image).toHaveAttribute(
            "src",
            new RegExp(`${category}-${themeMode === "light" ? "light" : "dark"}-${photography.categories[category]}`),
          );
          await image.evaluate((el: HTMLImageElement) => el.decode());
          const box = (await card.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
          await card.screenshot({ path: testInfo.outputPath(`${category}-${language}-${themeMode}-${width}.png`) });
        }
      });
    }
  }
}
