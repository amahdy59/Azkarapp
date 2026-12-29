import { test, expect, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { learningT } from "../src/app/i18n/learning";

for (const variant of [
  { width: 390, height: 844, language: "ar", themeMode: "navy", appMaterial: "glass", enlarged: false },
  { width: 1280, height: 900, language: "ar", themeMode: "dark", appMaterial: "solid", enlarged: false },
  { width: 1280, height: 900, language: "en", themeMode: "navy", appMaterial: "glass", enlarged: false },
  { width: 320, height: 900, language: "ar", themeMode: "light", appMaterial: "solid", enlarged: true },
  { width: 768, height: 1024, language: "en", themeMode: "light", appMaterial: "glass", enlarged: false },
  { width: 320, height: 900, language: "en", themeMode: "navy", appMaterial: "glass", enlarged: true },
])
  test(`@cross-browser book toolbar, language and stable feedback ${variant.width}-${variant.language}`, async ({
    page,
  }, testInfo) => {
    const ar = variant.language === "ar";
    await page.setViewportSize(variant);
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript((settings) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings }));
    }, variant);
    await page.goto("/#/learn/al-wird-an-nabawi/p-8");
    const reader = page.locator(".learning-reader");
    const content = page.getByTestId("learning-content");
    await expect(content).toHaveAttribute("lang", "ar");
    if (variant.enlarged) await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    await page.evaluate(() => document.fonts.ready);
    const previous = page.locator(".learn-turn-previous");
    const next = page.locator(".learn-turn-next");
    await expect(previous).toHaveAccessibleName(ar ? "الصفحة السابقة" : "Previous page");
    await expect(next).toHaveAccessibleName(ar ? "الصفحة التالية" : "Next page");
    const appearance = (button: Locator) =>
      button.evaluate((element) => {
        const style = getComputedStyle(element),
          label = getComputedStyle(element.querySelector("span")!);
        return {
          background: style.backgroundColor,
          color: style.color,
          radius: style.borderRadius,
          width: element.getBoundingClientRect().width,
          height: element.getBoundingClientRect().height,
          labelPosition: label.position,
        };
      });
    expect(await appearance(previous)).toEqual(await appearance(next));
    const labelWidth = await previous.locator("span").evaluate((element) => element.getBoundingClientRect().width);
    if (variant.width >= 360) expect(labelWidth).toBeGreaterThan(20);
    else {
      expect(labelWidth).toBe(1);
      expect((await previous.boundingBox())!.width).toBeGreaterThanOrEqual(44);
      expect((await next.boundingBox())!.width).toBeGreaterThanOrEqual(44);
    }
    expect(await reader.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    const before = await page.locator(".learn-reading-scroll").boundingBox();
    expect(before!.height).toBeGreaterThan(variant.height * 0.35);
    await expect(reader.locator("header")).toHaveCount(1);
    await expect(reader.locator("header button")).toHaveCount(3);
    await expect(reader.locator("header")).not.toContainText(ar ? "الفهرس" : "Contents");
    await expect(reader.locator(".learn-sidebar-heading, .learn-section-tools, .learn-reader-toolbar")).toHaveCount(0);
    await expect(reader.locator(".learn-reading-scroll .learn-bookmark-button")).toHaveCount(0);
    if (!variant.enlarged) {
      const header = await page.locator(".learn-reader-header").boundingBox();
      expect(header!.height).toBeLessThan(variant.width >= 768 ? 61 : 81);
    } else {
      const title = await reader.locator(".learn-reader-title").boundingBox();
      expect(title!.width).toBeGreaterThan(variant.width * 0.7);
      const prevBox = (await previous.boundingBox())!;
      const nextBox = (await next.boundingBox())!;
      const location = (await reader.locator(".learn-reader-position").boundingBox())!;
      for (const turn of [prevBox, nextBox]) {
        expect(turn.y + turn.height).toBeGreaterThan(location.y);
        expect(turn.y).toBeLessThan(location.y + location.height);
      }
    }
    const frame = (await page.locator(".learn-reader-header").boundingBox())!;
    for (const part of [".learn-reading-measure", ".learn-reader-navigation"]) {
      const bounds = (await page.locator(part).boundingBox())!;
      expect(Math.abs(bounds.x - frame.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(bounds.width - frame.width)).toBeLessThanOrEqual(1);
    }
    const footerBefore = await page.locator(".learn-reader-footer").boundingBox();
    if (!variant.enlarged) {
      const dock = await reader.locator(".learn-reader-navigation").boundingBox();
      const contents = await reader.locator("footer .learn-contents-toggle").boundingBox();
      expect(dock!.height).toBeLessThan(75);
      expect(contents!.y + contents!.height).toBeLessThanOrEqual(dock!.y);
    }
    const sourcePage = await page.locator(".learn-reader-position").textContent();
    await reader
      .getByRole("button", { name: ar ? "حفظ علامة لهذا المقطع" : "Bookmark this section", exact: true })
      .click();
    await expect(
      reader.getByRole("button", { name: ar ? "إزالة علامة هذا المقطع" : "Remove this bookmark", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".learn-reader-position")).toBeVisible();
    await expect(page.locator(".learn-reader-position")).toHaveText(sourcePage!);
    const after = await page.locator(".learn-reading-scroll").boundingBox();
    const footerAfter = await page.locator(".learn-reader-footer").boundingBox();
    expect(after!.height).toBeCloseTo(before!.height, 0);
    expect(after!.y).toBeCloseTo(before!.y, 0);
    expect(footerAfter!.height).toBeCloseTo(footerBefore!.height, 0);
    await page.screenshot({
      path: testInfo.outputPath(`reader-toolbar-${variant.width}-${variant.language}-saved.png`),
      fullPage: true,
    });
    const options = reader.getByRole("button", {
      name: ar ? "خيارات القراءة" : "Reading options",
      exact: true,
    });
    await options.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("data-dropdown-surface", "");
    await dialog.getByRole("tab", { name: learningT(ar ? "ar" : "en", "aboutBookSection"), exact: true }).click();
    await expect(dialog.getByRole("radio", { name: ar ? "العربية" : "Arabic", exact: true })).toBeChecked();
    await expect(dialog.getByRole("radio", { name: ar ? "الإنجليزية" : "English", exact: true })).toBeVisible();
    await dialog.getByText(ar ? "حالة النسخة ونطاقها" : "Edition status and coverage", { exact: true }).click();
    await expect(dialog.locator("details[open] p")).toBeVisible();
    expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations).toEqual([]);
    await page.screenshot({
      path: testInfo.outputPath(`reader-toolbar-${variant.width}-${variant.language}-edition.png`),
      fullPage: true,
    });
    await page.keyboard.press("Escape");
    await expect(options).toBeFocused();
    await expect(page.locator(".learn-sidebar")).toHaveCount(0);
    const contents = reader.getByRole("button", { name: ar ? "الفهرس والبحث" : "Contents & search", exact: true });
    await contents.click();
    const index = page.getByRole("dialog");
    const selected = index.locator('a[aria-current="location"]');
    await expect(selected).toHaveCount(1);
    await expect(selected).toHaveAttribute("href", /\/p-4$/);
    await expect(selected).toHaveCSS("font-weight", "700");
    const distant = index.locator(".learn-contents-list a").nth(-2);
    const target = await distant.getAttribute("href");
    await distant.click();
    await expect(index).toBeHidden();
    await contents.click();
    await expect(selected).toHaveAttribute("href", target!);
    const row = await selected.boundingBox();
    const region = await index.locator(".learn-contents-list").boundingBox();
    expect(row!.y).toBeGreaterThanOrEqual(region!.y - 1);
    expect(row!.y + row!.height).toBeLessThanOrEqual(region!.y + region!.height + 1);
    if (variant.enlarged) {
      const dialogBox = await index.boundingBox();
      for (const tab of await index.getByRole("tab").all()) {
        const tabBox = await tab.boundingBox();
        expect(tabBox!.width).toBeGreaterThan(dialogBox!.width * 0.65);
        expect(tabBox!.height).toBeLessThan(90);
      }
    }
    await page.screenshot({
      path: testInfo.outputPath(`reader-toolbar-${variant.width}-${variant.language}-contents.png`),
      fullPage: true,
    });
    await expect(index.getByRole("tab", { name: ar ? "العناوين" : "Sections", exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(contents).toBeFocused();
    expect((await new AxeBuilder({ page }).include(".learning-reader").analyze()).violations).toEqual([]);
    for (const button of await page.locator(".learn-reader-header button, .learn-reader-footer button").all()) {
      const box = await button.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(43.9);
      expect(box!.height).toBeGreaterThanOrEqual(43.9);
      expect(
        await button.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          return element.contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2));
        }),
      ).toBe(true);
    }
    await page.goto("/#/learn/dalil-al-mutamir/p-1?lang=en");
    await expect(content).toHaveAttribute("lang", "en");
    await expect(reader.locator("h1")).toHaveAttribute("lang", "en");
    await page.screenshot({
      path: testInfo.outputPath(`reader-toolbar-${variant.width}-${variant.language}-english.png`),
      fullPage: true,
    });
    await options.click();
    await page
      .getByRole("dialog")
      .getByRole("tab", { name: learningT(ar ? "ar" : "en", "aboutBookSection"), exact: true })
      .click();
    const edition = page
      .getByRole("dialog")
      .locator("details")
      .filter({ has: page.getByText(learningT(ar ? "ar" : "en", "editionStatus"), { exact: true }) });
    await edition.locator("summary").click();
    await expect(edition).toContainText(learningT(ar ? "ar" : "en", "englishDraft"));
    await expect(
      page.getByRole("dialog").getByRole("radio", { name: ar ? "الإنجليزية" : "English", exact: true }),
    ).toBeChecked();
    await page
      .getByRole("dialog")
      .getByRole("radio", { name: ar ? "العربية" : "Arabic", exact: true })
      .check();
    await page.keyboard.press("Escape");
    await expect(content).toHaveAttribute("lang", "ar");
  });
