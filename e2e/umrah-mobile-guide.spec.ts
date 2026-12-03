import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const language of ["ar", "en"] as const)
  for (const enlarged of [false, true]) {
    test(`@cross-browser compact Umrah guide ${language} ${enlarged ? "enlarged" : "phone"}`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: enlarged ? 320 : 390, height: 844 });
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({ settings: { language, themeMode: "navy", reduceMotion: true } }),
        );
      }, language);
      await page.goto(`/#/learn/dalil-al-mutamir-full/p-86?lang=${language}`, { waitUntil: "domcontentloaded" });
      await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", language);
      if (language === "ar") {
        const heading = page.getByTestId("learning-content").getByRole("heading", { level: 2 }).first();
        await expect(heading).toBeVisible();
        await expect(heading.locator(".book-section-ornament")).toBeHidden();
      }
      await page.evaluate(() => document.fonts.ready);
      if (enlarged) await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
      const guide = page.locator(".learn-umrah-guide"),
        summary = guide.locator("summary"),
        details = guide.locator("details");
      const geometry = await summary.evaluate((element) => {
        const r = element.getBoundingClientRect(),
          label = element.querySelector("b")!,
          s = label.getBoundingClientRect();
        return {
          height: r.height,
          overflow: element.scrollWidth - element.clientWidth,
          labelWidth: s.width,
          labelHeight: s.height,
          labelLine: parseFloat(getComputedStyle(label).lineHeight),
        };
      });
      expect(geometry.height).toBeGreaterThanOrEqual(44);
      expect(geometry.height).toBeLessThanOrEqual(enlarged ? 128 : 64);
      expect(geometry.overflow).toBeLessThanOrEqual(1);
      expect(geometry.labelWidth).toBeGreaterThan(enlarged ? 130 : 180);
      expect(geometry.labelHeight).toBeLessThanOrEqual(geometry.labelLine * 2 + 1);
      expect(await guide.locator("small").isVisible()).toBe(false);
      if (enlarged && language === "en") {
        const lines = await page.locator(".learn-turn-previous > span").evaluate((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          return [...range.getClientRects()].filter((rect) => rect.width > 0).length;
        });
        expect(lines).toBe(1);
      }
      await summary.focus();
      await page.keyboard.press("Enter");
      await expect(details).toHaveAttribute("open", "");
      const nav = guide.locator("nav");
      expect((await nav.boundingBox())!.height).toBeLessThanOrEqual(844 * 0.4 + 1);
      await expect(nav.getByRole("link")).toHaveCount(9);
      await expect(nav.locator('[aria-current="location"]')).toHaveAttribute("href", expect.stringContaining("/p-70"));
      expect((await new AxeBuilder({ page }).include(".learn-umrah-guide").analyze()).violations).toEqual([]);
      await page.screenshot({ path: info.outputPath("guide-open.png") });
      await summary.focus();
      await page.keyboard.press("Enter");
      await expect(details).not.toHaveAttribute("open");
      await page.screenshot({ path: info.outputPath("guide-compact.png") });
      await summary.click();
      await nav.locator('a[href*="/p-118"]').click();
      await expect(page).toHaveURL(/\/p-118/u);
      await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", language);
    });
  }
