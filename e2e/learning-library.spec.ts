import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { startOutageOrigin } from "./helpers/outage-origin";
import catalogue from "../src/app/learning/catalogue.json" with { type: "json" };
import type { LearningResource } from "../src/app/learning/types";

test.beforeEach(async ({ page }) => {
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
});

test("@cross-browser a book update retains a verified older offline copy and saved bookmarks", async ({ page }) => {
  const resource = catalogue.find(
    (item) => item.id === "al-mukhtar" && item.language === "ar",
  ) as unknown as LearningResource;
  const previous = resource.previousPacks![0]!;
  await enter(page, "#/learn");
  await expect(page.getByRole("region", { name: "Books", exact: true })).toBeVisible();
  await page.evaluate(async (previous) => {
    const response = await fetch(`/__learning-assets__/${previous.path}`);
    if (!response.ok) throw new Error("Missing prior immutable book");
    const cache = await caches.open("azkar-learning-v1");
    await cache.put(
      `/__learning-assets__/${previous.path}`,
      new Response(await response.arrayBuffer(), { headers: { "X-Learning-Resource": "al-mukhtar" } }),
    );
    localStorage.setItem(
      "azkar.learning.v1",
      JSON.stringify({ "al-mukhtar": { position: { unitId: "p-14", offset: 0.25 }, bookmarks: ["p-14"] } }),
    );
  }, previous);
  await page.route(`**/__learning-assets__/${resource.pack.path}`, (route) => route.abort());
  await page.reload();
  const book = page.getByRole("article").filter({ hasText: "An earlier edition is saved on this device" });
  await expect(book).toBeVisible();
  await book.getByRole("button", { name: "Continue reading", exact: true }).click();
  await expect(page).toHaveURL(/#\/learn\/al-mukhtar\/p-14$/);
  await expect(page.getByTestId("learning-content")).toBeVisible();
  await expect(
    page.getByText(
      "Showing your previously saved edition. The latest edition is unavailable; connect to download it.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove this bookmark", exact: true })).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!)["al-mukhtar"]);
  expect(stored.position.unitId).toBe("p-14");
  expect(stored.bookmarks).toEqual(["p-14"]);
});

async function enter(page: Page, hash = "#/learn", language: "ar" | "en" = "en", origin = "") {
  await page.addInitScript(
    ({ language }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language, appMaterial: "glass" } }));
    },
    { language },
  );
  await page.goto(`${origin}/${hash}`);
}

for (const sample of [
  { id: "mukhtar context", book: "al-mukhtar", unit: 5, selector: ".learn-visual", image: true },
  { id: "bedtime context", book: "al-wird-an-nabawi", unit: 34, selector: ".learn-visual", image: true },
  { id: "tawaf route", book: "dalil-al-mutamir", unit: 8, selector: '[data-diagram="tawaf"]', image: false },
  { id: "sai route", book: "dalil-al-mutamir", unit: 9, selector: '[data-diagram="sai"]', image: false },
]) {
  test(`@cross-browser source-bound graphic: ${sample.id} reflows and preserves equivalent text`, async ({
    browser,
  }, testInfo) => {
    for (const variant of [
      { width: 320, height: 900, language: "ar", themeMode: "light", appMaterial: "glass", enlarged: true },
      { width: 390, height: 844, language: "ar", themeMode: "dark", appMaterial: "solid", enlarged: false },
      { width: 768, height: 1024, language: "en", themeMode: "navy", appMaterial: "glass", enlarged: false },
      { width: 1440, height: 1000, language: "en", themeMode: "light", appMaterial: "solid", enlarged: false },
    ]) {
      const context = await browser.newContext({ viewport: variant, reducedMotion: "reduce" });
      try {
        const page = await context.newPage();
        await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
        await page.addInitScript((settings) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings }));
        }, variant);
        await page.goto(`/#/learn/${sample.book}/p-${sample.unit}`);
        const content = page.getByTestId("learning-content");
        await expect(content).toHaveAttribute("lang", "ar");
        if (variant.enlarged) await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
        await page.evaluate(() => document.fonts.ready);
        const figure = content.locator(sample.selector).first();
        await figure.scrollIntoViewIfNeeded();
        await expect(figure.locator("figcaption")).not.toBeEmpty();
        expect(await figure.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
        expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
        if (sample.image) {
          const image = figure.locator("img");
          await expect(image).toHaveAttribute("alt", /.+/);
          await expect
            .poll(() =>
              image.evaluate(
                (element) => (element as HTMLImageElement).complete && (element as HTMLImageElement).naturalWidth > 0,
              ),
            )
            .toBe(true);
          const ratio = await image.evaluate((element) => element.clientWidth / element.clientHeight);
          expect(ratio).toBeCloseTo(1.5, 1);
        } else {
          await expect(figure.locator("svg")).toHaveAttribute("lang", "ar");
          await expect(figure.locator("svg desc")).not.toBeEmpty();
          if (sample.unit === 9) await expect(figure.locator("[data-passage]")).toHaveCount(7);
        }
        await page.screenshot({ path: testInfo.outputPath(`${sample.book}-${sample.unit}-${variant.width}.png`) });
      } finally {
        await context.close();
      }
    }
  });
}

test("source-bound graphic: unavailable bedtime photo preserves text and chapter boundary", async ({ page }) => {
  await page.route(/\/__learning-assets__\/[^/]+\.webp$/, (route) => route.abort());
  await enter(page, "#/learn/al-wird-an-nabawi/p-33", "ar");
  await expect(page.getByTestId("learning-content")).toBeVisible();
  await expect(page.locator(".learn-visual")).toHaveCount(0);
  await page.goto("/#/learn/al-wird-an-nabawi/p-34");
  const content = page.getByTestId("learning-content");
  await expect(content.locator(".learn-visual figcaption")).toContainText("ورد النوم");
  await expect(content.locator(".learn-photo-placeholder")).toHaveAttribute("aria-label", /فراش/);
  await expect(content).toContainText("عُرْوَةَ");
  await expect(content).toContainText("الرِّيقِ");
});

test("@cross-browser completed English book is selectable, searchable and keeps Arabic records independent", async ({
  page,
}, testInfo) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("azkar.learning.v1"))
      localStorage.setItem(
        "azkar.learning.v1",
        JSON.stringify({ "dalil-al-mutamir": { position: { unitId: "p-6", offset: 0.3 }, bookmarks: ["p-6"] } }),
      );
  });
  await enter(page);
  const card = page
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name: "دليل المعتمر — المختصر", exact: true }) });
  await card.getByRole("button", { name: /^Book details:/ }).click();
  const detailsDialog = page.getByRole("dialog");
  await detailsDialog.getByRole("radio", { name: "English", exact: true }).focus();
  await page.keyboard.press("Space");
  await detailsDialog.locator(".learn-book-edition summary").click();
  await expect(detailsDialog.getByText(/16-page Umrah adaptation/)).toBeVisible();
  await page.keyboard.press("Escape");
  const english = page
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name: "The Umrah Guide", exact: true }) });
  await expect(english).toBeVisible();
  await english.getByRole("button", { name: "Read book", exact: true }).click();
  await expect(page).toHaveURL(/\/p-4\?lang=en$/);
  await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "en");
  await page.getByRole("button", { name: "Contents & search", exact: true }).click();
  const contents = page.getByRole("dialog");
  await contents.getByRole("searchbox").fill("anticlockwise");
  await contents.getByRole("link").filter({ hasText: "Tawaf around the Ka'bah" }).click();
  await expect(page).toHaveURL(/\/p-8\?lang=en$/);
  await expect(page.getByTestId("learning-reading-scroll")).toBeFocused();
  await page.getByRole("button", { name: "Contents & search", exact: true }).click();
  await expect(contents.locator('a[aria-current="location"]')).toHaveAttribute("href", /\/p-8\?lang=en$/);
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-diagram="tawaf"] svg')).toBeVisible();
  await expect(page.locator('.learn-quran [lang="ar"][dir="rtl"]').first()).toBeVisible();
  await expect(page.locator('.learn-quran [lang="en"][dir="ltr"]').first()).toBeVisible();
  await page.getByRole("button", { name: "Bookmark this section", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Remove this bookmark", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Reading options", exact: true }).click();
  await page.getByRole("dialog").getByRole("tab", { name: "About this book", exact: true }).click();
  await page.getByRole("dialog").getByRole("radio", { name: "Arabic", exact: true }).check();
  await expect(page).toHaveURL(/\/p-6$/);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Reading options", exact: true })).toBeFocused();
  await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "ar");
  await expect(page.getByRole("button", { name: "Remove this bookmark", exact: true })).toBeVisible();
  const records = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!));
  expect(records["dalil-al-mutamir"].bookmarks).toEqual(["p-6"]);
  expect(records["dalil-al-mutamir:en"].bookmarks).toEqual(["p-8"]);
  await page.getByRole("button", { name: "Reading options", exact: true }).click();
  await page.getByRole("dialog").getByRole("tab", { name: "About this book", exact: true }).click();
  await page.getByRole("dialog").getByRole("radio", { name: "English", exact: true }).check();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/p-8\?lang=en$/);
  await page.screenshot({ path: testInfo.outputPath("english-umrah-reader.png"), fullPage: true });
});

test("@cross-browser English reading reflows in Arabic UI and downloads matching PDF appearances on demand", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await enter(page, "#/learn/dalil-al-mutamir/p-9?lang=en", "ar");
  const content = page.getByTestId("learning-content");
  await expect(content).toHaveAttribute("lang", "en");
  await expect(content).toHaveAttribute("dir", "ltr");
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  await expect(page.locator('[data-diagram="sai"] [data-passage]')).toHaveCount(7);
  expect(
    await page
      .locator('[data-diagram="sai"] svg')
      .evaluate((svg) => ({ direction: getComputedStyle(svg).direction, transform: getComputedStyle(svg).transform })),
  ).toEqual({ direction: "ltr", transform: "none" });
  expect(await content.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  expect(
    (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations,
  ).toEqual([]);
  let requests = 0;
  page.on("request", (request) => {
    if (request.url().endsWith(".pdf")) requests++;
  });
  await page.getByRole("button", { name: "خيارات القراءة", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("tab", { name: "عن هذا الكتاب", exact: true }).click();
  await dialog.getByTestId("learning-file-tools").locator("summary").first().click();
  await dialog.getByText("مظاهر PDF أخرى", { exact: true }).click();
  expect(
    (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations,
  ).toEqual([]);
  expect(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("english-options-narrow.png"), fullPage: true });
  expect(requests).toBe(0);
  for (const [appearance, label] of [
    ["light", "فاتح · الأنسب للطباعة"],
    ["dark", "داكن"],
    ["navy", "كحلي"],
  ]) {
    await dialog.getByRole("radio", { name: label, exact: true }).check();
    const download = page.waitForEvent("download");
    await dialog.getByRole("button", { name: /^تنزيل PDF \(/ }).click();
    expect((await download).suggestedFilename()).toBe(`dalil-al-mutamir-en-${appearance}.pdf`);
    await expect(dialog.getByRole("button", { name: /^تنزيل PDF \(/ })).toBeEnabled();
  }
  expect(requests).toBe(3);
});

test("@cross-browser English offline reopening and removal preserve the saved Arabic edition", async ({
  page,
  baseURL,
}, testInfo) => {
  const origin = await startOutageOrigin(baseURL!);
  try {
    await enter(page, "#/settings/downloads", "en", origin.url);
    const books = page.locator("details").filter({ has: page.locator("summary").filter({ hasText: /^Books$/ }) });
    await books.locator(":scope > summary").press("Enter");
    await expect(books).toHaveAttribute("open", "");
    const arabic = books.getByRole("region", { name: "دليل المعتمر — المختصر", exact: true });
    const english = books.getByRole("region", { name: "The Umrah Guide", exact: true });
    await arabic.getByRole("button", { name: "Save offline", exact: true }).click();
    await expect(arabic.getByText("Available offline", { exact: true })).toBeVisible();
    // Shared assets from the Arabic edition can make English partly saved.
    await english.getByRole("button", { name: /^(Save offline|Resume saving)$/ }).click();
    await expect(english.getByText("Available offline", { exact: true })).toBeVisible();
    await page.goto(`${origin.url}/#/learn/dalil-al-mutamir/p-8?lang=en`);
    await expect(page.getByTestId("learning-content")).toBeVisible();
    await page.getByRole("button", { name: "Bookmark this section", exact: true }).click();
    await page.evaluate(async () => navigator.serviceWorker.ready);
    await page.reload();
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    await expect(page.getByTestId("learning-content")).toBeVisible();
    await origin.stop();
    await expect(fetch(origin.url)).rejects.toThrow();
    const reopened = await page.reload();
    expect(reopened?.status()).toBe(200);
    expect(reopened?.fromServiceWorker()).toBe(true);
    await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("button", { name: "Remove this bookmark", exact: true })).toBeVisible();
    await expect(page.locator('[data-diagram="tawaf"]')).toBeVisible();
    await page.goto(`${origin.url}/#/settings/downloads`);
    await books.locator(":scope > summary").press("Enter");
    await expect(books).toHaveAttribute("open", "");
    await english.getByRole("button", { name: "Remove saved book", exact: true }).click();
    await expect(books.getByRole("button", { name: "Check saved files", exact: true })).toBeEnabled();
    await testInfo.attach("remaining-language-cache", {
      body: JSON.stringify(
        await page.evaluate(async () => {
          const cache = await caches.open("azkar-learning-v1");
          return Promise.all(
            (await cache.keys()).map(async (request) => ({
              url: request.url,
              owner: (await cache.match(request))?.headers.get("X-Learning-Resource"),
            })),
          );
        }),
        null,
        2,
      ),
      contentType: "application/json",
    });
    await expect(english.getByText("Available offline", { exact: true })).toHaveCount(0);
    await expect(arabic.getByText("Available offline", { exact: true })).toBeVisible();
    expect(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem("azkar.learning.v1")!)["dalil-al-mutamir:en"].bookmarks,
      ),
    ).toEqual(["p-8"]);
  } finally {
    await origin.stop();
  }
});

test("@cross-browser More and Home open one Learn catalogue and retain reader history", async ({ page }) => {
  await enter(page, "#/more");
  await page.getByRole("button", { name: /Learn Books and guidance/ }).click();
  await expect(page).toHaveURL(/#\/learn$/);
  await expect(page.getByRole("heading", { name: "Books", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Read book", exact: true })).toHaveCount(4);
  await page.getByRole("button", { name: "Read book", exact: true }).first().click();
  await expect(page.getByTestId("learning-content")).toBeVisible();
  await expect(page).toHaveURL(/#\/learn\/al-mukhtar\/p-4$/);
  await page.getByRole("button", { name: "Next page", exact: true }).click();
  await expect(page).toHaveURL(/\/p-5$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/learn$/);
  await expect(page.getByRole("heading", { name: "Books", exact: true })).toBeVisible();
  await page.getByTestId("nav-home").click();
  await page.getByTestId("home-learning").getByRole("button", { name: "All books", exact: true }).click();
  await expect(page).toHaveURL(/#\/learn$/);
  await page.getByRole("button", { name: "Continue reading", exact: true }).first().click();
  await expect(page).toHaveURL(/\/p-5$/);
});

test("@cross-browser Arabic search, bookmarks and protected contents work at narrow enlarged text", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await enter(page, "#/learn/al-mukhtar/p-32", "ar");
  await expect(page.getByTestId("learning-content")).toContainText("رَبَّنَا");
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  await page.getByRole("button", { name: "حفظ علامة لهذا المقطع", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "حُفظت العلامة المرجعية" })).toBeVisible();
  const trigger = page.getByRole("button", { name: "الفهرس والبحث", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAttribute("data-dropdown-surface", "");
  await dialog.getByRole("tab", { name: "العلامات", exact: true }).click();
  await expect(dialog.getByRole("link")).toHaveCount(1);
  await dialog.getByRole("tab", { name: "العناوين", exact: true }).click();
  await dialog.getByRole("searchbox").fill("ربنا");
  await expect(dialog.getByRole("link").first()).toBeVisible();
  const geometry = await dialog.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const input = element.querySelector("input")!.getBoundingClientRect();
    return {
      left: box.left,
      right: box.right,
      bottom: box.bottom,
      width: window.innerWidth,
      height: window.innerHeight,
      searchInside: input.left >= box.left && input.right <= box.right,
    };
  });
  expect(geometry.left).toBeGreaterThanOrEqual(0);
  expect(geometry.right).toBeLessThanOrEqual(geometry.width);
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.height);
  expect(geometry.searchInside).toBe(true);
  expect(
    await dialog.evaluate((element) => {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d")!;
      context.fillStyle = getComputedStyle(element).backgroundColor;
      context.fillRect(0, 0, 1, 1);
      return context.getImageData(0, 0, 1, 1).data[3];
    }),
  ).toBe(255);
  expect(
    (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations,
  ).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')))).toBe(true);
  await page.keyboard.press("Shift+Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "ar");
  await expect(page.getByTestId("learning-content")).toHaveAttribute("dir", "rtl");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "خيارات القراءة", exact: true }).click();
  expect(
    (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations,
  ).toEqual([]);
  expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  expect((await dialog.getByTestId("sheet-header-title").boundingBox())!.width).toBeGreaterThan(160);
  await page.screenshot({ path: testInfo.outputPath("reader-options-narrow-enlarged.png"), fullPage: true });
  await page.keyboard.press("Escape");
  // Restore the app's normal text size before comparing the same layout across reload.
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "100%";
  });
  await page.evaluate(async () => document.fonts.ready);
  await page.getByTestId("learning-reading-scroll").evaluate((element) => {
    const fragment = element.querySelector<HTMLElement>('[data-learning-unit="p-32"]')!;
    element.scrollTop +=
      fragment.getBoundingClientRect().top -
      element.getBoundingClientRect().top +
      Math.max(0, fragment.offsetHeight - element.clientHeight) * 0.6;
  });
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!)["al-mukhtar"].position.offset),
    )
    .toBeCloseTo(0.6, 1);
  await page.reload();
  await expect(page.getByRole("button", { name: "إزالة علامة هذا المقطع", exact: true })).toBeVisible();
  await expect
    .poll(() =>
      page.getByTestId("learning-reading-scroll").evaluate((element) => {
        const fragment = element.querySelector<HTMLElement>('[data-learning-unit="p-32"]')!;
        return (
          (element.getBoundingClientRect().top - fragment.getBoundingClientRect().top) /
          Math.max(1, fragment.offsetHeight - element.clientHeight)
        );
      }),
    )
    .toBeCloseTo(0.6, 1);
});

test("saved books reopen offline, report eviction and retain bookmarks after removal", async ({ page, context }) => {
  await enter(page);
  const book = page
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name: "دليل المعتمر — المختصر", exact: true }) });
  await book.getByRole("button", { name: /^Book details:/ }).click();
  const bookDetails = page.getByRole("dialog");
  await bookDetails.getByRole("button", { name: "Save offline", exact: true }).click();
  await expect(bookDetails.getByText("Available offline", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(book.getByText("Available offline", { exact: true })).toBeVisible();
  await book.getByRole("button", { name: "Read book", exact: true }).click();
  await expect(page.getByTestId("learning-content")).toBeVisible();
  await page.getByRole("button", { name: "Bookmark this section", exact: true }).click();
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await expect(page.getByTestId("learning-content")).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId("learning-content")).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove this bookmark", exact: true })).toBeVisible();
  await context.setOffline(false);
  await page.goto("/#/settings/downloads");
  const books = page.locator("details").filter({ has: page.locator("summary").filter({ hasText: /^Books$/ }) });
  await books.locator("summary").click();
  const downloaded = books.getByRole("region", { name: "دليل المعتمر — المختصر", exact: true });
  await downloaded.getByRole("button", { name: "Remove saved book" }).click();
  await expect(downloaded.getByText("Internet needed for first reading", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!)["dalil-al-mutamir"].bookmarks),
  ).toContain("p-4");
  await page.evaluate(async () => {
    await caches.delete("azkar-learning-v1");
  });
  await page.getByRole("button", { name: "Check saved files", exact: true }).click();
  await expect(books.getByText("Available offline", { exact: true })).toHaveCount(0);
});

test("book failure recovers and optional PDFs download only when requested", async ({ page }) => {
  let assetRequests = 0;
  await page.route("**/__learning-assets__/*.bin", async (route) => {
    assetRequests++;
    await route.abort();
  });
  await enter(page, "#/learn/al-mukhtar/p-32");
  await expect(page.getByText(/The book could not be opened/)).toBeVisible();
  expect(assetRequests).toBeGreaterThan(0);
  await page.unroute("**/__learning-assets__/*.bin");
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(page.getByTestId("learning-content")).toBeVisible();
  let pdfRequests = 0;
  page.on("request", (request) => {
    if (request.url().endsWith(".pdf")) pdfRequests++;
  });
  await page.getByRole("button", { name: "Reading options", exact: true }).click();
  await page.getByRole("dialog").getByText("Reading text size", { exact: true }).click();
  await page.getByRole("dialog").getByRole("radio", { name: "Large", exact: true }).check();
  await expect(page.getByTestId("learning-content")).toHaveAttribute("data-text-size", "large");
  expect(pdfRequests).toBe(0);
  await page.getByRole("dialog").getByRole("tab", { name: "About this book", exact: true }).click();
  await page.getByTestId("learning-file-tools").locator("summary").first().click();
  const download = page.waitForEvent("download");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /^Download PDF \(/ })
    .click();
  expect((await download).suggestedFilename()).toBe("al-mukhtar-light.pdf");
  expect(pdfRequests).toBe(1);
  await page.reload();
  await expect(page.getByTestId("learning-content")).toHaveAttribute("data-text-size", "large");
});

test("Learn and publication layouts reflow across themes and reading widths", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await enter(page, "#/learn", "ar");
  await expect(page.getByRole("heading", { name: "الكتب", exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("learn-desktop-arabic.png"), fullPage: true });
  await page.setViewportSize({ width: 320, height: 900 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  const card = page.locator(".learn-catalogue").getByRole("article").first();
  await card.getByRole("heading").evaluate((heading) => heading.scrollIntoView({ block: "start" }));
  const headingBox = await page.getByTestId("shared-screen-header").boundingBox();
  const cardBox = await card.getByRole("heading").boundingBox();
  expect(headingBox!.y + headingBox!.height).toBeLessThanOrEqual(cardBox!.y + 1);
  expect((await card.getByRole("heading").boundingBox())!.width).toBeGreaterThan(100);
  expect(await card.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("learn-narrow-enlarged.png"), fullPage: true });
  const cases = [
    {
      width: 1440,
      height: 1000,
      language: "ar",
      themeMode: "light",
      appMaterial: "solid",
      route: "dalil-al-mutamir/p-8",
      name: "umrah-desktop-light",
    },
    {
      width: 820,
      height: 1180,
      language: "ar",
      themeMode: "dark",
      appMaterial: "glass",
      route: "al-wird-an-nabawi/p-17",
      name: "wird-tablet-dark",
    },
    {
      width: 390,
      height: 844,
      language: "en",
      themeMode: "midnight",
      appMaterial: "glass",
      route: "dalil-al-mutamir/p-3",
      name: "umrah-phone-english",
    },
    {
      width: 320,
      height: 900,
      language: "ar",
      themeMode: "light",
      appMaterial: "solid",
      route: "al-mukhtar/p-32",
      name: "mukhtar-narrow-enlarged",
    },
    {
      width: 320,
      height: 900,
      language: "en",
      themeMode: "light",
      appMaterial: "glass",
      route: "al-mukhtar/p-32",
      name: "reader-contrast",
    },
  ];
  for (const example of cases) {
    await page.setViewportSize({ width: example.width, height: example.height });
    await page.evaluate((example) => {
      const data = JSON.parse(localStorage.getItem("azkarapp.state.v1")!);
      Object.assign(data.settings, {
        language: example.language,
        themeMode: example.themeMode,
        appMaterial: example.appMaterial,
        reduceMotion: true,
        highContrast: example.name === "reader-contrast",
        reduceTransparency: example.name === "reader-contrast",
      });
      localStorage.setItem("azkarapp.state.v1", JSON.stringify(data));
    }, example);
    await page.goto(`/#/learn/${example.route}`);
    await page.reload();
    await expect(page.getByTestId("learning-content")).toBeVisible();
    if (example.name === "umrah-desktop-light") {
      const content = await page.getByTestId("learning-content").elementHandle();
      await page.getByRole("button", { name: "خيارات القراءة", exact: true }).click();
      await page.getByRole("dialog").getByRole("radio", { name: "ورقي دافئ", exact: true }).check();
      await page.keyboard.press("Escape");
      expect(await content!.evaluate((element) => element.isConnected)).toBe(true);
      await expect(page.locator(".learning-reader")).toHaveAttribute("data-reader-theme", "paper");
      await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "ar");
    }
    if (example.width === 320)
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
    await page.evaluate(async () => document.fonts.ready);
    expect(
      await page.locator(".learning-reader").evaluate((element) => {
        const context = document.createElement("canvas").getContext("2d")!;
        context.fillStyle = getComputedStyle(element).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        return context.getImageData(0, 0, 1, 1).data[3];
      }),
    ).toBe(255);
    const geometry = await page.getByTestId("learning-reading-scroll").evaluate((element) => ({
      width: element.clientWidth,
      scrollWidth: element.scrollWidth,
      height: element.clientHeight,
    }));
    expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.width + 1);
    expect(geometry.height).toBeGreaterThan(80);
    if (example.name === "umrah-phone-english") {
      await page
        .locator("#main-content")
        .evaluate((element) => element.style.setProperty("--floating-audio-clearance", "96px"));
      const footer = await page.locator(".learn-reader-footer").boundingBox();
      const main = await page.locator("#main-content").boundingBox();
      expect(footer!.y + footer!.height).toBeLessThanOrEqual(main!.y + main!.height - 95);
      await page
        .locator("#main-content")
        .evaluate((element) => element.style.removeProperty("--floating-audio-clearance"));
    }
    if (example.width === 320) {
      const content = await page.getByTestId("learning-content").boundingBox();
      const viewport = await page.getByTestId("learning-reading-scroll").boundingBox();
      expect(content!.y).toBeLessThan(viewport!.y + viewport!.height - 80);
    }
    await page.screenshot({ path: testInfo.outputPath(`${example.name}.png`), fullPage: true });
    if (example.name === "umrah-phone-english") {
      const artwork = page.locator(".learn-stage-art");
      await expect(artwork).toHaveCount(6);
      await expect(page.locator(".learn-steps > li > a.learn-panel")).toHaveCount(6);
      const stageLink = page.locator(".learn-steps > li > a.learn-panel").first();
      const size = await stageLink.boundingBox();
      expect(size!.width).toBeGreaterThanOrEqual(44);
      expect(size!.height).toBeGreaterThanOrEqual(44);
      await artwork.first().scrollIntoViewIfNeeded();
      await page.screenshot({ path: testInfo.outputPath("umrah-stage-cards.png"), fullPage: true });
    }
    expect(
      (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations,
    ).toEqual([]);
  }
  await page.emulateMedia({ forcedColors: "active" });
  await page.screenshot({ path: testInfo.outputPath("reader-forced-colors.png"), fullPage: true });
  await page.emulateMedia({ forcedColors: "none" });
  await page.goto("/#/settings/downloads");
  await page
    .locator("summary")
    .filter({ hasText: /^Books$/ })
    .click();
  await expect(page.getByTestId("learning-downloads")).toBeVisible();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  const downloads = page.getByTestId("learning-downloads");
  await downloads.scrollIntoViewIfNeeded();
  expect(await downloads.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  expect(
    (
      await new AxeBuilder({ page })
        .include('[data-testid="learning-downloads"]')
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("books-downloads-narrow-enlarged.png"), fullPage: true });
});

test("@cross-browser Learn reaches the last book on a short Arabic viewport", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: 320, height: 500 });
  await enter(page, "#/learn", "ar");
  const header = page.getByTestId("shared-screen-header");
  await expect(header.getByRole("button")).toHaveCount(1);
  const surface = page.locator(".learn-library");
  const lastBook = surface.locator('[aria-labelledby="learn-books-title"] .learn-catalogue article').last();
  await expect(lastBook).toBeAttached();
  const covers = surface.locator(".learn-book-cover");
  const coverUrls = await covers.evaluateAll((images) => images.map((image) => (image as HTMLImageElement).src));
  expect(new Set(coverUrls).size).toBe(coverUrls.length);

  await surface.hover({ position: { x: 12, y: 170 } });
  const action = lastBook.getByRole("button").last();
  if (isMobile) {
    await action.focus();
    await expect(action).toBeFocused();
  } else {
    // Courses follow the catalogue, so the final book is before the scroll end.
    await expect
      .poll(async () => {
        const visible = await action.evaluate((node) => {
          const bounds = node.getBoundingClientRect();
          const viewport = node.closest(".learn-library")!.getBoundingClientRect();
          return bounds.top >= viewport.top && bounds.bottom <= viewport.bottom;
        });
        if (!visible) await page.mouse.wheel(0, 200);
        return visible;
      })
      .toBe(true);
  }
  await expect(action).toBeInViewport();
  await expect
    .poll(() => lastBook.locator("img").evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);

  await expect.poll(() => surface.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
});

test("Qur’an word review resumes offline and shows the next date after completing practice", async ({ page }, info) => {
  await page.clock.setFixedTime(new Date(2026, 11, 28, 13));
  await page.addInitScript(() => {
    if (localStorage.getItem("review-test-seeded")) return;
    localStorage.setItem("review-test-seeded", "1");
    const answeredAt = new Date(2026, 11, 27, 12).getTime();
    for (const [day, verseKey] of [
      ["2026-12-27", "113:3"],
      ["2026-12-26", "105:4"],
    ]) {
      localStorage.setItem("azkarapp.quran-word-quiz.v1:" + day, JSON.stringify({ verseKey, choice: 1, answeredAt }));
    }
  });
  await enter(page);
  const review = page.getByRole("region", { name: "Review words" });
  await review.getByRole("button", { name: "Review words" }).click();
  const legend = review.locator("h3");
  await expect(legend).toBeFocused();
  const first = await legend.textContent();
  await review.getByRole("radio").first().focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("Tab");
  await expect(review.getByRole("button", { name: "Check my answer" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(legend).toBeFocused();
  await expect(legend).toHaveText(/Correct|Meaning in this verse/);
  const audit = await new AxeBuilder({ page }).include('[data-testid="learn-word-review"]').analyze();
  expect(audit.violations).toEqual([]);
  await review.screenshot({ path: info.outputPath("word-review-en-feedback.png") });

  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await page.context().setOffline(true);
  await page.reload();
  await expect(review).toContainText("Words practiced today: 1");
  await review.getByRole("button", { name: "Review words" }).click();
  await expect(legend).not.toHaveText(first!);
  await review.getByRole("radio").first().check();
  await review.getByRole("button", { name: "Check my answer" }).click();
  await review.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(review).toContainText("Words practiced today: 2");
  await expect(review).toContainText("Next review:");
});

test("Qur’an word review appears when due and reflows in enlarged Arabic", async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 1024 });
  await page.clock.setFixedTime(new Date(2026, 11, 27, 13));
  await enter(page, "#/learn", "ar");
  await page.evaluate(() => {
    localStorage.setItem(
      "azkarapp.quran-word-quiz.v1:2026-12-27",
      JSON.stringify({
        verseKey: "113:3",
        choice: 1,
        answeredAt: new Date(2026, 11, 27, 12).getTime(),
      }),
    );
  });
  await page.reload();
  const review = page.getByRole("region", { name: "مراجعة الكلمات" });
  await expect(review).toHaveCount(0);
  await page.clock.setFixedTime(new Date(2026, 11, 28, 13));
  await page.reload();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await review.getByRole("button", { name: "مراجعة الكلمات" }).click();
  await expect(review.getByRole("heading", { level: 3 })).toBeFocused();
  await expect(review.getByRole("radio")).toHaveCount(3);
  expect(await review.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  expect(
    await review.locator("label").evaluateAll((rows) => rows.every((row) => row.getBoundingClientRect().height >= 44)),
  ).toBe(true);
  await review.screenshot({ path: info.outputPath("word-review-ar-320-200.png") });
});

test("Qur’an word review accepts only one submission when two tabs answer together", async ({ page, context }) => {
  const now = new Date(2026, 11, 28, 13);
  const key = "azkarapp.quran-word-reviews.v1";
  await page.clock.setFixedTime(now);
  await enter(page);
  await page.evaluate(() => {
    localStorage.setItem(
      "azkarapp.quran-word-quiz.v1:2026-12-27",
      JSON.stringify({
        verseKey: "113:3",
        choice: 1,
        answeredAt: new Date(2026, 11, 27, 12).getTime(),
      }),
    );
  });
  await page.reload();
  const other = await context.newPage();
  await other.clock.setFixedTime(now);
  await enter(other);
  const reviews = [page, other].map((tab) => tab.getByRole("region", { name: "Review words" }));
  for (const [index, review] of reviews.entries()) {
    await review.getByRole("button", { name: "Review words" }).click();
    await review.getByRole("radio").nth(index).check();
  }

  await page.evaluate(async (key) => {
    await new Promise<void>((ready) => {
      void navigator.locks.request(key, async () => {
        const release = new Promise<void>((done) => {
          window.addEventListener("release-held-review-lock", () => done(), { once: true });
        });
        ready();
        await release;
      });
    });
  }, key);
  try {
    await Promise.all(reviews.map((review) => review.getByRole("button", { name: "Check my answer" }).click()));
    await expect
      .poll(() =>
        page.evaluate(
          async (key) => (await navigator.locks.query()).pending?.filter((lock) => lock.name === key).length,
          key,
        ),
      )
      .toBe(2);
  } finally {
    await page.evaluate(() => window.dispatchEvent(new Event("release-held-review-lock")));
  }
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "[]").length, key)).toBe(1);
  await expect(other.getByRole("region", { name: "Review words" })).toBeVisible();
});
