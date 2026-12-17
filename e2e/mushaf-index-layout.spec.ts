import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { t } from "../src/app/i18n";

for (const scenario of [
  { width: 320, height: 568, language: "en", theme: "midnight" },
  { width: 844, height: 390, language: "en", theme: "dark" },
  { width: 390, height: 844, language: "ar", theme: "dark" },
  { width: 320, height: 800, language: "ar", theme: "light", enlarged: true },
  { width: 768, height: 1024, language: "ar", theme: "light" },
  { width: 1024, height: 768, language: "en", theme: "midnight" },
  { width: 1440, height: 900, language: "ar", theme: "glass" },
  { width: 1920, height: 1080, language: "en", theme: "light" },
] as const) {
  test(`responsive index ${scenario.width}-${scenario.language}-${scenario.theme} @cross-browser`, async ({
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
            themeMode: scenario.theme === "glass" ? "midnight" : scenario.theme,
            appMaterial: scenario.theme === "glass" ? "glass" : "solid",
            reduceMotion: true,
          },
          profile: { isGuest: true },
          khatmahPage: 385,
        }),
      );
    }, scenario);
    await page.goto("/#/quran/385");
    const reader = page.locator(".mushaf-reader-viewer");
    await expect(reader.locator("[data-mushaf-line]").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    if ("enlarged" in scenario)
      await page.locator("html").evaluate((node) => {
        node.style.fontSize = "200%";
      });
    const opener = reader.getByTestId(scenario.width >= 1024 ? "mushaf-rail-index" : "mushaf-top-center-index");
    await opener.click();
    const index = page.getByTestId("mushaf-index-modal").or(page.getByTestId("mushaf-index-inline"));
    await expect(index).toBeVisible();
    const panel = index.getByRole("tabpanel");
    const capture = async (name: string) => {
      const directory = info.outputPath("captures");
      await mkdir(directory, { recursive: true });
      // Keep the viewport and device scale for layout checks. Capture one pixel per CSS pixel.
      await page.screenshot({
        path: path.join(directory, `${scenario.width}-${scenario.language}-${name}.png`),
        scale: "css",
      });
    };
    const geometry = async () => {
      expect(await index.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
      expect(await panel.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
      expect(
        await index.evaluate((node) => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 1;
          const paint = canvas.getContext("2d")!;
          paint.fillStyle = getComputedStyle(node).backgroundColor;
          paint.fillRect(0, 0, 1, 1);
          return paint.getImageData(0, 0, 1, 1).data[3];
        }),
      ).toBe(255);
      const checks = await index.locator("button:visible").evaluateAll((buttons) =>
        buttons.map((button) => {
          const box = button.getBoundingClientRect();
          const parent = button.closest(".mushaf-index-panel, .mushaf-index-footer")?.getBoundingClientRect();
          const frame = button.closest("[data-mushaf-index-theme]")!.getBoundingClientRect();
          const visible =
            box.top >= frame.top &&
            box.bottom <= frame.bottom &&
            (!parent || (box.top >= parent.top && box.bottom <= parent.bottom));
          const hit = visible
            ? button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
            : true;
          return { width: box.width, height: box.height, hit };
        }),
      );
      for (const check of checks) {
        expect(check.width).toBeGreaterThanOrEqual(43.99);
        expect(check.height).toBeGreaterThanOrEqual(43.99);
        expect(check.hit).toBe(true);
      }
    };
    await expect(index.locator(".mushaf-index-surah")).toHaveCount(114);
    const columns = await index
      .locator(".mushaf-index-surahs")
      .evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length);
    if (scenario.width >= 1024) expect(columns).toBe(4);
    else if (scenario.width >= 768) expect(columns).toBeGreaterThanOrEqual(2);
    else expect(columns).toBe(1);
    await geometry();
    await capture("surahs");
    const search = index.getByRole("searchbox");
    // The narrow recovery layout scrolls the whole index to the current surah.
    // Return to search before measuring its position across filter updates.
    await search.scrollIntoViewIfNeeded();
    await expect(search).toBeInViewport();
    const searchTop = (await search.boundingBox())!.y;
    await search.fill("۲۸");
    await expect(index.locator(".mushaf-index-surah")).toHaveCount(1);
    expect(Math.abs((await search.boundingBox())!.y - searchTop)).toBeLessThanOrEqual(1);
    await search.fill("no matching surah");
    await expect(index.getByText(t(scenario.language, "mushaf.noSurahResults"))).toBeVisible();
    expect(Math.abs((await search.boundingBox())!.y - searchTop)).toBeLessThanOrEqual(1);
    await index.getByRole("button", { name: t(scenario.language, "common.clear"), exact: true }).click();
    await expect(search).toBeFocused();
    await index.getByRole("tab", { name: t(scenario.language, "mushaf.tabJuzs"), exact: true }).click();
    const current = index.locator('.mushaf-juz-choice[aria-current="true"]');
    await expect(current.locator(".mushaf-juz-number")).toHaveText(scenario.language === "ar" ? "٢٠" : "20");
    const preview = index.locator(".mushaf-juz-choice").nth(20);
    await preview.click();
    await expect(preview).toHaveAttribute("aria-pressed", "true");
    await expect(current).toHaveAttribute("aria-pressed", "false");
    await expect(page).toHaveURL(/#\/quran\/385$/);
    await expect(index.locator(".mushaf-quarter")).toHaveCount(8);
    const order = await index
      .locator(".mushaf-juz-choice")
      .evaluateAll((nodes) => nodes.slice(0, 2).map((node) => node.getBoundingClientRect().x));
    expect(scenario.language === "ar" ? order[0]! > order[1]! : order[0]! < order[1]!).toBe(true);
    await geometry();
    await capture("juz-selector");
    const shortcut = index.locator(".mushaf-juz-details-link");
    if (await shortcut.isVisible()) await shortcut.click();
    await expect(index.locator(".mushaf-juz-details h3")).toBeInViewport();
    await capture("juz-details");
    const opening = index.locator(".mushaf-quarter-phrase").first();
    await opening.scrollIntoViewIfNeeded();
    await expect(opening).toBeInViewport();
    await capture("quarter-reading");
    await expect(opening).toHaveText("وَلَا تُجَادِلُوا");
    expect(await opening.evaluate((node) => getComputedStyle(node).textOverflow)).not.toBe("ellipsis");
    await index.getByRole("tab", { name: t(scenario.language, "mushaf.tabJump"), exact: true }).click();
    const input = index.getByRole("textbox");
    await input.fill("٣.٥");
    await input.press("Enter");
    await expect(index.getByRole("alert")).toBeVisible();
    await expect(page).toHaveURL(/#\/quran\/385$/);
    await capture("page-error");
    await index.getByRole("tab", { name: t(scenario.language, "mushaf.tabBookmarks"), exact: true }).click();
    await capture("bookmarks");
    await geometry();
    expect((await new AxeBuilder({ page }).include('[data-testid^="mushaf-index-"]').analyze()).violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(index).toHaveCount(0);
    await expect(opener).toBeFocused();
  });
}

for (const language of ["ar", "en"] as const) {
  test(`juz navigation survives reload ${language} @cross-browser`, async ({ page }) => {
    await page.setViewportSize({ width: language === "ar" ? 390 : 1440, height: 900 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, reduceMotion: true }, profile: { isGuest: true }, khatmahPage: 385 }),
      );
    }, language);
    await page.goto("/#/quran/385");
    const reader = page.locator(".mushaf-reader-viewer");
    await expect(reader.locator("[data-mushaf-line]").first()).toBeVisible();
    await reader.getByTestId(language === "ar" ? "mushaf-top-center-index" : "mushaf-rail-index").click();
    const index = page.getByTestId("mushaf-index-modal").or(page.getByTestId("mushaf-index-inline"));
    await index.getByRole("tab", { name: t(language, "mushaf.tabJuzs"), exact: true }).click();
    await index.locator(".mushaf-juz-choice").nth(20).click();
    await index
      .getByRole("button", {
        name: t(language, "mushaf.goToJuz", { number: language === "ar" ? "٢١" : "21" }),
        exact: true,
      })
      .click();
    await expect(index).toHaveCount(0);
    await expect(page).toHaveURL(/#\/quran\/402$/);
    await page.reload();
    await expect(reader.locator("[data-mushaf-line]").first()).toBeVisible();
    await expect(page).toHaveURL(/#\/quran\/402$/);
  });
}

test("index keyboard and protected accessibility fallbacks @cross-browser", async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: {
          language: "ar",
          themeMode: "midnight",
          appMaterial: "glass",
          reduceMotion: true,
          reduceTransparency: true,
          highContrast: true,
        },
        profile: { isGuest: true },
        khatmahPage: 385,
        mushafBookmarks: [2, 385, 604],
      }),
    );
  });
  await page.goto("/#/quran/385");
  const reader = page.locator(".mushaf-reader-viewer");
  await expect(reader.locator("[data-mushaf-line]").first()).toBeVisible();
  await reader.getByTestId("mushaf-rail-index").click();
  const index = page.getByTestId("mushaf-index-modal");
  const tabs = index.getByRole("tab");
  await tabs.first().focus();
  await page.keyboard.press("ArrowLeft");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(tabs.last()).toBeFocused();
  await expect(index.getByRole("tabpanel")).toHaveAccessibleName(t("ar", "mushaf.tabBookmarks"));
  await expect(index.getByRole("button", { name: /سورة القصص.*صفحة ٣٨٥/ })).toBeVisible();
  await page.keyboard.press("Home");
  await expect(tabs.first()).toBeFocused();
  const search = index.getByRole("searchbox");
  await search.fill("٢٨");
  await search.press("Home");
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await expect(search).toBeFocused();
  expect(await search.evaluate((node) => (node as HTMLInputElement).selectionStart)).toBe(0);
  await index.getByRole("button", { name: t("ar", "common.clear"), exact: true }).click();
  await index.getByRole("tab", { name: t("ar", "mushaf.tabJuzs"), exact: true }).click();
  await index.locator(".mushaf-juz-choice").nth(20).click();
  await index.getByRole("button", { name: t("ar", "mushaf.revealReadingPosition"), exact: true }).click();
  await expect(index.locator(".mushaf-juz-choice").nth(19)).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/#\/quran\/385$/);
  expect((await new AxeBuilder({ page }).include('[data-testid="mushaf-index-modal"]').analyze()).violations).toEqual(
    [],
  );
  // A selected primary fill must not swallow its own keyboard focus ring.
  const selected = index.locator(".mushaf-juz-choice").nth(19);
  await index.locator(".mushaf-juz-choice").nth(18).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(selected).toBeFocused();
  await expect(selected).toHaveCSS("outline-style", "solid");
  await expect(selected).toHaveCSS("outline-offset", "2px");
  await expect(selected).toHaveAttribute("aria-pressed", "true");
  const directory = info.outputPath("captures");
  await mkdir(directory, { recursive: true });
  await page.screenshot({ path: path.join(directory, "1280-ar-focused-preview.png") });
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await index.locator(".mushaf-juz-choice").nth(20).focus();
  await page.screenshot({ path: path.join(directory, "1280-ar-accessibility-fallback.png") });
  expect(await index.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
  await page.keyboard.press("Escape");
  await expect(index).toHaveCount(0);
  await expect(reader.getByTestId("mushaf-rail-index")).toBeFocused();
});
