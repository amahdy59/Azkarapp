import { expect, test } from "@playwright/test";

test("@cross-browser scrolling to the end of an Arabic book page keeps the reading bars stable", async ({
  page,
  isMobile,
  browserName,
}) => {
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
  });
  await page.goto("/#/learn/dalil-al-mutamir/p-4");
  const pane = page.getByTestId("learning-reading-scroll");
  await expect(pane).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await pane.hover();
  const header = page.locator(".learn-reader-header");
  const headerBounds = await header.boundingBox();
  expect(headerBounds).not.toBeNull();
  const footer = page.locator(".learn-reader-footer");
  const initialBounds = await footer.boundingBox();
  expect(initialBounds).not.toBeNull();
  // Check the footer throughout the gesture, including at the end of the page.
  for (let step = 0; step < 70; step++) {
    if (isMobile && browserName === "webkit") {
      // Playwright's mobile WebKit driver does not implement mouse.wheel.
      await pane.dispatchEvent("touchmove", { touches: [] });
      await pane.evaluate((el) => el.scrollBy(0, 45));
    } else {
      await page.mouse.wheel(0, 45);
    }
    await pane.evaluate(
      () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
    expect(await header.boundingBox()).toEqual(headerBounds);
    expect(await footer.boundingBox()).toEqual(initialBounds);
  }
  await expect
    .poll(() => pane.evaluate((el) => Math.abs(el.scrollHeight - el.clientHeight - el.scrollTop)))
    .toBeLessThan(2);
  await expect(page.locator(".learn-reader-footer")).toBeVisible();
});
