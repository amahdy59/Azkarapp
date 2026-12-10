import { test, expect } from "@playwright/test";
import { t } from "../src/app/i18n";

declare global {
  interface Window {
    __ayahCopy?: string;
    __ayahShare?: string;
  }
}
for (const language of ["ar", "en"] as const) {
  test(`ayah sharing includes only scripture and selected supporting meanings ${language} @cross-browser`, async ({
    page,
  }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "light", reduceMotion: true },
          profile: { isGuest: true },
          mushafLayout: "single",
        }),
      );
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            window.__ayahCopy = text;
          },
        },
      });
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (data: ShareData) => {
          window.__ayahShare = data.text;
        },
      });
    }, language);
    await page.goto("/#/quran/42");
    await page.locator("button[data-ayah-key]").first().click({ button: "right" });
    const sheet = page.getByTestId("ayah-interaction-sheet");
    await expect(sheet.getByTestId("tafsir-text")).not.toBeEmpty();
    await expect(sheet.getByTestId("ayah-sheet-translation")).not.toBeEmpty();
    const tafsir = (await sheet.getByTestId("tafsir-text").textContent())!;
    const translation = (await sheet.getByTestId("ayah-sheet-translation").textContent())!;
    await sheet.getByRole("button", { name: t(language, "reader.copyAyah"), exact: true }).click();
    const copied = await page.evaluate(() => window.__ayahCopy);
    expect(copied).toContain(translation);
    expect(copied).toContain("Saheeh International");
    expect(copied).not.toContain(tafsir);
    await sheet.getByRole("button", { name: t(language, "reader.shareAyahTextLabel"), exact: true }).click();
    const shared = await page.evaluate(() => window.__ayahShare);
    expect(shared).toContain(translation);
    expect(shared).toContain("Saheeh International");
    expect(shared).not.toContain(tafsir);
    await sheet.getByRole("button", { name: t(language, "reader.shareAyahImageLabel"), exact: true }).click();
    const studio = page.getByTestId("ayah-share-studio");
    await expect(studio).toBeVisible();
    await expect(studio.getByRole("checkbox", { name: /tafsir|تفسير/iu })).toHaveCount(0);
    await expect(studio).not.toContainText(tafsir);
    await expect(page.getByTestId("ayah-tafsir")).toHaveCount(0);
  });
}
