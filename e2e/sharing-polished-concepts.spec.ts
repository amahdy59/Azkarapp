import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { t } from "../src/app/i18n";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";
import { sharingStep } from "./helpers/sharing";

for (const language of ["ar", "en"] as const) {
  test(`approved polished card family preserves measured exports and responsive controls in ${language} @cross-browser`, async ({
    page,
  }, info) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1280, height: 900 });
    await fixtureReminderCatalogue(page);
    await page.clock.setFixedTime(new Date("2026-10-23T14:00:00+03:00"));
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, reduceMotion: true }, profile: { isGuest: true } }),
      );
      const ink = new WeakMap<
        HTMLCanvasElement,
        { text: string; left: number; right: number; top: number; bottom: number; size: number }[]
      >();
      const originalText = CanvasRenderingContext2D.prototype.fillText;
      const originalBlob = HTMLCanvasElement.prototype.toBlob;
      CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
        if (this.canvas.width === 1080) {
          const metrics = this.measureText(text);
          const transform = this.getTransform();
          const left = transform.transformPoint(
            new DOMPoint(x - metrics.actualBoundingBoxLeft, y - metrics.actualBoundingBoxAscent),
          );
          const right = transform.transformPoint(
            new DOMPoint(x + metrics.actualBoundingBoxRight, y + metrics.actualBoundingBoxDescent),
          );
          const rows = ink.get(this.canvas) ?? [];
          rows.push({
            text,
            left: left.x,
            right: right.x,
            top: left.y,
            bottom: right.y,
            size: Number(this.font.match(/(\d+)px/u)?.[1] ?? 0),
          });
          ink.set(this.canvas, rows);
        }
        if (maxWidth === undefined) originalText.call(this, text, x, y);
        else originalText.call(this, text, x, y, maxWidth);
      };
      HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
        if (this.width === 1080 && ink.has(this)) Object.assign(window, { polishedExportInk: ink.get(this) });
        originalBlob.call(this, callback, ...args);
      };
    }, language);
    await page.goto("/#/home");
    const evidence = page.getByTestId("home-daily-evidence");
    await expect(evidence.getByTestId("daily-evidence-refresh")).toBeVisible();
    for (let attempt = 0; attempt < 50; attempt++) {
      const source = (await evidence.getByTestId("daily-evidence-source").getAttribute("href")) ?? "";
      if (/quran.com\/30\/17/u.test(source)) break;
      const previous = source;
      await evidence.getByTestId("daily-evidence-refresh").click();
      await expect(evidence.getByTestId("daily-evidence-source")).not.toHaveAttribute("href", previous);
    }
    await expect(evidence.getByTestId("daily-evidence-source")).toHaveAttribute("href", /quran.com\/30\/17/u);
    await evidence.getByTestId("daily-evidence-share").click();
    const modal = page.getByTestId("collection-share-modal");
    const directory = path.resolve("docs/agent/evidence/sharing-polished-2026-12-06", info.project.name);
    await mkdir(directory, { recursive: true });
    await sharingStep(modal, "design");
    await modal.getByRole("combobox", { name: t(language, "shareStudio.format"), exact: true }).click();
    await page.getByRole("option", { name: t(language, "shareStudio.portrait"), exact: true }).click();
    for (const [appearance, design] of [
      ["emerald", "classic"],
      ["ivory", "editorial"],
      ["emerald", "signature"],
      ["midnight", "signature"],
    ] as const) {
      await sharingStep(modal, "design");
      await modal.getByRole("button", { name: t(language, `shareStudio.${appearance}`), exact: true }).click();
      const style = modal
        .getByTestId("sharing-frame-style")
        .getByRole("button", { name: t(language, `shareStudio.${design}Design`), exact: true });
      await style.scrollIntoViewIfNeeded();
      await style.click();
      await expect(style).toHaveAttribute("aria-pressed", "true");
      await sharingStep(modal, "share");
      const save = modal.getByRole("button", { name: t(language, "shareStudio.save"), exact: true });
      await expect(save).toBeEnabled();
      const preview = modal.getByTestId("sharing-preview").getByRole("img");
      await expect(preview).toBeVisible();
      const pixels = await preview.evaluate(async (node) => {
        const img = node as HTMLImageElement;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext("2d")!.drawImage(img, 0, 0);
        return canvas.toDataURL("image/png").split(",")[1]!;
      });
      await writeFile(path.join(directory, `${appearance}-${design}-${language}.png`), Buffer.from(pixels, "base64"));
      const ink = await page.evaluate(
        () =>
          (
            window as unknown as {
              polishedExportInk: {
                text: string;
                left: number;
                right: number;
                top: number;
                bottom: number;
                size: number;
              }[];
            }
          ).polishedExportInk,
      );
      const reading = ink.filter((row) => row.size >= 48);
      expect(reading.length).toBeGreaterThan(0);
      for (const row of reading) {
        expect(row.left).toBeGreaterThanOrEqual(102);
        expect(row.right).toBeLessThanOrEqual(978);
        expect(row.top).toBeGreaterThan(200);
        expect(row.bottom).toBeLessThan(1000);
      }
      await writeFile(
        path.join(directory, `${appearance}-${design}-${language}-ink.json`),
        JSON.stringify(ink, null, 2) + "\n",
      );
    }
    for (const width of [390, 834, 1280, 320]) {
      await page.setViewportSize({ width, height: 900 });
      if (width === 320)
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "200%";
        });
      await sharingStep(modal, "design");
      const headerTitle = modal.locator(".sharing-dialog-header p").first();
      const closeButton = modal.getByTestId("modal-close-button");
      const titleBox = (await headerTitle.boundingBox())!;
      const closeBox = (await closeButton.boundingBox())!;
      const overlapX =
        Math.min(titleBox.x + titleBox.width, closeBox.x + closeBox.width) - Math.max(titleBox.x, closeBox.x);
      const overlapY =
        Math.min(titleBox.y + titleBox.height, closeBox.y + closeBox.height) - Math.max(titleBox.y, closeBox.y);
      expect(overlapX <= 0 || overlapY <= 0).toBe(true);
      for (const button of await modal.getByTestId("sharing-frame-style").getByRole("button").all()) {
        await button.scrollIntoViewIfNeeded();
        const box = (await button.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(await button.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
        if (width >= 390) {
          const lines = await button.evaluate((node) => {
            const label = node.querySelector("span[dir='auto']") as HTMLElement | null;
            if (!label) return 1;
            const style = getComputedStyle(label);
            const lh = parseFloat(style.lineHeight) || 20;
            return Math.round(label.getBoundingClientRect().height / lh);
          });
          expect(lines).toBe(1);
        }
      }
      expect(await modal.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      await page.screenshot({ path: path.join(directory, `controls-${language}-${width}.png`) });
    }
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="collection-share-modal"]').analyze()).violations,
    ).toEqual([]);
  });
}
