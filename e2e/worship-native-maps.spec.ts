import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

for (const language of ["ar", "en"]) {
  test(`@cross-browser native ${language} routes retain disclosure, reflow and distinct cases`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: language === "ar" ? 320 : 390, height: 900 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, themeMode: "light", appMaterial: "solid", reduceMotion: true } }),
      );
    }, language);
    for (const id of ["W-00", "P-00", "P-G"]) {
      await page.goto(`/#/learn/guides/${id === "W-00" ? "wudu" : "prayer"}/lesson-${id}`);
      await expect(page.locator(".worship-curriculum")).toBeVisible();
      if (language === "ar")
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "200%";
        });
      const summary = page
        .locator("details")
        .filter({ has: page.locator(".curriculum-map") })
        .locator("summary");
      await summary.focus();
      await page.keyboard.press("Enter");
      const route = page.locator(".curriculum-visual-route");
      await expect(route).toBeVisible();
      await expect(route).toHaveAttribute("data-ordered", String(id !== "P-G"));
      expect(await route.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      expect(await page.locator(".curriculum-screen").evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(
        true,
      );
      await expect(route.getByRole("listitem")).toHaveCount(id === "P-G" ? 4 : id === "P-00" ? 6 : 7);
      const axe = await new AxeBuilder({ page })
        .include(".curriculum-map")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(axe.violations).toEqual([]);
      if (info.project.name === "desktop-chromium") {
        await route.scrollIntoViewIfNeeded();
        const folder = "docs/agent/evidence/worship-native-maps-2026-12-03";
        mkdirSync(folder, { recursive: true });
        await page.screenshot({ path: `${folder}/${id}-${language}.png` });
      }
      await summary.focus();
      await page.keyboard.press("Enter");
      await expect(route).not.toBeVisible();
      await expect(summary).toBeFocused();
    }
  });
}
