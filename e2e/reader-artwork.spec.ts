import { chooseLearnOption, expectLearnOptions } from "./helpers/learn-options";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import { startOutageOrigin } from "./helpers/outage-origin";
const artwork = JSON.parse(readFileSync("src/app/learning/readerArtwork.json", "utf8"));
const additions = JSON.parse(readFileSync("src/app/learning/readerArtworkAdditions.json", "utf8"));

async function enter(page: Page, route: string, language = "en", theme = "light", origin = "") {
  await page.addInitScript(
    ({ language, theme }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, themeMode: theme, appMaterial: "glass", reduceMotion: true } }),
      );
    },
    { language, theme },
  );
  return page.goto(`${origin}/#/learn/${route}`, { waitUntil: "domcontentloaded" });
}

for (const config of [
  { language: "en", width: 390, scale: "100%", theme: "midnight" },
  { language: "ar", width: 320, scale: "200%", theme: "light" },
])
  test(`@cross-browser concise ${config.language} image choices preserve full framing, keyboard access and sources`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: config.width, height: 900 });
    await enter(page, "guides/wudu/lesson-W-00", config.language, config.theme);
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = scale;
    }, config.scale);
    const next = page.getByRole("button", {
      name: config.language === "ar" ? "الخطوة التالية" : "Next step",
      exact: true,
    });
    await next.click();
    await next.click();
    const choices = page.getByRole("group", {
      name: config.language === "ar" ? "صور هذه الخطوة" : "Views for this instruction",
    });
    const names =
      config.language === "ar"
        ? ["البداية", "الخلف", "العودة", "مسح الأذنين", "تفصيل الأذنين"]
        : ["Start", "Back", "Return", "Wipe the ears", "Ear detail"];
    const ids = ["head-start", "head-back", "head-return", "ears", "ears-detail"];
    const picker = choices.getByRole("combobox");
    await expectLearnOptions(picker, 5);
    for (let i = 0; i < names.length; i++) {
      await picker.focus();
      await chooseLearnOption(picker, { label: names[i]! });
      await expect(picker).toBeFocused();
      await expect(picker).toHaveAttribute("data-selected-value", ids[i]!);
      const image = page.getByTestId("worship-artwork");
      await expect(image).toHaveAttribute(
        "alt",
        (additions.images[ids[i]!] ?? artwork.images[ids[i]!]).alt[config.language],
      );
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1376);
      expect(await image.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
      if (config.scale === "100%")
        expect(await picker.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    }
    await expect(page.getByTestId("worship-artwork")).toHaveCount(1);
    await expect(
      page.getByRole("button", {
        name: /Full image|Look at the detail|Show all views|View [0-9]|الصورة [0-9]|الصورة كاملة|شاهد التفصيل|اعرض كل الصور/,
      }),
    ).toHaveCount(0);
    expect(await page.locator(".curriculum-screen").evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    const source = page.getByRole("button", {
      name: config.language === "ar" ? "المصادر وتفصيل التعليم" : "Sources and teaching detail",
    });
    await source.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(source).toBeFocused();
    // The source sheet returns to its opener below the image. Inspect image
    // choices after bringing their complete target area clear of sticky chrome.
    await choices.scrollIntoViewIfNeeded();
    expect(
      await choices
        .getByRole("button")
        .first()
        .evaluate((element) => {
          const target = element.getBoundingClientRect();
          const header = document.querySelector(".worship-navigation")!.getBoundingClientRect();
          return target.top >= header.bottom && target.bottom <= innerHeight;
        }),
    ).toBe(true);
    const axe = await new AxeBuilder({ page })
      .include(".worship-curriculum")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
    const targets = await page
      .locator(".worship-scene button:visible")
      .evaluateAll((nodes) =>
        nodes
          .filter((el) => el.getBoundingClientRect().width < 43.9 || el.getBoundingClientRect().height < 43.9)
          .map((el) => el.textContent),
      );
    expect(targets).toEqual([]);
    if (info.project.name === "desktop-chromium") {
      await chooseLearnOption(picker, "head-return");
      const image = page.getByTestId("worship-artwork");
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1376);
      await image.scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath(`head-return-${config.language}-${config.width}.png`) });
    }
  });

test("@cross-browser new prayer details use exact assets and preserve saved instruction through offline reload", async ({
  page: initialPage,
  context,
  baseURL,
}, info) => {
  let page = initialPage;
  const origin = await startOutageOrigin(baseURL!, { localScriptsOnly: true });
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await enter(page, "guides/prayer/lesson-P-00", "en", "light", origin.url);
    const next = page.getByRole("button", { name: "Next step", exact: true });
    for (let i = 0; i < 3; i++) await next.click();
    await chooseLearnOption(page.locator(".worship-view-choices [role='combobox']:visible"), {
      label: "Prostration: feet",
    });
    let image = page.getByTestId("worship-artwork");
    await expect(image).toHaveAttribute("alt", additions.images["prostration-feet-detail"].alt.en);
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1376);
    for (let i = 0; i < 3; i++) await next.click();
    await expect(image).toHaveAttribute("alt", additions.images["sitting-feet-detail"].alt.en);
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1376);
    await chooseLearnOption(page.locator(".worship-view-choices [role='combobox']:visible"), { label: "Hand" });
    await expect(image).toHaveAttribute("alt", additions.images["tashahhud-pointing"].alt.en);
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1376);
    await expect(page.locator(".worship-image-caption")).toContainText("does not establish a particular");
    if (info.project.name === "desktop-chromium") {
      await image.scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath("tashahhud-pointing-en-390.png") });
    }
    await page.evaluate(async () => navigator.serviceWorker.ready);
    await page.reload();
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    await chooseLearnOption(page.locator(".worship-view-choices [role='combobox']:visible"), { label: "Hand" });
    await expect
      .poll(() => page.getByTestId("worship-artwork").evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBe(1376);
    // Stop a test-owned origin rather than WebKit's unreliable offline toggle.
    // A fresh tab must reopen through the service worker with no origin server.
    await page.close();
    await origin.stop();
    await expect(fetch(origin.url)).rejects.toThrow();
    page = await context.newPage();
    await page.setViewportSize({ width: 390, height: 844 });
    const reopened = await enter(page, "guides/prayer/lesson-P-00", "en", "light", origin.url);
    expect(reopened?.fromServiceWorker()).toBe(true);
    await expect(page.getByRole("heading", { name: /Step 7 of 8/ })).toBeVisible();
    image = page.getByTestId("worship-artwork");
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1376);
    await chooseLearnOption(page.locator(".worship-view-choices [role='combobox']:visible"), { label: "Hand" });
    await expect(image).toHaveAttribute("alt", additions.images["tashahhud-pointing"].alt.en);
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1376);
  } finally {
    await origin.stop();
  }
});

test("@cross-browser basic-guide sitting details retain native scrolling and source focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await enter(page, "guides/prayer/p11", "en", "dark");
  const pane = page.getByRole("region", { name: "Prayer", exact: true });
  await pane.focus();
  await page.keyboard.press("End");
  await expect.poll(() => pane.evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
  await chooseLearnOption(page.locator(".worship-view-choices [role='combobox']:visible"), { label: "Hand" });
  await expect(page.getByTestId("worship-artwork")).toHaveAttribute(
    "alt",
    additions.images["tashahhud-pointing"].alt.en,
  );
  const source = page.getByRole("button", { name: "Sources for this step" });
  await source.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(source).toBeFocused();
});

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
    const alternate = page.locator(".worship-view-choices [role='combobox']:visible");
    await alternate.focus();
    await alternate.press("Enter");
    await page.keyboard.press("ArrowDown");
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
    await chooseLearnOption(page.locator(".worship-view-choices [role='combobox']:visible"), {
      label: "Expel nose water",
    });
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
  const reloaded = page.getByTestId("worship-artwork");
  await expect(reloaded).toBeVisible();
  await expect.poll(() => reloaded.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBe(1376);
  await chooseLearnOption(page.locator(".worship-view-choices [role='combobox']:visible"), {
    label: "Fingers and wrist",
  });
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
  await chooseLearnOption(page.locator(".worship-view-choices [role='combobox']:visible"), { label: "الأصابع والرسغ" });
  await expect(page.getByTestId("worship-artwork")).toHaveAttribute("alt", artwork.images["hands-detail"].alt.ar);
  expect(
    (
      await new AxeBuilder({ page })
        .include(".worship-curriculum")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath(`${testInfo.project.name}-ar-320-enlarged.png`), fullPage: true });
});

test("both cover backgrounds retain selectable titles, full source content and offline decoration", async ({
  page,
}, testInfo) => {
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
    await page.screenshot({ path: testInfo.outputPath(`${book}-cover.png`), fullPage: true });
  }
});
