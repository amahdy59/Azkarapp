import { openMushafOptions } from "./helpers/mushaf-options";
import { expect, test, type Locator } from "@playwright/test";
import { t } from "../src/app/i18n";

test.use({
  launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] },
  viewport: { width: 1440, height: 800 },
  hasTouch: false,
  isMobile: false,
  deviceScaleFactor: 1,
});

async function expectNativeScrollbar(scroller: Locator) {
  // Headless Firefox installs a user-origin !important rule to hide native
  // bars. Compare against the browser's own normal-width control under that
  // same user preference; geometry and keyboard checks still run everywhere.
  const nativeWidth = await scroller.evaluate((el) => {
    const reference = document.createElement("div");
    reference.style.setProperty("scrollbar-width", "auto", "important");
    el.appendChild(reference);
    const width = getComputedStyle(reference).scrollbarWidth;
    reference.remove();
    return width;
  });
  await expect(scroller).toHaveCSS("scrollbar-width", nativeWidth);
  const palette = await scroller.evaluate((el) => {
    const reference = document.createElement("span");
    el.append(reference);
    const readingIndex = el.closest("[data-mushaf-index-theme]");
    reference.style.color = readingIndex ? "var(--primary)" : "var(--muted-foreground)";
    const thumb = getComputedStyle(reference).color;
    reference.style.color = readingIndex ? "var(--mushaf-paper)" : "var(--muted)";
    const track = getComputedStyle(reference).color;
    reference.remove();
    return { thumb, track, supportsColor: CSS.supports("scrollbar-color", "red blue") };
  });
  if (palette.supportsColor) {
    await expect(scroller).toHaveCSS("scrollbar-color", palette.thumb + " " + palette.track);
  } else {
    const fallback = await scroller.evaluate((el) => ({
      thumb: getComputedStyle(el, "::-webkit-scrollbar-thumb").backgroundColor,
      track: getComputedStyle(el, "::-webkit-scrollbar-track").backgroundColor,
    }));
    expect(fallback).toEqual({ thumb: palette.thumb, track: palette.track });
  }
}

async function keyboardScroll(panel: Locator) {
  await expect(panel).toHaveCSS("overflow-y", "auto");
  await expectNativeScrollbar(panel);
  await expect.poll(() => panel.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeGreaterThan(40);
  await panel.focus();
  await expect(panel).toBeFocused();
  await panel.press("Home");
  await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBe(0);
  await panel.press("PageDown");
  await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBeGreaterThan(20);
  await panel.press("End");
  await expect.poll(() => panel.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop)).toBeLessThan(2);
}

for (const language of ["ar", "en"] as const) {
  test.describe(language, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: {
              language,
              reduceMotion: true,
              themeMode: language === "ar" ? "light" : "midnight",
              appMaterial: language === "ar" ? "solid" : "glass",
            },
            profile: { isGuest: true },
          }),
        );
      }, language);
    });

    test(`desktop Mushaf index and settings scroll access ${language} @cross-browser`, async ({ page }, info) => {
      await page.goto("/#/quran/42");
      const trigger = page.getByTestId("mushaf-rail-index");
      await trigger.focus();
      await trigger.press("Enter");
      const index = page.getByTestId("mushaf-index-modal");
      const panel = index.getByRole("tabpanel");
      const search = index.getByRole("searchbox");
      const header = await search.boundingBox();
      await expect(panel.getByRole("button")).toHaveCount(114);
      await panel.focus();
      await panel.press("Home");
      await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBe(0);
      // Classic scrollbars occupy a real gutter; overlay-only OS settings
      // expose it transiently and still exercise wheel and keyboard below.
      const gutter = await panel.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const width = rect.width - el.clientWidth;
        const x = el.clientLeft ? rect.left + width / 2 : rect.right - width / 2;
        return { width, x, top: rect.top, height: rect.height };
      });
      if (gutter.width >= 8 && info.project.use.browserName === "chromium") {
        await page.mouse.move(gutter.x, gutter.top + 26);
        await page.mouse.down();
        await page.mouse.move(gutter.x, gutter.top + gutter.height / 2, { steps: 12 });
        await page.mouse.up();
        await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
      }
      await keyboardScroll(panel);
      await expect(panel.getByRole("button").last()).toBeInViewport();
      expect(await search.boundingBox()).toEqual(header);
      await panel.hover();
      await page.mouse.wheel(0, -450);
      await expect
        .poll(() => panel.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop))
        .toBeGreaterThan(30);
      await page.screenshot({ path: info.outputPath(`desktop-${language}-index.png`) });
      await page.emulateMedia({ forcedColors: "active" });
      if (await panel.evaluate(() => CSS.supports("scrollbar-color", "red blue"))) {
        await expect(panel).toHaveCSS("scrollbar-color", "auto");
      }
      await page.emulateMedia({ forcedColors: "none" });
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await page.getByTestId("mushaf-settings-trigger").click();
      await openMushafOptions(page, "appearance");
      const body = page.locator(".mushaf-options-body");
      await page.setViewportSize({ width: 1280, height: 640 });
      await page.locator("html").evaluate((el) => (el.style.fontSize = "200%"));
      await expectNativeScrollbar(body);
      const controls = body.locator("button:visible");
      await controls.last().focus();
      await expect(controls.last()).toBeInViewport();
      expect(await body.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
      await page.screenshot({ path: info.outputPath(`desktop-${language}-settings-200pct.png`) });
      await page.keyboard.press("Escape");
      await expect(body).toBeHidden();
    });

    test(`desktop book contents and sharing dialog scroll access ${language} @cross-browser`, async ({
      page,
    }, info) => {
      await page.goto("/#/learn/al-wird-an-nabawi/p-8");
      const opener = page.locator(".learn-contents-toggle");
      await opener.click();
      const contents = page.locator(".learn-reader-panel .learn-contents-list");
      await keyboardScroll(contents);
      await expect(contents.getByRole("link").last()).toBeInViewport();
      await page.screenshot({ path: info.outputPath(`desktop-${language}-book-contents.png`) });
      await page.keyboard.press("Escape");
      await expect(opener).toBeFocused();
      await page.goto("/#/azkar/morning/1");
      const share = page.getByRole("button", { name: t(language, "reader.shareCurrent"), exact: true });
      await share.focus();
      await share.press("Enter");
      const surface = page.locator(".sharing-surface");
      await expect(surface).toBeVisible();
      await page.setViewportSize({ width: 1280, height: 600 });
      await page.locator("html").evaluate((el) => (el.style.fontSize = "200%"));
      const body = page.locator(
        ".sharing-surface[data-scroll-whole], .sharing-surface:not([data-scroll-whole]) [data-sharing-body]",
      );
      await expectNativeScrollbar(body);
      await expect.poll(() => body.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeGreaterThan(30);
      await body.hover();
      await page.mouse.wheel(0, 420);
      await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBeGreaterThan(20);
      await page.keyboard.press("Escape");
      await expect(share).toBeFocused();
    });
  });
}
