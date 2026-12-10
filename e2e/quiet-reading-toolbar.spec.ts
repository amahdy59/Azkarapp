import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { getAzkarForMode } from "../src/app/content/azkar";
import { t } from "../src/app/i18n";

for (const scenario of [
  { language: "ar", width: 390, height: 872, themeMode: "midnight", appMaterial: "glass", scale: 1 },
  { language: "en", width: 390, height: 844, themeMode: "light", appMaterial: "solid", scale: 1 },
  { language: "ar", width: 320, height: 740, themeMode: "light", appMaterial: "solid", scale: 2 },
  { language: "en", width: 834, height: 1112, themeMode: "dark", appMaterial: "glass", scale: 1 },
  { language: "ar", width: 1440, height: 900, themeMode: "midnight", appMaterial: "solid", scale: 1 },
  { language: "en", width: 740, height: 390, themeMode: "light", appMaterial: "solid", scale: 1 },
] as const) {
  for (const inline of [false, true]) {
    test(`quiet ${inline ? "inline" : "excerpt"} toolbar ${scenario.language}/${scenario.width}/${scenario.scale} @cross-browser`, async ({
      page,
    }, info) => {
      await page.setViewportSize(scenario);
      await page.addInitScript((scenario) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: {
              language: scenario.language,
              themeMode: scenario.themeMode,
              appMaterial: scenario.appMaterial,
              reduceMotion: true,
              routineModes: { before_sleep: "complete" },
            },
            profile: { isGuest: true },
          }),
        );
      }, scenario);
      const position = getAzkarForMode("before_sleep", "complete").findIndex(({ id }) => id === "s-hm-99-ikhlas") + 1;
      await page.goto(inline ? "/#/quran/42" : `/#/azkar/before-sleep/${position}`);
      if (!inline) {
        // The approved short-zikr surface uses native text resizing, with no extra zoom control.
        const passage = page.getByTestId("canonical-surah-passage");
        const words = passage.locator("[data-quran-word]");
        await expect(words.first()).toBeVisible();
        const before = await words.allTextContents();
        expect(before.length).toBeGreaterThanOrEqual(15);
        await expect(
          passage.getByRole("button", { name: t(scenario.language, "quranZoom.open"), exact: true }),
        ).toHaveCount(0);
        await page.locator("html").evaluate((node) => {
          node.style.fontSize = "200%";
        });
        await page.evaluate(() => document.fonts.ready);
        expect(await passage.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
        for (const word of await words.all()) {
          await word.scrollIntoViewIfNeeded();
          await expect(word).toBeInViewport();
        }
        expect(await words.allTextContents()).toEqual(before);
        expect(
          (await new AxeBuilder({ page }).include('[data-testid="canonical-surah-passage"]').analyze()).violations,
        ).toEqual([]);
        await page.screenshot({ path: info.outputPath("quiet-excerpt-enlarged.png"), scale: "css" });
        return;
      }
      const opener = page.getByRole("button", { name: t(scenario.language, "quranZoom.open"), exact: true });
      await opener.click();
      const reader = page.getByTestId("quran-enlarged-reading");
      const text = reader.getByTestId("quran-enlarged-text");
      await expect(text).toHaveAttribute("data-layout-ready", "true");
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
        node.style.setProperty("--safe-area-inset-top", "32px");
        node.style.setProperty("--safe-area-inset-bottom", "24px");
      }, scenario.scale);
      {
        const header = page.getByTestId("quran-zoom-header");
        await expect(header).toBeVisible();
        await expect(page.getByTestId("enlarged-size-trigger")).toHaveCount(0);
        await expect(reader.locator(".quran-portion-navigation")).toHaveCount(0);
        expect(await reader.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
        const bounds = (await header.boundingBox())!;
        expect(bounds.y).toBeGreaterThanOrEqual(0);
        for (const control of await header.getByRole("button").all()) {
          const box = (await control.boundingBox())!;
          expect(Number(box.width.toFixed(3))).toBeGreaterThanOrEqual(44);
          expect(Number(box.height.toFixed(3))).toBeGreaterThanOrEqual(44);
          expect(box.y).toBeGreaterThanOrEqual(32);
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(scenario.width + 1);
          expect(
            await control.evaluate((node) => {
              const r = node.getBoundingClientRect();
              return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
            }),
          ).toBe(true);
        }
        const words = await text.locator("[data-zoom-word]").allTextContents();
        await header.getByRole("button", { name: t(scenario.language, "quranZoom.larger"), exact: true }).click();
        await expect(text).toHaveAttribute("data-layout-ready", "true");
        expect((await text.locator("[data-zoom-word]").allTextContents())[0]).toBe(words[0]);
        expect(await reader.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
        expect((await new AxeBuilder({ page }).include(".mushaf-reader-viewer").analyze()).violations).toEqual([]);
        await page.screenshot({
          path: info.outputPath(`quiet-inline-${scenario.language}-${scenario.width}.png`),
          scale: "css",
        });
        await header.getByRole("button", { name: t(scenario.language, "quranZoom.pageView"), exact: true }).click();
        await expect(reader).toBeHidden();
        await expect(opener).toBeFocused();
      }
    });
  }
}
