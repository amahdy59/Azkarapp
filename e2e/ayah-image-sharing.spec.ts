import { expectSharingStepGeometry, sharingStep } from "./helpers/sharing";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { t } from "../src/app/i18n";
import { mkdir, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

async function openStudio(page: Page, language: "ar" | "en") {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.route("https://verses.quran.foundation/**", (route) => route.abort());
  await page.addInitScript((language) => {
    // Native OS sheets need physical-device review; exercise explicit file-saving recovery here.
    Object.defineProperty(navigator, "canShare", { configurable: true, value: () => false });
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language, reduceMotion: true }, profile: { isGuest: true } }),
    );
  }, language);
  await page.goto("/#/quran/42");
  const trigger = page.locator('button[data-ayah-key="2:255"]').first();
  await expect(trigger).toBeVisible();
  await trigger.click({ button: "right" });
  const imageAction = page.getByRole("button", { name: t(language, "reader.shareAyahImageLabel"), exact: true });
  await imageAction.click();
  const studio = page.getByTestId("ayah-share-studio");
  return { trigger, imageAction, studio };
}

async function verifyFormatExports({
  page,
  studio,
  preview,
  language,
  formats,
  testInfo,
}: {
  page: Page;
  studio: ReturnType<Page["getByTestId"]>;
  preview: ReturnType<Page["getByRole"]>;
  language: "ar" | "en";
  formats: readonly ("story" | "square" | "portrait" | "tall")[];
  testInfo: Parameters<Parameters<typeof test>[2]>[1];
}) {
  for (const format of formats) {
    await sharingStep(studio, "design");
    await studio.getByRole("combobox", { name: t(language, "shareStudio.format"), exact: true }).click();
    const option = page.getByRole("option", { name: t(language, `shareStudio.${format}`), exact: true });
    await expect(option.getByTestId("share-format-platforms").locator(":scope > span")).toHaveCount(2);
    await option.click();
    await sharingStep(studio, "share");
    await expectSharingStepGeometry(studio);
    const save = studio.getByRole("button", { name: t(language, "reader.ayahCardDownload"), exact: true });
    await expect(save).toBeEnabled();
    await expect(preview).toHaveAttribute(
      "height",
      String({ story: 1920, portrait: 1350, square: 1080, tall: 2920 }[format]),
    );
    const previous = studio.getByRole("button", { name: t(language, "common.previous"), exact: true });
    while (await previous.isEnabled()) await previous.click();
    const downloadPromise = page.waitForEvent("download");
    await save.click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(`ayah-2-255-${format}-1.png`);
    await download.saveAs(testInfo.outputPath(`ayah-card-${language}-${format}-${testInfo.project.name}.png`));
    let part = 1;
    const next = studio.getByRole("button", { name: t(language, "common.next"), exact: true });
    while (await next.isEnabled()) {
      await next.click();
      part += 1;
      // Preview every continuation without triggering repeated OS download scans.
      await expect(preview).toBeVisible();
      if (language === "en" && format === "portrait" && part === 2) {
        const continuationDownload = page.waitForEvent("download");
        await save.click();
        await (await continuationDownload).saveAs(testInfo.outputPath("ayah-card-en-portrait-continuation-full.png"));
      }
      await preview.screenshot({
        path: testInfo.outputPath(`ayah-card-${language}-${format}-part-${part}-${testInfo.project.name}.png`),
      });
    }
    await preview.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: testInfo.outputPath(`ayah-studio-${language}-${format}-${testInfo.project.name}.png`),
    });
    expect(await studio.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  }
}

for (const language of ["ar", "en"] as const) {
  test(`continuation exports show the QR footer only on the final card in ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.addInitScript(() => {
      const original = CanvasRenderingContext2D.prototype.fillText;
      const originalToBlob = HTMLCanvasElement.prototype.toBlob;
      const originalUrl = URL.createObjectURL;
      const ink = new WeakMap<HTMLCanvasElement, { text: string; top: number; bottom: number; size: number }[]>();
      const blobInk = new WeakMap<Blob, { text: string; top: number; bottom: number; size: number }[]>();
      Object.assign(window, { continuationCardInks: {} });
      CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
        if (this.canvas.width === 1080) {
          const metrics = this.measureText(text);
          const transform = this.getTransform();
          const rows = ink.get(this.canvas) ?? [];
          rows.push({
            text,
            top: transform.transformPoint(new DOMPoint(x, y - metrics.actualBoundingBoxAscent)).y,
            bottom: transform.transformPoint(new DOMPoint(x, y + metrics.actualBoundingBoxDescent)).y,
            size: Number(this.font.match(/(\d+)px/u)?.[1] ?? 0),
          });
          ink.set(this.canvas, rows);
        }
        if (maxWidth === undefined) original.call(this, text, x, y);
        else original.call(this, text, x, y, maxWidth);
      };
      HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
        const rows = this.width === 1080 ? ink.get(this) : undefined;
        originalToBlob.call(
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
          (window as unknown as { continuationCardInks: Record<string, unknown> }).continuationCardInks[url] =
            blobInk.get(blob);
        return url;
      };
    });
    const { studio } = await openStudio(page, language);
    await sharingStep(studio, "content");
    await studio.getByRole("checkbox", { name: t(language, "reader.ayahCardTranslation"), exact: true }).check();
    await studio.getByRole("checkbox", { name: t(language, "reader.ayahCardMeanings"), exact: true }).check();
    await sharingStep(studio, "design");
    await studio.getByRole("combobox", { name: t(language, "shareStudio.format"), exact: true }).click();
    await page.getByRole("option", { name: t(language, "shareStudio.square"), exact: true }).click();
    await sharingStep(studio, "share");
    await expect(
      studio.getByRole("button", { name: t(language, "reader.ayahCardDownload"), exact: true }),
    ).toBeEnabled();
    const preview = studio.getByTestId("sharing-preview").getByRole("img");
    const next = studio.getByRole("button", { name: t(language, "common.next"), exact: true });
    await expect(next).toBeEnabled();
    const previous = studio.getByRole("button", { name: t(language, "common.previous"), exact: true });
    while (await previous.isEnabled()) await previous.click();
    const first = await preview.evaluate(
      (node) =>
        (
          window as unknown as {
            continuationCardInks: Record<string, { text: string; top: number; bottom: number; size: number }[]>;
          }
        ).continuationCardInks[(node as HTMLImageElement).src],
    );
    expect(first).toBeDefined();
    if (!first) throw new Error("The displayed continuation must have measured export ink.");
    const brand = first.find((row) => row.text === "wa-zaker")!;
    const title = first.find((row) => row.size === 36)!;
    const cue = first.find((row) => row.text === t(language, "shareStudio.continuedAfter"))!;
    const firstBody = first.find((row) => row.top > cue.top && row.size >= 30)!;
    // The plaque extends 10px above its measured title ink and ~10-20px below it.
    expect(brand.bottom + 18).toBeLessThanOrEqual(title.top);
    expect(title.bottom + 24).toBeLessThanOrEqual(cue.top);
    expect(cue.bottom + 10).toBeLessThanOrEqual(firstBody.top);
    const directory = info.outputPath("captures");
    await mkdir(directory, { recursive: true });
    for (const entry of await readdir(directory)) {
      if (entry.startsWith(`continuation-${language}-`) && entry.endsWith(".png"))
        await unlink(path.join(directory, entry));
    }
    let count = 0;
    while (true) {
      const final = await next.isDisabled();
      const exported = await preview.evaluate(async (node) => {
        const image = node as HTMLImageElement;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(image, 0, 0);
        const pixels = ctx.getImageData(0, canvas.height - 300, canvas.width, 300).data;
        let white = 0;
        let black = 0;
        for (let index = 0; index < pixels.length; index += 4) {
          if (pixels[index] === 255 && pixels[index + 1] === 255 && pixels[index + 2] === 255) white++;
          if (pixels[index] === 0 && pixels[index + 1] === 0 && pixels[index + 2] === 0) black++;
        }
        return { white, black, png: canvas.toDataURL("image/png").split(",")[1]! };
      });
      expect(exported.white > 1000 && exported.black > 1000).toBe(final);
      if (!final) expect(exported.white).toBe(0);
      await writeFile(
        path.join(directory, `continuation-${language}-${++count}${final ? "-final" : ""}.png`),
        Buffer.from(exported.png, "base64"),
      );
      if (final) break;
      expect(count).toBeLessThan(30);
      const source = await preview.getAttribute("src");
      await next.click();
      await expect(preview).not.toHaveAttribute("src", source!);
    }
    expect(count).toBeGreaterThan(1);
  });
  test(`ayah image preview exports story and square cards in ${language} @cross-browser`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(180_000);
    const { trigger, imageAction, studio } = await openStudio(page, language);
    await expect(studio.getByRole("heading", { name: t(language, "reader.ayahCardTitle"), exact: true })).toBeFocused();
    const preview = studio.getByRole("img");
    await expect(preview).toBeVisible();
    await expectSharingStepGeometry(studio);
    await expect(preview).toBeInViewport();
    await expect(studio.locator(".ayah-share-footer")).toBeInViewport();
    const initialSave = studio.getByRole("button", { name: t(language, "reader.ayahCardDownload"), exact: true });
    await sharingStep(studio, "share");
    await expect(initialSave).toBeEnabled();
    await expect(studio.getByRole("button", { name: t(language, "common.next"), exact: true })).toHaveCount(0);
    const size = studio.getByRole("slider", { name: new RegExp(t(language, "reader.ayahCardTextSize")) });
    const openSizeControls = async () => {
      await sharingStep(studio, "design");
      // The studio moves focus here after rendering Customize. Wait before sending range keys.
      await expect(
        studio.getByRole("heading", { level: 3, name: t(language, "shareStudio.customizeTitle"), exact: true }),
      ).toBeFocused();
    };
    await openSizeControls();
    await size.press("Home");
    await expect(size).toHaveValue("0.75");
    await sharingStep(studio, "share");
    await expect(initialSave).toBeEnabled();
    await openSizeControls();
    await size.press("End");
    await expect(size).toHaveValue("1.125");
    await sharingStep(studio, "share");
    await expect(initialSave).toBeEnabled();
    await expect(studio.getByRole("button", { name: t(language, "common.next"), exact: true })).toHaveCount(0);
    await openSizeControls();
    await size.press("Home");
    // WebKit and Chromium use different native horizontal keys for an RTL range.
    await size.press("ArrowRight");
    const increase = (await size.inputValue()) === "0.75" ? "ArrowLeft" : "ArrowRight";
    if (increase === "ArrowLeft") await size.press(increase);
    await size.press(increase);
    await expect(size).toHaveValue("1");
    await sharingStep(studio, "share");
    await expect(initialSave).toBeEnabled();
    await page.screenshot({ path: testInfo.outputPath(`studio-${language}-mobile-sizing.png`), scale: "css" });
    if (language === "en") {
      const completeAyahDownload = page.waitForEvent("download");
      await initialSave.click();
      await (await completeAyahDownload).saveAs(testInfo.outputPath("ayah-kursi-complete.png"));
    }
    await studio.locator(".ayah-share-body").evaluate((body) => {
      body.scrollTop = 0;
    });
    await page.screenshot({ path: testInfo.outputPath(`studio-${language}-mobile-preview.png`), scale: "css" });
    const headerBefore = await studio.locator(".ayah-share-header").boundingBox();
    await sharingStep(studio, "content");
    await expect(
      studio.getByRole("checkbox", { name: t(language, "reader.ayahCardTranslation"), exact: true }),
    ).toBeEnabled();
    await studio.getByRole("checkbox", { name: t(language, "reader.ayahCardTranslation"), exact: true }).check();
    await studio.getByRole("checkbox", { name: t(language, "reader.ayahCardMeanings"), exact: true }).check();
    await sharingStep(studio, "share");
    await expect(
      studio.getByRole("button", { name: t(language, "reader.ayahCardDownload"), exact: true }),
    ).toBeEnabled();
    await page.screenshot({ path: testInfo.outputPath(`studio-${language}-mobile-options.png`), scale: "css" });
    await sharingStep(studio, "share");
    await studio.locator("summary").click();
    await expect(studio.locator("[data-quran-glyph]").first()).toBeVisible();
    await studio.locator('p[lang="ar"]').first().scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath(`studio-${language}-mobile-text.png`), scale: "css" });
    await expect(studio.locator('div[lang="en"]')).toContainText("Allah - there is no deity except Him");
    const semanticArabic = await studio
      .locator('p[lang="ar"]')
      .first()
      .evaluate((paragraph) => {
        const semantic = paragraph.cloneNode(true) as HTMLElement;
        semantic.querySelectorAll('[aria-hidden="true"]').forEach((glyph) => glyph.remove());
        return semantic.textContent;
      });
    expect(semanticArabic).toContain("ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ");
    expect(await studio.locator(".ayah-share-header").boundingBox()).toEqual(headerBefore);
    await expect(studio.locator(".ayah-share-footer")).toBeInViewport();
    await verifyFormatExports({ page, studio, preview, language, formats: ["story", "square"], testInfo });
    await studio.getByRole("button", { name: t(language, "common.back"), exact: true }).click();
    await expect(imageAction).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  });

  test(`ayah image preview exports portrait, tall and archive cards in ${language} @cross-browser`, async ({
    page,
  }, testInfo) => {
    const { trigger, imageAction, studio } = await openStudio(page, language);
    const preview = studio.getByRole("img");
    await expect(preview).toBeVisible();
    await sharingStep(studio, "content");
    await expect(
      studio.getByRole("checkbox", { name: t(language, "reader.ayahCardTranslation"), exact: true }),
    ).toBeEnabled();
    await studio.getByRole("checkbox", { name: t(language, "reader.ayahCardTranslation"), exact: true }).check();
    await studio.getByRole("checkbox", { name: t(language, "reader.ayahCardMeanings"), exact: true }).check();
    await verifyFormatExports({ page, studio, preview, language, formats: ["portrait", "tall"], testInfo });
    const zipDownload = page.waitForEvent("download");
    await studio.getByRole("button", { name: language === "en" ? /^Save all .*ZIP/ : /^حفظ البطاقات.*ZIP/ }).click();
    const archive = await zipDownload;
    expect(archive.suggestedFilename()).toBe("azkar-cards.zip");
    await archive.saveAs(testInfo.outputPath(`ayah-${language}-complete.zip`));
    await studio.getByRole("button", { name: t(language, "common.back"), exact: true }).click();
    await expect(imageAction).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  });

  // Each theme is an independent audit. Keep desktop/short-window recovery
  // after dark, preserving the original transition without one long deadline.
  for (const theme of ["light", "midnight", "dark"] as const) {
    test(`ayah sharing enlarged text and recovery ${language} ${theme} @cross-browser`, async ({ page }, testInfo) => {
      const { trigger, imageAction, studio } = await openStudio(page, language);
      const scroll = studio.locator(".ayah-share-body");
      await expect(studio.getByRole("img")).toBeVisible();
      await sharingStep(studio, "content");
      await expect(
        studio.getByRole("checkbox", { name: t(language, "reader.ayahCardTranslation"), exact: true }),
      ).toBeEnabled();
      await studio.getByRole("checkbox", { name: t(language, "reader.ayahCardTranslation"), exact: true }).check();
      await studio.getByRole("checkbox", { name: t(language, "reader.ayahCardMeanings"), exact: true }).check();
      await sharingStep(studio, "share");
      await studio.locator("summary").click();
      await sharingStep(studio, "share");
      await expect(
        studio.getByRole("button", { name: t(language, "reader.ayahCardDownload"), exact: true }),
      ).toBeEnabled();
      const initialDownload = page.waitForEvent("download");
      await studio.getByRole("button", { name: t(language, "reader.ayahCardDownload"), exact: true }).click();
      expect((await initialDownload).suggestedFilename()).toBe("ayah-2-255-portrait-1.png");
      await page.evaluate((theme) => {
        document.documentElement.dataset.theme = theme;
      }, theme);
      await page.setViewportSize({ width: 320, height: 740 });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      await sharingStep(studio, "design");
      await studio.getByRole("combobox", { name: t(language, "shareStudio.format"), exact: true }).focus();
      await expect(
        studio.getByRole("combobox", { name: t(language, "shareStudio.format"), exact: true }),
      ).toBeInViewport();
      await sharingStep(studio, "share");
      const enlargedSave = studio.getByRole("button", { name: t(language, "reader.ayahCardDownload"), exact: true });
      await expect(enlargedSave).toBeEnabled();
      await enlargedSave.focus();
      await expect(enlargedSave).toBeInViewport();
      await testInfo.attach(`enlarged-header-${theme}.json`, {
        body: JSON.stringify(
          await studio.locator(".ayah-share-header").evaluate((node) =>
            [...node.querySelectorAll("h2, p, nav, ol, nav button")].map((child) => ({
              tag: child.tagName,
              text: child.textContent,
              height: child.getBoundingClientRect().height,
              width: child.getBoundingClientRect().width,
            })),
          ),
        ),
        contentType: "application/json",
      });
      expect((await studio.locator(".ayah-share-header").boundingBox())!.height).toBeLessThan(280);
      const geometry = await studio.evaluate((element) => ({
        fits: element.scrollWidth <= element.clientWidth + 1,
        width: element.clientWidth,
        scrollWidth: element.scrollWidth,
        overflowing: [...element.querySelectorAll<HTMLElement>("*")]
          .filter((child) => child.clientWidth > 0 && child.scrollWidth > child.clientWidth + 1)
          .map((child) => ({
            tag: child.tagName,
            class: child.className,
            width: child.clientWidth,
            scroll: child.scrollWidth,
          })),
      }));
      expect(geometry.fits, JSON.stringify(geometry)).toBe(true);
      await sharingStep(studio, "content");
      await expect(studio.locator(".ayah-share-option")).toHaveCount(3);
      for (const target of await studio.locator(".ayah-share-option").all()) {
        const bounds = await target.boundingBox();
        expect(bounds!.height).toBeGreaterThanOrEqual(44);
      }
      await sharingStep(studio, "share");
      expect(
        (await new AxeBuilder({ page }).include('[data-testid="ayah-interaction-sheet"]').analyze()).violations,
      ).toEqual([]);
      await page.screenshot({
        path: testInfo.outputPath(`studio-${language}-${theme}-320-enlarged.png`),
        scale: "css",
      });

      if (theme === "dark") {
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "";
        });
        await page.setViewportSize({ width: 1024, height: 768 });
        await sharingStep(studio, "share");
        await expect(
          studio.getByRole("button", { name: t(language, "reader.ayahCardDownload"), exact: true }),
        ).toBeEnabled();
        await expect(studio.locator(".ayah-share-footer")).toBeInViewport();
        await scroll.evaluate((element) => {
          element.scrollTop = 0;
        });
        await page.screenshot({ path: testInfo.outputPath(`studio-${language}-desktop.png`), scale: "css" });
        await page.setViewportSize({ width: 844, height: 390 });
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "200%";
        });
        const shortSave = studio.getByRole("button", { name: t(language, "reader.ayahCardDownload"), exact: true });
        await shortSave.focus();
        await expect(shortSave).toBeInViewport();
        expect(await studio.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
        await page.screenshot({ path: testInfo.outputPath(`studio-${language}-landscape-enlarged.png`), scale: "css" });
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "";
        });
        const results = await new AxeBuilder({ page })
          .include('[data-testid="ayah-interaction-sheet"]')
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(results.violations).toEqual([]);
      }
      await studio.getByRole("button", { name: t(language, "common.back"), exact: true }).click();
      await expect(imageAction).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    });
  }
}
