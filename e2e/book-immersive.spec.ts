import { chooseLearnOption } from "./helpers/learn-options";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { learningT } from "../src/app/i18n/learning";

const variants = [
  { language: "ar", width: 1024, height: 768, themeMode: "midnight", appMaterial: "solid", enlarged: false },
  { language: "ar", width: 390, height: 844, themeMode: "midnight", appMaterial: "glass", enlarged: false },
  { language: "en", width: 1440, height: 900, themeMode: "light", appMaterial: "glass", enlarged: false },
  { language: "ar", width: 320, height: 900, themeMode: "light", appMaterial: "glass", enlarged: true },
  { language: "en", width: 320, height: 900, themeMode: "midnight", appMaterial: "solid", enlarged: true },
  { language: "en", width: 768, height: 1024, themeMode: "dark", appMaterial: "glass", enlarged: false },
] as const;

for (const variant of variants) {
  test(`@cross-browser immersive books ${variant.language} ${variant.width}`, async ({ page }, info) => {
    const label = (key: Parameters<typeof learningT>[1]) => learningT(variant.language, key);
    await page.setViewportSize(variant);
    await page.addInitScript((settings) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings }));
    }, variant);
    await page.goto(`/#/learn/dalil-al-mutamir-full/p-10?lang=${variant.language}`);
    const reader = page.locator(".learning-reader");
    const region = page.getByTestId("learning-reading-scroll");
    await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", variant.language);
    if (variant.enlarged)
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
    await page.evaluate(() => document.fonts.ready);
    const header = reader.locator("header");
    await expect(header).toBeVisible();
    await expect(page.locator(".nav-rail, .nav-sidebar, .learn-sidebar")).toHaveCount(0);
    await expect(header.getByRole("button")).toHaveCount(4);
    for (const action of ["back", "contents", "bookmark", "options"] as const) {
      await expect(header.getByRole("button", { name: label(action), exact: true })).toBeVisible();
    }
    const contents = header.locator("button.learn-contents-toggle");
    await expect(contents).toHaveCount(1);
    await expect(contents).toHaveAttribute("aria-expanded", "false");
    await expect(reader.locator("footer .learn-contents-toggle")).toHaveCount(0);
    expect(await reader.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    const geometry = await region.boundingBox();
    expect(geometry!.height).toBeGreaterThan(variant.height * 0.35);
    const footer = await reader.locator(".learn-reader-footer").boundingBox();
    expect(geometry!.y + geometry!.height).toBeLessThanOrEqual(footer!.y + 1);
    for (const button of await reader.locator("header button, footer button").all()) {
      const box = await button.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(
        await button.evaluate((element) => {
          const box = element.getBoundingClientRect();
          return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
        }),
      ).toBe(true);
    }
    const capture = async (state: string) => {
      if (info.project.name !== "desktop-chromium") return;
      const folder = "output/playwright/immersive-book-final";
      mkdirSync(folder, { recursive: true });
      await page.screenshot({ path: `${folder}/${variant.language}-${variant.width}-${state}.png` });
    };
    await capture("reading");
    await reader.getByRole("button", { name: label("bookmark"), exact: true }).click();
    await expect(reader.getByRole("button", { name: label("removeBookmark"), exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const before = await region.evaluate((element) => element.scrollTop);
    await contents.click();
    await expect(contents).toHaveAttribute("aria-expanded", "true");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAttribute("data-dropdown-surface", "");
    await expect(dialog.locator("a[aria-current=location]")).toHaveCount(1);
    await expect(dialog.locator(".learn-contents-group[open]")).toHaveCount(1);
    expect(
      await dialog
        .locator(".learn-contents-list a")
        .evaluateAll((links) =>
          links.every((link) =>
            /#\/learn\/dalil-al-mutamir-full\/p-[1-9]\d*(\?lang=en)?$/.test(link.getAttribute("href") || ""),
          ),
        ),
    ).toBe(true);
    const bounds = await dialog.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.y).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(variant.width + 1);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(variant.height + 1);
    expect(await dialog.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toContain("rgba");
    expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    await capture("contents");
    expect((await new AxeBuilder({ page }).include("[role=dialog]").analyze()).violations).toEqual([]);
    const headings = dialog.getByRole("tab", { name: label("sections"), exact: true });
    await headings.focus();
    await page.keyboard.press(variant.language === "ar" ? "ArrowLeft" : "ArrowRight");
    await expect(dialog.getByRole("tab", { name: label("bookmarksShort"), exact: true })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(dialog.locator(".learn-contents-list a").first()).toBeVisible();
    const contentsSearch = dialog.getByRole("searchbox");
    await contentsSearch.fill(variant.language === "ar" ? "العمرة" : "Umrah");
    const clearSearch = dialog.getByRole("button", { name: label("clearSearch"), exact: true });
    await expect(clearSearch).toBeVisible();
    const clearBox = await clearSearch.boundingBox();
    expect(clearBox!.width).toBeGreaterThanOrEqual(44);
    expect(clearBox!.height).toBeGreaterThanOrEqual(44);
    await clearSearch.click();
    await expect(contentsSearch).toHaveValue("");
    await expect(contentsSearch).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(contents).toBeFocused();
    await expect(contents).toHaveAttribute("aria-expanded", "false");
    expect(await region.evaluate((element) => element.scrollTop)).toBeCloseTo(before, 0);
    const after = await region.boundingBox();
    expect(after!.height).toBeCloseTo(geometry!.height, 0);
    expect(after!.y).toBeCloseTo(geometry!.y, 0);

    const options = reader.getByRole("button", { name: label("options"), exact: true });
    await options.click();
    await expect(dialog.getByRole("tab", { name: label("displaySection"), exact: true })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await chooseLearnOption(dialog.getByRole("combobox", { name: label("readerTextSize") }), "3");
    await dialog.getByRole("radio", { name: label("themePaper"), exact: true }).check();
    await expect(reader).toHaveAttribute("data-reader-theme", "paper");
    await expect(dialog).toHaveClass(/learn-reader-theme-paper/);
    for (const radio of await dialog.locator(".learn-reader-themes .learn-radio").all()) {
      expect(await radio.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    }
    expect(
      await dialog.evaluate((element) => {
        const color = getComputedStyle(element).backgroundColor;
        return color === "rgb(251, 246, 235)";
      }),
    ).toBe(true);
    await capture("settings-paper");
    expect((await new AxeBuilder({ page }).include("[role=dialog]").analyze()).violations).toEqual([]);
    await dialog.getByRole("tab", { name: label("aboutBookSection"), exact: true }).click();
    await expect(dialog.getByTestId("learning-file-tools")).not.toHaveAttribute("open");
    await dialog.getByTestId("learning-file-tools").locator("summary").first().click();
    await expect(dialog.getByTestId("learning-file-tools")).toHaveAttribute("open");
    await expect(
      dialog.getByRole("radio", { name: variant.language === "ar" ? "العربية" : "Arabic", exact: true }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(options).toBeFocused();
    await page.reload();
    await expect(reader).toHaveAttribute("data-reader-theme", "paper");
    await expect(reader.locator("header")).toBeVisible();
    await options.click();
    await expect(dialog.getByRole("combobox")).toHaveAttribute("data-selected-value", "3");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(options).toBeFocused();
    await region.focus();
    await page.keyboard.press("End");
    await expect
      .poll(() => region.evaluate((element) => element.scrollTop + element.clientHeight >= element.scrollHeight - 2))
      .toBe(true);
    await page.keyboard.press("Home");
    expect((await new AxeBuilder({ page }).include(".learning-reader").analyze()).violations).toEqual([]);
  });
}

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser book panels retain keyboard recovery with accessibility fallbacks ${language}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            appMaterial: "glass",
            highContrast: true,
            reduceTransparency: true,
            reduceMotion: true,
          },
        }),
      );
    }, language);
    await page.goto(`/#/learn/dalil-al-mutamir-full/p-35?lang=${language}`);
    await expect(page.getByTestId("learning-content")).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    const opener = page.locator("header .learn-contents-toggle");
    await opener.focus();
    await page.keyboard.press("Enter");
    const panel = page.getByRole("dialog");
    const current = panel.locator("a[aria-current=location]");
    await expect(current).toHaveCount(1);
    const groups = panel.locator(".learn-contents-group");
    const last = groups.last();
    const summary = last.locator("summary");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(last).toHaveAttribute("open");
    const link = last.getByRole("link").last();
    await link.focus();
    await expect(link).toBeInViewport();
    expect(
      await link.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + Math.min(box.height / 2, 20)));
      }),
    ).toBe(true);
    expect(await panel.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
    const options = page.getByRole("button", { name: learningT(language, "options"), exact: true });
    await options.click();
    await expect(panel.getByRole("combobox")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(options).toBeFocused();
  });
}

test("@cross-browser split source pages restore exact reading page across reload and preserve clean controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en", themeMode: "navy", appMaterial: "solid" } }),
    );
  });
  await page.goto("/#/learn/dalil-al-mutamir/p-15?lang=en");
  const reader = page.locator(".learning-reader");
  const position = reader.locator("button.learn-reader-position");
  const next = reader.locator(".learn-turn-next");
  await expect(next).toBeEnabled();
  const initialLabel = await position.getAttribute("aria-label");
  await next.click();
  await expect(position).not.toHaveAttribute("aria-label", initialLabel ?? "");
  const splitLabel = await position.getAttribute("aria-label");
  const splitPageId = await reader.locator(".learn-paged-book").getAttribute("data-reading-page");
  const splitFirstBlock = await reader.locator(".learn-prose li, .learn-prose p").first().textContent();
  await page.waitForTimeout(150);
  await page.reload();
  await expect(position).toHaveAttribute("aria-label", splitLabel ?? "");
  await expect(reader.locator(".learn-paged-book")).toHaveAttribute("data-reading-page", splitPageId ?? "");
  await expect(reader.locator(".learn-prose li, .learn-prose p").first()).toHaveText(splitFirstBlock ?? "");
});
