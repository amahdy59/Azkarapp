import { expect, type Page } from "@playwright/test";
import { readerOptionsText } from "../../src/app/i18n/mushafReaderOptions";
import { studyText } from "../../src/app/i18n/mushafStudy";
import { t } from "../../src/app/i18n";

/** Drive the public menu, not the removed nested More → Settings handoff. */
export async function openMushafOptions(page: Page, tab: "view" | "tajweed" | "appearance" | "help" = "view") {
  const trigger = page.locator(
    '[data-testid="mushaf-settings-trigger"]:visible, [data-testid="mushaf-more-actions"]:visible, [data-testid="mushaf-immersive-more"]:visible, [data-testid="bilingual-more-button"]:visible',
  );
  const panel = page.getByTestId("mushaf-settings-sheet");
  if (!(await panel.isVisible())) await trigger.click();
  const language = (await page.locator("html").getAttribute("dir")) === "rtl" ? "ar" : "en";
  await panel.getByRole("tab", { name: readerOptionsText(language, tab), exact: true }).click();
  return panel;
}

export async function openMushafResource(page: Page, mode: "translation" | "tafsir") {
  const panel = page.getByTestId("mushaf-study");
  if (!(await panel.isVisible())) await page.getByTestId("mushaf-study-trigger").click();
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute("data-study-mode", /^(translation|tafsir)$/);
  if ((await panel.getAttribute("data-study-mode")) !== mode) {
    const language = (await page.locator("html").getAttribute("dir")) === "rtl" ? "ar" : "en";
    await page.getByTestId("mushaf-study-resource").click();
    await page
      .getByRole("menuitemradio", {
        name: studyText(language, mode === "translation" ? "openTranslation" : "openTafsir"),
        exact: true,
      })
      .click();
  }
  await expect(panel).toHaveAttribute("data-study-mode", mode);
  return panel;
}

/** The retained reading zoom uses its named +/- buttons instead of a settings slider. */
export async function setMushafReadingScale(page: Page, scale: number) {
  const header = page.getByTestId("quran-zoom-header");
  if (!(await header.isVisible())) await page.locator(".quran-zoom-trigger:visible").click();
  const language = (await page.locator("html").getAttribute("dir")) === "rtl" ? "ar" : "en";
  const output = header.locator("output");
  const current = () =>
    output
      .innerText()
      .then((text) => Number(text.replace(/[٠-٩]/g, (n) => String("٠١٢٣٤٥٦٧٨٩".indexOf(n))).replace(/\D/g, "")));
  for (let value = await current(); value !== scale; value = await current()) {
    await header
      .getByRole("button", { name: t(language, scale > value ? "quranZoom.larger" : "quranZoom.smaller"), exact: true })
      .click();
  }
  return header;
}
