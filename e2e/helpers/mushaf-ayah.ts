import { expect, type Page } from "@playwright/test";
import { formatNumerals } from "../../src/app/formatting";
import { studyText } from "../../src/app/i18n/mushafStudy";

/**
 * Open single-ayah contextual details (`ayah-interaction-sheet`) across desktop
 * right-click and unified footer Share/Actions menu flows.
 */
export async function openAyahDetails(page: Page, language: "ar" | "en", verseKey?: string) {
  const marker = verseKey
    ? page.locator(`button[data-ayah-key="${verseKey}"]`).first()
    : page.locator("button[data-ayah-key]").first();
  await expect(marker).toBeVisible();
  const key = (await marker.getAttribute("data-ayah-key"))!;
  const sheet = page.getByTestId("ayah-interaction-sheet");
  await marker.click({ button: "right" });
  if (!(await sheet.isVisible())) {
    if ((await marker.getAttribute("data-study-selected")) !== "true") {
      await marker.click();
    }
    const trigger = page
      .getByTestId("mushaf-ayah-selection")
      .getByRole("button", { name: studyText(language, "shareOptions"), exact: true });
    await expect(trigger).toBeVisible();
    await trigger.click();
    await page
      .getByRole("menu")
      .getByRole("menuitem", { name: studyText(language, "ayahDetails"), exact: true })
      .click();
  }
  await expect(sheet).toBeVisible();
  return { marker, key, sheet };
}

/**
 * Select an ayah and open the Ayah Share Studio (`ayah-share-studio`).
 */
export async function openAyahShare(page: Page, language: "ar" | "en", verseKey?: string) {
  const marker = verseKey
    ? page.locator(`button[data-ayah-key="${verseKey}"]`).first()
    : page.locator("button[data-ayah-key]").first();
  await expect(marker).toBeVisible();
  const key = (await marker.getAttribute("data-ayah-key"))!;
  if ((await marker.getAttribute("data-study-selected")) !== "true") {
    await marker.click();
  }
  const trigger = page
    .getByTestId("mushaf-ayah-selection")
    .getByRole("button", { name: studyText(language, "shareOptions"), exact: true });
  await expect(trigger).toBeVisible();
  await trigger.click();
  await page
    .getByRole("menu")
    .getByRole("menuitem", {
      name: studyText(language, "shareAyah", { reference: formatNumerals(key, language) }),
      exact: true,
    })
    .click();
  const studio = page.getByTestId("ayah-share-studio");
  await expect(studio).toBeVisible();
  return { marker, key, trigger, studio };
}
