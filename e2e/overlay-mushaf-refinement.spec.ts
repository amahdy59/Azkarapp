import { studyText } from "../src/app/i18n/mushafStudy";
import { openMushafOptions } from "./helpers/mushaf-options";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { t } from "../src/app/i18n";
import { dashboardText } from "../src/app/i18n/progressDashboard";

async function seed(page: Page, language: "ar" | "en") {
  await page.addInitScript((language) => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language, themeMode: "light", appMaterial: "solid", reduceMotion: true, mushafTheme: "light" },
        profile: { isGuest: true },
        khatmahPage: 42,
      }),
    );
  }, language);
}

for (const language of ["ar", "en"] as const) {
  test(`sharing scope and exports remain scrollable at 200% ${language} @cross-browser`, async ({ page }) => {
    await seed(page, language);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/azkar/morning/1");
    await page.getByRole("button", { name: t(language, "reader.shareCurrent"), exact: true }).click();
    const surface = page.locator(".sharing-surface");
    await page.getByRole("radio", { name: t(language, "shareStudio.thisZikr"), exact: true }).waitFor();
    await page.setViewportSize({ width: 320, height: 568 });
    await page.locator("html").evaluate((node) => (node.style.fontSize = "200%"));
    await expect(surface).toHaveAttribute("data-scroll-whole");
    await expect(surface).toHaveCSS("overflow-y", "auto");
    const action = surface.locator(".sharing-export-actions button").first();
    await action.scrollIntoViewIfNeeded();
    await expect(action).toBeInViewport();
    await page.getByRole("radio", { name: t(language, "shareStudio.thisZikr"), exact: true }).scrollIntoViewIfNeeded();
    await expect(page.getByRole("radio", { name: t(language, "shareStudio.thisZikr"), exact: true })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });

  test(`confirmation actions scroll into reach at 200% ${language} @cross-browser`, async ({ page }) => {
    await seed(page, language);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/#/azkar/morning/1");
    await page
      .getByRole("button", { name: language === "ar" ? "خيارات القارئ" : "Reader options", exact: true })
      .click();
    await page.getByTestId("reader-menu-reset-collection").click();
    await page.locator("html").evaluate((node) => (node.style.fontSize = "200%"));
    const dialog = page.getByRole("alertdialog");
    expect(await dialog.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
    const actions = dialog.getByRole("button");
    for (const action of await actions.all()) {
      await action.focus();
      await expect(action).toBeInViewport();
      const bounds = (await action.boundingBox())!;
      expect(bounds.height).toBeGreaterThanOrEqual(44);
      expect(bounds.width).toBeGreaterThanOrEqual(44);
      expect(await action.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    // No reset was submitted; reading remains available.
    await expect(page.getByTestId("zikr-text")).toBeVisible();
  });

  test(`Mushaf choices, disclosed jumps and early ayah actions ${language} @cross-browser`, async ({ page }) => {
    await seed(page, language);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/quran/42");
    await page.getByTestId("mushaf-more-actions").click();
    const menu = page.getByTestId("mushaf-settings-sheet");
    await expect(menu.locator('[data-testid^="quick-theme-"]')).toHaveCount(0);
    const mode = page.getByTestId("quick-mode-mushaf");
    await mode.focus();
    await page.keyboard.press(language === "ar" ? "ArrowLeft" : "ArrowRight");
    await expect(menu).toBeHidden();
    await page.getByTestId("bilingual-more-button").click();
    await expect(page.getByTestId("quick-mode-bilingual")).toHaveAttribute("aria-checked", "true");
    await page.getByTestId("quick-mode-bilingual").focus();
    await page.keyboard.press(language === "ar" ? "ArrowRight" : "ArrowLeft");
    await expect(menu).toBeHidden();
    await page.getByTestId("mushaf-more-actions").click();
    await expect(mode).toHaveAttribute("aria-checked", "true");
    await openMushafOptions(page, "appearance");
    const settings = page.getByTestId("mushaf-settings-sheet");
    await expect(settings.getByTestId("mushaf-theme-option-light")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("mushaf-more-actions")).toBeFocused();
    await page.getByTestId("mushaf-furniture-page-btn").click();
    const jumps = page.getByTestId("mushaf-quick-pages");
    await expect(jumps).not.toHaveAttribute("open");
    await jumps.locator("summary").click();
    await expect(jumps.getByRole("button").first()).toBeVisible();
    await page.keyboard.press("Escape");
    const marker = page.getByRole("button", {
      name: studyText(language, "select", { reference: language === "ar" ? "٢:٢٥٥" : "2:255" }),
      exact: true,
    });
    await marker.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("ayah-sheet-actions")).toHaveCount(0);
    await page
      .getByTestId("mushaf-ayah-selection")
      .getByRole("button", { name: language === "ar" ? "خيارات الآية المحددة" : "Selected ayah options" })
      .click();
    await page
      .getByRole("menuitem", { name: language === "ar" ? "تفاصيل الآية" : "Ayah details", exact: true })
      .click();
    const actions = page.getByTestId("ayah-sheet-actions");
    await expect(actions).toBeVisible();
    await expect(actions.getByRole("button").last()).toBeInViewport();
    await expect(page.getByTestId("ayah-sheet-text")).toBeVisible();
    expect(
      (
        await new AxeBuilder({ page })
          .include('[data-testid="ayah-interaction-sheet"]')
          .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
  });

  test(`date presets and custom form share one dialog ${language} @cross-browser`, async ({ page }) => {
    await seed(page, language);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/progress/month");
    const opener = page.getByTestId("progress-filters-toggle");
    await opener.click();
    await page.locator('[data-progress-preset="custom"]').click();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(page.getByLabel(dashboardText(language, "start"), { exact: true })).toBeFocused();
    await page.getByRole("button", { name: dashboardText(language, "cancel"), exact: true }).click();
    await expect(page.locator('[data-progress-preset="custom"]')).toBeFocused();
    await page.locator('[data-progress-preset="week"]').click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(opener).toHaveAttribute("data-progress-value", "week");
    await expect(opener).toBeFocused();
  });
}
