import { openMushafOptions } from "./helpers/mushaf-options";
import { t } from "../src/app/i18n";
import { expect, test } from "@playwright/test";
import { getAzkarForMode } from "../src/app/content/azkar";
import { COMPREHENSIVE_DUAS } from "../src/app/content/comprehensiveDuas";

for (const { width, language } of [
  { width: 320, language: "ar" },
  { width: 1440, language: "ar" },
  { width: 320, language: "en" },
  { width: 1440, language: "en" },
] as const) {
  test(`compact reader and reference definition pills in ${language} at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, reduceMotion: true, routineModes: { before_sleep: "complete" } },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    const items = COMPREHENSIVE_DUAS.filter((item) => !item.isCollectionIntroduction);
    const index = items.findIndex((item) => item.id === "friday-dua-02");
    await page.goto(`/#/azkar/comprehensive-duas/${index + 1}`);
    const benefit = page.getByTestId("reader-inline-benefit");
    const pills = page.getByTestId("inline-difficult-words");
    const expectedBenefit = language === "ar" ? "سيد الاستغفار" : items[index]!.benefit;
    await expect(benefit).toHaveText(expectedBenefit);
    await expect(pills.getByRole("listitem")).toHaveCount(3);
    await expect(pills).toHaveAttribute("dir", language === "ar" ? "rtl" : "ltr");
    if (language === "en") {
      await expect(pills).toContainText("Your covenant");
      await expect(pills).not.toContainText("عهدك");
    }
    expect(await pills.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    await expect(pills.getByRole("list")).toHaveCSS("justify-content", "center");
    await page.getByTestId("reader-benefit-dock-button").click();
    const sheet = page.getByTestId("reference-sheet");
    await expect(sheet.getByTestId("reference-benefit")).toHaveText(expectedBenefit);
    await expect(sheet.getByTestId("inline-difficult-words").getByRole("listitem")).toHaveCount(3);
    const modalList = sheet.getByTestId("inline-difficult-words").getByRole("list");
    await expect(modalList).toHaveCSS("justify-content", "flex-start");
    const listBox = (await modalList.boundingBox())!;
    const firstBox = (await modalList.getByRole("listitem").first().boundingBox())!;
    expect(
      Math.abs(language === "ar" ? firstBox.x + firstBox.width - listBox.x - listBox.width : firstBox.x - listBox.x),
    ).toBeLessThan(2);
    await expect(sheet.getByTestId("reference-hadith")).toContainText(
      (language === "ar" ? items[index]!.hadithText : items[index]!.hadithTextEnglish)!,
    );
    expect(await sheet.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("reader-benefit-dock-button")).toBeFocused();
    const surahIndex = getAzkarForMode("before_sleep", "complete").findIndex(
      (item) => item.isSurah && item.canonicalKey.startsWith("quran-109"),
    );
    await page.goto(`/#/azkar/before-sleep/${surahIndex + 1}`);
    await expect(page.getByTestId("canonical-surah-passage")).toBeVisible();
    await expect(page.getByTestId("reader-inline-benefit")).toBeVisible();
    await expect(page.getByTestId("inline-difficult-words")).toHaveCount(0);
    const longBenefitIndex = items.findIndex((item) => item.benefitArabic?.startsWith("دعاء النور"));
    expect(longBenefitIndex).toBeGreaterThanOrEqual(0);
    await page.goto(`/#/azkar/comprehensive-duas/${longBenefitIndex + 1}`);
    const note = page.getByTestId("reader-inline-benefit");
    await expect(note).toBeVisible();
    await expect(note).not.toContainText("•");
    await expect(note).toHaveCSS("text-align", "center");
    expect(await note.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await note.scrollIntoViewIfNeeded();
    await note.screenshot({ path: info.outputPath("reader-benefit-note.png"), animations: "disabled" });
  });
}

const routes = [
  "friday-kahf/1",
  ...["s-hm-110a", "s-hm-110b"].map(
    (id) => `before-sleep/${getAzkarForMode("before_sleep", "complete").findIndex((z) => z.id === id) + 1}`,
  ),
  `illness-ruqyah/${getAzkarForMode("illness_ruqyah", "complete").findIndex((z) => z.id === "ir-baqarah") + 1}`,
];

for (const language of ["ar", "en"] as const) {
  for (const width of [320, 1440]) {
    for (const route of routes) {
      test(`Surah benefits stay in options ${route} in ${language} at ${width}px @cross-browser`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.addInitScript((language) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, reduceMotion: true, routineModes: { before_sleep: "complete" } },
              profile: { isGuest: true },
            }),
          );
        }, language);
        await page.goto(`/#/azkar/${route}`);
        await expect(page.getByTestId("surah-reading-actions")).toBeVisible();
        await expect(page.getByTestId("reader-surah-controls").getByRole("button")).toHaveCount(3);
        await expect(page.getByTestId("reader-benefit-dock-button")).toHaveCount(0);
        await page.getByTestId("reader-mushaf-button").click();
        const mushaf = page.getByTestId("mushaf-immersive");
        await expect(mushaf).toBeVisible();
        await expect(mushaf.locator("footer")).toHaveCount(0);
        const rail = page.getByTestId("mushaf-rail-benefit");
        const usesRail = await rail.isVisible();
        const optionsTrigger = page.locator(
          '[data-testid="mushaf-settings-trigger"]:visible, [data-testid="mushaf-more-actions"]:visible, [data-testid="mushaf-immersive-more"]:visible',
        );
        if (usesRail) await rail.click();
        else {
          const options = await openMushafOptions(page, "help");
          await options.getByRole("button", { name: t(language, "reader.referencesButton"), exact: true }).click();
        }
        await expect(page.getByTestId("reference-sheet")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(page.getByTestId("reference-sheet")).not.toBeVisible();
        await expect(mushaf).toBeVisible();
        await expect(usesRail ? rail : optionsTrigger).toBeFocused();
        await page.goto("/#/azkar/morning/1");
        await expect(page.getByTestId("reader-dock").getByTestId("reader-benefit-dock-button")).toBeVisible();
      });
    }
  }
}
