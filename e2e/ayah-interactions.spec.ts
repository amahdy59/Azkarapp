import { expect, test, type Locator, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { t } from "../src/app/i18n";
import { formatNumerals } from "../src/app/formatting";

async function seed(page: Page, language: "ar" | "en") {
  await page.addInitScript((language) => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (localStorage.getItem("azkarapp.state.v1")) return;
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language, themeMode: "light", appMaterial: "solid", reduceMotion: true },
        profile: { isGuest: true },
        mushafLayout: "single",
      }),
    );
  }, language);
}

async function touch(target: Locator, type: string, pointerId = 1, x = 30, y = 30) {
  await target.dispatchEvent(type, {
    pointerId,
    pointerType: "touch",
    isPrimary: pointerId === 1,
    button: 0,
    clientX: x,
    clientY: y,
    bubbles: true,
    cancelable: true,
  });
}

// Dispatch a short tap in a single browser task so a slow automation round
// trip cannot accidentally turn it into a genuine 500 ms hold.
async function shortTap(target: Locator) {
  await target.evaluate((element) => {
    const init = { bubbles: true, cancelable: true, pointerId: 1, pointerType: "touch", isPrimary: true, button: 0 };
    element.dispatchEvent(new PointerEvent("pointerdown", init));
    element.dispatchEvent(new PointerEvent("pointerup", init));
    element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
  });
}

for (const language of ["ar", "en"] as const) {
  test.describe(`desktop input ${language}`, () => {
    test.use({ isMobile: false, hasTouch: false, deviceScaleFactor: 1 });
    test(`desktop ayah click and keyboard preserve reading and save across reader owners ${language} @cross-browser`, async ({
      page,
    }, info) => {
      await seed(page, language);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/#/azkar/friday-kahf/1");
      await page.getByTestId("reader-mushaf-button").click();
      const paper = page.locator(".mushaf-paper");
      const marker = paper.locator("button[data-ayah-key]").first();
      await expect(marker).toBeVisible();
      const key = (await marker.getAttribute("data-ayah-key"))!;
      const pageNumber = Number(
        await marker.locator("xpath=ancestor::*[@data-mushaf-page][1]").getAttribute("data-mushaf-page"),
      );
      const before = await paper.evaluate((node) => ({ top: node.scrollTop, left: node.scrollLeft }));
      const geometry = await paper.locator("[data-mushaf-line]").count();
      await marker.click({ button: "right" });
      const sheet = page.getByTestId("ayah-interaction-sheet");
      await expect(sheet).toBeVisible();
      await expect(sheet.getByTestId("ayah-sheet-text")).not.toBeEmpty();
      await sheet.getByRole("button", { name: t(language, "reader.saveAyahActionLabel"), exact: true }).click();
      await expect(
        sheet.getByRole("button", { name: t(language, "reader.savedAyahActionLabel"), exact: true }),
      ).toBeVisible();
      await expect
        .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).mushafVerseBookmarks))
        .toContainEqual({ verseKey: key, page: pageNumber });
      expect(
        (
          await new AxeBuilder({ page })
            .include('[data-testid="ayah-interaction-sheet"]')
            .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.screenshot({ path: info.outputPath(`desktop-${language}-bookmark.png`) });
      await page.keyboard.press("Escape");
      await expect(sheet).toBeHidden();
      await expect(marker).toBeFocused();
      expect(await paper.evaluate((node) => ({ top: node.scrollTop, left: node.scrollLeft }))).toEqual(before);
      expect(await paper.locator("[data-mushaf-line]").count()).toBe(geometry);
      await marker.press("Enter");
      await expect(marker).toHaveAttribute("data-study-selected", "true");
      await marker.press("Space");
      await expect(marker).not.toHaveAttribute("data-study-selected", "true");
      await page
        .getByRole("button", { name: t(language, "mushaf.indexTitle") })
        .first()
        .click();
      await page.getByRole("tab", { name: t(language, "mushaf.tabBookmarks"), exact: true }).click();
      const index = page.getByTestId("mushaf-index-modal");
      const savedVerse = index
        .getByRole("button")
        .filter({ hasText: t(language, "reader.ayahLabel", { ayah: formatNumerals(key.split(":")[1]!, language) }) });
      await expect(savedVerse).toHaveCount(1);
      await page.screenshot({ path: info.outputPath(`desktop-${language}-bookmark-list.png`) });
      await savedVerse.click();
      await expect(index).toBeHidden();
      await expect(paper.locator(`button[data-ayah-key="${key}"]`)).toHaveAttribute("aria-current", "true");
      await page.reload();
      const open = page.getByTestId("reader-mushaf-button");
      await expect(open).toBeVisible();
      await open.click();
      await paper.locator(`button[data-ayah-key="${key}"]`).click({ button: "right" });
      await expect(
        sheet.getByRole("button", { name: t(language, "reader.savedAyahActionLabel"), exact: true }),
      ).toBeVisible();
      await page.keyboard.press("Escape");
      await page.goto(`/#/quran/${pageNumber}`);
      await paper.locator(`button[data-ayah-key="${key}"]`).click({ button: "right" });
      await sheet.getByRole("button", { name: t(language, "reader.savedAyahActionLabel"), exact: true }).click();
      await expect
        .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).mushafVerseBookmarks))
        .not.toContainEqual({ verseKey: key, page: pageNumber });
    });
  });

  test(`phone holds, cancellation and word meanings keep one owner ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await seed(page, language);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/quran/42");
    const paper = page.locator(".mushaf-paper");
    const marker = paper.locator("button[data-ayah-key]").first();
    await expect(marker).toBeVisible();
    const originalKey = await marker.getAttribute("data-ayah-key");
    const originalPage = await paper.locator("[data-mushaf-page]").first().getAttribute("data-mushaf-page");
    const sheet = page.getByTestId("ayah-interaction-sheet");
    await shortTap(marker);
    await expect(sheet).toHaveCount(0);
    await expect(marker).toHaveAttribute("aria-pressed", "true");
    await shortTap(marker);
    await expect(marker).toHaveAttribute("aria-pressed", "false");
    await touch(marker, "pointerdown");
    await touch(marker, "pointermove", 1, 30, 50);
    await page.waitForTimeout(550); // Prove the hold deadline cannot open a cancelled gesture.
    await touch(marker, "pointerup", 1, 30, 50);
    await expect(sheet).toHaveCount(0);
    await page.waitForTimeout(850); // Release suppression expires before a new intentional hold.
    await touch(marker, "pointerdown");
    await page.waitForTimeout(550);
    await touch(marker, "pointerup");
    await expect(marker).toHaveAttribute("data-study-selected", "true");
    await expect(sheet).toHaveCount(0);
    await page.screenshot({ path: info.outputPath(`phone-${language}-held-ayah.png`) });
    expect(await marker.getAttribute("data-ayah-key")).toBe(originalKey);
    expect(await paper.locator("[data-mushaf-page]").first().getAttribute("data-mushaf-page")).toBe(originalPage);
    await page.getByRole("switch", { name: t(language, "mushaf.difficultWordsInvite"), exact: true }).click();
    const word = paper.locator('[data-ayah-key][role="button"]').first();
    await expect(word).toBeVisible();
    await shortTap(word);
    await expect(word).toHaveAttribute("aria-pressed", "true");
    await expect(sheet).toBeHidden();
    await page.keyboard.press("Escape");
    await page.locator("html").evaluate((node) => (node.style.fontSize = "200%"));
    await marker.focus();
    await marker.press("Enter");
    await expect(marker).toHaveAttribute("aria-pressed", "false");
    await marker.press("Enter");
    await expect(marker).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("mushaf-ayah-selection")).toBeVisible();
    expect(
      (
        await new AxeBuilder({ page })
          .include(".mushaf-reader-viewer")
          .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.screenshot({ path: info.outputPath(`phone-${language}-200pct.png`) });
  });
}
