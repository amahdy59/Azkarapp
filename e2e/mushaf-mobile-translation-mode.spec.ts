import { openMushafOptions, openMushafResource } from "./helpers/mushaf-options";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";

// The approved full-width study sheet replaces the former compact language radio bar.
// Keep the same offline recovery, theme, keyboard, focus and source-page guarantees.
test("Compact mode retains Arabic recovery offline in every theme @cross-browser", async ({ page, context }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://verses.quran.foundation/**", (route) => route.abort());
  await page.route("**/data/translations/**", (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", themeMode: "midnight", reduceMotion: true, mushafLayout: "single" },
        khatmahPage: 3,
      }),
    );
  });
  await page.goto("/#/quran/3");
  const canvas = page.locator('[data-mushaf-page="3"]');
  await expect(canvas).toBeVisible();
  const more = page.getByTestId("mushaf-more-actions");
  const open = async () => {
    await openMushafResource(page, "translation");
  };
  await open();
  const panel = page.getByTestId("mushaf-study");
  const retry = panel.getByRole("button", { name: t("ar", "mushaf.retry"), exact: true });
  await expect(retry).toBeVisible();
  const close = () => panel.getByRole("button", { name: t("ar", "common.close"), exact: true }).click();
  await close();
  await expect(page.getByTestId("mushaf-study-trigger")).toBeFocused();
  await more.click();
  await page.getByTestId("mushaf-focus-enter").click();
  await expect(canvas).toBeVisible();
  await expect(page.getByTestId("mushaf-study-sheet")).toBeHidden();
  await page.getByTestId("mushaf-focus-exit").click();
  for (const theme of ["light", "dark", "midnight"] as const) {
    await more.click();
    await openMushafOptions(page, "appearance");
    await page.getByTestId(`mushaf-theme-option-${theme}`).click();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("mushaf-settings-sheet")).toBeHidden();
    await open();
    await expect(retry).toBeVisible();
    await expect(page.getByTestId("mushaf-study-sheet")).toHaveClass(new RegExp(`theme-${theme}`));
    const opaque = await panel.evaluate((n) => getComputedStyle(n).backgroundColor);
    expect(opaque).not.toBe("rgba(0, 0, 0, 0)");
    expect((await new AxeBuilder({ page }).include('[data-testid="mushaf-study"]').analyze()).violations).toEqual([]);
    await page.screenshot({ path: info.outputPath(`offline-${theme}.png`), scale: "css" });
    await close();
  }
  await open();
  await context.setOffline(true);
  await retry.click();
  await expect(retry).toBeVisible();
  await close();
  await expect(canvas).toBeVisible();
  await expect(canvas.locator("[data-mushaf-column] > div")).toHaveCount(15);
  await expect(page.getByTestId("mushaf-study-trigger")).toBeFocused();
  await expect(page).toHaveURL(/quran\/3$/);
  await page.screenshot({ path: info.outputPath("arabic-preserved.png"), scale: "css" });
});
