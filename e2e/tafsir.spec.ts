import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { formatNumerals } from "../src/app/formatting";
import { t } from "../src/app/i18n";
import { tafsirText as tt } from "../src/app/i18n/tafsir";
import { openAyahDetails } from "./helpers/mushaf-ayah";

for (const language of ["ar", "en"] as const) {
  test(`attributed tafsir navigation preserves the reader and compact actions ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "light", appMaterial: "solid", reduceMotion: true },
          profile: { isGuest: true },
          mushafLayout: "single",
        }),
      );
    }, language);
    await page.goto("/#/quran/42");
    const marker = page.locator("button[data-ayah-key]").first();
    await expect(marker).toBeVisible();
    const key = (await marker.getAttribute("data-ayah-key"))!;
    const paper = page.locator(".mushaf-paper").first();
    const before = await paper.boundingBox();
    await expect
      .poll(() =>
        page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).quranReadingPosition?.page),
      )
      .toBe(42);
    const state = await page.evaluate(() => localStorage.getItem("azkarapp.state.v1"));
    const { sheet } = await openAyahDetails(page, language, key);
    const section = sheet.getByTestId("ayah-tafsir");
    await expect(section.getByTestId("tafsir-text")).not.toBeEmpty();
    await expect(section.getByTestId("tafsir-text")).toHaveAttribute("lang", "ar");
    await expect(section.getByTestId("tafsir-text")).toHaveAttribute("dir", "rtl");
    await expect(section).toContainText("QuranEnc.com");
    await expect(section).toContainText("1.0.1");
    const actions = sheet.getByTestId("ayah-sheet-actions");
    for (const label of await actions.locator("[data-action-label]").all()) {
      if (!(await label.isVisible())) continue;
      expect(
        await label.evaluate(
          (el) => el.getBoundingClientRect().height <= parseFloat(getComputedStyle(el).lineHeight) + 1,
        ),
      ).toBe(true);
    }
    const actionBoxes = await Promise.all(
      (await actions.getByRole("button").all()).map((button) => button.boundingBox()),
    );
    expect(Math.max(...actionBoxes.map((box) => box!.y)) - Math.min(...actionBoxes.map((box) => box!.y))).toBeLessThan(
      1,
    );
    await actions.screenshot({ path: info.outputPath(`ayah-actions-${language}-desktop.png`) });
    await page.screenshot({ path: info.outputPath(`tafsir-${language}-desktop.png`) });
    const next = section.getByRole("button", { name: tt(language, "next"), exact: true });
    // Keyboard retention is explicit: WebKit pointer activation does not focus buttons.
    await next.focus();
    await next.press("Enter");
    await expect(sheet.getByTestId("ayah-sheet-text")).not.toBeEmpty();
    await expect(section.getByTestId("tafsir-text")).not.toBeEmpty();
    await expect(next).toBeFocused();
    const [surah, ayah] = key.split(":");
    await expect(sheet).toContainText(
      t(language, "reader.ayahLabel", { ayah: formatNumerals(Number(ayah) + 1, language) }),
    );
    expect(surah).toBeTruthy();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(sheet).toHaveAttribute("data-overlay-surface", "sheet");
    await expect(section.getByTestId("tafsir-text")).not.toBeEmpty();
    await section.getByTestId("tafsir-text").scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath(`tafsir-${language}-phone.png`) });
    await page.locator("html").evaluate((el) => (el.style.fontSize = "200%"));
    await page.setViewportSize({ width: 320, height: 844 });
    await section.getByRole("button", { name: tt(language, "previous"), exact: true }).focus();
    await expect(section.getByRole("button", { name: tt(language, "previous"), exact: true })).toBeInViewport();
    expect(await sheet.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`tafsir-${language}-200pct.png`) });
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="ayah-interaction-sheet"]').analyze()).violations,
    ).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(sheet).not.toBeVisible();
    await expect(marker).toBeFocused();
    await page.locator("html").evaluate((el) => (el.style.fontSize = ""));
    await page.setViewportSize({ width: 1440, height: 900 });
    const after = await paper.boundingBox();
    expect(Math.abs(after!.height - before!.height)).toBeLessThan(1);
    expect(await page.evaluate(() => localStorage.getItem("azkarapp.state.v1"))).toBe(state);
  });
}
