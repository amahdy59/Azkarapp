import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { t } from "../src/app/i18n";

for (const category of ["morning", "evening", "before_sleep"] as const) {
  test(`curated ${category} cards preview and save actual images @cross-browser`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language: "ar", reduceMotion: true }, profile: { isGuest: true } }),
      );
    });
    await page.goto(`/#/azkar/${category === "before_sleep" ? "before-sleep" : category}`);
    await page.getByTestId("share-collection-button").click();
    const modal = page.getByTestId("collection-share-modal");
    await expect(modal.getByRole("radio", { name: t("ar", "shareStudio.curatedTab"), exact: true })).toBeChecked();
    await expect(modal.getByRole("navigation", { name: "خطوات المشاركة" })).toHaveCount(0);
    const extension = category === "before_sleep" ? "jpg" : "webp";
    const image = modal.getByTestId("sharing-preview").locator(".sharing-preview-image img");
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute("src", /^blob:/u);
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(900);
    const firstName = await image.getAttribute("alt");
    await modal.getByRole("button", { name: "البطاقة التالية" }).click();
    await expect(image).not.toHaveAttribute("alt", firstName!);
    await expect(image).toHaveAttribute("src", /^blob:/u);
    const preview = await image.evaluate(async (node: HTMLImageElement) => {
      await node.decode();
      const canvas = document.createElement("canvas");
      canvas.width = node.naturalWidth;
      canvas.height = node.naturalHeight;
      canvas.getContext("2d")!.drawImage(node, 0, 0);
      return canvas.toDataURL("image/png");
    });
    const next = modal.getByRole("button", { name: "البطاقة التالية" });
    await modal.getByRole("button", { name: "البطاقة السابقة" }).click();
    await expect(image).toHaveAttribute("alt", firstName!);
    const count = category === "morning" ? 3 : 2;
    for (let i = 1; i <= count; i++) {
      await expect(modal.getByRole("button", { name: t("ar", "shareStudio.save"), exact: true })).toHaveAttribute(
        "data-variant",
        "default",
      );
      const download = page.waitForEvent("download");
      await modal.getByRole("button", { name: t("ar", "shareStudio.save"), exact: true }).click();
      const saved = await download;
      expect(saved.suggestedFilename()).toMatch(/\.(png|webp)$/u);
      const bytes = await readFile((await saved.path())!);
      if (saved.suggestedFilename().endsWith(".png"))
        expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
      else {
        expect(bytes.subarray(0, 4).toString()).toBe("RIFF");
        expect(bytes.subarray(8, 12).toString()).toBe("WEBP");
      }
      const original = await readFile(`public/assets/cards/routine-${category}-${i}.${extension}`);
      const imageEvidence = await page.evaluate(
        async ({ original, exported, preview }) => {
          const load = async (src: string) => {
            const image = new Image();
            image.src = src;
            await image.decode();
            return image;
          };
          const source = await load(original);
          const output = await load(exported);
          const canvas = document.createElement("canvas");
          canvas.width = source.naturalWidth;
          canvas.height = source.naturalHeight;
          const context = canvas.getContext("2d")!;
          context.drawImage(source, 0, 0);
          const reference = context.getImageData(0, 0, canvas.width, canvas.height).data;
          context.clearRect(0, 0, canvas.width, canvas.height);
          context.drawImage(output, 0, 0);
          const actual = context.getImageData(0, 0, canvas.width, canvas.height).data;
          let difference = 0;
          let count = 0;
          let worstTile = 0;
          // Local blocks catch missing/cropped text; allow only normal lossy encoding differences.
          for (let top = 0; top < canvas.height; top += 64) {
            for (let left = 0; left < canvas.width; left += 64) {
              let block = 0;
              let samples = 0;
              for (let y = top; y < Math.min(top + 64, canvas.height); y += 2)
                for (let x = left; x < Math.min(left + 64, canvas.width); x += 2)
                  for (let channel = 0; channel < 3; channel++) {
                    const offset = (y * canvas.width + x) * 4 + channel;
                    block += Math.abs(reference[offset]! - actual[offset]!);
                    samples++;
                  }
              difference += block;
              count += samples;
              worstTile = Math.max(worstTile, block / samples);
            }
          }
          canvas.height = output.naturalHeight;
          context.drawImage(output, 0, 0);
          const footer = context.getImageData(
            0,
            source.naturalHeight,
            canvas.width,
            canvas.height - source.naturalHeight,
          ).data;
          let previewMismatch = 0;
          if (preview) {
            const exportedPixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(await load(preview), 0, 0);
            const previewPixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
            for (let pixel = 0; pixel < previewPixels.length; pixel++)
              if (previewPixels[pixel] !== exportedPixels[pixel]) previewMismatch++;
          }
          let lightGlyphs = 0;
          for (let pixel = 0; pixel < footer.length; pixel += 4)
            if (footer[pixel]! > 210 && footer[pixel + 1]! > 210 && footer[pixel + 2]! > 210) lightGlyphs++;
          return {
            sourceWidth: source.naturalWidth,
            sourceHeight: source.naturalHeight,
            width: output.naturalWidth,
            height: output.naturalHeight,
            meanDifference: difference / count,
            worstTile,
            lightGlyphs,
            previewMismatch,
          };
        },
        {
          original: `data:image/${extension === "jpg" ? "jpeg" : "webp"};base64,${original.toString("base64")}`,
          exported: `data:image/${saved.suggestedFilename().endsWith(".png") ? "png" : "webp"};base64,${bytes.toString("base64")}`,
          preview: i === 2 ? preview : null,
        },
      );
      expect(imageEvidence.width).toBe(imageEvidence.sourceWidth);
      expect(imageEvidence.height).toBe(imageEvidence.sourceHeight + Math.ceil(imageEvidence.sourceWidth * 0.085));
      expect(imageEvidence.meanDifference).toBeLessThan(3);
      expect(imageEvidence.worstTile).toBeLessThan(10);
      expect(imageEvidence.lightGlyphs).toBeGreaterThan(100);
      expect(imageEvidence.previewMismatch).toBe(0);
      if (i < count) {
        const before = await image.getAttribute("alt");
        await next.click();
        await expect(image).not.toHaveAttribute("alt", before!);
      }
      await testInfo.attach(`curated-${category}-${i}-pixels.json`, {
        body: JSON.stringify(imageEvidence),
        contentType: "application/json",
      });
    }
    expect(
      (
        await new AxeBuilder({ page })
          .include('[data-testid="collection-share-modal"]')
          .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`curated-${category}.png`) });
  });
}

test("all supplied curated images are available on the first offline visit after install", async ({
  page,
  context,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Service worker coverage is checked in Chromium.");
  await page.goto("/");
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  try {
    const sizes = await page.evaluate(async () => {
      const paths = [
        "morning-1",
        "morning-2",
        "morning-3",
        "evening-1",
        "evening-2",
        "before_sleep-1",
        "before_sleep-2",
      ];
      return Promise.all(
        paths.map(async (path) => {
          const response = await fetch(
            `assets/cards/routine-${path}.${path.startsWith("before_sleep") ? "jpg" : "webp"}`,
          );
          if (!response.ok) throw new Error("Missing offline image");
          return (await response.blob()).size;
        }),
      );
    });
    expect(sizes).toEqual([53622, 60654, 48974, 51324, 57152, 131054, 141687]);
  } finally {
    await context.setOffline(false);
  }
});

for (const { language, width, enlarged } of [
  { language: "ar", width: 390, enlarged: false },
  { language: "en", width: 320, enlarged: true },
] as const) {
  test(`first sharing preview keeps artwork choices under the pointer at ${width}px ${language} @cross-browser`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(
      ({ language, enlarged }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({ settings: { language, reduceMotion: true }, profile: { isGuest: true } }),
        );
        if (enlarged)
          document.addEventListener("DOMContentLoaded", () => (document.documentElement.style.fontSize = "32px"));
      },
      { language, enlarged },
    );
    // Delay publication of the real PNG without blocking the UI fonts and
    // changing the control geometry at the same time as preview arrival.
    await page.addInitScript(() => {
      const encode = HTMLCanvasElement.prototype.toBlob;
      let release!: () => void;
      const ready = new Promise<void>((resolve) => (release = resolve));
      Object.assign(window, { releaseSharePreview: release });
      HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
        encode.call(this, (blob) => void ready.then(() => callback(blob)), type, quality);
      };
    });
    const releasePreview = () =>
      page.evaluate(() => (window as unknown as { releaseSharePreview: () => void }).releaseSharePreview());
    try {
      await page.goto("/#/azkar/before-sleep", { waitUntil: "domcontentloaded" });
      await page.getByTestId("share-collection-button").click();
      const modal = page.getByTestId("collection-share-modal");
      await modal.getByRole("radio", { name: t(language, "shareStudio.generatedTab"), exact: true }).check();
      const preview = modal.getByTestId("sharing-preview");
      const image = preview.locator(".sharing-preview-image img");
      const choice = modal.getByRole("radio", { name: t(language, "shareStudio.curatedTab"), exact: true });
      const target = choice.locator("..");
      await page.evaluate(() => document.fonts.ready);
      await expect(image).toHaveCount(0);
      await target.scrollIntoViewIfNeeded();
      const before = (await target.boundingBox())!;
      await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
      await page.mouse.down();
      await releasePreview();
      await expect(image).toBeVisible();
      const after = (await target.boundingBox())!;
      await page.mouse.up();
      await expect(choice).toBeChecked();
      expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
      await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBe(900);
      await page.screenshot({ path: testInfo.outputPath("supplied-artwork-selected.png") });
    } finally {
      await releasePreview();
    }
  });
}
