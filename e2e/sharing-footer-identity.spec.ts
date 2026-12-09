import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { t } from "../src/app/i18n";
import { sharingStep } from "./helpers/sharing";

for (const language of ["ar", "en"] as const) {
  test(`footer symbol and app name stay grouped in ${language} @cross-browser`, async ({ page }, info) => {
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
      type Row = { text: string; left: number; right: number; top: number; bottom: number };
      const canvasInk = new WeakMap<HTMLCanvasElement, Row[]>();
      const blobInk = new WeakMap<Blob, Row[]>();
      Object.assign(window, { footerIdentityInk: {} });
      CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
        if (this.canvas.width === 1080) {
          const metrics = this.measureText(text),
            matrix = this.getTransform();
          const left = matrix.transformPoint(
            new DOMPoint(x - metrics.actualBoundingBoxLeft, y - metrics.actualBoundingBoxAscent),
          );
          const right = matrix.transformPoint(
            new DOMPoint(x + metrics.actualBoundingBoxRight, y + metrics.actualBoundingBoxDescent),
          );
          const rows = canvasInk.get(this.canvas) ?? [];
          rows.push({ text, left: left.x, right: right.x, top: left.y, bottom: right.y });
          canvasInk.set(this.canvas, rows);
        }
        if (maxWidth === undefined) originalText.call(this, text, x, y);
        else originalText.call(this, text, x, y, maxWidth);
      };
      HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
        const ink = canvasInk.get(this);
        originalBlob.call(
          this,
          (blob) => {
            if (blob && ink) blobInk.set(blob, ink);
            callback(blob);
          },
          ...args,
        );
      };
      URL.createObjectURL = function (blob) {
        const url = originalUrl.call(this, blob);
        if (blob instanceof Blob && blobInk.has(blob))
          (window as unknown as { footerIdentityInk: Record<string, Row[]> }).footerIdentityInk[url] =
            blobInk.get(blob)!;
        return url;
      };
    }, language);
    await page.goto("/#/quran/42");
    await page
      .getByRole("button", { name: language === "ar" ? "فتح إجراءات الآية ٢٥٥" : "Open actions for ayah 255" })
      .click({ button: "right" });
    await page.getByRole("button", { name: t(language, "reader.shareAyahImageLabel"), exact: true }).click();
    const studio = page.getByTestId("ayah-share-studio");
    const preview = studio.getByTestId("sharing-preview").getByRole("img");
    const directory = path.resolve("docs/agent/evidence/sharing-table-2026-12-06/identity", info.project.name);
    await mkdir(directory, { recursive: true });
    for (const appearance of ["emerald", "midnight", "ivory"] as const) {
      await sharingStep(studio, "design");
      await studio.getByRole("button", { name: t(language, `shareStudio.${appearance}`), exact: true }).click();
      await sharingStep(studio, "share");
      await expect(
        studio.getByRole("button", { name: t(language, "reader.ayahCardDownload"), exact: true }),
      ).toBeEnabled();
      const result = await preview.evaluate(async (node) => {
        const image = node as HTMLImageElement;
        await image.decode();
        const ink = (
          window as unknown as {
            footerIdentityInk: Record<
              string,
              { text: string; left: number; right: number; top: number; bottom: number }[]
            >;
          }
        ).footerIdentityInk[image.src];
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext("2d")!.drawImage(image, 0, 0);
        return { ink, png: canvas.toDataURL("image/png").split(",")[1]! };
      });
      if (!result.ink) throw new Error("Missing measured preview ink.");
      const wordmarks = result.ink.filter((row) => row.text === "وَذَكِّرْ");
      expect(wordmarks).toHaveLength(2);
      const mark = wordmarks[1]!;
      const site = result.ink.find((row) => row.text === "wa-zaker.com")!;
      const headline = result.ink.find((row) => row.text === t(language, "shareStudio.appDownloadTitle"))!;
      expect(mark.top).toBeGreaterThan(site.top - 100);
      expect(mark.bottom - mark.top).toBeLessThan(45);
      if (language === "ar") expect(mark.right + 16).toBeLessThanOrEqual(headline.left);
      else expect(headline.right + 16).toBeLessThanOrEqual(mark.left);
      await writeFile(path.join(directory, `${appearance}-${language}.png`), Buffer.from(result.png, "base64"));
    }
  });
}
