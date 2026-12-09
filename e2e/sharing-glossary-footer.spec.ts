import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { t } from "../src/app/i18n";
import { sharingStep } from "./helpers/sharing";

for (const language of ["ar", "en"] as const) {
  for (const appearance of ["ivory", "emerald", "midnight"] as const) {
    test(`approved ${appearance} glossary table and compact branded footer in ${language} @cross-browser`, async ({
      page,
    }, info) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width: 390, height: 900 });
      await page.route("https://verses.quran.foundation/**", (route) => route.abort());
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({ settings: { language, reduceMotion: true }, profile: { isGuest: true } }),
        );
        const originalText = CanvasRenderingContext2D.prototype.fillText;
        const originalBlob = HTMLCanvasElement.prototype.toBlob;
        const originalUrl = URL.createObjectURL;
        const ink = new WeakMap<
          HTMLCanvasElement,
          { text: string; top: number; bottom: number; left: number; right: number }[]
        >();
        const blobInk = new WeakMap<
          Blob,
          { text: string; top: number; bottom: number; left: number; right: number }[]
        >();
        CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
          if (this.canvas.width === 1080) {
            const bounds = this.measureText(text);
            const transform = this.getTransform();
            const start = transform.transformPoint(
              new DOMPoint(x - bounds.actualBoundingBoxLeft, y - bounds.actualBoundingBoxAscent),
            );
            const end = transform.transformPoint(
              new DOMPoint(x + bounds.actualBoundingBoxRight, y + bounds.actualBoundingBoxDescent),
            );
            const rows = ink.get(this.canvas) ?? [];
            rows.push({ text, top: start.y, bottom: end.y, left: start.x, right: end.x });
            ink.set(this.canvas, rows);
          }
          if (maxWidth === undefined) originalText.call(this, text, x, y);
          else originalText.call(this, text, x, y, maxWidth);
        };
        Object.assign(window, { approvedGlossaryInk: {} });
        HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
          const rows = this.width === 1080 ? ink.get(this) : undefined;
          originalBlob.call(
            this,
            (blob) => {
              if (blob && rows) blobInk.set(blob, rows);
              callback(blob);
            },
            ...args,
          );
        };
        URL.createObjectURL = function (blob) {
          const url = originalUrl.call(this, blob);
          if (blob instanceof Blob && blobInk.has(blob))
            (window as unknown as { approvedGlossaryInk: Record<string, unknown> }).approvedGlossaryInk[url] =
              blobInk.get(blob);
          return url;
        };
      }, language);
      await page.goto("/#/quran/42");
      await page
        .getByRole("button", { name: language === "ar" ? "فتح إجراءات الآية ٢٥٥" : "Open actions for ayah 255" })
        .click({ button: "right" });
      await page.getByRole("button", { name: t(language, "reader.shareAyahImageLabel"), exact: true }).click();
      const studio = page.getByTestId("ayah-share-studio");
      await sharingStep(studio, "content");
      await studio.getByRole("checkbox", { name: t(language, "reader.ayahCardMeanings"), exact: true }).check();
      const directory = path.resolve("docs/agent/evidence/sharing-table-2026-12-06/verified", info.project.name);
      await mkdir(directory, { recursive: true });
      for (const format of ["portrait", "square"] as const) {
        await sharingStep(studio, "design");
        await studio.getByRole("button", { name: t(language, `shareStudio.${appearance}`), exact: true }).click();
        await studio.getByRole("combobox", { name: t(language, "shareStudio.format"), exact: true }).click();
        await page.getByRole("option", { name: t(language, `shareStudio.${format}`), exact: true }).click();
        await sharingStep(studio, "share");
        await expect(
          studio.getByRole("button", { name: t(language, "reader.ayahCardDownload"), exact: true }),
        ).toBeEnabled();
        const ink: { text: string; top: number; bottom: number; left: number; right: number }[][] = [];
        const preview = studio.getByTestId("sharing-preview").getByRole("img");
        const previous = studio.getByRole("button", { name: t(language, "common.previous"), exact: true });
        const next = studio.getByRole("button", { name: t(language, "common.next"), exact: true });
        while (await previous.isEnabled()) await previous.click();
        let index = 0;
        while (true) {
          const last = await next.isDisabled();
          const rows = await preview.evaluate(
            (node) =>
              (
                window as unknown as {
                  approvedGlossaryInk: Record<
                    string,
                    { text: string; top: number; bottom: number; left: number; right: number }[]
                  >;
                }
              ).approvedGlossaryInk[(node as HTMLImageElement).src],
          );
          expect(rows).toBeDefined();
          if (!rows) throw new Error("The displayed card must have measured export ink.");
          ink.push(rows);
          for (const row of rows) {
            expect(row.left, row.text).toBeGreaterThanOrEqual(95);
            expect(row.right, row.text).toBeLessThanOrEqual(985);
          }
          expect(rows.some((row) => row.text === "wa-zaker.com")).toBe(last);
          if (rows.some((row) => row.text === "الكلمة")) {
            expect(rows.some((row) => row.text === t("ar", "shareStudio.wordMeaningsSource"))).toBe(true);
            expect(rows.some((row) => row.text.includes("لطباعة المصحف الشريف"))).toBe(false);
          }
          if (last) {
            const site = rows.find((row) => row.text === "wa-zaker.com")!;
            const wordmark = rows.findLast((row) => row.text === "وَذَكِّرْ")!;
            expect(wordmark).toBeDefined();
            expect(wordmark.top).toBeGreaterThan(site.top - 100);
            expect(wordmark.bottom - wordmark.top).toBeLessThan(45);
            const headline = rows.find((row) => row.text === t(language, "shareStudio.appDownloadTitle"))!;
            if (language === "ar") expect(wordmark.right + 16).toBeLessThanOrEqual(headline.left);
            else expect(headline.right + 16).toBeLessThanOrEqual(wordmark.left);
            const store = rows.filter(
              (row) => row.top > site.top - 180 && /Google|Play|متاح|Available/u.test(row.text),
            );
            expect(store.length).toBeGreaterThan(0);
            expect(site.top - Math.max(...store.map((row) => row.bottom))).toBeGreaterThanOrEqual(11);
          }
          const png = await preview.evaluate(async (node) => {
            const image = node as HTMLImageElement;
            await image.decode();
            const canvas = document.createElement("canvas");
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            canvas.getContext("2d")!.drawImage(image, 0, 0);
            return canvas.toDataURL("image/png").split(",")[1]!;
          });
          await writeFile(
            path.join(directory, `${appearance}-${format}-${language}-${++index}${last ? "-final" : ""}.png`),
            Buffer.from(png, "base64"),
          );
          if (last) break;
          expect(index).toBeLessThan(20);
          await next.click();
        }
        expect(ink.some((rows) => rows.some((row) => row.text === "الكلمة"))).toBe(true);
        await writeFile(
          path.join(directory, `${appearance}-${format}-${language}-ink.json`),
          JSON.stringify(ink, null, 2) + "\n",
        );
      }
      await studio.locator("summary").click();
      await expect(studio.getByRole("table")).toBeVisible();
      await page.screenshot({ path: path.join(directory, `${appearance}-studio-${language}-390.png`) });
      await page.setViewportSize({ width: 320, height: 900 });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      await studio.getByRole("table").scrollIntoViewIfNeeded();
      expect(await studio.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      expect(await studio.getByRole("table").evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      for (const term of await studio.locator('th[scope="row"]').all()) {
        expect(
          await term.evaluate((node) => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return range.getClientRects().length;
          }),
        ).toBeLessThanOrEqual(2);
      }
      await page.screenshot({ path: path.join(directory, `${appearance}-studio-${language}-320-200.png`) });
      expect(
        (await new AxeBuilder({ page }).include('[data-testid="ayah-share-studio"]').analyze()).violations,
      ).toEqual([]);
    });
  }
}
