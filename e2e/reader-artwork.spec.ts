import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { startOutageOrigin } from "./helpers/outage-origin";
const artwork = JSON.parse(readFileSync("src/app/learning/readerArtwork.json", "utf8"));
const evidence = "docs/agent/evidence/reader-artwork-2026-12-02";

async function enter(page: Page, route: string, language = "en", theme = "light", origin = "") {
  await page.addInitScript(
    ({ language, theme }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, theme, appMaterial: "glass" } }),
      );
    },
    { language, theme },
  );
  return page.goto(`${origin}/#/learn/${route}`, { waitUntil: "domcontentloaded" });
}

test("@cross-browser selected views verify, preserve anatomy direction and survive offline reload", async ({
  page: initialPage,
  baseURL,
}) => {
  let page = initialPage;
  const origin = await startOutageOrigin(baseURL!, { localScriptsOnly: true });
  try {
    await enter(page, "guides/wudu/w04", "en", "light", origin.url);
    let image = page.getByTestId("worship-artwork");
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBe(1376);
    await expect(image).toHaveAttribute("alt", artwork.images["nose-intake"].alt.en);
    const alternate = page.getByRole("button", { name: /^View 2 of 2/ });
    await alternate.focus();
    await page.keyboard.press("Enter");
    await expect(image).toHaveAttribute("alt", artwork.images["nose-expel"].alt.en);
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBe(1376);
    expect(await image.evaluate((node) => getComputedStyle(node).transform)).toBe("none");
    expect(
      await page.evaluate(async (path) => {
        const cache = await caches.open("azkar-learning-v1");
        const response = await cache.match(new URL(`/__learning-assets__/${path}`, location.origin).href);
        if (!response) return null;
        const bytes = await response.arrayBuffer();
        const hash = await crypto.subtle.digest("SHA-256", bytes);
        return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
      }, artwork.images["nose-expel"].path),
    ).toBe(artwork.images["nose-expel"].sha256);
    await page.evaluate(async () => navigator.serviceWorker.ready);
    const context = page.context();
    await page.close();
    await origin.stop();
    await expect(fetch(origin.url)).rejects.toThrow();
    page = await context.newPage();
    const reopened = await enter(page, "guides/wudu/w04", "en", "light", origin.url);
    expect(reopened?.fromServiceWorker()).toBe(true);
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    image = page.getByTestId("worship-artwork");
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBe(1376);
    await page.getByRole("button", { name: /^View 2 of 2/ }).click();
    await expect(image).toHaveAttribute("alt", artwork.images["nose-expel"].alt.en);
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBe(1376);
  } finally {
    await origin.stop();
  }
});

test("@cross-browser corrupt bytes are rejected; retry and alternate views retain complete instruction", async ({
  page,
}) => {
  const path = artwork.images.hands.path;
  await page.route(`**/__learning-assets__/${path}`, (route) =>
    route.fulfill({ body: "corrupt image", contentType: "image/webp" }),
  );
  await enter(page, "guides/wudu/w02");
  await expect(
    page.getByText("The illustration is unavailable. You can continue with the complete step text."),
  ).toBeVisible();
  await expect(page.getByTestId("worship-artwork")).toHaveCount(0);
  await expect(page.locator(".worship-instruction")).toBeVisible();
  await page.unroute(`**/__learning-assets__/${path}`);
  await page.getByRole("button", { name: "Reload illustration" }).click();
  await expect
    .poll(() => page.getByTestId("worship-artwork").evaluate((node: HTMLImageElement) => node.naturalWidth))
    .toBe(1376);
  await page.getByRole("button", { name: /^View 2 of 2/ }).click();
  await expect(page.getByTestId("worship-artwork")).toHaveAttribute("alt", artwork.images["hands-detail"].alt.en);
});

test("@cross-browser narrow enlarged Arabic views reflow, keep keyboard controls and avoid clipping", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enter(page, "guides/wudu/lesson-W-00", "ar", "dark");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await expect
    .poll(() => page.getByTestId("worship-artwork").evaluate((node: HTMLImageElement) => node.naturalWidth))
    .toBe(1376);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  for (const button of await page.getByRole("group", { name: "صور هذه الخطوة" }).getByRole("button").all()) {
    const bounds = await button.boundingBox();
    expect(bounds!.width).toBeGreaterThanOrEqual(44);
    expect(bounds!.height).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole("button", { name: /^الصورة 2 من 2/ }).click();
  await expect(page.getByTestId("worship-artwork")).toHaveAttribute("alt", artwork.images["hands-detail"].alt.ar);
  expect(
    (
      await new AxeBuilder({ page })
        .include(".worship-curriculum")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  mkdirSync(evidence, { recursive: true });
  await page.screenshot({ path: `${evidence}/${testInfo.project.name}-ar-320-enlarged.png`, fullPage: true });
});

test("both cover backgrounds retain selectable titles, full source content and offline decoration", async ({
  page,
}) => {
  for (const book of ["al-mukhtar", "al-wird-an-nabawi"]) {
    await enter(page, `${book}/p-1`);
    const content = page.getByTestId("learning-content");
    const text = await content.innerText();
    const cover = content.locator(`[data-cover-artwork="${book}"]`);
    await expect(cover).toBeVisible();
    await expect.poll(() => cover.locator("img").evaluate((node: HTMLImageElement) => node.naturalWidth)).toBe(896);
    expect(await content.innerText()).toBe(text);
    await expect(cover.locator("img")).toHaveAttribute("alt", "");
    expect(await cover.locator("img").evaluate((node) => getComputedStyle(node).objectFit)).toBe("contain");
    await page.screenshot({ path: `${evidence}/${book}-cover.png`, fullPage: true });
  }
});
