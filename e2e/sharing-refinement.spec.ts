import {
  sharingStep,
  sharingContent,
  sharingSingleContent,
  sharingCaption,
  sharingReadingLink,
  sharingScope,
} from "./helpers/sharing";
import { getAzkarForMode } from "../src/app/content/azkar";
import { t } from "../src/app/i18n";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { SHARE_CARD, shareFooterAnchor, shareFooterBox, shareHeaderBox } from "../src/app/share/shareCardLayout";

async function expectDividerClearance(page: Page) {
  const ink = await page.evaluate(
    () => (window as unknown as { cardInk: { top: number; bottom: number; panelId: number }[] }).cardInk,
  );
  const dividers = await page.evaluate(
    () => (window as unknown as { cardDividers: { y: number; panelId: number }[] }).cardDividers,
  );
  expect(dividers.length).toBeGreaterThan(0);
  for (const divider of dividers) {
    const lines = ink.filter((line) => line.panelId === divider.panelId);
    const before = lines.filter((line) => line.top < divider.y);
    const after = lines.filter((line) => line.top >= divider.y);
    expect(divider.y - Math.max(...before.map((line) => line.bottom))).toBeGreaterThanOrEqual(19.9);
    expect(Math.min(...after.map((line) => line.top)) - divider.y).toBeGreaterThanOrEqual(19.9);
  }
}

async function openSharing(page: Page, language = "ar", route = "morning", recoverFit = false) {
  await page.addInitScript(
    ({ language, card, singleBounds }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            themeMode: "midnight",
            reduceMotion: true,
            routineModes: { morning: "complete", evening: "complete", before_sleep: "complete" },
          },
          profile: { displayName: "Guest", isGuest: true },
        }),
      );
      const original = CanvasRenderingContext2D.prototype.fillText;
      const originalRect = CanvasRenderingContext2D.prototype.roundRect;
      const originalMove = CanvasRenderingContext2D.prototype.moveTo;
      const originalLine = CanvasRenderingContext2D.prototype.lineTo;
      const originalImage = CanvasRenderingContext2D.prototype.drawImage;
      const points = new WeakMap<CanvasRenderingContext2D, { x: number; y: number }>();
      const cardDividers: { y: number; panelId: number }[] = [];
      (window as unknown as { cardDividers: unknown[] }).cardDividers = cardDividers;
      CanvasRenderingContext2D.prototype.moveTo = function (x, y) {
        points.set(this, { x, y });
        originalMove.call(this, x, y);
      };
      CanvasRenderingContext2D.prototype.lineTo = function (x, y) {
        const start = points.get(this);
        if (this.canvas.width === 1080 && start?.x === card.inset && x === card.width - card.inset && start.y === y) {
          cardDividers.push({ y, panelId: artwork.get(this)!.panelId! });
        }
        originalLine.call(this, x, y);
      };
      const artwork = new WeakMap<
        CanvasRenderingContext2D,
        {
          brandBottom?: number;
          wordmarkBottom?: number;
          panelTop?: number;
          panelId?: number;
          panelBottom: number;
          canvasHeight?: number;
          footer?: boolean;
        }
      >();
      const artworkChecks: { kind: string; clearance: number }[] = [];
      let panelId = 0;
      const cardInk: {
        text: string;
        left: number;
        right: number;
        top: number;
        bottom: number;
        panelTop: number;
        panelBottom: number;
        size: number;
        panelId: number;
        baseline: number;
      }[] = [];
      (window as unknown as { cardInk: unknown[] }).cardInk = cardInk;
      (window as unknown as { artworkChecks: unknown[] }).artworkChecks = artworkChecks;
      const pills = new WeakMap<
        CanvasRenderingContext2D,
        { top: number; height: number; centered?: number; gap?: number }
      >();
      const pillEvidence: { top: number; height: number; centered?: number; gap?: number }[] = [];
      (window as unknown as { pillEvidence: unknown[] }).pillEvidence = pillEvidence;
      CanvasRenderingContext2D.prototype.drawImage = function (
        this: CanvasRenderingContext2D,
        image: CanvasImageSource,
        ...coords: number[]
      ) {
        if (
          this.canvas.width === card.width &&
          coords.length === 4 &&
          coords[2] === card.textWidth &&
          coords[3] === 24
        ) {
          cardDividers.push({ y: coords[1]! + 12, panelId: artwork.get(this)!.panelId! });
        }
        return Reflect.apply(originalImage, this, [image, ...coords]);
      } as typeof originalImage;
      CanvasRenderingContext2D.prototype.roundRect = function (x, y, width, height, radii) {
        if (
          this.canvas.width === card.width &&
          width === card.textWidth &&
          (height === card.footerHeight || height === card.compactFooterHeight)
        ) {
          const state = artwork.get(this);
          if (state) state.footer = true;
        }
        if (this.canvas.width === 1080 && width === card.panelWidth) {
          const previous = artwork.get(this);
          const bounds =
            previous?.canvasHeight === this.canvas.height
              ? previous
              : { panelBottom: 0, canvasHeight: this.canvas.height };
          bounds.panelBottom = Math.max(bounds.panelBottom, y + height);
          bounds.panelTop = y;
          bounds.panelId = ++panelId;
          artwork.set(this, bounds);
        }
        if (this.canvas.width === 1080 && height === 48) {
          const pill = { top: y, height };
          pills.set(this, pill);
          pillEvidence.push(pill);
        }
        return originalRect.call(this, x, y, width, height, radii);
      };
      (window as unknown as { shareMeasurements: unknown[] }).shareMeasurements = [];
      CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
        if (this.canvas.width === 1080) {
          const bounds = this.measureText(text);
          const previous = artwork.get(this);
          const state =
            previous?.canvasHeight === this.canvas.height
              ? previous
              : { panelBottom: 0, canvasHeight: this.canvas.height };
          if (
            state.panelTop === undefined &&
            /(?:36|48|52|64)px/u.test(this.font) &&
            (x === card.inset || x === card.width - card.inset || x === card.width / 2)
          ) {
            const bounds = singleBounds[this.canvas.height];
            if (bounds && y >= bounds.top)
              Object.assign(state, { panelTop: bounds.top, panelBottom: bounds.bottom, panelId: ++panelId });
          }
          if (text === "وَذَكِّرْ") state.wordmarkBottom = y + bounds.actualBoundingBoxDescent;
          if (text === "wa-zaker") {
            artworkChecks.push({
              kind: "wordmark",
              clearance: y - bounds.actualBoundingBoxAscent - state.wordmarkBottom!,
            });
            state.brandBottom = y + bounds.actualBoundingBoxDescent;
          } else if (state.brandBottom !== undefined && state.panelBottom === 0 && /40px/u.test(this.font)) {
            artworkChecks.push({ kind: "header", clearance: y - bounds.actualBoundingBoxAscent - state.brandBottom });
            state.brandBottom = undefined;
          }
          if (text === "wa-zaker.com" || /^(?:Card |بطاقة )/u.test(text))
            artworkChecks.push({ kind: "footer", clearance: y - bounds.actualBoundingBoxAscent - state.panelBottom });
          artwork.set(this, state);
          if (
            state.panelTop !== undefined &&
            !state.footer &&
            text !== "wa-zaker.com" &&
            !/^(?:Card |بطاقة |Scan to get the app|امسح لتنزيل التطبيق)/u.test(text)
          ) {
            cardInk.push({
              text,
              left: x - bounds.actualBoundingBoxLeft,
              right: x + bounds.actualBoundingBoxRight,
              top: y - bounds.actualBoundingBoxAscent,
              bottom: y + bounds.actualBoundingBoxDescent,
              panelTop: state.panelTop,
              panelBottom: state.panelBottom,
              size: Number(this.font.match(/(\d+)px/u)?.[1]),
              panelId: state.panelId!,
              baseline: y,
            });
          }
        }
        const pill = pills.get(this);
        if (pill) {
          const bounds = this.measureText(text);
          if (/30px/u.test(this.font) && /^(?:[٠-٩]+ مرة|[٠-٩]+ مرات|مرة واحدة|مرتان|Repeat)/u.test(text)) {
            pill.centered = y + (bounds.actualBoundingBoxDescent - bounds.actualBoundingBoxAscent) / 2;
          } else if (pill.centered !== undefined && pill.gap === undefined && /(?:28|52|64)px/u.test(this.font)) {
            pill.gap = y - bounds.actualBoundingBoxAscent - (pill.top + pill.height);
          }
        }
        if (this.canvas.width === 1080 && /(?:52|64)px/u.test(this.font)) {
          const bounds = this.measureText(text);
          (window as unknown as { shareMeasurements: unknown[] }).shareMeasurements.push({
            text,
            x,
            y,
            width: bounds.width,
            descent: bounds.actualBoundingBoxDescent,
            direction: this.direction,
            alignment: this.textAlign,
            canvasHeight: this.canvas.height,
          });
        }
        if (maxWidth === undefined) original.call(this, text, x, y);
        else original.call(this, text, x, y, maxWidth);
      };
    },
    {
      language,
      card: SHARE_CARD,
      singleBounds: Object.fromEntries(
        (["story", "square", "portrait", "tall"] as const).map((format) => {
          const top = shareHeaderBox(format).titleTop - 24;
          const height = { story: 1920, square: 1080, portrait: 1350, tall: 2920 }[format];
          return [
            height,
            { top, bottom: shareFooterBox(shareFooterAnchor(format, height)).y - SHARE_CARD.footerClearance },
          ];
        }),
      ),
    },
  );
  await page.goto(`./#/azkar/${route}`);
  await page.getByTestId("share-collection-button").click();
  const modal = page.getByTestId("collection-share-modal");
  if (recoverFit) {
    await expect(modal.getByRole("img").first().or(modal.getByRole("alert")).first()).toBeVisible();
    if (await modal.getByRole("alert").isVisible())
      await modal
        .getByRole("button", {
          name: language === "ar" ? "استخدام صورة قراءة طويلة" : "Use Tall reading image",
          exact: true,
        })
        .click();
  }
  await expect(modal.getByRole("img").first()).toBeVisible();
  await sharingStep(modal, "share");
  await expect(modal.locator(".sharing-preview-stage")).toHaveAttribute("aria-busy", "false", { timeout: 60000 });
  return modal;
}

async function revealImageSettings(modal: ReturnType<Page["getByTestId"]>) {
  await sharingStep(modal, "design");
}

for (const language of ["ar", "en"] as const) {
  test(`sharing choice marks stay right-aligned and labels remain stable in ${language} @cross-browser`, async ({
    page,
  }, testInfo) => {
    // A smaller multi-card collection keeps this geometry regression focused;
    // the corpus/export tests below retain the complete morning collection.
    const modal = await openSharing(page, language, "before-sleep", true);
    await expect(
      modal.getByText(language === "ar" ? "جارٍ تجهيز بقية البطاقات…" : "Preparing the remaining cards…"),
    ).toHaveCount(0);
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 900 });
      // The actual dialog container, rather than the viewport shell, owns columns.
      await expect
        .poll(() =>
          modal
            .getByTestId("sharing-preview")
            .evaluate((element) => getComputedStyle(element.parentElement!).gridTemplateColumns.split(" ").length),
        )
        .toBe(width >= 900 ? 2 : 1);
      await revealImageSettings(modal);
      for (const name of language === "ar" ? ["ليلي · سماء الليل"] : ["Midnight · Night sky"]) {
        if (/^(Image|صورة)$/u.test(name)) await sharingStep(modal, "content");
        if (/^(This card|هذه البطاقة)$/u.test(name)) await sharingStep(modal, "share");
        else if (/Midnight|ليلي/u.test(name)) await sharingStep(modal, "design");
        const choice = modal.getByRole("button", { name, exact: true });
        await choice.scrollIntoViewIfNeeded();
        const marker = (await choice.locator('svg[aria-hidden="true"]').boundingBox())!;
        const label = (await choice.locator('span[dir="auto"]').boundingBox())!;
        expect(marker.x).toBeGreaterThanOrEqual(label.x + label.width - 1);
        expect(Math.abs(marker.y + marker.height / 2 - (label.y + label.height / 2))).toBeLessThan(1);
        await expect(choice).toHaveClass(/border-primary/u);
        expect(await choice.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
      }
    }
    await sharingStep(modal, "share");
    const method = modal.locator(".sharing-caption");
    const caption = method.getByRole("switch", { name: t(language, "shareStudio.includeCaption"), exact: true });
    await caption.scrollIntoViewIfNeeded();
    const markerOffset = () =>
      caption.locator(".settings-toggle-track").evaluate((element) => {
        const label = element.parentElement!.getBoundingClientRect();
        const box = element.getBoundingClientRect();
        return { x: box.x - label.x, y: box.y - label.y };
      });
    const before = await markerOffset();
    await expect(caption).toHaveAttribute("aria-checked", "false");
    await caption.click();
    const after = await markerOffset();
    expect(after.x).toBeCloseTo(before.x, 1);
    expect(after.y).toBeCloseTo(before.y, 1);
    await expect(caption).toHaveAttribute("aria-checked", "true");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    for (const choice of await method.getByRole("button").all())
      expect(await choice.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    await modal.getByTestId("sharing-scroll").evaluate((element) => {
      element.scrollTop = 0;
    });
    await page.screenshot({ path: testInfo.outputPath(`sharing-selection-${language}-200percent.png`) });
  });
}

test("sharing layout mirrors wide previews and keeps mobile recovery and focus reachable @cross-browser", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const modal = await openSharing(page, "ar", "before-sleep", true);
  await expect(modal.getByText("جارٍ تجهيز بقية البطاقات…")).toHaveCount(0);
  const preview = modal.getByTestId("sharing-preview");
  const settings = modal.getByTestId("sharing-settings");
  const previewBox = (await preview.boundingBox())!;
  const settingsBox = (await settings.boundingBox())!;
  expect(previewBox.x + previewBox.width).toBeLessThanOrEqual(settingsBox.x);
  await revealImageSettings(modal);
  await modal.getByRole("combobox", { name: "مقاس الصورة" }).click();
  const square = page.getByRole("option", { name: "مربع · ١:١", exact: true });
  await expect(square).toBeEnabled();
  await page.keyboard.press("Escape");
  await expect(modal).toBeVisible();
  await expect(modal.getByRole("combobox", { name: "مقاس الصورة" })).toBeFocused();
  await modal.getByRole("combobox", { name: "مقاس الصورة" }).scrollIntoViewIfNeeded();
  const fieldBox = (await modal.getByRole("combobox", { name: "مقاس الصورة" }).boundingBox())!;
  expect(fieldBox.y + fieldBox.height).toBeLessThanOrEqual(
    (await modal.getByTestId("sharing-actions").boundingBox())!.y,
  );
  await modal.getByTestId("sharing-scroll").evaluate((element) => {
    element.scrollTop = 0;
  });
  await page.screenshot({ path: testInfo.outputPath("sharing-desktop-settings-ar.png") });

  await page.setViewportSize({ width: 320, height: 700 });
  await modal.getByRole("button", { name: "تكبير المعاينة", exact: true }).first().click();
  await expect(modal.getByRole("button", { name: "تصغير المعاينة", exact: true }).first()).toBeVisible();
  await expect(modal.getByTestId("modal-close-button")).toBeVisible();
  await modal.getByRole("button", { name: "تصغير المعاينة", exact: true }).first().click();
  const mobilePreview = (await preview.boundingBox())!;
  const mobileSettings = (await settings.boundingBox())!;
  expect(mobileSettings.y).toBeGreaterThanOrEqual(mobilePreview.y + mobilePreview.height);
  await modal.getByTestId("sharing-scroll").evaluate((element) => {
    element.scrollTop = 0;
  });
  await page.screenshot({ path: testInfo.outputPath("sharing-phone-ar.png") });
  await page.setViewportSize({ width: 568, height: 320 });
  await expect(modal.getByTestId("modal-close-button")).toBeVisible();
  await modal.getByTestId("sharing-actions").scrollIntoViewIfNeeded();
  const footer = (await modal.getByTestId("sharing-actions").boundingBox())!;
  expect(footer.y + footer.height).toBeLessThanOrEqual(320);
  expect(await modal.getByTestId("sharing-scroll").evaluate((element) => element.clientHeight)).toBeGreaterThan(0);
});

test("sharing preview supports readable Arabic, sources and accessible controls @cross-browser", async ({
  page,
}, testInfo) => {
  const modal = await openSharing(page);
  await expect(modal.getByText("جارٍ تجهيز بقية البطاقات…")).toHaveCount(0);
  const imageDownload = page.waitForEvent("download");
  await sharingStep(modal, "share");
  await modal.getByRole("button", { name: "حفظ", exact: true }).click();
  await (await imageDownload).saveAs(testInfo.outputPath("ivory-collection.png"));
  await sharingStep(modal, "share");
  await modal.getByText("قراءة نص هذه البطاقة", { exact: true }).click();
  await expect(modal.locator('[lang="ar"][dir="rtl"]')).not.toHaveCount(0);
  const measures = await page.evaluate(
    () =>
      (
        window as unknown as {
          shareMeasurements: {
            x: number;
            y: number;
            width: number;
            descent: number;
            direction: string;
            alignment: string;
            canvasHeight: number;
          }[];
        }
      ).shareMeasurements,
  );
  expect(measures.length).toBeGreaterThan(0);
  const pills = await page.evaluate(
    () =>
      (window as unknown as { pillEvidence: { top: number; height: number; centered: number; gap: number }[] })
        .pillEvidence,
  );
  expect(pills).toEqual([]);
  const ink = await page.evaluate(
    () =>
      (
        window as unknown as {
          cardInk: {
            text: string;
            left: number;
            right: number;
            top: number;
            bottom: number;
            panelTop: number;
            panelBottom: number;
            size: number;
            panelId: number;
          }[];
        }
      ).cardInk,
  );
  expect(ink.some((line) => line.size === 34)).toBe(true);
  expect(ink.some((line) => line.size === 30)).toBe(true);
  await expectDividerClearance(page);
  for (const line of ink) {
    expect(line.text).not.toMatch(/[0-9۰-۹]/u);
    expect(line.text).not.toBe("المصدر");
    expect(line.left, line.text).toBeGreaterThanOrEqual(SHARE_CARD.inset - 1);
    expect(line.right, line.text).toBeLessThanOrEqual(SHARE_CARD.width - SHARE_CARD.inset + 1);
    expect(line.top).toBeGreaterThanOrEqual(line.panelTop + 23);
    expect(line.bottom, JSON.stringify(line)).toBeLessThanOrEqual(line.panelBottom - 23);
  }
  const artworkChecks = await page.evaluate(
    () => (window as unknown as { artworkChecks: { kind: string; clearance: number }[] }).artworkChecks,
  );
  expect(artworkChecks.some((check) => check.kind === "header")).toBe(true);
  expect(artworkChecks.some((check) => check.kind === "footer")).toBe(true);
  for (const check of artworkChecks) {
    const minimum = check.kind === "wordmark" ? 6 : 8;
    expect(check.clearance + 0.01).toBeGreaterThanOrEqual(minimum);
  }
  for (const pill of pills) {
    expect(pill.centered).toBeCloseTo(pill.top + pill.height / 2, 1);
    expect(pill.gap).toBeCloseTo(16, 1);
  }
  for (const measure of measures) {
    expect(measure.width).toBeLessThanOrEqual(SHARE_CARD.textWidth);
    expect(measure.direction).toBe("rtl");
    expect(["right", "center"]).toContain(measure.alignment);
    expect(measure.y + measure.descent).toBeLessThanOrEqual(measure.canvasHeight - 170);
    expect(measure.x - measure.width / (measure.alignment === "center" ? 2 : 1)).toBeGreaterThanOrEqual(
      SHARE_CARD.inset,
    );
  }
  const results = await new AxeBuilder({ page })
    .include('[data-testid="collection-share-modal"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  for (const button of await modal.getByRole("button").all()) {
    const box = await button.boundingBox();
    if (box) {
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  }
  await modal.evaluate((element) => {
    element.querySelector<HTMLElement>('[data-testid="sharing-scroll"]')!.scrollTop = 0;
  });
  await page.screenshot({ path: testInfo.outputPath("sharing-collection.png") });
});

test("compact sources are optional and never exceed two image lines @cross-browser", async ({ page }, testInfo) => {
  const modal = await openSharing(page, "ar");
  await expect(modal.getByText("جارٍ تجهيز بقية البطاقات…")).toHaveCount(0);
  const sourceLines = await page.evaluate(() => {
    const runs = (
      window as unknown as { cardInk: { text: string; size: number; panelId: number; baseline: number }[] }
    ).cardInk.filter((line) => line.size === 34);
    const lines = new Map<string, { text: string; panelId: number }>();
    for (const run of runs) {
      const key = `${run.panelId}:${run.baseline}`;
      const line = lines.get(key) ?? { text: "", panelId: run.panelId };
      line.text += run.text;
      lines.set(key, line);
    }
    return [...lines.values()];
  });
  expect(sourceLines.length).toBeGreaterThan(0);
  // Verified bilingual citations now identify the narration, rather than the
  // legacy collection's volume/page locator.
  expect(sourceLines.some((line) => line.text.includes("٢٧٢٣") && line.text.includes("مسلم"))).toBe(true);
  expect(sourceLines[0]!.text).not.toContain("حصن المسلم");
  for (const id of new Set(sourceLines.map((line) => line.panelId)))
    expect(sourceLines.filter((line) => line.panelId === id).length).toBeLessThanOrEqual(2);
  const download = page.waitForEvent("download");
  await sharingStep(modal, "share");
  await modal.getByRole("button", { name: "حفظ", exact: true }).click();
  await (await download).saveAs(testInfo.outputPath("compact-sources.png"));
  await sharingContent(modal);
  const checkbox = modal.getByRole("checkbox", { name: "إضافة المصادر", exact: true });
  await expect(checkbox).toBeChecked();
  const previous = await modal.getByRole("img").first().getAttribute("src");
  await page.evaluate(() => {
    (window as unknown as { cardInk: unknown[] }).cardInk.length = 0;
  });
  await checkbox.uncheck();
  await expect(modal.getByRole("img").first()).not.toHaveAttribute("src", previous!);
  await expect(modal.getByText("جارٍ تجهيز بقية البطاقات…")).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      (window as unknown as { cardInk: { size: number }[] }).cardInk.some((line) => line.size === 34),
    ),
  ).toBe(false);
  const withoutSources = page.waitForEvent("download");
  await sharingStep(modal, "share");
  await modal.getByRole("button", { name: "حفظ", exact: true }).click();
  await (await withoutSources).saveAs(testInfo.outputPath("compact-no-sources.png"));
  await sharingCaption(modal);
  await sharingCaption(modal);
  await expect(modal.getByRole("textbox")).not.toHaveValue(/مسلم|حصن المسلم/u);
  await sharingContent(modal);
  await checkbox.check();
  await sharingCaption(modal);
  await expect(modal.getByRole("textbox")).toHaveValue(/صحيح مسلم ٢٧٢٣ب/u);
});

test("sharing works offline with English meaning and exact text/link alternatives @cross-browser", async ({ page }) => {
  const modal = await openSharing(page, "en");
  await expect(modal.getByText("Preparing the remaining cards…")).toHaveCount(0);
  await page.context().setOffline(true);
  await sharingCaption(modal);
  await sharingCaption(modal);
  await expect(modal.getByRole("textbox")).toContainText(/entered the morning|morning/u);
  expect(await sharingReadingLink(modal)).toMatch(/#\/azkar\/morning\?mode=complete$/u);
  await sharingStep(modal, "content");
  await revealImageSettings(modal);
  await modal.getByRole("combobox", { name: "Image size" }).click();
  await expect(page.getByRole("option", { name: "Square · 1:1", exact: true })).toBeEnabled();
  await page.getByRole("option", { name: "Long chat image", exact: true }).click();
  await expect(modal.getByRole("img").first()).toHaveAttribute("height", "2920");
  await expect(modal.getByText("Preparing the remaining cards…")).toHaveCount(0);
  await sharingContent(modal);
  await modal.getByRole("checkbox", { name: "Include reviewed English translation" }).check();
  await expect(modal.getByRole("img").first()).toBeVisible();
  await expect(modal.getByText("Preparing the remaining cards…")).toHaveCount(0);
  await sharingCaption(modal);
  await sharingCaption(modal);
  await expect(modal.getByRole("textbox")).toHaveValue(/We have entered the morning/u);
  await sharingStep(modal, "content");
  const download = page.waitForEvent("download");
  await sharingStep(modal, "share");
  await modal.getByRole("button", { name: "Save", exact: true }).click();
  expect((await download).suggestedFilename()).toMatch(/tall-001-of-\d+/u);
  await page.context().setOffline(false);
});

test("sharing presets separate English translation and Arabic word meanings", async ({ page }) => {
  const modal = await openSharing(page, "ar", "morning", true);
  await expect(modal.getByText("جارٍ تجهيز بقية البطاقات…")).toHaveCount(0);
  await sharingStep(modal, "share");
  await sharingScope(modal, "all");
  await sharingCaption(modal);
  await sharingContent(modal);
  const preset = modal.getByRole("combobox", { name: "محتوى البطاقة" });
  await sharingContent(modal);
  await preset.click();
  await page.getByRole("option", { name: "النص العربي والترجمة الإنجليزية", exact: true }).click();
  await expect(modal.getByRole("checkbox", { name: "إضافة الترجمة الإنجليزية المراجعة" })).toBeChecked();
  await expect(modal.getByRole("checkbox", { name: "معاني الكلمات", exact: true })).not.toBeChecked();
  await sharingCaption(modal);
  await expect(modal.getByRole("textbox")).toHaveValue(/الترجمة الإنجليزية/u);
  await sharingContent(modal);
  await preset.click();
  await page.getByRole("option", { name: "التفاصيل كاملة", exact: true }).click();
  await sharingCaption(modal);
  await expect(modal.getByRole("textbox")).toHaveValue(/معاني الكلمات[\s\S]*الميسر في غريب القرآن/u);
  await sharingContent(modal);
  await preset.click();
  await page.getByRole("option", { name: "النص العربي فقط", exact: true }).click();
  await sharingCaption(modal);
  await expect(modal.getByRole("textbox")).not.toHaveValue(/معاني الكلمات|الترجمة الإنجليزية/u);
});

test("single zikr shares through the same preview without affecting its counter @cross-browser", async ({
  page,
}, testInfo) => {
  await openSharing(page);
  await page.getByTestId("modal-close-button").click();
  await page.goto("./#/azkar/morning/4");
  const reader = page.getByTestId("reader-screen");
  await expect(reader).toBeVisible();
  await reader.getByTestId("reader-share-dock-button").click();
  const modal = page.getByTestId("collection-share-modal");
  await sharingSingleContent(modal);
  await expect(modal).toHaveAccessibleName("مشاركة هذا الذكر");
  await expect(modal.getByRole("img").first()).toBeVisible();
  expect(await sharingReadingLink(modal)).toMatch(/#\/azkar\/morning\/4\?mode=complete$/u);
  await sharingStep(modal, "content");
  const imageDownload = page.waitForEvent("download");
  await sharingStep(modal, "share");
  await modal.getByRole("button", { name: "حفظ", exact: true }).click();
  await (await imageDownload).saveAs(testInfo.outputPath("single-zikr.png"));
  await modal.evaluate((element) => {
    element.querySelector<HTMLElement>('[data-testid="sharing-scroll"]')!.scrollTop = 0;
  });
  await page.screenshot({ path: testInfo.outputPath("sharing-single.png") });
  await page.keyboard.press("Escape");
  await expect(modal).not.toBeVisible();
  await expect(reader).toHaveAttribute("data-zikr-index", "3");
});

test("single Morning card keeps its contextual title and complete selected detail", async ({ page }, testInfo) => {
  const modal = await openSharing(page, "ar");
  await page.keyboard.press("Escape");
  const index = getAzkarForMode("morning", "complete").findIndex((zikr) => zikr.id === "m-hm-87");
  expect(index).toBeGreaterThanOrEqual(0);
  await page.goto(`./#/azkar/morning/${index + 1}`);
  await page.getByTestId("reader-share-dock-button").click();
  await expect(modal.getByRole("img").first()).toBeVisible();
  await sharingSingleContent(modal);
  await modal.getByRole("combobox", { name: "محتوى البطاقة" }).click();
  await page.getByRole("option", { name: "التفاصيل كاملة", exact: true }).click();
  await expect(modal.getByRole("img").first().or(modal.getByRole("alert")).first()).toBeVisible();
  if (await modal.getByRole("alert").isVisible())
    await modal.getByRole("button", { name: "استخدام صورة قراءة طويلة", exact: true }).click();
  await expect(modal.getByRole("img").first()).toBeVisible();
  await sharingStep(modal, "share");
  await modal.getByText("قراءة نص هذه البطاقة", { exact: true }).click();
  await expect(modal.getByRole("heading", { name: "من أذكار الصباح", exact: true })).toBeVisible();
  await expect(modal.getByText("الترجمة الإنجليزية", { exact: true }).first()).toBeVisible();
  const download = page.waitForEvent("download");
  await sharingStep(modal, "share");
  await modal.getByRole("button", { name: "حفظ", exact: true }).click();
  await (await download).saveAs(testInfo.outputPath("morning-single-full.png"));
  await expectDividerClearance(page);
});

test("complete cards, compatible formats and ZIP saving are usable on a narrow screen", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const modal = await openSharing(page, "ar", "before-sleep", true);
  await revealImageSettings(modal);
  await expect(modal.getByRole("button", { name: "ليلي · سماء الليل" })).toHaveAttribute("aria-pressed", "true");
  for (const [option, height] of [
    ["صورة طويلة للمحادثات", 2920],
    ["حالة · ٩:١٦", 1920],
  ] as const) {
    await modal.getByRole("combobox", { name: "مقاس الصورة" }).click();
    await expect(page.getByRole("option", { name: "مربع · ١:١", exact: true })).toBeEnabled();
    const choice = page.getByRole("option", { name: option, exact: true });
    await expect(choice).toBeEnabled();
    await choice.click();
    await expect(modal.getByRole("img").first()).toHaveAttribute("height", String(height));
    await expect(modal.getByText("جارٍ تجهيز بقية البطاقات…")).toHaveCount(0);
  }
  const imageDownload = page.waitForEvent("download");
  await sharingStep(modal, "share");
  await modal.getByRole("button", { name: "حفظ", exact: true }).click();
  await (await imageDownload).saveAs(testInfo.outputPath("midnight-collection.png"));
  await expectDividerClearance(page);
  const download = page.waitForEvent("download");
  await sharingStep(modal, "share");
  await sharingScope(modal, "all");
  await sharingStep(modal, "share");
  await modal.locator("[data-sharing-download]").click();
  expect((await download).suggestedFilename()).toBe("azkar-cards.zip");
  const overflow = await modal.evaluate((element) => element.scrollWidth > element.clientWidth + 1);
  expect(overflow).toBe(false);
  await modal.evaluate((element) => {
    element.querySelector<HTMLElement>('[data-testid="sharing-scroll"]')!.scrollTop = 0;
  });
  await page.screenshot({ path: testInfo.outputPath("sharing-narrow.png") });
});

test("emerald cards support QR, keyboard navigation and enlarged text", async ({ page }, testInfo) => {
  const modal = await openSharing(page, "en", "evening");
  await expect(modal.getByText("Preparing the remaining cards…")).toHaveCount(0);
  await sharingContent(modal);
  const previousImage = await modal.getByRole("img").first().getAttribute("src");
  await modal.getByRole("checkbox", { name: "Add a reading-link QR" }).check();
  await expect(modal.getByRole("img").first()).not.toHaveAttribute("src", previousImage!);
  await expect(modal.getByText("Preparing the remaining cards…")).toHaveCount(0);
  const preview = modal.getByRole("button", { name: "Enlarge preview" }).first();
  await preview.focus();
  await page.keyboard.press("End");
  await expect(modal.getByRole("button", { name: "Next card" })).toBeDisabled();
  // A valid PNG can still lose font glyphs if their exact face is not ready.
  // The download footer is painted on the final generated card.
  const footerBands = Object.fromEntries(
    (
      [
        ["story", 1920],
        ["portrait", 1350],
        ["square", 1080],
        ["tall", 2920],
      ] as const
    ).map(([format, height]) => [height, shareFooterBox(shareFooterAnchor(format, height))]),
  );
  const websiteInk = await modal
    .getByTestId("sharing-preview")
    .locator(".sharing-preview-image img")
    .first()
    .evaluate(async (element, footerBands) => {
      const image = element as HTMLImageElement;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(image, 0, 0);
      const footer = footerBands[canvas.height];
      if (!footer) throw new Error(`Unexpected share preview dimensions: ${canvas.width}×${canvas.height}`);
      const pixels = ctx.getImageData(footer.x + 24, footer.y + footer.height - 112, 280, 88).data;
      let ink = 0;
      for (let i = 0; i < pixels.length; i += 4)
        if (pixels[i]! > 180 && pixels[i + 1]! > 150 && pixels[i + 2]! < 180) ink++;
      return ink;
    }, footerBands);
  expect(websiteInk).toBeGreaterThan(100);
  await page.keyboard.press("Home");
  await expect(modal.getByRole("button", { name: "Previous card" })).toBeDisabled();
  const imageDownload = page.waitForEvent("download");
  await sharingStep(modal, "share");
  await modal.getByRole("button", { name: "Save", exact: true }).click();
  await (await imageDownload).saveAs(testInfo.outputPath("emerald-collection-qr.png"));
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  expect(await modal.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  const results = await new AxeBuilder({ page })
    .include('[data-testid="collection-share-modal"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  await modal.evaluate((element) => {
    element.querySelector<HTMLElement>('[data-testid="sharing-scroll"]')!.scrollTop = 0;
  });
  await page.screenshot({ path: testInfo.outputPath("sharing-enlarged.png") });
});

test("long surahs share sourced reminders with exact Mushaf links", async ({ page }, testInfo) => {
  await openSharing(page, "en", "before-sleep", true);
  const items = getAzkarForMode("before_sleep", "complete");
  for (const id of ["s-hm-110a", "s-hm-110b"]) {
    await page.getByTestId("modal-close-button").click();
    const index = items.findIndex((item) => item.id === id);
    const item = items[index]!;
    await page.goto(`./#/azkar/before-sleep/${index + 1}`);
    await expect(page.getByTestId("reader-screen")).toHaveAttribute("data-zikr-id", id);
    await expect(page.getByTestId("reader-share-dock-button")).toHaveCount(0);
    await page.getByTestId("reader-surah-share-button").click();
    const modal = page.getByTestId("collection-share-modal");
    await expect(modal.getByRole("img").first()).toBeVisible();
    await expect(modal.getByRole("img").first()).toHaveJSProperty("naturalHeight", 1920);
    await sharingStep(modal, "share");
    await modal.getByText("Read the text on this card", { exact: true }).click();
    await expect(modal.getByRole("heading", { name: item.surahNameEnglish, exact: true })).toBeVisible();
    const download = page.waitForEvent("download");
    await sharingStep(modal, "share");
    await modal.getByRole("button", { name: "Save", exact: true }).click();
    await (await download).saveAs(testInfo.outputPath(`${id}-reminder.png`));
    await sharingCaption(modal);
    const text = await modal.getByRole("textbox").inputValue();
    expect(text).toContain(item.surahNameEnglish);
    expect(text).toContain("Read the complete surah in the Mushaf");
    expect(text).not.toContain(item.arabicText);
    expect(text).not.toContain(item.arabicText.slice(0, 80));
    expect(await sharingReadingLink(modal)).toMatch(new RegExp(`#/quran/${item.mushafPages![0]!.page}$`, "u"));
  }
});

test("selection, theme changes and persistent actions preserve user control @cross-browser", async ({
  page,
}, testInfo) => {
  const modal = await openSharing(page, "en");
  await expect(modal.getByText("Preparing the remaining cards…")).toHaveCount(0);
  await modal.getByRole("button", { name: "Next card", exact: true }).click();
  const previousAlt = await modal.getByRole("img").first().getAttribute("alt");
  await revealImageSettings(modal);
  await modal.getByRole("button", { name: "Ivory · Cream", exact: true }).click();
  await expect(modal.getByText("Preparing the remaining cards…")).toHaveCount(0);
  await expect(modal.getByRole("img").first()).toHaveAttribute("alt", previousAlt!);
  await sharingStep(modal, "share");
  await sharingScope(modal, "selected");
  await modal.getByRole("checkbox", { name: "Select card 2", exact: true }).check();
  for (const checkbox of await modal.getByRole("checkbox", { name: /^Select card / }).all()) {
    const label = checkbox.locator("..");
    expect(await label.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  }
  await sharingStep(modal, "share");
  const actions = modal.getByTestId("sharing-actions");
  await expect(actions.getByRole("button", { name: "Share image", exact: true })).toBeDisabled();
  const download = page.waitForEvent("download");
  await actions.getByRole("button", { name: "Save", exact: true }).click();
  expect((await download).suggestedFilename()).toMatch(/002-of-/u);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await actions.scrollIntoViewIfNeeded();
  const box = await actions.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(700);
  // Keep the exact viewport assertion through live resize and font reflow.
  for (const height of [699, 701, 700]) {
    await page.setViewportSize({ width: 320, height });
    await actions.evaluate(async () => {
      await document.fonts.ready;
    });
    await actions.scrollIntoViewIfNeeded();
    const geometry = await actions.boundingBox();
    expect(geometry!.y).toBeGreaterThanOrEqual(0);
    expect(geometry!.y + geometry!.height).toBeLessThanOrEqual(height);
    expect(await modal.getByTestId("sharing-scroll").evaluate((element) => element.clientHeight)).toBeGreaterThan(0);
  }
  for (const name of ["Copy text", "Copy reading link"]) {
    const button = modal.getByRole("button", { name, exact: true });
    const dimensions = await button.evaluate((element) => ({
      content: element.scrollWidth,
      control: element.clientWidth,
    }));
    expect(dimensions.content, `${name} label must fit its ${dimensions.control}px control`).toBeLessThanOrEqual(
      dimensions.control + 1,
    );
  }
  for (let index = 0; index < 12; index += 1) {
    await page.keyboard.press("Tab");
    expect(await modal.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  }
  await page.screenshot({ path: testInfo.outputPath("sharing-selection-200percent.png") });
  await page.keyboard.press("Escape");
  await expect(modal).not.toBeVisible();
});

test("shared reader links preserve content across recipient routine preferences", async ({ page, browser }) => {
  await openSharing(page, "en");
  await page.getByTestId("modal-close-button").click();
  await page.goto("./#/azkar/morning/20");
  const reader = page.getByTestId("reader-screen");
  await expect(reader).toBeVisible();
  const expectedId = await reader.getAttribute("data-zikr-id");
  await reader.getByTestId("reader-share-dock-button").click();
  const modal = page.getByTestId("collection-share-modal");
  await sharingSingleContent(modal);
  const url = await sharingReadingLink(modal);
  const recipient = await browser.newContext();
  try {
    await recipient.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language: "en", reduceMotion: true, routineModes: { morning: "core" } },
            profile: { displayName: "Guest", isGuest: true },
          }),
        );
    });
    const destination = await recipient.newPage();
    await destination.goto(url);
    await expect(destination.getByTestId("reader-screen")).toHaveAttribute("data-zikr-id", expectedId!);
    await destination.reload();
    await expect(destination.getByTestId("reader-screen")).toHaveAttribute("data-zikr-id", expectedId!);
    const counter = destination.getByTestId("counter-surface");
    const label = await counter.getAttribute("aria-label");
    const prescribed = Number(label?.match(/0\s*\/\s*(\d+)$/u)?.[1]);
    expect(prescribed).toBeGreaterThan(0);
    for (let repetition = 0; repetition < prescribed; repetition += 1) await counter.click();
    await expect
      .poll(() => destination.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).completed.morning))
      .toContain(expectedId!);
    expect(
      await destination.evaluate(
        () => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.routineModes.morning,
      ),
    ).toBe("core");
    // The routine selector belongs to the desktop reader sidebar. Keep the
    // recipient identity/completion checks at the project's supplied width,
    // then expose that sidebar for the explicit preference-change assertion.
    await destination.setViewportSize({ width: 1440, height: 900 });
    await destination.getByTestId("reader-sidebar-toggle").click();
    await destination.getByTestId("routine-mode-filter").click();
    await destination.getByRole("menuitemradio", { name: /^Core/u }).click();
    await expect(destination.getByTestId("reader-screen")).toBeVisible();
    await expect(destination).not.toHaveURL(/mode=/u);
    const selectedCoreId = await destination.getByTestId("reader-screen").getAttribute("data-zikr-id");
    await destination.reload();
    await expect(destination.getByTestId("reader-screen")).toHaveAttribute("data-zikr-id", selectedCoreId!);
  } finally {
    await recipient.close();
  }
});

for (const language of ["ar", "en"] as const) {
  test(`sharing footer stays concise with icons in ${language}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 700 });
    const modal = await openSharing(page, language, "before-sleep", true);
    const actions = modal.getByTestId("sharing-export-actions");
    const labels = language === "ar" ? ["مشاركة الصورة", "حفظ", "نسخ الصورة"] : ["Share image", "Save", "Copy image"];
    await expect(actions.getByRole("button")).toHaveText(labels);
    await expect(
      actions.getByRole("button", { name: t(language, "shareStudio.backToPreview"), exact: true }),
    ).toHaveCount(0);
    await expect(
      modal.getByText(language === "ar" ? "خيارات الحفظ والنسخ" : "Save and copy options", { exact: true }),
    ).toHaveCount(0);
    const normal = await actions.getByRole("button").evaluateAll((buttons) =>
      buttons.map((button) => {
        const bounds = button.getBoundingClientRect();
        return { top: bounds.top, height: bounds.height, width: bounds.width, left: bounds.left, right: bounds.right };
      }),
    );
    expect(new Set(normal.slice(0, 2).map((button) => button.top)).size).toBe(1);
    expect(normal[2]!.top).toBeGreaterThanOrEqual(normal[1]!.top + normal[1]!.height);
    expect(normal[2]!.left).toBeCloseTo(Math.min(normal[0]!.left, normal[1]!.left), 0);
    expect(normal[2]!.right).toBeCloseTo(Math.max(normal[0]!.right, normal[1]!.right), 0);
    for (const button of normal) {
      expect(button.height).toBeGreaterThanOrEqual(44);
      expect(button.width).toBeGreaterThanOrEqual(44);
    }
    await expect(actions.locator('button svg[aria-hidden="true"]')).toHaveCount(3);
    await page.screenshot({ path: testInfo.outputPath(`sharing-footer-${language}.png`) });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    for (const label of labels) {
      const button = actions.getByRole("button", { name: label, exact: true });
      await expect(button).toBeVisible();
      expect(await button.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    }
    expect(await modal.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`sharing-footer-200percent-${language}.png`) });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "";
    });
    const scan = await new AxeBuilder({ page })
      .include('[data-testid="collection-share-modal"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(scan.violations).toEqual([]);
  });
}
