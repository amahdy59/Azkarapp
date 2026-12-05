/* global localStorage,document,window,navigator */
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
async function settings(page) {
  const direct = page.getByTestId("mushaf-settings-trigger");
  if (await direct.isVisible()) await direct.click();
  else {
    await page
      .locator(
        '[data-testid="mushaf-more-actions"], [data-testid="mushaf-rail-more"], [data-testid="mushaf-immersive-more"]',
      )
      .click();
    await page.getByTestId("mushaf-quick-settings").click();
  }
  return page.getByTestId("mushaf-tajweed-options");
}
for (const number of [1, 42, 117, 223, 475, 585])
  test.describe(`actual authenticated page ${number}`, () => {
    let source;
    test.beforeEach(async ({ page }) => {
      source = JSON.parse(await readFile(`output/tajweed-phase4/private-pages/${number}.json`, "utf8"));
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "clipboard", {
          value: {
            writeText: async (text) => {
              window.sourceCopied = text;
            },
          },
        });
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language: "en", themeMode: "light", appMaterial: "solid", reduceMotion: true },
            profile: { isGuest: true },
            mushafTheme: "light",
            mushafLayout: "single",
          }),
        );
      });
      await page.route(`**/fonts/quran/hafs/v4/colrv1/woff2/p${number}.woff2`, async (route) =>
        route.fulfill({
          body: await readFile(`output/tajweed-phase4/fonts/p${number}.woff2`),
          contentType: "font/woff2",
          headers: { "access-control-allow-origin": "*" },
        }),
      );
      await page.goto(`/#/quran/${number}`);
      const panel = await settings(page);
      await panel.getByRole("switch").click();
      await expect(panel.getByTestId("tajweed-page-status")).toHaveText("These pages are saved offline");
      const canvas = page.locator('[data-qcf-edition="v4-tajweed"]');
      await expect(canvas).toHaveCount(1);
      expect(await canvas.locator("[data-ayah-key]").evaluateAll((nodes) => nodes.length)).toBe(source.words.length);
    });
    test("preserves source words and geometry in every reading theme", async ({ page }, info) => {
      const panel = page.getByTestId("mushaf-tajweed-options");
      const canvas = page.locator('[data-qcf-edition="v4-tajweed"]');
      for (const theme of ["light", "dark", "midnight"]) {
        await page.getByTestId(`mushaf-theme-option-${theme}`).click();
        await expect(panel.getByTestId("tajweed-page-status")).toHaveText("These pages are saved offline");
        await expect(canvas.locator("[data-mushaf-column]").first()).toHaveCSS(
          "font-palette",
          new RegExp(`--qcf-v4-${number}-`),
        );
        await page.getByTestId("mushaf-settings-sheet").getByRole("button", { name: "Close", exact: true }).click();
        const glyphs = await canvas
          .locator("[data-ayah-key]")
          .evaluateAll((nodes) => nodes.map((node) => node.textContent));
        expect(glyphs.join("")).toContain(source.words[0].code);
        expect(
          await canvas.evaluate((node) => {
            const box = node.getBoundingClientRect();
            return [...node.querySelectorAll("[data-mushaf-line-content]")].some((line) => {
              const rect = line.getBoundingClientRect();
              return rect.left < box.left - 2 || rect.right > box.right + 2;
            });
          }),
        ).toBe(false);
        await page.screenshot({ path: info.outputPath(`source-p${number}-${theme}.png`) });
        await settings(page);
      }
    });
    test("preserves accessible settings, full-ayah copying and enlarged narrow reading", async ({ page }, info) => {
      const panel = page.getByTestId("mushaf-tajweed-options");
      const canvas = page.locator('[data-qcf-edition="v4-tajweed"]');
      await panel.locator("summary").click();
      await expect(panel.getByRole("combobox")).toBeVisible();
      expect(
        (await new AxeBuilder({ page }).include('[data-testid="mushaf-settings-sheet"]').analyze()).violations,
      ).toEqual([]);
      await page.getByTestId("mushaf-settings-sheet").getByRole("button", { name: "Close", exact: true }).click();
      const marker = canvas.locator("button[data-ayah-key]").first();
      const verse = await marker.getAttribute("data-ayah-key");
      await marker.click();
      await expect
        .poll(() =>
          page.getByTestId("ayah-sheet-text").evaluate((node) => {
            const semantic = node.cloneNode(true);
            semantic.querySelectorAll('[aria-hidden="true"]').forEach((glyph) => glyph.remove());
            return semantic.textContent;
          }),
        )
        .toBe(source.ayahTexts[verse]);
      await page.getByRole("button", { name: "Copy ayah", exact: true }).click();
      expect(await page.evaluate((text) => window.sourceCopied.startsWith(text), source.ayahTexts[verse])).toBe(true);
      await page.keyboard.press("Escape");
      await expect(page.getByTestId("ayah-sheet-text")).not.toBeVisible();
      await settings(page);
      await page.setViewportSize({ width: 320, height: 780 });
      await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
      await panel.getByRole("switch").scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)).toBe(false);
      expect(
        await page.getByTestId("sheet-header-title").evaluate((node) => {
          const text = node.firstChild;
          let offset = 0;
          return node.textContent.split(" ").every((word) => {
            const range = document.createRange();
            range.setStart(text, offset);
            range.setEnd(text, offset + word.length);
            offset += word.length + 1;
            return range.getClientRects().length === 1;
          });
        }),
      ).toBe(true);
      await page.screenshot({ path: info.outputPath(`source-p${number}-320-enlarged.png`) });
    });
  });
