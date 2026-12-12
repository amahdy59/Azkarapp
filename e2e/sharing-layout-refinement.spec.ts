import { test, expect } from "@playwright/test";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { t } from "../src/app/i18n";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";
import { sharingContent, sharingStep, sharingScope } from "./helpers/sharing";
import { SHARE_CARD, shareFooterBox, shareFooterAnchor } from "../src/app/share/shareCardLayout";

for (const language of ["ar", "en"] as const) {
  for (const appearance of ["ivory", "emerald", "midnight"] as const) {
    test(`share layout captures ${appearance} ${language} @cross-browser`, async ({ page }, info) => {
      await page.setViewportSize({ width: 390, height: 900 });
      await fixtureReminderCatalogue(page);
      await page.clock.setFixedTime(new Date("2026-10-23T14:00:00+03:00"));
      await page.addInitScript(
        ({ language, label }) => {
          const bodyDraws: {
            left: number;
            right: number;
            bottom: number;
            direction: string;
            font: string;
            headingGap?: number;
          }[] = [];
          let heading: { canvas: HTMLCanvasElement; bottom: number } | undefined;
          const brandCenters: number[] = [];
          Object.assign(window, { shareLayoutBodyDraws: bodyDraws, shareLayoutBrandCenters: brandCenters });
          const original = CanvasRenderingContext2D.prototype.fillText;
          CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
            if (
              this.canvas.width === 1080 &&
              (text === "وَذَكِّرْ" || text === "wa-zaker") &&
              !this.font.includes("26px")
            ) {
              const ink = this.measureText(text);
              brandCenters.push(
                this.getTransform().transformPoint(
                  new DOMPoint(x + (ink.actualBoundingBoxRight - ink.actualBoundingBoxLeft) / 2, y),
                ).x,
              );
            }
            if (this.canvas.width === 1080 && text === label) {
              heading = { canvas: this.canvas, bottom: y + this.measureText(text).actualBoundingBoxDescent };
            }
            if (this.canvas.width === 1080 && Number(this.font.match(/(\d+)px/u)?.[1] ?? 0) >= 40) {
              const bounds = this.measureText(text);
              const headingGap =
                heading?.canvas === this.canvas ? y - bounds.actualBoundingBoxAscent - heading.bottom : undefined;
              if (headingGap !== undefined) heading = undefined;
              bodyDraws.push({
                left: x - bounds.actualBoundingBoxLeft,
                right: x + bounds.actualBoundingBoxRight,
                bottom: y + bounds.actualBoundingBoxDescent,
                direction: this.direction,
                font: this.font,
                ...(headingGap === undefined ? {} : { headingGap }),
              });
            }
            if (maxWidth === undefined) original.call(this, text, x, y);
            else original.call(this, text, x, y, maxWidth);
          };
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, themeMode: "midnight", reduceMotion: true },
              profile: { isGuest: true },
            }),
          );
        },
        { language, label: t(language, "shareStudio.englishTranslationHeading") },
      );
      await page.goto("/#/home");
      await page.getByTestId("daily-evidence-share").click();
      const modal = page.getByTestId("collection-share-modal");
      // Preview generation can resize the scrollable dialog as the image arrives.
      await expect(modal.getByTestId("sharing-preview").getByRole("img")).toBeVisible();
      await expect(modal.getByRole("button", { name: t(language, "shareStudio.save"), exact: true })).toBeEnabled();
      await sharingContent(modal);
      await modal.getByRole("checkbox", { name: t(language, "shareStudio.meaning"), exact: true }).check();
      await sharingStep(modal, "design");
      await modal.getByRole("button", { name: t(language, `shareStudio.${appearance}`), exact: true }).click();
      await sharingStep(modal, "share");
      if (await modal.getByRole("combobox", { name: /^(Cards to share|البطاقات المراد مشاركتها)$/u }).count())
        await sharingScope(modal, "current");
      const image = modal.getByTestId("sharing-preview").getByRole("img");
      await expect(image).toBeVisible();
      await expect(modal.getByRole("button", { name: t(language, "shareStudio.save"), exact: true })).toBeEnabled();
      const pixels = await image.evaluate(async (node) => {
        const img = node as HTMLImageElement;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext("2d")!.drawImage(img, 0, 0);
        return canvas.toDataURL("image/png").split(",")[1]!;
      });
      const directory = info.outputPath(process.env.SHARE_CAPTURE_STAGE ?? "after");
      await mkdir(directory, { recursive: true });
      await writeFile(path.join(directory, `${appearance}-${language}.png`), Buffer.from(pixels, "base64"));
      await page.screenshot({ path: path.join(directory, `${appearance}-${language}-studio.png`) });
      const pending = page.waitForEvent("download");
      await modal.getByRole("button", { name: t(language, "shareStudio.save"), exact: true }).click();
      const download = await pending;
      const downloaded = info.outputPath(`${appearance}-${language}-download.png`);
      await download.saveAs(downloaded);
      // PNG bytes may use different compression; compare decoded pixels instead.
      const encoded = (await readFile(downloaded)).toString("base64");
      const parity = await image.evaluate(async (node, encoded) => {
        const original = node as HTMLImageElement;
        const downloaded = new Image();
        downloaded.src = `data:image/png;base64,${encoded}`;
        await downloaded.decode();
        if (downloaded.naturalWidth !== original.naturalWidth || downloaded.naturalHeight !== original.naturalHeight)
          return false;
        const canvas = document.createElement("canvas");
        canvas.width = original.naturalWidth;
        canvas.height = original.naturalHeight;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(original, 0, 0);
        const first = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(downloaded, 0, 0);
        return ctx.getImageData(0, 0, canvas.width, canvas.height).data.every((value, index) => value === first[index]);
      }, encoded);
      expect(parity).toBe(true);
      const bounds = await page.evaluate(
        () =>
          (
            window as unknown as {
              shareLayoutBodyDraws: {
                left: number;
                right: number;
                bottom: number;
                direction: string;
                font: string;
                headingGap?: number;
              }[];
            }
          ).shareLayoutBodyDraws,
      );
      expect(bounds.length).toBeGreaterThan(0);
      const brandCenters = await page.evaluate(
        () => (window as unknown as { shareLayoutBrandCenters: number[] }).shareLayoutBrandCenters,
      );
      expect(brandCenters.length).toBeGreaterThanOrEqual(2);
      for (const center of brandCenters) expect(center).toBeCloseTo(540, 1);
      const headingGaps = bounds.flatMap((draw) => (draw.headingGap === undefined ? [] : [draw.headingGap]));
      expect(headingGaps.length).toBeGreaterThan(0);
      expect(Math.min(...headingGaps)).toBeGreaterThanOrEqual(16);
      const activeHeight = await image.evaluate((node) => (node as HTMLImageElement).naturalHeight);
      const activeFormat = activeHeight === 1350 ? "portrait" : "story";
      for (const draw of bounds) {
        expect(draw.left).toBeGreaterThanOrEqual(102);
        expect(draw.right).toBeLessThanOrEqual(978);
        expect(draw.bottom).toBeLessThanOrEqual(
          shareFooterBox(shareFooterAnchor(activeFormat, activeHeight)).y - SHARE_CARD.footerClearance,
        );
        if (/qcf|Amiri/u.test(draw.font)) expect(draw.direction).toBe("rtl");
      }
      await writeFile(
        path.join(directory, `${appearance}-${language}-geometry.json`),
        JSON.stringify(bounds, null, 2) + "\n",
      );
      const previousQrImage = await image.getAttribute("src");
      await sharingContent(modal);
      await modal.getByRole("checkbox", { name: t(language, "shareStudio.qr"), exact: true }).check();
      await sharingStep(modal, "share");
      await expect(modal.getByRole("button", { name: t(language, "shareStudio.save"), exact: true })).toBeEnabled();
      await expect(image).not.toHaveAttribute("src", previousQrImage!);
      const readingQr = await image.evaluate(async (node) => {
        const img = node as HTMLImageElement;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext("2d")!.drawImage(img, 0, 0);
        return canvas.toDataURL("image/png").split(",")[1]!;
      });
      await writeFile(
        path.join(directory, `${appearance}-${language}-reading-qr.png`),
        Buffer.from(readingQr, "base64"),
      );
    });
  }
}
