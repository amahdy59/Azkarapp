import { expect, test } from "@playwright/test";
import catalogue from "../src/app/learning/catalogue.json" with { type: "json" };
import { learningT } from "../src/app/i18n/learning";
import { learningDownloadT } from "../src/app/i18n/learningDownloads";
import { startOutageOrigin } from "./helpers/outage-origin";

const book = catalogue.find((entry) => entry.id === "al-mukhtar" && entry.language === "ar")!;
const image = book.images[0]!;

for (const language of ["ar", "en"] as const) {
  test(`book recovery retains files across cancel, quota failure and offline restart in ${language} @cross-browser`, async ({
    page,
    baseURL,
  }, info) => {
    const origin = await startOutageOrigin(baseURL!);
    try {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        if (!localStorage.getItem("azkarapp.state.v1"))
          localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language, reduceMotion: true } }));
        if (!localStorage.getItem("azkar.learning.v1"))
          localStorage.setItem(
            "azkar.learning.v1",
            JSON.stringify({ "al-mukhtar": { bookmarks: ["p-14"], position: { unitId: "p-14", offset: 0 } } }),
          );
      }, language);
      let packRequests = 0;
      page.on("request", (request) => {
        if (request.url().endsWith(book.pack.path)) packRequests++;
      });
      let finishImage: ((allow: boolean) => void) | undefined;
      let allowImages = false;
      await page.route(`**/__learning-assets__/${image.path}`, async (route) => {
        if (allowImages) return route.continue();
        const allow = await new Promise<boolean>((resolve) => {
          finishImage = resolve;
        });
        if (allow) await route.continue();
        else await route.abort();
      });
      await page.goto(`${origin.url}/#/learn`);
      await page.locator("html").evaluate((node) => {
        node.style.fontSize = "200%";
      });
      const card = page
        .getByRole("article")
        .filter({ has: page.getByRole("heading", { name: learningT(language, "mukhtarTitle"), exact: true }) });
      await card.getByRole("button", { name: new RegExp(`^${learningT(language, "bookDetails")}`) }).click();
      await page
        .getByRole("dialog")
        .getByRole("button", { name: learningT(language, "saveOffline"), exact: true })
        .click();
      await expect.poll(() => Boolean(finishImage)).toBe(true);
      // The document-owned job survives leaving the catalogue for Settings.
      await page.evaluate(() => {
        location.hash = "#/settings/downloads";
      });
      const books = page
        .locator("details")
        .filter({ has: page.locator("summary").filter({ hasText: new RegExp(`^${learningT(language, "books")}$`) }) });
      await books.locator("summary").click();
      const download = books.getByRole("region", { name: learningT(language, "mukhtarTitle"), exact: true });
      await expect(download.getByRole("progressbar")).toHaveAttribute("value", "1");
      await download.getByRole("button", { name: learningT(language, "cancel"), exact: true }).click();
      await expect(download.getByText(learningT(language, "downloadCancelled"), { exact: true })).toBeVisible();
      finishImage!(false);
      finishImage = undefined;
      await expect(
        download.getByRole("button", { name: learningDownloadT(language, "resumeDownload"), exact: true }),
      ).toBeEnabled();
      // Fail only the image write; the previously verified text must survive.
      await page.evaluate((imagePath) => {
        const put = Cache.prototype.put;
        Cache.prototype.put = function (request, response) {
          const url = typeof request === "string" ? request : request instanceof URL ? request.href : request.url;
          if (url.endsWith(imagePath)) {
            Cache.prototype.put = put;
            return Promise.reject(new DOMException("Storage full", "QuotaExceededError"));
          }
          return put.call(this, request, response);
        };
      }, image.path);
      await download.getByRole("button", { name: learningDownloadT(language, "resumeDownload"), exact: true }).click();
      await expect.poll(() => Boolean(finishImage)).toBe(true);
      finishImage!(true);
      finishImage = undefined;
      await expect(download.getByRole("alert")).toHaveText(learningDownloadT(language, "downloadStorageFailed"));
      await download.getByRole("alert").scrollIntoViewIfNeeded();
      expect(await download.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      await page.screenshot({ path: info.outputPath(`book-storage-failure-${language}.png`), fullPage: true });
      await page.reload();
      await books.locator("summary").click();
      const resume = download.getByRole("button", { name: learningDownloadT(language, "resumeDownload"), exact: true });
      await expect(resume).toBeEnabled();
      await page.evaluate((remainingBytes) => {
        // Some WebKit hosts omit StorageManager entirely. Supply the same
        // constrained estimate in the fixture while retaining real Cache API writes.
        if (!navigator.storage) Object.defineProperty(navigator, "storage", { configurable: true, value: {} });
        Object.defineProperty(navigator.storage, "estimate", {
          configurable: true,
          value: async () => ({ quota: Math.ceil(remainingBytes * 1.15) + 1, usage: 0 }),
        });
      }, image.bytes);
      // A controlling worker can serve this request without Page.route seeing it.
      // Release network interception and verify the completed cache result instead.
      allowImages = true;
      await resume.click();
      await expect(download.getByText(learningT(language, "savedOffline"), { exact: true })).toBeVisible();
      expect(packRequests).toBe(1);
      await page.goto(`${origin.url}/#/learn/al-mukhtar/p-14`);
      await expect(page.getByTestId("learning-content")).toBeVisible();
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await page.reload();
      await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
      await expect(page.getByTestId("learning-content")).toBeVisible();
      await origin.stop();
      await expect(fetch(origin.url)).rejects.toThrow();
      const reopened = await page.reload();
      expect(reopened?.status()).toBe(200);
      expect(reopened?.fromServiceWorker()).toBe(true);
      await expect(page.getByTestId("learning-content")).toBeVisible();
      expect(
        await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!)["al-mukhtar"].bookmarks),
      ).toContain("p-14");
    } finally {
      await origin.stop();
    }
  });
}
