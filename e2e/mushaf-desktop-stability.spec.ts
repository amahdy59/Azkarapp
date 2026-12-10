import { expect, test } from "@playwright/test";
import { openMushafResource } from "./helpers/mushaf-options";

for (const language of ["ar", "en"] as const) {
  test(`desktop reader stays centered through toolbar states and translation turns ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, reduceMotion: true },
          mushafLayout: "spread",
          khatmahPage: 3,
        }),
      );
    }, language);
    await page.goto("/#/quran/3");
    const reader = page.locator(".mushaf-reader-viewer");
    const paper = reader.locator(".mushaf-paper");
    await expect(reader.locator("[data-mushaf-page]").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const snapshot = async () => {
      const nodes = [
        paper,
        reader.getByTestId("mushaf-rail-previous"),
        reader.getByTestId("mushaf-rail-next"),
        reader.locator(".mushaf-page-controls"),
      ];
      return Promise.all(nodes.map((node) => node.boundingBox()));
    };
    const before = await snapshot();
    const box = before[0]!;
    expect(Math.abs(box.x + box.width / 2 - 960)).toBeLessThanOrEqual(1);
    for (const control of ["mushaf-tools-dock", "mushaf-tools-dock", "mushaf-tools-toggle", "mushaf-tools-toggle"]) {
      await page.getByTestId(control).click();
      await expect.poll(snapshot).toEqual(before);
    }
    await openMushafResource(page, "translation");
    const pane = reader.locator("[data-mushaf-meaning]");
    const translationBounds = await pane.boundingBox();
    const next = reader.getByTestId("mushaf-rail-next");
    const nextBounds = await next.boundingBox();
    const pageControl = reader.getByTestId("mushaf-desktop-page-jump").first();
    const pageBounds = await pageControl.boundingBox();
    await next.click();
    await expect(reader.locator('[data-mushaf-page="4"]')).toBeVisible();
    await expect.poll(() => pane.boundingBox()).toEqual(translationBounds);
    await expect.poll(() => next.boundingBox()).toEqual(nextBounds);
    await expect.poll(() => pageControl.boundingBox()).toEqual(pageBounds);
    await expect(pageControl.locator(".mushaf-furniture-pill")).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
    await page.screenshot({ path: info.outputPath("desktop-stable-translation.png") });
  });
}
for (const width of [1024, 1280]) {
  test(`desktop toolbar preserves centered page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 768 });
    await page.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "ar", reduceMotion: true },
          mushafLayout: "single",
          khatmahPage: 3,
        }),
      );
    });
    await page.goto("/#/quran/3");
    const paper = page.locator(".mushaf-reader-viewer .mushaf-paper");
    await expect(page.locator("[data-mushaf-page]").first()).toBeVisible();
    const before = await paper.boundingBox();
    expect(Math.abs(before!.x + before!.width / 2 - width / 2)).toBeLessThanOrEqual(1);
    const toggle = page.getByTestId("mushaf-tools-toggle");
    if ((await toggle.getAttribute("aria-expanded")) === "false") {
      await toggle.click();
      await expect.poll(() => paper.boundingBox()).toEqual(before);
    }
    for (const control of ["mushaf-tools-dock", "mushaf-tools-dock", "mushaf-tools-toggle", "mushaf-tools-toggle"]) {
      await page.getByTestId(control).click();
      await expect.poll(() => paper.boundingBox()).toEqual(before);
    }
  });
}
