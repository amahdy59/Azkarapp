import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

for (const language of ["ar", "en"]) {
  test(`@cross-browser curated ${language} latecomer flow uses distinct images without completion filler`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: language === "ar" ? 320 : 390, height: 900 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            themeMode: language === "ar" ? "light" : "midnight",
            appMaterial: language === "ar" ? "solid" : "glass",
            reduceMotion: true,
          },
        }),
      );
    }, language);
    await page.goto("/#/learn/guides/prayer/lesson-P-E");
    await expect(page.locator(".worship-curriculum")).toHaveAttribute("data-lesson", "P-E");
    if (language === "ar")
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
    const next = page.getByRole("button", {
      name: language === "ar" ? "الخطوة التالية" : "Next step",
      exact: true,
    });
    const alts: string[] = [];
    for (let step = 0; step < 4; step++) {
      const image = page.getByTestId("worship-artwork");
      if (step < 2) {
        await expect(image).toHaveCount(1);
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
        await image.evaluate((el: HTMLImageElement) => el.decode());
        const alt = await image.getAttribute("alt");
        expect(alts).not.toContain(alt);
        alts.push(alt!);
      } else {
        await expect(page.locator(".worship-scene")).toHaveCount(0);
        await expect(page.locator(".curriculum-instruction p").first()).toBeVisible();
      }
      await expect(page.locator(".worship-view-choices")).toHaveCount(step < 2 ? 1 : 0);
      await expect(page.locator(".worship-view-choices").getByRole("combobox")).toHaveCount(0);
      expect(await page.locator(".curriculum-screen").evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(
        true,
      );
      if (info.project.name === "desktop-chromium" && step > 0) {
        await page.locator(".curriculum-instruction").scrollIntoViewIfNeeded();
        mkdirSync("docs/agent/evidence/worship-image-curation-2026-12-03", { recursive: true });
        await page.screenshot({
          path: `docs/agent/evidence/worship-image-curation-2026-12-03/latecomer-${step}-${language}.png`,
        });
      }
      if (step < 3) {
        await next.focus();
        await page.keyboard.press("Enter");
        await expect(page.locator("#curriculum-step-heading")).toBeFocused();
      }
    }
    const previous = page.getByRole("button", { name: language === "ar" ? "السابق" : "Previous", exact: true });
    await previous.click();
    await expect(page.locator(".worship-scene")).toHaveCount(0);
    await previous.click();
    await expect(page.getByTestId("worship-artwork")).toHaveCount(1);
    const axe = await new AxeBuilder({ page })
      .include(".worship-curriculum")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
  });
}
