import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readerOptionsText as copy } from "../src/app/i18n/mushafReaderOptions";

for (const language of ["ar", "en"] as const)
  test(`polished reading menu ${language} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "midnight", reduceMotion: false },
          profile: { isGuest: true },
          mushafTheme: "midnight",
        }),
      );
    }, language);
    await page.goto("/#/azkar/friday-kahf/1");
    await page.getByTestId("reader-mushaf-button").click();
    const rail = page.locator('[data-mushaf-chrome="rail"]');
    await expect(rail).toBeVisible();
    await rail.getByTestId("mushaf-tools-dock").click();
    await expect(page.locator("[data-mushaf-line]").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const progress = page.getByTestId("mushaf-reading-progress-context");
    const source = progress.getByRole("progressbar");
    await expect(source).toHaveAttribute("aria-valuetext", new RegExp(copy(language, "readingPosition")));
    const value = await source.getAttribute("aria-valuenow");
    for (const mode of ["floating", "docked", "collapsed"] as const) {
      if (mode === "docked") await rail.getByTestId("mushaf-tools-dock").click();
      if (mode === "collapsed") await rail.getByTestId("mushaf-tools-toggle").click();
      expect(await rail.getByRole("progressbar").count()).toBe(0);
      const geometry = await rail.evaluate((root) => {
        const rect = (selector: string) => root.querySelector(selector)!.getBoundingClientRect();
        const face = rect(".mushaf-play-action .mushaf-furniture-pill");
        const icon = rect(".mushaf-play-glyph");
        const label = root.querySelector(".mushaf-play-label")?.getBoundingClientRect();
        return {
          gap: rect(".mushaf-rail-playback").top - rect(".mushaf-rail-presentation-controls").bottom,
          centre: face.x + face.width / 2,
          contentCentre: label
            ? (Math.min(label.left, icon.left) + Math.max(label.right, icon.right)) / 2
            : icon.x + icon.width / 2,
          iconSize: icon.width,
        };
      });
      expect(geometry.gap).toBeCloseTo(32, 0);
      expect(geometry.contentCentre).toBeCloseTo(
        geometry.centre + (mode === "collapsed" ? 0 : language === "ar" ? -2 : 2),
        0,
      );
      expect(geometry.iconSize).toBe(20);
      for (const button of await rail.locator("button:visible").all()) {
        const r = (await button.boundingBox())!;
        // Firefox exposes subpixel floating-point noise around exact 44px targets.
        expect(Math.round(r.width * 1000) / 1000).toBeGreaterThanOrEqual(44);
        expect(Math.round(r.height * 1000) / 1000).toBeGreaterThanOrEqual(44);
      }
      const footer = (await page.locator(".mushaf-desktop-bottom").boundingBox())!;
      const line = (await progress.boundingBox())!;
      expect(line.x).toBeCloseTo(footer.x, 0);
      expect(line.width).toBeCloseTo(footer.width, 0);
      expect(line.y + line.height).toBeCloseTo(footer.y + footer.height, 0);
      await expect(source).toHaveAttribute("aria-valuenow", value!);
      if (info.project.name === "desktop-chromium")
        await page.screenshot({ path: info.outputPath(`${language}-${mode}.png`) });
    }
    await rail.getByTestId("mushaf-tools-toggle").click();
    const meanings = rail.getByTestId("mushaf-difficult-words-switch");
    await expect(meanings).toBeEnabled();
    const animation = await meanings.evaluate(async (button) => {
      if (!(button instanceof HTMLButtonElement)) throw new Error("Expected a native meanings button");
      return await new Promise<string>((resolve) => {
        const observer = new MutationObserver(() => {
          const wave = button.querySelector(".mushaf-press-wave");
          if (wave) {
            observer.disconnect();
            resolve(getComputedStyle(wave).animationName);
          }
        });
        observer.observe(button, { childList: true, subtree: true });
        button.click();
      });
    });
    expect(animation).toBe("mushaf-action-ripple");
    await expect(rail.locator(".mushaf-press-wave")).toHaveCount(0);
    await rail.getByTestId("mushaf-settings-trigger").click();
    const options = page.getByTestId("mushaf-settings-sheet");
    const before = (await options.boundingBox())!;
    await options.getByRole("tab", { name: copy(language, "help"), exact: true }).click();
    await expect(options.getByText(copy(language, "progressHelp"))).toBeVisible();
    expect((await options.boundingBox())!.height).toBeCloseTo(before.height, 0);
    await page.evaluate(() => document.documentElement.classList.add("reduce-motion"));
    await options.getByRole("tab", { name: copy(language, "view"), exact: true }).click();
    expect(
      await options
        .locator('[aria-selected="true"] .mushaf-options-tab-indicator')
        .evaluate((el) => getComputedStyle(el).transform),
    ).toBe("none");
    await page.keyboard.press("Escape");
    await meanings.focus();
    await page.keyboard.press("Space");
    await expect(rail.locator(".mushaf-press-wave")).toHaveCount(0);
    await page.evaluate(() => document.documentElement.classList.remove("reduce-motion"));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await meanings.focus();
    await page.keyboard.press("Space");
    await expect(rail.locator(".mushaf-press-wave")).toHaveCount(0);
    expect((await new AxeBuilder({ page }).include('[data-mushaf-chrome="rail"]').analyze()).violations).toEqual([]);
  });

for (const scenario of [
  { language: "ar", width: 390, height: 844, scale: 1 },
  { language: "en", width: 320, height: 812, scale: 2 },
  { language: "ar", width: 834, height: 1112, scale: 1 },
] as const)
  test(`compact menu ${scenario.language}-${scenario.width}-${scenario.scale} @cross-browser`, async ({
    page,
  }, info) => {
    const { language } = scenario;
    await page.setViewportSize(scenario);
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, themeMode: "light", reduceMotion: true }, profile: { isGuest: true } }),
      );
    }, language);
    await page.goto("/#/azkar/friday-kahf/1");
    await page.getByTestId("reader-mushaf-button").click();
    await expect(page.locator("[data-mushaf-line]").first()).toBeVisible();
    if (scenario.scale === 2) await page.addStyleTag({ content: "html { font-size:200% !important; }" });
    const reader = page.locator(".mushaf-reader-viewer");
    const play = reader.getByTestId("mushaf-rail-listen");
    await expect(play).toBeVisible();
    const target = (await play.boundingBox())!;
    expect(Math.round(target.width * 1000) / 1000).toBeGreaterThanOrEqual(44);
    expect(Math.round(target.height * 1000) / 1000).toBeGreaterThanOrEqual(44);
    await expect(reader.getByTestId("mushaf-reading-progress-context").getByRole("progressbar")).toHaveCount(1);
    const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(horizontalOverflow).toBe(false);
    const settings = page.locator(
      '[data-testid="mushaf-settings-trigger"]:visible, [data-testid="mushaf-more-actions"]:visible, [data-testid="mushaf-immersive-more"]:visible',
    );
    await expect(settings).toHaveCount(1);
    await settings.click();
    const options = page.getByTestId("mushaf-settings-sheet");
    await expect(options).toBeVisible();
    await options.getByRole("tab", { name: copy(language, "help"), exact: true }).click();
    await expect(options.getByText(copy(language, "progressHelp"))).toBeVisible();
    if (info.project.name === "desktop-chromium") await page.screenshot({ path: info.outputPath("compact-help.png") });
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="mushaf-settings-sheet"]').analyze()).violations,
    ).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(options).not.toBeVisible();
    await expect(settings).toBeFocused();
  });
