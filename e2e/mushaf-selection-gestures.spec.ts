import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { studyText } from "../src/app/i18n/mushafStudy";

for (const language of ["ar", "en"] as const) {
  test.describe(language, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.route("https://verses.quran.foundation/**", (route) => route.abort());
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: {
              language,
              themeMode: "midnight",
              appMaterial: "glass",
              reduceMotion: true,
            },
            profile: { isGuest: true },
            mushafTheme: "light",
            mushafLayout: "spread",
            khatmahPage: 417,
          }),
        );
      }, language);
      await page.goto("/#/quran/417");
      await page.evaluate(() => document.fonts.ready);
      const reader = page.locator(".mushaf-reader-viewer");
      await expect(reader.locator("[data-mushaf-page]")).toHaveCount(2);
    });
    test("selection gestures, spread footer and word meanings @cross-browser", async ({ page }) => {
      const reader = page.locator(".mushaf-reader-viewer");
      const footer = page.getByTestId("mushaf-desktop-footer");
      const height = await footer.evaluate((node) => node.getBoundingClientRect().height);
      const word = reader.locator('[data-mushaf-page="418"] span[data-ayah-key]').nth(1);
      const key = (await word.getAttribute("data-ayah-key"))!;
      // A mouse hold must select once, including on the facing page, without opening details.
      await word.click({ delay: 550 });
      await expect(reader.locator('[data-study-selected="true"]').first()).toHaveAttribute("data-ayah-key", key);
      await expect(page.getByTestId("ayah-interaction-sheet")).toHaveCount(0);
      expect(await footer.evaluate((node) => node.getBoundingClientRect().height)).toBe(height);
      await expect(footer.getByTestId("mushaf-desktop-page-jump")).toHaveCount(2);
      await expect(footer.getByTestId("mushaf-selection-share")).toHaveCount(1);
      const selectedMarker = reader.locator('button[data-ayah-key="' + key + '"]').first();
      await selectedMarker.click();
      await expect(reader.locator('[data-study-selected="true"]')).toHaveCount(0);
      await expect(footer.getByTestId("mushaf-selection-share")).toHaveCount(0);
      await expect(selectedMarker).toHaveAttribute("aria-pressed", "false");
      await selectedMarker.press("Enter");
      await expect(selectedMarker).toHaveAttribute("aria-pressed", "true");
      const more = page
        .getByTestId("mushaf-ayah-selection")
        .getByRole("button", { name: studyText(language, "shareOptions") });
      await more.click();
      const menu = page.getByRole("menu");
      await expect(menu).toHaveAttribute("data-dropdown-surface", "");
      await page.keyboard.press("Escape");
      await expect(more).toBeFocused();
      await reader
        .getByRole("switch", { name: language === "ar" ? "معاني الكلمات" : "Word meanings", exact: true })
        .click();
      const meaning = reader.locator('[data-ayah-key][role="button"]').first();
      await expect(meaning).toBeVisible();
      const meaningKey = (await meaning.getAttribute("data-ayah-key"))!;
      await meaning.click();
      await expect(page.getByTestId("quran-word-popover")).toBeVisible();
      await page.getByTestId("quran-word-popover-dismiss").click();
      await meaning.click({ delay: 550 });
      await expect(reader.locator('[data-study-selected="true"]').first()).toHaveAttribute("data-ayah-key", meaningKey);
      await expect(page.getByTestId("ayah-interaction-sheet")).toHaveCount(0);
      await expect(page.getByTestId("quran-word-popover")).toHaveCount(0);
    });
    test("translation and tafsir selection, spacing and accessibility @cross-browser", async ({ page }, info) => {
      await page.getByTestId("mushaf-study-trigger").click();
      const panel = page.getByTestId("mushaf-study");
      await expect(panel).toBeVisible();
      if (language === "ar") {
        await page.getByTestId("mushaf-study-resource").click();
        await page.getByRole("menuitemradio", { name: studyText(language, "openTranslation"), exact: true }).click();
      }
      await expect(panel.locator(".quran-meaning-verse-text").first()).toBeVisible();
      const reference = panel.locator("[data-translation-verse] button").first();
      await reference.click();
      await expect(reference).toHaveAttribute("aria-pressed", "true");
      await reference.click();
      await expect(reference).toHaveAttribute("aria-pressed", "false");
      await page.getByTestId("mushaf-study-resource").click();
      await page.getByRole("menuitemradio", { name: studyText(language, "openTafsir"), exact: true }).click();
      const tafsirReference = panel.locator("[data-tafsir-verse] button.tafsir-page-reference").first();
      await expect(tafsirReference).toBeVisible();
      await expect(page.getByTestId("mushaf-study-resource")).toBeFocused();
      await expect(page.getByRole("tooltip")).toBeHidden();
      const entryCount = await panel.locator("[data-tafsir-verse]").count();
      await tafsirReference.click();
      await expect(tafsirReference).toHaveAttribute("aria-pressed", "true");
      await tafsirReference.press("Space");
      await expect(tafsirReference).toHaveAttribute("aria-pressed", "false");
      await expect(panel.locator("[data-tafsir-verse]")).toHaveCount(entryCount);
      await page.getByTestId("mushaf-study-resource").click();
      await page.getByRole("menuitemradio", { name: studyText(language, "openTranslation"), exact: true }).click();
      if (info.project.name === "desktop-chromium")
        await page.screenshot({ path: info.outputPath("light-glass-study.png") });
      await page.addStyleTag({
        content:
          ".quran-meaning-text, .quran-meaning-text * { line-height:1.5 !important; letter-spacing:.12em !important; word-spacing:.16em !important } .quran-meaning-text p { margin-bottom:2em !important }",
      });
      expect(await panel.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      expect((await new AxeBuilder({ page }).include('[data-testid="mushaf-study"]').analyze()).violations).toEqual([]);
      if (info.project.name === "desktop-chromium")
        await page.screenshot({ path: info.outputPath("light-glass-text-spacing.png") });
    });
  });
}
