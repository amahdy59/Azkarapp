import { test, expect } from "@playwright/test";

for (const layout of ["single", "spread"] as const) {
  test(`Tafsir keeps a ${layout} Mushaf page stable @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.addInitScript((layout) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "ar", reduceMotion: true },
          mushafLayout: layout,
          khatmahPage: 3,
        }),
      );
    }, layout);
    await page.goto("/#/quran/3");
    const canvas = page.locator("[data-mushaf-page]").first();
    const innerFrame = canvas.locator(".mushaf-page-frame, .mushaf-opening").first();
    await expect(canvas).toBeVisible();
    await expect(canvas).toHaveAttribute("data-mushaf-rendering", "qcf-v2");
    await expect(innerFrame).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const before = await canvas.boundingBox();
    const innerBefore = await innerFrame.boundingBox();

    await page.getByTestId("mushaf-study-trigger").click();
    await expect(page.getByTestId(layout === "single" ? "mushaf-study-sheet" : "mushaf-study")).toBeVisible();
    // Study keeps the spread gutter width and spread symmetry so both the
    // outer page container and inner Mushaf text frame stay completely fixed.
    await expect.poll(() => canvas.boundingBox()).toEqual(before);
    await expect.poll(() => innerFrame.boundingBox()).toEqual(innerBefore);
    await page.screenshot({ path: info.outputPath("stable-single-tafsir.png") });
    if (layout === "single") {
      await page.locator(".mushaf-study-close").click();
    } else await page.locator(".mushaf-study-close").click();
    await expect(page.getByTestId("mushaf-study-sheet")).toBeHidden();
    await expect.poll(() => canvas.boundingBox()).toEqual(before);
    await expect.poll(() => innerFrame.boundingBox()).toEqual(innerBefore);
    const next = page.getByTestId("mushaf-rail-next");
    const previous = page.getByTestId("mushaf-rail-previous");
    const arrowPositions = [await next.boundingBox(), await previous.boundingBox()];
    const oldPage = await canvas.getAttribute("data-mushaf-page");
    await next.click();
    await expect.poll(() => canvas.getAttribute("data-mushaf-page")).not.toBe(oldPage!);
    await expect.poll(async () => [await next.boundingBox(), await previous.boundingBox()]).toEqual(arrowPositions);
  });
}
for (const width of [320, 390, 834]) {
  test(`Mushaf controls fit at ${width}px @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 });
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
    const reader = page.locator(".mushaf-reader-viewer");
    await expect(reader.locator("[data-mushaf-page]").first()).toBeVisible();
    if (width === 320) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const identity = reader.getByTestId("mushaf-control-bottom-center");
    await expect(identity).toBeVisible();
    const bounds = (await identity.boundingBox())!;
    expect(Math.abs(bounds.x + bounds.width / 2 - width / 2)).toBeLessThanOrEqual(2);
    expect(await reader.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await page.screenshot({ path: info.outputPath(`responsive-${width}.png`) });
  });
}
test("compact translation opens ayah options by long press @cross-browser", async ({ page }, info) => {
  await page.setViewportSize({ width: 834, height: 1112 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "en", reduceMotion: true },
        mushafLayout: "single",
        khatmahPage: 3,
      }),
    );
  });
  await page.goto("/#/quran/3");
  const { openMushafResource } = await import("./helpers/mushaf-options");
  const panel = await openMushafResource(page, "translation");
  await expect(page.locator(".mushaf-control-band--bottom .mushaf-footer-selection")).toHaveCount(0);
  const verse = panel.locator("[data-translation-verse]").first();
  await expect(verse).toBeVisible();
  await verse.dispatchEvent("pointerdown", { pointerType: "touch", clientX: 200, clientY: 300 });
  await expect(page.getByTestId("ayah-interaction-sheet")).toBeVisible();
  await verse.dispatchEvent("pointerup", { pointerType: "touch" });
  await page.screenshot({ path: info.outputPath("tablet-long-press-options.png") });
});
