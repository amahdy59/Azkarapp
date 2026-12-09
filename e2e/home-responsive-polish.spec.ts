import { expect, test } from "@playwright/test";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";

test.beforeEach(async ({ page }) => fixtureReminderCatalogue(page));

for (const [width, language] of [
  [390, "ar"],
  [834, "en"],
  [1440, "ar"],
] as const) {
  test(`@cross-browser Home hierarchy at ${width}px in ${language}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.clock.setFixedTime(new Date("2026-10-14T14:00:00+03:00"));
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "midnight", homeMaterial: "glass", reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.goto("/#/home");
    await expect(page.getByTestId("home-primary-cta")).toBeVisible();
    await expect(page.getByTestId("home-daily-evidence")).toBeVisible();
    await expect(page.getByTestId("home-all-prayers-row").locator("article")).toHaveCount(5);

    const layout = await page.evaluate(() => {
      const context = document.querySelector('[data-testid="home-context-grid"]')!;
      const routine = document.querySelector(".home-routine-surface")!;
      const prayerTime = document.querySelector(".home-prayer-tile [data-prayer-time]")!;
      const share = document.querySelector(".home-app-share")!;
      return {
        columns: getComputedStyle(context).gridTemplateColumns.split(" ").length,
        contextGap: parseFloat(getComputedStyle(context).rowGap),
        routineGap: parseFloat(getComputedStyle(routine).rowGap),
        prayerTimeSize: parseFloat(getComputedStyle(prayerTime).fontSize),
        shareWidth: share.getBoundingClientRect().width,
        contentWidth: context.getBoundingClientRect().width,
        documentWidth: document.documentElement.scrollWidth,
      };
    });
    expect(layout.documentWidth).toBeLessThanOrEqual(width);
    expect(layout.contextGap).toBeGreaterThanOrEqual(12);
    if (width < 600) {
      expect(layout.columns).toBe(1);
      expect(layout.routineGap).toBe(16);
    } else if (width < 900) {
      expect(layout.columns).toBe(2);
      expect(layout.prayerTimeSize).toBeLessThanOrEqual(27);
    } else {
      expect(layout.columns).toBe(2);
      expect(layout.shareWidth).toBeLessThanOrEqual(832);
      expect(layout.shareWidth).toBeLessThan(layout.contentWidth);
    }
    await page.screenshot({ path: testInfo.outputPath(`home-${width}-${language}.png`), scale: "css" });
  });
}

test("@cross-browser Home cards reflow at 320px and enlarged text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", themeMode: "midnight", homeMaterial: "glass", reduceMotion: true },
        profile: { isGuest: true },
      }),
    );
  });
  await page.goto("/#/home");
  await page.locator("html").evaluate((node) => {
    node.style.fontSize = "32px";
  });
  await expect(page.getByTestId("home-primary-cta")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
