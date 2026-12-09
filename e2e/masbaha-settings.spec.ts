import { formatNumerals } from "../src/app/formatting";
import { expect, test, type Page } from "@playwright/test";
import { t } from "../src/app/i18n";
import { checkMasbahaSettings, openMasbahaSettings } from "./helpers/masbaha-settings";

async function openCounter(page: Page, language: "ar" | "en") {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript((language) => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (!localStorage.getItem("azkarapp.state.v1"))
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, reduceMotion: true, themeMode: "light" },
          profile: { isGuest: true },
          masbahaState: { count: 3, target: 100, laps: 0, selectedZikrId: "auth_subhanallah_wabihamdihi" },
        }),
      );
  }, language);
  await page.goto("/#/counter");
  const counter = page.getByTestId("custom-counter-surface");
  await expect(counter).toBeVisible();
  return counter;
}

for (const language of ["ar", "en"] as const) {
  for (const [width, scale] of [
    [390, 1],
    [320, 2],
  ] as const) {
    test(`mobile Masbaha settings ${language} at ${width}px/${scale}x keeps geometry and access @cross-browser`, async ({
      page,
    }) => {
      await openCounter(page, language);
      await page.setViewportSize({ width, height: 844 });
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
        node.setAttribute("data-app-material-resolved", scale === 2 ? "glass" : "solid");
      }, scale);
      await checkMasbahaSettings(page, language);
    });
  }

  test(`mobile Masbaha settings preserve counts and explicit choices ${language} @cross-browser`, async ({
    page,
  }, info) => {
    const counter = await openCounter(page, language);
    const before = await counter.getAttribute("aria-label");
    let sheet = await openMasbahaSettings(page);
    await sheet.getByRole("radio", { name: formatNumerals(33, language), exact: true }).check();
    await sheet.getByRole("button", { name: t(language, "common.cancel"), exact: true }).click();
    await expect(counter).toHaveAttribute("aria-label", before!);
    sheet = await openMasbahaSettings(page);
    await sheet.getByRole("textbox", { name: t(language, "counter.targetLabel"), exact: true }).fill("55");
    await sheet.getByRole("button", { name: t(language, "counter.saveChanges"), exact: true }).click();
    await expect(sheet).toBeHidden();
    await expect(counter).toHaveAttribute("aria-label", new RegExp(language === "ar" ? "٥٥" : "55"));
    await page.reload();
    await expect(counter).toHaveAttribute("aria-label", new RegExp(language === "ar" ? "٥٥" : "55"));
    await expect(counter.locator(".counter-number")).toHaveText(language === "ar" ? "٣" : "3");
    await page.screenshot({ path: info.outputPath("mobile-settings-summary.png") });
    await openMasbahaSettings(page);
    await page.screenshot({ path: info.outputPath("mobile-settings-sheet.png") });
    await page.keyboard.press("Escape");
    await page.getByTestId("counter-zikr-filter").click();
    const chooser = page.getByTestId("masbaha-dhikr-sheet");
    await chooser.getByTestId("zikr-option-auth_la_hawla_wala_quwwata").click();
    await chooser.getByRole("button", { name: t(language, "common.continue"), exact: true }).click();
    await page.getByTestId("counter-zikr-filter").click();
    await chooser.getByTestId("zikr-option-auth_subhanallah_wabihamdihi").click();
    await chooser.getByRole("button", { name: t(language, "common.continue"), exact: true }).click();
    await expect(counter.locator(".counter-number")).toHaveText(formatNumerals(3, language));
    await expect(counter).toHaveAttribute("aria-label", new RegExp(formatNumerals(55, language)));
  });
}
