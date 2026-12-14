import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fullUmrah from "../docs/learning/source-editions/umrah-full-export-manifest.json" with { type: "json" };

const legacy = {
  "dalil-al-mutamir": { position: { unitId: "p-6", offset: 0.3 }, bookmarks: ["p-6"] },
  "dalil-al-mutamir:en": { position: { unitId: "p-9", offset: 0.5 }, bookmarks: ["p-9"] },
};
async function enter(page: Page, route = "p-103", language: "ar" | "en" = "en") {
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (request) => request.abort());
  await page.addInitScript(
    ({ language, legacy }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({ settings: { language, themeMode: "light", appMaterial: "glass" } }),
        );
      if (!localStorage.getItem("azkar.learning.v1")) localStorage.setItem("azkar.learning.v1", JSON.stringify(legacy));
    },
    { language, legacy },
  );
  await page.goto(`/#/learn/dalil-al-mutamir-full/${route}`);
  await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "ar");
}

test("@cross-browser full Umrah preserves contents, bookmarks and legacy edition records", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enter(page, "p-134");
  const content = page.getByTestId("learning-content");
  const options = page.getByRole("button", { name: "Reading options", exact: true });
  await options.click();
  const editionDialog = page.getByRole("dialog");
  await editionDialog.getByRole("tab", { name: "About this book", exact: true }).click();
  await editionDialog.getByText("Edition status and coverage", { exact: true }).click();
  const coverage = editionDialog.locator("details[open] p");
  await expect(coverage).toContainText(
    "Covers all 138 original source pages, with corrected Arabic and English readings",
  );
  await expect(coverage).toContainText("recognized scholarly opinions may differ");
  await expect(coverage).toContainText("Reading position and bookmarks are separate from the earlier adaptation.");
  await page.keyboard.press("Escape");
  await expect(options).toBeFocused();
  await expect(content.getByRole("link")).toHaveCount(21);
  await content.getByRole("link", { name: /صفة السعي وآدابه/ }).click();
  await expect(page).toHaveURL(/dalil-al-mutamir-full\/p-43$/);
  await expect(content).toContainText("الصفا");
  await page.getByRole("button", { name: "Bookmark this section", exact: true }).click();
  await page.getByRole("button", { name: "Contents & search", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("searchbox", { name: "Search this book" }).fill("قدر أنملة");
  await expect(dialog.getByRole("link").first()).toBeVisible();
  await dialog.getByRole("link").first().click();
  await expect(dialog).toHaveCount(0);
  await expect(content).toContainText("قدر أنملة");
  const records = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!));
  expect(records["dalil-al-mutamir"]).toEqual(legacy["dalil-al-mutamir"]);
  expect(records["dalil-al-mutamir:en"]).toEqual(legacy["dalil-al-mutamir:en"]);
  expect(records["dalil-al-mutamir-full"].bookmarks).toEqual(["p-43"]);
});

test("@cross-browser full Umrah reflows with original source artwork and keyboard recovery", async ({
  browser,
}, testInfo) => {
  for (const variant of [
    { width: 320, height: 900, language: "ar", themeMode: "light", appMaterial: "glass", enlarged: true, unit: 134 },
    { width: 320, height: 900, language: "ar", themeMode: "light", appMaterial: "solid", enlarged: true, unit: 7 },
    { width: 390, height: 844, language: "ar", themeMode: "dark", appMaterial: "solid", enlarged: false, unit: 7 },
    { width: 834, height: 1112, language: "en", themeMode: "navy", appMaterial: "glass", enlarged: false, unit: 130 },
    { width: 1440, height: 1000, language: "en", themeMode: "light", appMaterial: "solid", enlarged: false, unit: 103 },
  ] as const) {
    const context = await browser.newContext({ viewport: variant, reducedMotion: "reduce" });
    try {
      const page = await context.newPage();
      await page.addInitScript(
        (settings) => localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings })),
        variant,
      );
      await enter(page, `p-${variant.unit}`, variant.language);
      if (variant.enlarged)
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "200%";
        });
      await page.evaluate(() => document.fonts.ready);
      const content = page.getByTestId("learning-content");
      await expect(page.locator("#main-content")).not.toHaveAttribute("data-material-ui");
      const contrast = await content.evaluate((element) => {
        const luminance = (color: string) => {
          const channels = color
            .match(/[\d.]+/g)!
            .slice(0, 3)
            .map(Number)
            .map((value) => {
              const channel = value / 255;
              return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
            });
          return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722;
        };
        const ink = luminance(getComputedStyle(element).color);
        const ground = luminance(getComputedStyle(element.closest(".learning-reader")!).backgroundColor);
        return (Math.max(ink, ground) + 0.05) / (Math.min(ink, ground) + 0.05);
      });
      expect(contrast).toBeGreaterThanOrEqual(4.5);
      if (variant.unit === 7) {
        await expect(content.locator(".learn-source-diagram")).toHaveCount(2);
        await expect(content.locator('[data-diagram="sai-route"] [data-passage]')).toHaveCount(7);
        await expect(content.locator("details")).not.toHaveAttribute("open");
        await expect(content.locator(".learn-source-diagram svg text")).toHaveCount(17);
        await expect(content.locator('[data-diagram="tawaf-landmarks"] [data-landmark-key]')).toHaveCount(10);
        const sai = content.locator('[data-diagram="sai-route"]');
        await expect(sai.locator(".source-passage-key tbody tr")).toHaveCount(7);
        const key = content.locator('[data-diagram="tawaf-landmarks"] table').first();
        await expect(key.getByRole("row")).toHaveCount(11);
        await expect(key.getByRole("rowheader")).toHaveCount(10);
        await expect(sai.locator(".source-passage-key").getByRole("columnheader")).toHaveCount(3);
        const tableGeometry = await content
          .locator("table, table thead th")
          .evaluateAll((elements) =>
            elements.map((element) => ({ width: element.clientWidth, scrollWidth: element.scrollWidth })),
          );
        expect(tableGeometry.every((element) => element.scrollWidth <= element.width + 1)).toBe(true);
        const alignment = await sai.evaluate((figure) => {
          const svg = figure.querySelector("svg")!.getBoundingClientRect();
          const endpoints = [...figure.querySelectorAll(".learn-source-endpoints span")].map((node) =>
            node.getBoundingClientRect(),
          );
          const markers = [...figure.querySelectorAll(".source-marker-labels span")].map((node) =>
            node.getBoundingClientRect(),
          );
          return {
            endpointX: endpoints.map((rect) => (rect.x + rect.width / 2 - svg.x) / svg.width),
            markerX: markers.map((rect) => (rect.x + rect.width / 2 - svg.x) / svg.width),
          };
        });
        expect(alignment.endpointX[0]).toBeCloseTo(55 / 400, 2);
        expect(alignment.endpointX[1]).toBeCloseTo(345 / 400, 2);
        expect(alignment.markerX[0]).toBeCloseTo(145 / 400, 2);
        expect(alignment.markerX[1]).toBeCloseTo(255 / 400, 2);
        await expect(content).toContainText("من الصفا إلى المروة شوط");
      }
      if (variant.unit === 103) {
        const readings = content.locator(".learn-recitation");
        await expect(readings).toHaveCount(6);
        expect(
          await readings.evaluateAll((elements) =>
            elements.every(
              (element) =>
                getComputedStyle(element).backgroundColor === "rgba(0, 0, 0, 0)" &&
                getComputedStyle(element).borderRadius === "0px",
            ),
          ),
        ).toBe(true);
        await expect(content.locator(".learn-recitation-label").first()).toContainText("القرآن الكريم");
        await expect(content.locator(".learn-recitation-label").nth(1)).toContainText("مأثور");
      }
      if (variant.unit === 130) {
        const image = content.locator("img");
        await expect(image).toHaveAttribute("alt", /.+/);
        await expect
          .poll(() =>
            image.evaluate(
              (element) => (element as HTMLImageElement).complete && (element as HTMLImageElement).naturalWidth > 0,
            ),
          )
          .toBe(true);
        const figure = content.locator(".learn-facsimile");
        await expect(figure.locator("figcaption")).toContainText("صفحة المصدر");
        expect(
          await image.evaluate((element) =>
            Math.abs(
              element.clientWidth / element.clientHeight -
                (element as HTMLImageElement).naturalWidth / (element as HTMLImageElement).naturalHeight,
            ),
          ),
        ).toBeLessThan(0.02);
      }
      expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      expect(
        (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations,
      ).toEqual([]);
      await page.screenshot({ path: testInfo.outputPath(`full-umrah-${variant.unit}-${variant.width}.png`) });
      const trigger = page.getByRole("button", {
        name: variant.language === "ar" ? "خيارات القراءة" : "Reading options",
        exact: true,
      });
      await trigger.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(trigger).toBeFocused();
    } finally {
      await context.close();
    }
  }
});

test("full Umrah saves offline independently, reopens and retains reading records after removal", async ({
  page,
  context,
}) => {
  await enter(page);
  await page.getByRole("button", { name: "Bookmark this section", exact: true }).click();
  await page.goto("/#/learn");
  const book = page
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name: "دليل المعتمر — الأصل الكامل", exact: true }) });
  await book.getByRole("button", { name: /^Book details:/ }).click();
  const bookModal = page.getByRole("dialog");
  await bookModal.getByRole("button", { name: /^(Save offline|Resume saving)$/ }).click();
  await expect(bookModal.getByText("Available offline", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(book.getByText("Available offline", { exact: true })).toBeVisible();
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  // An active worker can control the new document before Learn has hydrated.
  await expect(book.getByRole("button", { name: "Continue reading", exact: true })).toBeVisible();
  await context.setOffline(true);
  await page.goto("/#/learn/dalil-al-mutamir-full/p-103");
  await expect(page.getByTestId("learning-content")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Remove this bookmark", exact: true })).toBeVisible();
  await context.setOffline(false);
  await page.goto("/#/settings/downloads");
  const books = page.locator("details").filter({ has: page.locator("summary").filter({ hasText: /^Books$/ }) });
  await books.locator("summary").click();
  const saved = books.getByRole("region", { name: "دليل المعتمر — الأصل الكامل", exact: true });
  await saved.getByRole("button", { name: "Remove saved book", exact: true }).click();
  await expect(saved.getByText("Internet needed for first reading", { exact: true })).toBeVisible();
  const records = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!));
  expect(records["dalil-al-mutamir-full"].bookmarks).toEqual(["p-103"]);
  expect(records["dalil-al-mutamir"]).toEqual(legacy["dalil-al-mutamir"]);
  expect(records["dalil-al-mutamir:en"]).toEqual(legacy["dalil-al-mutamir:en"]);
});

test("source image failure preserves selectable guidance and full-source PDF download is explicit", async ({
  page,
}) => {
  const figure = fullUmrah.resource.images[1]!;
  await page.route(`**/__learning-assets__/${figure.path}`, (request) => request.abort());
  await enter(page, "p-7");
  const content = page.getByTestId("learning-content");
  await expect(content).toContainText("من الصفا إلى المروة شوط");
  await expect(content.locator(".learn-source-diagram")).toHaveCount(2);
  await content.locator(".learn-original-artwork > summary").click();
  await expect(content.getByRole("img", { name: /رسم المصدر الأصلي/ })).toHaveAttribute(
    "aria-label",
    /رسم المصدر الأصلي/,
  );
  await expect(page.getByText("Some illustrations are unavailable. The text remains readable.")).toBeVisible();
  let pdfRequests = 0;
  page.on("request", (request) => {
    if (request.url().endsWith(".pdf")) pdfRequests++;
  });
  await page.getByRole("button", { name: "Reading options", exact: true }).click();
  const optionsDialog = page.getByRole("dialog");
  await optionsDialog.getByRole("tab", { name: "About this book", exact: true }).click();
  await optionsDialog.getByTestId("learning-file-tools").locator("summary").first().click();
  expect(pdfRequests).toBe(0);
  const download = page.waitForEvent("download");
  await optionsDialog.getByRole("button", { name: /^Download PDF \(/ }).click();
  expect((await download).suggestedFilename()).toBe("dalil-al-mutamir-full-light.pdf");
  expect(pdfRequests).toBe(1);
});
