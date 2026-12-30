import { chooseLearnOption, expectLearnOptions } from "./helpers/learn-options";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
const placements = JSON.parse(readFileSync("src/app/learning/readerArtworkCoverage.json", "utf8")).lessons as Record<
  string,
  Record<string, string[]>
>;
const assets = Object.assign(
  {},
  ...["worshipArtwork.json", "readerArtwork.json", "readerArtworkAdditions.json", "readerArtworkPart2.json"].map(
    (f) => JSON.parse(readFileSync(`src/app/learning/${f}`, "utf8")).images,
  ),
) as Record<string, { alt: Record<string, string> }>;
const lessons = Object.entries(placements);
for (const language of ["ar", "en"]) {
  for (let start = 0; start < lessons.length; start += 5) {
    test(`@cross-browser expanded ${language} photographs lessons ${start + 1}-${Math.min(start + 5, lessons.length)}`, async ({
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
      for (const [id, steps] of lessons.slice(start, start + 5)) {
        await page.goto(`/#/learn/guides/${id.startsWith("W") ? "wudu" : "prayer"}/lesson-${id}`);
        await expect(page.locator(".worship-curriculum")).toHaveAttribute("data-lesson", id);
        if (language === "ar")
          await page.evaluate(() => {
            document.documentElement.style.fontSize = "200%";
          });
        let current = 0;
        for (const [step, ids] of Object.entries(steps)) {
          while (current < Number(step)) {
            await page
              .getByRole("button", { name: language === "ar" ? "الخطوة التالية" : "Next step", exact: true })
              .click();
            current++;
          }
          const choices = page.locator(".worship-view-choices");
          await expect(choices.getByRole("combobox")).toHaveCount(ids.length > 1 ? 1 : 0);
          if (ids.length > 1) await expectLearnOptions(choices.getByRole("combobox"), ids.length);
          for (let i = 0; i < ids.length; i++) {
            if (ids.length > 1) {
              const picker = choices.getByRole("combobox");
              await picker.focus();
              await chooseLearnOption(picker, ids[i]!);
              await expect(picker).toBeFocused();
              await expect(picker).toHaveAttribute("data-selected-value", ids[i]!);
            }
            const image = page.getByTestId("worship-artwork");
            await expect(image).toHaveAttribute("alt", assets[ids[i]!]!.alt[language]!);
            await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
            await image.evaluate((el: HTMLImageElement) => el.decode());
            await expect(image).toHaveCount(1);
          }
          expect(await page.locator(".curriculum-screen").evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(
            true,
          );
          expect(
            await page
              .locator(".worship-scene button:visible")
              .evaluateAll((nodes) =>
                nodes.every(
                  (el) => el.getBoundingClientRect().width >= 43.9 && el.getBoundingClientRect().height >= 43.9,
                ),
              ),
          ).toBe(true);
          if (info.project.name === "desktop-chromium" && ["P-E", "S-D", "W-D", "A-01"].includes(id)) {
            await page.getByTestId("worship-artwork").scrollIntoViewIfNeeded();
            await page.screenshot({
              path: info.outputPath(`${id}-${step}-${language}.png`),
            });
          }
        }
      }
      // Bring lesson tools fully into view before measuring their touch targets.
      await page.locator(".worship-lesson-shell").evaluate((shell) => {
        shell.scrollTop = shell.scrollHeight;
      });
      const axe = await new AxeBuilder({ page })
        .include(".worship-curriculum")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(axe.violations).toEqual([]);
    });
  }
}
