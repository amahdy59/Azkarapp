import { test, expect } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { t } from "../src/app/i18n";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";
import { sharingStep, sharingContent } from "./helpers/sharing";

for (const language of ["ar", "en"] as const) {
  for (const { key, height } of [
    { key: "story", height: 1920 },
    { key: "portrait", height: 1350 },
    { key: "square", height: 1080 },
  ] as const) {
    test(`full-bleed sharing preserves readable ${key} text and destination geometry in ${language} @cross-browser`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width: language === "ar" ? 390 : 1280, height: 900 });
      await fixtureReminderCatalogue(page);
      await page.clock.setFixedTime(new Date("2026-10-23T14:00:00+03:00"));
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "midnight", reduceMotion: true },
            profile: { isGuest: true },
          }),
        );
        const draws: {
          text: string;
          color: string;
          font: string;
          x: number;
          y: number;
          width: number;
          left: number;
          right: number;
          bottom: number;
          height: number;
        }[] = [];
        Object.assign(window, { sharingDraws: draws });
        const original = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
          if (this.canvas.width === 1080 && this.canvas.height >= 1080) {
            const metrics = this.measureText(text);
            draws.push({
              text,
              color: String(this.fillStyle),
              font: this.font,
              x,
              y,
              width: metrics.width,
              left: x - metrics.actualBoundingBoxLeft,
              right: x + metrics.actualBoundingBoxRight,
              bottom: y + metrics.actualBoundingBoxDescent,
              height: this.canvas.height,
            });
          }
          if (maxWidth === undefined) original.call(this, text, x, y);
          else original.call(this, text, x, y, maxWidth);
        };
      }, language);
      await page.goto("/#/home");
      const opener = page.getByTestId("daily-evidence-share");
      await opener.focus();
      await page.keyboard.press("Enter");
      const modal = page.getByTestId("collection-share-modal");
      const image = modal.getByTestId("sharing-preview").getByRole("img");
      await expect(image).toBeVisible();
      await expect
        .poll(() =>
          image.evaluate((node) => [(node as HTMLImageElement).naturalWidth, (node as HTMLImageElement).naturalHeight]),
        )
        .toEqual([1080, 1350]);
      await sharingContent(modal);
      const translation = modal.getByRole("checkbox", { name: t(language, "shareStudio.meaning"), exact: true });
      await translation.focus();
      await page.keyboard.press("Space");
      await expect(translation).toBeChecked();
      await sharingStep(modal, "design");
      if (language === "ar")
        await modal.getByRole("button", { name: t(language, "shareStudio.emerald"), exact: true }).click();
      const format = modal.getByRole("combobox", { name: t(language, "shareStudio.format"), exact: true });
      await expect(format).toContainText(t(language, "shareStudio.portrait"));

      if (key !== "portrait") {
        await format.focus();
        await page.keyboard.press("Enter");
        await page.getByRole("listbox").waitFor();
        const targetOption = page.getByRole("option", { name: t(language, `shareStudio.${key}`), exact: true });
        const options = page.getByRole("listbox").locator('[role="option"]:not([aria-disabled="true"])');
        await page.keyboard.press("Home");
        await expect(options.first()).toHaveAttribute("data-highlighted", "");
        const targetIndex = await options.evaluateAll(
          (nodes, name) => nodes.findIndex((node) => node.getAttribute("aria-label") === name),
          t(language, `shareStudio.${key}`),
        );
        expect(targetIndex).toBeGreaterThanOrEqual(0);
        for (let step = 1; step <= targetIndex; step++) {
          await page.keyboard.press("ArrowDown");
          await expect(options.nth(step)).toHaveAttribute("data-highlighted", "");
        }
        await expect(targetOption).toHaveAttribute("data-highlighted", "");
        await page.keyboard.press("Enter");
        await expect(format).toContainText(t(language, `shareStudio.${key}`));
      }
      await expect.poll(() => image.evaluate((node) => (node as HTMLImageElement).naturalHeight)).toBe(height);
      await sharingStep(modal, "share");
      await expect(modal.getByRole("button", { name: t(language, "shareStudio.save"), exact: true })).toBeEnabled();
      const captureExport = async (suffix = "") => {
        const encoded = await image.evaluate(async (node) => {
          const picture = node as HTMLImageElement;
          await picture.decode();
          const canvas = document.createElement("canvas");
          canvas.width = picture.naturalWidth;
          canvas.height = picture.naturalHeight;
          canvas.getContext("2d")!.drawImage(picture, 0, 0);
          return canvas.toDataURL("image/png").split(",")[1]!;
        });
        await writeFile(testInfo.outputPath(`export-${language}-${key}${suffix}.png`), Buffer.from(encoded, "base64"));
      };
      await captureExport();
      await page.screenshot({ path: testInfo.outputPath(`studio-${language}-${key}.png`) });
      if (key === "story") {
        const next = modal.getByRole("button", { name: t(language, "shareStoryPack.nextPage"), exact: true });
        for (let part = 2; (await next.count()) > 0 && (await next.isEnabled()); part++) {
          const previous = await image.getAttribute("src");
          await next.click();
          await expect(image).not.toHaveAttribute("src", previous!);
          await captureExport(`-part-${part}`);
        }
      }
      const draws = await page.evaluate(
        () =>
          (
            window as unknown as {
              sharingDraws: {
                text: string;
                color: string;
                font: string;
                y: number;
                width: number;
                left: number;
                right: number;
                bottom: number;
                height: number;
              }[];
            }
          ).sharingDraws,
      );
      const english = draws.filter(
        (draw) =>
          draw.height === height &&
          ["#f8f4e9", "#24372f"].includes(draw.color) &&
          /[A-Za-z]{4}/u.test(draw.text) &&
          !/wa-zaker|Card |Source|translation|Continued|Continues|Part /u.test(draw.text),
      );
      expect(english.length).toBeGreaterThan(0);
      for (const draw of english) {
        expect(Number(draw.font.match(/(\d+)px/u)?.[1])).toBeGreaterThanOrEqual(48);
        expect(draw.left).toBeGreaterThanOrEqual(60);
        expect(draw.right).toBeLessThanOrEqual(1020);
      }
      const footer = draws.filter((draw) => draw.height === height && draw.text === "wa-zaker.com");
      expect(footer.length).toBeGreaterThan(0);
      if (key === "story") expect(footer.every((draw) => draw.bottom <= 1720)).toBe(true);
      await page.keyboard.press("Escape");
      await expect(opener).toBeFocused();
    });
  }
}

for (const language of ["ar", "en"] as const) {
  test(`sharing destination picker stays usable at 320px and 200% text in ${language} @cross-browser`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await fixtureReminderCatalogue(page);
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "midnight", reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.goto("/#/home");
    await page.getByTestId("daily-evidence-share").click();
    const modal = page.getByTestId("collection-share-modal");
    await sharingStep(modal, "design");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    const format = modal.getByRole("combobox", { name: t(language, "shareStudio.format"), exact: true });
    await format.scrollIntoViewIfNeeded();
    expect(await modal.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await expect(modal.getByTestId("share-format-platforms")).toBeVisible();
    await format.click();
    const list = page.getByRole("listbox");
    await expect(list).toBeVisible();
    const bounds = (await list.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(321);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(901);
    await page.screenshot({ path: testInfo.outputPath(`picker-${language}-320-200.png`) });
    await page.keyboard.press("Escape");
    await expect(format).toBeFocused();
    await page.screenshot({ path: testInfo.outputPath(`studio-${language}-320-200.png`) });
  });
}
