import { expectLessonDock } from "./lessonDock";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function prepare(page: Page, language: "ar" | "en", themeMode = "midnight", appMaterial = "glass") {
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(
    ({ language, themeMode, appMaterial }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, themeMode, appMaterial, reduceMotion: true } }),
      );
    },
    { language, themeMode, appMaterial },
  );
}

async function expectCurrentInList(page: Page) {
  const dialog = page.getByRole("dialog");
  const current = dialog.locator('[aria-current="step"]');
  await expect(current).toBeFocused();
  const bounds = await current.evaluate((el) => {
    const list = el.closest("ol")!;
    const row = el.getBoundingClientRect();
    const viewport = list.getBoundingClientRect();
    return {
      top: row.top,
      bottom: row.bottom,
      height: row.height,
      listTop: viewport.top,
      listBottom: viewport.bottom,
      listHeight: list.clientHeight,
    };
  });
  expect(bounds.top).toBeGreaterThanOrEqual(bounds.listTop - 1);
  if (bounds.height <= bounds.listHeight) expect(bounds.bottom).toBeLessThanOrEqual(bounds.listBottom + 1);
}

for (const config of [
  { language: "ar", width: 390, scale: 100 },
  { language: "en", width: 390, scale: 100 },
  { language: "ar", width: 320, scale: 200 },
  { language: "en", width: 320, scale: 200 },
] as const) {
  test(`@cross-browser current step and final basic focus ${config.language} ${config.width} ${config.scale}`, async ({
    page,
  }, info) => {
    await prepare(page, config.language);
    await page.setViewportSize({ width: config.width, height: 844 });
    const ar = config.language === "ar";
    for (const guide of ["wudu", "prayer"] as const) {
      await page.goto(`/#/learn/guides/${guide}/lesson-${guide === "wudu" ? "W-00" : "P-00"}`);
      await expect(page.locator("#curriculum-step-heading")).toBeVisible();
      await page.evaluate((scale) => {
        document.documentElement.style.fontSize = `${scale}%`;
      }, config.scale);
      await page.evaluate(() => document.fonts.ready);
      const trigger = page.locator(".curriculum-inline-step .worship-step-picker-trigger");
      await trigger.click();
      await page.getByRole("dialog").locator(".worship-step-picker-list button").last().click();
      await expect(page.locator("#curriculum-step-heading")).toBeFocused();
      const pane = page.locator("[data-worship-scroll]");
      const scroll = await pane.evaluate((el) => el.scrollTop);
      await trigger.click();
      await expectCurrentInList(page);
      expect(await pane.evaluate((el) => el.scrollTop)).toBe(scroll);
      expect(await page.evaluate(() => document.scrollingElement?.scrollTop)).toBe(0);
      if (info.project.name === "desktop-chromium")
        await page.screenshot({
          path: info.outputPath(`${guide}-current-${config.language}-${config.width}-${config.scale}.png`),
        });
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();

      await page.goto(`/#/learn/guides/${guide}/${guide === "wudu" ? "w13" : "p18"}`);
      await expect(page.locator(".worship-stage-title")).toBeVisible();
      const basicTrigger = page.locator(".worship-step-picker-trigger");
      await basicTrigger.click();
      await expectCurrentInList(page);
      await page.keyboard.press("Escape");
      await expect(basicTrigger).toBeFocused();
      await pane.evaluate((el) => {
        el.scrollTop = el.scrollHeight;
      });
      const final = page
        .locator(".worship-step-controls")
        .getByRole("button", { name: ar ? "عرض كل الخطوات" : "View all steps", exact: true });
      await expect(final).toHaveText(ar ? "كل الخطوات" : "All steps");
      await final.focus();
      await final.press("Enter");
      const review = page
        .locator(".worship-tabs")
        .getByRole("button", { name: ar ? "كل الخطوات" : "All steps", exact: true });
      await expect(review).toBeFocused();
      await expect(review).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".worship-step-list")).toBeVisible();
      expect(await page.evaluate(() => document.scrollingElement?.scrollTop)).toBe(0);
      await expect
        .poll(async () => {
          const bounds = (await review.boundingBox())!;
          return bounds.y >= 0 && bounds.y + bounds.height <= 844;
        })
        .toBe(true);
      if (info.project.name === "desktop-chromium")
        await page.screenshot({
          path: info.outputPath(`${guide}-review-${config.language}-${config.width}-${config.scale}.png`),
        });
    }
  });
}

for (const theme of [
  { themeMode: "light", appMaterial: "solid", language: "en" },
  { themeMode: "dark", appMaterial: "solid", language: "ar" },
  { themeMode: "midnight", appMaterial: "solid", language: "en" },
  { themeMode: "midnight", appMaterial: "glass", language: "ar" },
] as const) {
  test(`@cross-browser discoverable lesson saving and quiet ${theme.themeMode} ${theme.appMaterial} images`, async ({
    page,
  }, info) => {
    await prepare(page, theme.language, theme.themeMode, theme.appMaterial);
    await page.setViewportSize({ width: 1440, height: 900 });
    const ar = theme.language === "ar";
    for (const guide of ["wudu", "prayer"] as const) {
      await page.goto(`/#/learn/guides/${guide}/lesson-${guide === "wudu" ? "W-00" : "P-00"}`);
      await expect(page.locator("#curriculum-step-heading")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const about = page.locator(".curriculum-about");
      await expect(about).not.toHaveAttribute("open");
      const save = page.locator(".curriculum-save-trigger");
      await expect(save).toHaveAccessibleName(ar ? "احفظ هذا الدرس" : "Save this lesson");
      await expect(save).toHaveAttribute("aria-pressed", "false");
      expect(await save.evaluate((el) => Boolean(el.closest("details")))).toBe(false);
      const controls = await expectLessonDock(page.locator(".worship-step-controls"));
      const size = (await save.boundingBox())!;
      expect(size.height).toBeGreaterThanOrEqual(44);
      expect(size.width).toBeGreaterThanOrEqual(44);
      await save.focus();
      await save.press("Enter");
      await expect(save).toHaveAttribute("aria-pressed", "true");
      await expect(save).toHaveAccessibleName(ar ? "أزل الدرس المحفوظ" : "Remove saved lesson");
      await expect(about).not.toHaveAttribute("open");
      await expect(page.getByRole("status").filter({ hasText: ar ? "حُفظ" : "Lesson saved" })).toBeVisible();
      expect(await expectLessonDock(page.locator(".worship-step-controls"))).toEqual(controls);
      await page.reload();
      await expect(save).toHaveAttribute("aria-pressed", "true");
      await save.click();
      await expect(save).toHaveAttribute("aria-pressed", "false");
      await page.reload();
      await expect(save).toHaveAttribute("aria-pressed", "false");
      const image = page.getByTestId("worship-artwork");
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
      expect(await image.evaluate((el) => getComputedStyle(el).objectFit)).toBe("contain");
      const matte = await page.locator(".worship-image-frame").evaluate((el) => {
        const style = getComputedStyle(el);
        const context = document.createElement("canvas").getContext("2d")!;
        const rgb = (color: string) => {
          context.clearRect(0, 0, 1, 1);
          context.fillStyle = color;
          context.fillRect(0, 0, 1, 1);
          return [...context.getImageData(0, 0, 1, 1).data];
        };
        const background = rgb(style.getPropertyValue("--background"));
        const muted = rgb(style.getPropertyValue("--muted"));
        const frame = rgb(style.backgroundColor);
        const inner = rgb(getComputedStyle(el.querySelector(".worship-image-wrap")!).backgroundColor);
        const distance = (a: number[], b: number[]) => Math.hypot(...a.slice(0, 3).map((v, i) => v - b[i]!));
        return {
          backgroundDistance: distance(frame, background),
          mutedDistance: distance(frame, muted),
          alpha: frame[3],
          inner,
        };
      });
      expect(matte.alpha).toBe(255);
      if (theme.appMaterial !== "glass") expect(matte.backgroundDistance).toBeLessThan(matte.mutedDistance);
      const axe = await new AxeBuilder({ page })
        .include(".worship-lesson-shell")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(axe.violations).toEqual([]);
      if (info.project.name === "desktop-chromium")
        await page.screenshot({
          path: info.outputPath(`${guide}-${theme.themeMode}-${theme.appMaterial}-${theme.language}.png`),
        });
    }
  });
}
for (const language of ["ar", "en"] as const) {
  test(`@cross-browser enlarged ${language} basic guide opens on its current instruction`, async ({ page }, info) => {
    await prepare(page, language);
    await page.setViewportSize({ width: 320, height: 740 });
    for (const guide of ["wudu", "prayer"]) {
      const prefix = guide === "wudu" ? "w" : "p";
      await page.goto(`/#/learn/guides/${guide}/${prefix}00`);
      const title = page.locator(".worship-stage-title");
      await expect(title).toBeVisible();
      await page.evaluate(async () => {
        document.documentElement.style.fontSize = "200%";
        await document.fonts.ready;
      });
      const pane = page.locator("[data-worship-scroll]");
      const next = page.locator(".worship-step-controls").getByRole("button").last();
      for (const step of [0, 1]) {
        if (step === 1) {
          await next.click();
          await expect(page).toHaveURL(new RegExp(`${prefix}01$`));
          await expect(title).toBeFocused();
        }
        const geometry = await pane.evaluate((node) => {
          const viewport = node.getBoundingClientRect();
          const title = node.querySelector(".worship-stage-title")!.getBoundingClientRect();
          const text = node.querySelector(".worship-explanation")!;
          const firstLetter = document.createRange();
          firstLetter.setStart(text.firstChild!, 0);
          firstLetter.setEnd(text.firstChild!, 1);
          return {
            headingTop: title.top - viewport.top,
            headingBottom: title.bottom - viewport.top,
            firstLineBottom: firstLetter.getBoundingClientRect().bottom - viewport.top,
            height: viewport.height,
            textWidth: text.clientWidth,
            progressWidth: node.querySelector("progress")!.getBoundingClientRect().width,
            overflow: node.scrollWidth - node.clientWidth,
          };
        });
        expect(geometry.headingTop).toBeGreaterThanOrEqual(0);
        expect(geometry.headingBottom).toBeLessThan(geometry.height);
        expect(geometry.firstLineBottom).toBeLessThanOrEqual(geometry.height);
        expect(geometry.textWidth).toBeGreaterThanOrEqual(240);
        expect(geometry.progressWidth).toBeGreaterThanOrEqual(240);
        expect(geometry.overflow).toBeLessThanOrEqual(1);
      }
      if (info.project.name === "desktop-chromium") {
        await page.screenshot({ path: info.outputPath(`basic-${guide}-${language}-200.png`) });
      }
    }
  });
}
