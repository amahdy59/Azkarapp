import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

for (const language of ["en", "ar"]) {
  test(`@cross-browser books ${language} default to pages and preserve explicit continuous choice`, async ({
    page,
  }, info) => {
    const ar = language === "ar";
    await page.setViewportSize({ width: ar ? 320 : 390, height: 900 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, themeMode: "midnight", appMaterial: "solid" } }),
      );
    }, language);
    for (const book of ["al-mukhtar", "al-wird-an-nabawi", "dalil-al-mutamir", "dalil-al-mutamir-full"]) {
      const target = book === "dalil-al-mutamir" ? 8 : 16;
      await page.goto(`/#/learn/${book}/p-${target}?lang=${language}`);
      const region = page.getByTestId("learning-reading-scroll");
      await expect(region).toBeVisible();
      await expect(region.locator("[data-learning-unit]")).toHaveCount(1);
      await expect(region.locator("[data-learning-unit]")).toHaveAttribute("data-learning-unit", `p-${target}`);
      await expect(region.locator(".learn-page-boundary")).toHaveCount(1);
      await expect(page.locator(".learn-edition-badge")).toHaveCount(0);
      if (ar)
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "200%";
        });
      expect(await region.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      await page.getByRole("button", { name: ar ? "الصفحة التالية" : "Next page", exact: true }).click();
      await expect(region.locator("[data-learning-unit]")).toHaveAttribute("data-learning-unit", `p-${target + 1}`);
      await page.getByRole("button", { name: ar ? "الصفحة السابقة" : "Previous page", exact: true }).click();
      await expect(region.locator("[data-learning-unit]")).toHaveAttribute("data-learning-unit", `p-${target}`);
      const options = page.getByRole("button", { name: ar ? "خيارات القراءة" : "Reading options", exact: true });
      await options.click();
      await page.getByRole("radio", { name: ar ? "تمرير متواصل" : "Continuous scrolling", exact: true }).check();
      await page.keyboard.press("Escape");
      await expect.poll(() => region.locator("[data-learning-unit]").count()).toBeGreaterThan(10);
      await expect(region.locator(".learn-page-boundary").first()).toBeAttached();
      await options.click();
      await page.getByRole("radio", { name: ar ? "صفحة بصفحة" : "Page by page", exact: true }).check();
      await page.keyboard.press("Escape");
      await expect(region.locator("[data-learning-unit]")).toHaveCount(1);
      await expect(region.locator("[data-learning-unit]")).toHaveAttribute("data-learning-unit", `p-${target}`);
      await page.reload();
      await expect(region.locator("[data-learning-unit]")).toHaveCount(1);
      await expect(region.locator("[data-learning-unit]")).toHaveAttribute("data-learning-unit", `p-${target}`);
      if (book === "al-mukhtar") {
        const number = region
          .locator(".learn-panel > [data-item-number], .learn-prose > section > [data-item-number]:not([hidden])")
          .first();
        await expect(number).toBeVisible();
        expect(await number.evaluate((el) => getComputedStyle(el).cssFloat)).not.toBe("none");
      }
      if (info.project.name === "desktop-chromium") {
        mkdirSync("docs/agent/evidence/books-paged-2026-12-03", { recursive: true });
        await page.screenshot({ path: `docs/agent/evidence/books-paged-2026-12-03/${book}-${language}.png` });
      }
    }
    const axe = await new AxeBuilder({ page }).include(".learning-reader").analyze();
    expect(axe.violations).toEqual([]);
  });
}
