import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { startOutageOrigin } from "./helpers/outage-origin";
import fs from "node:fs";
import { createHash } from "node:crypto";
const currentPdfs = JSON.parse(
  fs.readFileSync("docs/learning/source-editions/umrah-current-pdfs.json", "utf8"),
) as Record<"ar" | "en", Record<"light" | "dark" | "navy", [string, number, string]>>;

test.beforeEach(async ({ page }) => {
  // The test server already isolates and rejects unhandled backend requests.
  // Firefox request interception can stall the first service-worker navigation.
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
});

for (const lang of ["ar", "en"] as const) {
  test(`Umrah ${lang} downloads each current verified PDF only on request`, async ({ page }) => {
    await page.goto(`/#/learn/dalil-al-mutamir-full/p-43?lang=${lang}`, { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", lang);
    let requests = 0;
    page.on("request", (r) => {
      if (r.url().endsWith(".pdf")) requests++;
    });
    await page.getByRole("button", { name: "Reading options", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("tab", { name: "About this book", exact: true }).click();
    await dialog.getByTestId("learning-file-tools").locator("summary").first().click();
    await dialog.getByText("Other PDF appearances", { exact: true }).click();
    expect(requests).toBe(0);
    for (const [appearance, label] of [
      ["light", "Light · best for printing"],
      ["dark", "Dark"],
      ["navy", "Navy"],
    ] as const) {
      await dialog.getByRole("radio", { name: label, exact: true }).check();
      const pending = page.waitForEvent("download");
      await dialog.getByRole("button", { name: /^Download PDF \(/ }).click();
      const download = await pending,
        path = await download.path();
      expect(download.suggestedFilename()).toBe(`dalil-al-mutamir-full${lang === "en" ? "-en" : ""}-${appearance}.pdf`);
      const bytes = fs.readFileSync(path!);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(currentPdfs[lang][appearance][0]);
      expect(bytes.length).toBe(currentPdfs[lang][appearance][1]);
      await expect(dialog.getByRole("button", { name: /^Download PDF \(/ })).toBeEnabled();
    }
    expect(requests).toBe(3);
  });
  for (const start of [1, 47, 93]) {
    test(`@cross-browser Umrah ${lang} pages ${start}–${Math.min(start + 45, 138)} load with source access`, async ({
      page,
    }) => {
      await page.goto(`/#/learn/dalil-al-mutamir-full/p-${start}?lang=${lang}`);
      const content = page.getByTestId("learning-content");
      for (let number = start; number <= Math.min(start + 45, 138); number++) {
        await page.goto(`/#/learn/dalil-al-mutamir-full/p-${number}?lang=${lang}`);
        await expect(content).toHaveAttribute("lang", lang);
        await expect(content).not.toBeEmpty();
        const source = page.locator(".learn-source-notes-slot button");
        await source.click();
        await expect(page.locator(`[data-umrah-references="${number}"] > a`)).toHaveAttribute(
          "href",
          expect.stringContaining(`#page=${number}`),
        );
        await page.keyboard.press("Escape");
        await expect(source).toBeFocused();
        await expect(page.locator(".learn-umrah-guide")).toHaveCount(0);
      }
    });
  }

  test(`@cross-browser Umrah ${lang} visual guidance reflows at enlarged phone and desktop widths`, async ({
    page,
  }, info) => {
    for (const sample of [
      { page: 35, width: 320, zoom: true },
      { page: 43, width: 390, zoom: false },
      { page: 117, width: 1280, zoom: false },
    ]) {
      await page.setViewportSize({ width: sample.width, height: 900 });
      await page.goto(`/#/learn/dalil-al-mutamir-full/p-${sample.page}?lang=${lang}`);
      const content = page.getByTestId("learning-content");
      await expect(content).toHaveAttribute("lang", lang);
      await page.evaluate((zoom) => {
        document.documentElement.style.fontSize = zoom ? "200%" : "100%";
      }, sample.zoom);
      expect(
        await page.locator(".learn-reading-measure").evaluate((e) => e.scrollWidth - e.clientWidth),
      ).toBeLessThanOrEqual(1);
      const refs = page.locator(".learn-umrah-references");
      await page.locator(".learn-source-notes-slot button").click();
      await expect(refs.locator("a").first()).toHaveAttribute("href", expect.stringContaining(`#page=${sample.page}`));
      if (await refs.locator("summary").count()) await refs.locator("summary").click();
      expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations).toEqual([]);
      await page.keyboard.press("Escape");
      expect((await new AxeBuilder({ page }).include(".learn-reading-measure").analyze()).violations).toEqual([]);
      await page.screenshot({
        path: info.outputPath(`umrah-${lang}-${sample.page}-${sample.width}.png`),
        fullPage: false,
      });
      if (sample.page !== 117) {
        const diagram = content.locator("[data-diagram]");
        await expect(diagram).toHaveCount(1);
        await diagram.scrollIntoViewIfNeeded();
        await page.screenshot({ path: info.outputPath(`umrah-${lang}-${sample.page}-diagram.png`), fullPage: false });
      }
    }
  });

  test(`@cross-browser Umrah ${lang} search, section navigation, bookmark and offline position work`, async ({
    page: initialPage,
    baseURL,
  }, info) => {
    let page = initialPage;
    // Keep antivirus-injected remote scripts out of this isolated offline origin.
    // All application scripts and the actual service worker still execute.
    const origin = await startOutageOrigin(baseURL!, { localScriptsOnly: true });
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${origin.url}/#/learn/dalil-al-mutamir-full/p-35?lang=${lang}`, {
        waitUntil: "domcontentloaded",
      });
      await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", lang);
      await page.getByRole("button", { name: "Contents & search", exact: true }).click();
      await page
        .getByRole("dialog")
        .getByRole("searchbox")
        .fill(lang === "ar" ? "الصفا" : "Safa");
      await page.getByRole("dialog").locator('a[href*="/p-43"]').first().click();
      await expect(page).toHaveURL(/\/p-43/u);
      await page.getByRole("button", { name: "Bookmark this section", exact: true }).click();
      await page.getByRole("button", { name: "Contents & search", exact: true }).click();
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("searchbox").fill(lang === "ar" ? "الصفا" : "Safa");
      await expect(dialog.getByRole("link").first()).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
      await expect(page.getByRole("button", { name: "Remove this bookmark", exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await page.evaluate(async () => navigator.serviceWorker.ready);
      // A fresh client proves reopening from saved bytes and avoids Firefox's
      // first uncontrolled-client reload race during worker installation.
      const context = page.context();
      const reopenUrl = page.url();
      await page.close();
      await origin.stop();
      await expect(fetch(origin.url)).rejects.toThrow();
      page = await context.newPage();
      const reopened = await page.goto(reopenUrl, { waitUntil: "domcontentloaded" });
      expect(reopened?.fromServiceWorker()).toBe(true);
      await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
      await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", lang);
      await expect(page.getByRole("button", { name: "Remove this bookmark", exact: true })).toBeVisible();
      await page.locator(".learn-source-notes-slot button").click();
      await expect(page.locator('[data-umrah-references="43"]')).toBeAttached();
      await page.keyboard.press("Escape");
      const identity = lang === "ar" ? "dalil-al-mutamir-full" : "dalil-al-mutamir-full:en";
      const state = await page.evaluate((id) => JSON.parse(localStorage.getItem("azkar.learning.v1")!)[id], identity);
      expect(state.position.unitId).toBe("p-43");
      expect(state.bookmarks).toContain("p-43");
      await page.screenshot({ path: info.outputPath(`umrah-${lang}-offline.png`), fullPage: false });
    } finally {
      await origin.stop();
    }
  });
}
