import { sharingStep, sharingCaption } from "./helpers/sharing";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { t } from "../src/app/i18n";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";

const hadithReadings = Object.values(
  JSON.parse(readFileSync("src/app/content/benefitsHadithReadings.json", "utf8")),
) as { ar: string; en: string }[];

async function seed(page: Page, language: "ar" | "en") {
  await fixtureReminderCatalogue(page);
  await page.addInitScript((language) => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language, themeMode: "midnight", reduceMotion: true }, profile: { isGuest: true } }),
    );
    const draws: { text: string; font: string }[] = [];
    Object.assign(window, { sharingDraws: draws });
    const original = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      if (this.canvas.width === 1080) draws.push({ text: args[0], font: this.font });
      return original.apply(this, args);
    };
  }, language);
}

for (const language of ["ar", "en"] as const) {
  test(`complete Benefits sharing continues long narrations and exports all 21 in ${language} @cross-browser`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: language === "ar" ? 390 : 1280, height: 900 });
    await seed(page, language);
    await page.goto("/#/benefits");
    await page.getByRole("tab", { name: /(?:Hadith|الأحاديث)/ }).click();
    await expect(page.getByRole("article")).toHaveCount(15);
    const opener = page.getByTestId("share-benefits-collection-button");
    await opener.click();
    const modal = page.getByTestId("collection-share-modal");
    await sharingStep(modal, "share");
    const save = modal
      .getByTestId("sharing-actions")
      .getByTestId("sharing-export-actions")
      .locator("[data-sharing-download]");
    await expect(save).toBeEnabled({ timeout: 60000 });
    await expect(modal.getByRole("alert")).toHaveCount(0);
    await expect(modal.getByText(t(language, "shareStudio.scopeall"), { exact: true })).toBeVisible();
    const draws = await page.evaluate(
      () => (window as unknown as { sharingDraws: { text: string; font: string }[] }).sharingDraws,
    );
    // The polished layout uses whole-pack card numbering and continuation cues.
    const cardNumber = new RegExp(
      `^${t(language, "shareStoryPack.pageCount", { current: "(\\S+)", total: "(\\S+)" })}$`,
      "u",
    );
    expect(draws.some((draw) => cardNumber.test(draw.text))).toBe(true);
    expect(draws.some((draw) => draw.text === t(language, "shareStudio.continuedBefore"))).toBe(true);
    expect(draws.some((draw) => draw.text === t(language, "shareStudio.continuedAfter"))).toBe(true);
    const numbering = draws.filter((draw) => cardNumber.test(draw.text));
    expect(numbering.length).toBeGreaterThan(0);
    expect(numbering.every((draw) => !(language === "en" ? /[٠-٩۰-۹]/u : /[0-9۰-۹]/u).test(draw.text))).toBe(true);
    expect(draws.some((draw) => /مرة واحدة|Repeat once/u.test(draw.text))).toBe(false);
    const downloaded = page.waitForEvent("download");
    await save.click();
    const archivePath = testInfo.outputPath(`benefits-all-${language}.zip`);
    await (await downloaded).saveAs(archivePath);
    const zip = await readFile(archivePath);
    expect(hadithReadings).toHaveLength(21);
    for (const item of hadithReadings) expect(zip.includes(Buffer.from(item[language]))).toBe(true);
    await expect(save).toBeEnabled();
    await expect.poll(() => save.evaluate((node) => getComputedStyle(node).opacity)).toBe("1");
    await expect
      .poll(() =>
        modal
          .getByRole("switch", { name: t(language, "shareStudio.includeCaption"), exact: true })
          .evaluate((node) => getComputedStyle(node).opacity),
      )
      .toBe("1");
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="collection-share-modal"]').analyze()).violations,
    ).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`benefits-all-${language}.png`) });
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
  });

  test(`Quran Benefits exports use the Mushaf page font in ${language} @cross-browser`, async ({ page }, testInfo) => {
    const fontUrl = "https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p23.woff2";
    const fontBytes = await readFile("e2e/fixtures/qcf-v2-page-23.woff2");
    await page.route(fontUrl, (route) => route.fulfill({ status: 200, contentType: "font/woff2", body: fontBytes }));
    await page.setViewportSize({ width: language === "ar" ? 320 : 1280, height: 900 });
    await seed(page, language);
    await page.goto("/#/benefits");
    const opener = page.getByRole("article").nth(1).getByRole("button");
    await opener.click();
    const modal = page.getByTestId("collection-share-modal");
    await sharingStep(modal, "share");
    await expect(modal.getByRole("button", { name: t(language, "shareStudio.save"), exact: true })).toBeEnabled({
      timeout: 60000,
    });
    await expect
      .poll(() =>
        page.evaluate(() =>
          (window as unknown as { sharingDraws: { text: string; font: string }[] }).sharingDraws.some((draw) =>
            draw.font.includes("qcf-v2-page-23"),
          ),
        ),
      )
      .toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`quran-mushaf-${language}.png`) });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    expect(await modal.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
  });

  test(`Home reminder shares its displayed reading and restores the trigger in ${language} @cross-browser`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: language === "ar" ? 390 : 1280, height: 900 });
    await seed(page, language);
    await page.clock.setFixedTime(new Date("2026-10-19T13:00:00+03:00"));
    await page.goto("/#/home");
    const card = page.getByTestId("home-daily-evidence");
    const quotation = () =>
      card.getByTestId("daily-evidence-hadith").evaluate((node) => {
        const semantic = node.cloneNode(true) as HTMLElement;
        semantic.querySelectorAll('[aria-hidden="true"]').forEach((element) => element.remove());
        return semantic.textContent ?? "";
      });
    const quote = await quotation();
    const opener = card.getByTestId("daily-evidence-share");
    await expect(opener).toBeVisible();
    const size = (await opener.boundingBox())!;
    expect(size.width).toBeGreaterThanOrEqual(44);
    expect(size.height).toBeGreaterThanOrEqual(44);
    await card.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath(`home-reminder-${language}.png`) });
    await opener.focus();
    await page.keyboard.press("Enter");
    const modal = page.getByTestId("collection-share-modal");
    await sharingStep(modal, "share");
    await expect(modal.getByRole("img").first()).toBeVisible();
    await sharingCaption(modal);
    const clean = (text: string) =>
      text
        .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, "")
        .replace(/\s+/gu, " ")
        .trim();
    expect(clean(await modal.getByRole("textbox").inputValue())).toContain(clean(quote));
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
    await expect.poll(quotation).toBe(quote);
  });
}

for (const view of [
  { language: "ar" as const, width: 320, theme: "midnight", enlarged: true },
  { language: "en" as const, width: 390, theme: "light", enlarged: false },
  { language: "ar" as const, width: 768, theme: "dark", enlarged: false },
  { language: "en" as const, width: 1440, theme: "midnight", enlarged: false },
]) {
  test(`Benefits tabs, sources and native scroll at ${view.width}px in ${view.language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: view.width, height: 800 });
    await seed(page, view.language);
    await page.addInitScript(({ theme }) => {
      const state = JSON.parse(localStorage.getItem("azkarapp.state.v1")!);
      state.settings.themeMode = theme;
      state.settings.reduceTransparency = true;
      localStorage.setItem("azkarapp.state.v1", JSON.stringify(state));
    }, view);
    await page.goto("/#/benefits");
    if (view.enlarged) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await page.evaluate(() => document.fonts.ready);
    const tabs = page.getByRole("tab");
    await expect(tabs).toHaveCount(3);
    const geometry = await tabs.evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return {
          top: rect.top,
          left: rect.left,
          right: rect.right,
          width: rect.width,
          height: rect.height,
          overflow: node.scrollWidth - node.clientWidth,
        };
      }),
    );
    expect(Math.max(...geometry.map((r) => r.top)) - Math.min(...geometry.map((r) => r.top))).toBeLessThanOrEqual(1);
    for (const rect of geometry) {
      expect(rect.height).toBeGreaterThanOrEqual(44);
      expect(rect.width).toBeGreaterThanOrEqual(44);
      expect(rect.left).toBeGreaterThanOrEqual(0);
      expect(rect.right).toBeLessThanOrEqual(view.width);
      expect(rect.overflow).toBeLessThanOrEqual(1);
    }
    expect(
      await tabs.evaluateAll((nodes) =>
        nodes.every((node) => {
          const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
          let textNode: Node | null;
          while ((textNode = walker.nextNode())) {
            for (const word of textNode.textContent!.matchAll(/\S+/gu)) {
              const range = document.createRange();
              range.setStart(textNode, word.index);
              range.setEnd(textNode, word.index + word[0].length);
              const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
              if (
                rects.length &&
                Math.max(...rects.map((rect) => rect.top)) >= Math.min(...rects.map((rect) => rect.bottom))
              )
                return false;
            }
          }
          return true;
        }),
      ),
    ).toBe(true);
    const share = page.getByTestId("share-benefits-collection-button");
    if (view.width < 480) {
      await expect(share).toHaveCSS("width", "44px");
      await expect(share).toHaveCSS("height", "44px");
    }
    await tabs.first().focus();
    await page.keyboard.press("End");
    await expect(tabs.last()).toBeFocused();
    await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Home");
    await expect(tabs.first()).toBeFocused();
    const region = page.getByTestId("benefits-scroll-region");
    expect((await region.boundingBox())!.height).toBeGreaterThanOrEqual(88);
    const source = region.getByRole("link").first();
    await expect(source).toHaveAttribute("target", "_blank");
    await expect(source).toHaveAttribute("rel", "noopener noreferrer");
    await expect(source).toHaveAccessibleDescription(t(view.language, "common.opensNewTab"));
    await expect(region).not.toHaveAttribute("data-scroll-before");
    await expect(region).toHaveAttribute("data-scroll-after");
    await page.screenshot({ path: info.outputPath("benefits-start.png"), scale: "css" });
    await region.focus();
    await page.keyboard.press("PageDown");
    await expect(region).toHaveAttribute("data-scroll-before");
    // Native keyboard scrolling above proves the region is reachable. Resolve
    // the endpoint against the current extent while fonts and cards settle.
    await expect
      .poll(async () =>
        region.evaluate((node) => {
          node.scrollTo({ top: node.scrollHeight, behavior: "instant" });
          return node.scrollHeight - node.clientHeight - node.scrollTop;
        }),
      )
      .toBeLessThanOrEqual(1);
    await expect(region).not.toHaveAttribute("data-scroll-after");
    expect(
      await region.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.bottom - 2));
      }),
    ).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath("benefits-scrolled.png"), scale: "css" });
  });
}
