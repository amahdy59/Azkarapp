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
      await expect(page.locator(".learn-umrah-guide")).toHaveCount(0);
      const contents = page.getByRole("button", {
        name: language === "ar" ? "الفهرس والبحث" : "Contents & search",
        exact: true,
      });
      const bounds = (await contents.boundingBox())!;
      expect(bounds.height).toBeGreaterThanOrEqual(44);
      expect(bounds.width).toBeGreaterThanOrEqual(44);
      await expect(contents).toBeInViewport();
      await page.screenshot({ path: info.outputPath("umrah-reading.png") });

      await contents.focus();
      await contents.press("Enter");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("searchbox")).toBeVisible();
      const list = dialog.locator(".learn-contents-list");
      expect(await list.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
      await expect(list.getByRole("link").first()).toBeVisible();
      expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations).toEqual([]);
      await page.screenshot({ path: info.outputPath("umrah-contents.png") });
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(contents).toBeFocused();

      await contents.press("Enter");
      const jump = dialog.locator(".learn-page-jump");
      await jump.locator("summary").press("Enter");
      const number = jump.getByRole("textbox");
      await number.fill(language === "ar" ? "١١٨" : "118");
      await number.press("Enter");
      await expect(page).toHaveURL(/\/p-118/u);
      await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", language);
    });
  }
