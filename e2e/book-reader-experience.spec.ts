import { chooseLearnOption } from "./helpers/learn-options";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

const SHOT_DIR = "output/playwright/reader-evidence";

async function capture(page: import("@playwright/test").Page, project: string, name: string) {
  if (project !== "desktop-chromium") return;
  mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: `${SHOT_DIR}/${name}.png` });
}

test.describe("reader experience, themes, non-splitting passages, and interactive controls", () => {
  test.beforeEach(async ({ page }) => {
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    });
  });

  test("@cross-browser simplified library cards open Book details modal without inline clutter", async ({
    page,
  }, info) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        "azkar.learning.v1",
        JSON.stringify({
          "al-mukhtar": { position: { unitId: "p-16", offset: 0 }, bookmarks: ["p-16"] },
        }),
      );
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language: "ar", themeMode: "light", appMaterial: "solid", reduceMotion: true } }),
      );
    });
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto("/#/learn");
    const cards = page.locator('[aria-labelledby="learn-books-title"] .learn-book-card');
    await expect(cards).toHaveCount(4);
    await expect(cards.first().locator(".learn-book-lang-pill")).toBeVisible();
    await expect(cards.first().locator(".learn-book-progress-label")).toContainText("١٦");
    await expect(cards.first().locator(".learn-book-downloads")).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    await capture(page, info.project.name, "library-ar-desktop");

    await cards
      .first()
      .getByRole("button", { name: /^تفاصيل الكتاب:/ })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAttribute("data-dropdown-surface", "");
    await expect(dialog.locator(".learn-book-downloads")).toBeVisible();
    await expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations).toEqual([]);
    await capture(page, info.project.name, "library-book-details-ar");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("@cross-browser unified reading pages keep hadiths/duas whole and support warm paper, scaling, scrubber, search & counter", async ({
    page,
  }, info) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language: "en", themeMode: "light", appMaterial: "solid", reduceMotion: true } }),
      );
    });
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto("/#/learn/al-mukhtar/p-16?lang=en");
    const reader = page.locator(".learning-reader");
    const content = page.getByTestId("learning-content");
    await expect(content).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    // 1. Unbroken dua #50 merges p-16 and p-17 cleanly with range badge and no split continuation banner
    await expect(page.locator("[data-source-units]")).toHaveAttribute("data-source-units", "p-16,p-17");
    await expect(page.locator(".learn-page-continuation")).toHaveCount(0);
    await expect(page.locator(".learn-reader-position")).toContainText("16–17");

    // 2. Options: Switch to Warm paper, Relaxed line spacing, and 120% independent book scale
    await page.getByRole("button", { name: "Reading options", exact: true }).click();
    const optsDialog = page.getByRole("dialog");
    await optsDialog.getByRole("radio", { name: "Warm paper", exact: true }).check();
    await optsDialog.getByRole("radio", { name: "Spacious", exact: true }).check();
    await chooseLearnOption(optsDialog.getByRole("combobox", { name: "Book text size" }), "3");
    await expect(reader).toHaveAttribute("data-reader-theme", "paper");
    await expect(reader).toHaveAttribute("data-line-spacing", "relaxed");
    await expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations).toEqual([]);
    await capture(page, info.project.name, "reader-options-paper-en");
    await page.keyboard.press("Escape");
    await expect(optsDialog).toHaveCount(0);
    await capture(page, info.project.name, "reader-warm-paper-mukhtar-unbroken-desktop");

    // Persistence across reload
    await page.reload();
    await expect(reader).toHaveAttribute("data-reader-theme", "paper");
    await expect(reader).toHaveAttribute("data-line-spacing", "relaxed");
    expect((await new AxeBuilder({ page }).include(".learning-reader").analyze()).violations).toEqual([]);

    // 3. Contextual passage actions: Save passage + Undo toast, plus Passage Counter sheet
    const savePassageBtn = content.getByRole("button", { name: "Save passage", exact: true }).first();
    await savePassageBtn.click();
    const toast = page.locator(".learn-reader-toast");
    await expect(toast).toBeVisible();
    await expect(toast).toContainText("Saved to bookmarks");
    await expect(content.getByRole("button", { name: "Saved", exact: true }).first()).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const countBtn = content.getByRole("button", { name: "Count", exact: true }).first();
    await countBtn.click();
    const counterModal = page.getByRole("dialog");
    await expect(counterModal).toBeVisible();
    const pad = counterModal.locator(".learn-counter-tap-pad");
    await pad.click();
    await expect(pad).toContainText("1 /");
    await capture(page, info.project.name, "reader-passage-counter-en");
    await expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(counterModal).toHaveCount(0);

    // 4. Contents search highlighting & match stepper
    await page.getByRole("button", { name: "Contents & search", exact: true }).click();
    const contentsModal = page.getByRole("dialog");
    await contentsModal.getByRole("searchbox", { name: "Search this book" }).fill("mercy");
    await expect(contentsModal.getByRole("link").first()).toBeVisible();
    await contentsModal.getByRole("link").first().click();
    await expect(contentsModal).toHaveCount(0);
    await expect(content.locator('mark[data-search-match="true"]').first()).toBeVisible();

    // 5. Interactive Footer Page Scrubber dialog + RTL/LTR Keyboard Turn
    await page.locator("button.learn-reader-position").click();
    const scrubberDialog = page.getByRole("dialog");
    await expect(scrubberDialog).toBeVisible();
    const slider = scrubberDialog.getByRole("slider", { name: "Jump to section or page" });
    await slider.fill("35");
    await slider.dispatchEvent("change");
    await capture(page, info.project.name, "reader-scrubber-dialog-en");
    await expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations).toEqual([]);
    await scrubberDialog.getByRole("button", { name: "Go", exact: true }).first().click();
    await expect(scrubberDialog).toHaveCount(0);

    const currentProgress = Number(await page.getByRole("progressbar").getAttribute("aria-valuenow"));
    await page.getByTestId("learning-reading-scroll").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(currentProgress + 1));
  });

  test("@cross-browser phone midnight ink, narrow 320px at 200% zoom, and glass tablet umrah pass WCAG AA without horizontal overflow", async ({
    page,
  }, info) => {
    // Phone (390px) Arabic Midnight Ink on Wird p-32 (coalesced p-32,p-33)
    await page.addInitScript(() => {
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language: "ar", themeMode: "light", appMaterial: "solid", reduceMotion: true } }),
      );
      localStorage.setItem(
        "azkarapp.learning-reader-prefs.v1",
        JSON.stringify({ readingMode: "paged", readerTheme: "navy", readerTextStep: 2, lineSpacing: "comfortable" }),
      );
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/learn/al-wird-an-nabawi/p-32?lang=ar");
    const reader = page.locator(".learning-reader");
    await expect(reader).toHaveAttribute("data-reader-theme", "navy");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("[data-source-units]")).toHaveAttribute("data-source-units", "p-32,p-33");
    expect((await new AxeBuilder({ page }).include(".learning-reader").analyze()).violations).toEqual([]);
    expect(await reader.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await capture(page, info.project.name, "reader-navy-wird-phone-ar");

    // Narrow 320px at 200% zoom with Glass underlying material + Dark paper theme override
    await page.setViewportSize({ width: 320, height: 800 });
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = "200%";
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "ar", themeMode: "midnight", appMaterial: "glass", reduceMotion: true },
        }),
      );
      await document.fonts.ready;
    });
    await page.goto("/#/learn/al-mukhtar/p-47?lang=ar");
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = "200%";
      await document.fonts.ready;
    });
    await expect(page.locator("[data-source-units]")).toHaveAttribute("data-source-units", "p-47,p-48");
    expect(await reader.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    expect((await new AxeBuilder({ page }).include(".learning-reader").analyze()).violations).toEqual([]);
    await capture(page, info.project.name, "reader-narrow-320-200-ar");

    // Tablet 768px English Umrah full edition on Light paper theme
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = "100%";
      localStorage.setItem(
        "azkarapp.learning-reader-prefs.v1",
        JSON.stringify({ readingMode: "paged", readerTheme: "light", readerTextStep: 0, lineSpacing: "comfortable" }),
      );
    });
    await page.goto("/#/learn/dalil-al-mutamir-full/p-7?lang=en");
    await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "en");
    await page.evaluate(() => document.fonts.ready);
    expect((await new AxeBuilder({ page }).include(".learning-reader").analyze()).violations).toEqual([]);
    await capture(page, info.project.name, "reader-en-tablet-umrah");
  });
});
