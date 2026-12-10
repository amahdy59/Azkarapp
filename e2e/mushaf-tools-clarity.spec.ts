import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";

for (const language of ["ar", "en"] as const) {
  test(`desktop tools and page turns remain clear ${language}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.addInitScript((lang) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: lang, themeMode: "midnight", mushafTheme: "midnight", reduceMotion: true },
          profile: { isGuest: true },
          mushafLayout: "spread",
        }),
      );
    }, language);
    await page.goto("/#/quran/42");
    const panel = page.locator('[data-mushaf-chrome="rail"]');
    await expect(panel.getByRole("group", { name: t(language, "mushaf.toolbar"), exact: true })).toBeVisible();
    await expect(panel).toHaveAttribute("data-rail-docked", "true");
    await page.getByTestId("mushaf-tools-dock").click();
    await expect(panel).toHaveAttribute("data-rail-docked", "false");
    await page.getByTestId("mushaf-tools-dock").click();
    await expect(panel).toHaveAttribute("data-rail-docked", "true");
    await expect(panel.locator(".mushaf-rail-band-label").first()).toBeHidden();
    const reader = page.locator(".mushaf-reader-viewer");
    const paperColor = await reader.evaluate((node) =>
      getComputedStyle(node).getPropertyValue("--mushaf-paper").trim(),
    );
    const hint = page.locator(".mushaf-desktop-footer .mushaf-key-hint");
    await expect(hint).toBeVisible();
    await expect(hint.locator("kbd")).toHaveCount(2);
    const bookmark = page.getByTestId("mushaf-rail-page-bookmark");
    await expect(bookmark).toHaveCSS("border-top-style", "solid");
    const restingFill = await bookmark.evaluate((node) => getComputedStyle(node).backgroundColor);
    await bookmark.hover();
    await expect.poll(() => bookmark.evaluate((node) => getComputedStyle(node).backgroundColor)).not.toBe(restingFill);
    await bookmark.focus();
    await expect(bookmark).toBeFocused();
    await bookmark.press("Enter");
    await expect(bookmark).toHaveAttribute("aria-checked", "true");
    const next = page.getByTestId("mushaf-rail-next");
    const previous = page.getByTestId("mushaf-rail-previous");
    const frame = page.locator("[data-mushaf-page] .mushaf-page-frame").first();
    const [n, p, f] = await Promise.all([next.boundingBox(), previous.boundingBox(), frame.boundingBox()]);
    expect(n && p && f).toBeTruthy();
    expect(n!.x + n!.width).toBeLessThanOrEqual(f!.x + 1);
    expect(p!.x).toBeGreaterThanOrEqual(f!.x + f!.width - 1);
    await page.screenshot({ path: info.outputPath(`tools-${language}.png`) });
    await page.getByTestId("mushaf-study-trigger").click();
    await expect(page.getByTestId("mushaf-study")).toBeVisible();
    await expect
      .poll(() => reader.evaluate((node) => getComputedStyle(node).getPropertyValue("--mushaf-paper").trim()))
      .toBe(paperColor);
    await expect(hint).toBeVisible();
    const [help, jump] = await Promise.all([
      hint.boundingBox(),
      page.getByTestId("mushaf-desktop-page-jump").boundingBox(),
    ]);
    expect(help!.x + help!.width + 8).toBeLessThanOrEqual(jump!.x);
    const studyFrame = page.locator("[data-mushaf-meaning]:has(.mushaf-study)");
    const [leftArrow, studyBox] = await Promise.all([next.boundingBox(), studyFrame.boundingBox()]);
    expect(leftArrow!.x + leftArrow!.width).toBeLessThanOrEqual(studyBox!.x + 1);
    if (language === "ar") {
      const reference = page.locator("[data-tafsir-verse] .tafsir-page-reference").first();
      await expect(reference).toBeVisible();
      await expect(reference).not.toContainText(":");
      await expect(reference).toHaveAttribute("aria-label", /:/);
    }
    await next.click();
    await expect(page).toHaveURL(/quran\/43/);
  });
}
