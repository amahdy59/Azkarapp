import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readerOptionsText as copy } from "../src/app/i18n/mushafReaderOptions";
import { studyText } from "../src/app/i18n/mushafStudy";
import { t } from "../src/app/i18n";

// This suite measures the reader controls. Offline/service-worker coverage runs separately.
test.use({ serviceWorkers: "block" });

const scenarios = [
  { host: "wird", language: "ar", width: 1440, height: 900, theme: "midnight", scale: 1 },
  { host: "wird", language: "en", width: 1280, height: 800, theme: "light", scale: 1 },
  { host: "surah", language: "ar", width: 1440, height: 900, theme: "glass", scale: 1 },
  { host: "surah", language: "en", width: 1024, height: 768, theme: "dark", scale: 1 },
  { host: "wird", language: "ar", width: 390, height: 844, theme: "midnight", scale: 1 },
  { host: "surah", language: "en", width: 834, height: 1112, theme: "light", scale: 1 },
  { host: "wird", language: "ar", width: 320, height: 812, theme: "glass", scale: 2 },
  { host: "surah", language: "en", width: 320, height: 812, theme: "midnight", scale: 2 },
] as const;

async function openMushafReader(page: Page, scenario: (typeof scenarios)[number]) {
  const { language } = scenario;
  await page.setViewportSize(scenario);
  await page.route("https://verses.quran.foundation/**", (route) => route.abort());
  await page.addInitScript(({ language, theme }) => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: {
          language,
          themeMode: theme,
          appMaterial: theme === "glass" ? "glass" : "solid",
          reduceMotion: true,
          mushafLayout: "single",
        },
        profile: { isGuest: true },
        mushafLayout: "single",
        mushafTheme: "follow-app",
        khatmahPage: 42,
      }),
    );
  }, scenario);
  await page.goto(scenario.host === "wird" ? "/#/quran/42" : "/#/azkar/friday-kahf/1");
  if (scenario.host === "surah") await page.getByTestId("reader-mushaf-button").click();
  const reader = page.locator(".mushaf-reader-viewer");
  await expect(reader.locator("[data-mushaf-page]").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  if (scenario.scale === 2) await page.addStyleTag({ content: "html {font-size:200% !important}" });
  const controls = page.locator(
    '[data-testid="mushaf-settings-trigger"]:visible, [data-testid="mushaf-more-actions"]:visible, [data-testid="mushaf-immersive-more"]:visible',
  );
  return { reader, controls, options: page.getByTestId("mushaf-settings-sheet") };
}

for (const scenario of scenarios) {
  test(`reader options ${scenario.host}-${scenario.language}-${scenario.width} @cross-browser`, async ({
    page,
  }, info) => {
    const { language } = scenario;
    const { reader, controls, options } = await openMushafReader(page, scenario);
    await expect(controls).toHaveCount(1);
    await expect(page.getByTestId("mushaf-rail-more")).toHaveCount(0);
    const paper = reader.locator(".mushaf-paper");
    const box = (await paper.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.getByTestId("mushaf-focus-exit")).toHaveCount(0);
    await expect(controls).toBeVisible();
    // A source verse marker can occupy the centre; its existing Ayah actions
    // remain valid. Dismiss that content before exercising the toolbar.
    if (await page.getByRole("dialog").isVisible()) await page.keyboard.press("Escape");
    const initial = await reader.locator("[data-mushaf-page]").first().getAttribute("data-mushaf-page");
    const meanings = page.locator(
      '[data-testid="mushaf-difficult-words-switch"]:visible, [data-testid="mushaf-immersive-word-meanings"]:visible',
    );
    await expect(meanings).toHaveAttribute("role", "switch");
    const initialMeanings = await meanings.getAttribute("aria-checked");
    await meanings.click();
    await expect(meanings).toHaveAttribute("aria-checked", initialMeanings === "true" ? "false" : "true");
    await meanings.click();
    await expect(meanings).toHaveAttribute("aria-checked", initialMeanings!);
    const pageBefore = (await paper.boundingBox())!;
    await controls.click();
    await expect(options).toBeVisible();
    await expect(options).toHaveAttribute("data-dropdown-surface", "");
    const opened = await paper.boundingBox();
    expect(opened!.x).toBeCloseTo(pageBefore.x, 0);
    expect(opened!.width).toBeCloseTo(pageBefore.width, 0);
    const geometry = await options.evaluate((node) => {
      const r = node.getBoundingClientRect(),
        s = getComputedStyle(node);
      return {
        x: r.x,
        y: r.y,
        right: r.right,
        bottom: r.bottom,
        bg: s.backgroundColor,
        overflow: node.scrollWidth > node.clientWidth + 1,
      };
    });
    expect(geometry.x).toBeGreaterThanOrEqual(0);
    expect(geometry.y).toBeGreaterThanOrEqual(0);
    expect(geometry.right).toBeLessThanOrEqual(scenario.width + 1);
    expect(geometry.bottom).toBeLessThanOrEqual(scenario.height + 1);
    expect(geometry.bg).not.toBe("rgba(0, 0, 0, 0)");
    expect(geometry.overflow).toBe(false);
    if (scenario.width >= 1024) {
      const trigger = (await controls.boundingBox())!,
        popup = (await options.boundingBox())!;
      expect(trigger.x - popup.x - popup.width).toBeCloseTo(12, 0);
    }
    await expect(options.getByRole("tab")).toHaveCount(3);
    for (const tab of await options.getByRole("tab").all()) {
      expect(
        await tab.evaluate((node) => {
          const range = document.createRange();
          range.selectNodeContents(node.querySelector(".mushaf-options-tab-label")!);
          const text = range.getBoundingClientRect(),
            box = node.getBoundingClientRect(),
            lineHeight = parseFloat(getComputedStyle(node).lineHeight) || 20;
          return text.left >= box.left - 1 && text.right <= box.right + 1 && text.height <= lineHeight * 1.6;
        }),
      ).toBe(true);
    }
    await expect(options.getByRole("slider")).toHaveCount(0);
    await expect(options.getByTestId("mushaf-advanced-display")).toHaveCount(0);
    await expect(options.getByTestId("mushaf-difficult-words-switch")).toHaveCount(0);
    const stableFrame = (await options.boundingBox())!;
    const appearance = options.getByRole("tab", { name: copy(language, "appearance"), exact: true });
    await appearance.click();
    expect((await options.boundingBox())!.height).toBeCloseTo(stableFrame.height, 0);
    await expect(options.getByRole("radiogroup")).toHaveCount(1);
    await expect(options.getByRole("slider")).toHaveCount(0);
    await appearance.press(language === "ar" ? "ArrowLeft" : "ArrowRight");
    await expect(options.getByRole("tab", { name: copy(language, "help"), exact: true })).toBeFocused();
    expect((await options.boundingBox())!.height).toBeCloseTo(stableFrame.height, 0);
    expect((await options.boundingBox())!.y).toBeCloseTo(stableFrame.y, 0);
    await options.getByRole("tab", { name: copy(language, "view"), exact: true }).click();
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="mushaf-settings-sheet"]').analyze()).violations,
    ).toEqual([]);
    if (info.project.name === "desktop-chromium") await page.screenshot({ path: info.outputPath("options.png") });
    await page.keyboard.press("Escape");
    await expect(options).not.toBeVisible();
    await expect(controls).toBeFocused();
    await controls.click();
    const outsideBox = (await options.boundingBox())!;
    const outsideY =
      outsideBox.y + outsideBox.height + 2 < scenario.height
        ? outsideBox.y + outsideBox.height + 2
        : Math.max(0, outsideBox.y - 2);
    await page.mouse.click(4, outsideY);
    await expect(options).not.toBeVisible();
    await expect(page.getByTestId("mushaf-focus-exit")).toHaveCount(0);
    expect(await reader.locator("[data-mushaf-page]").first().getAttribute("data-mushaf-page")).toBe(initial);
    if (scenario.width >= 1024) {
      await controls.click();
      await options.getByTestId("mushaf-toolbar-side-option-left").click();
      const trigger = (await controls.boundingBox())!,
        popup = (await options.boundingBox())!;
      expect(popup.x - trigger.x - trigger.width).toBeCloseTo(12, 0);
      await options.getByTestId("mushaf-toolbar-side-option-right").click();
      await page.keyboard.press("Escape");
      await expect(controls).toBeFocused();
    }
  });

  test(`reader study ${scenario.host}-${scenario.language}-${scenario.width} @cross-browser`, async ({
    page,
  }, info) => {
    const { language } = scenario;
    const { reader } = await openMushafReader(page, scenario);
    const initial = await reader.locator("[data-mushaf-page]").first().getAttribute("data-mushaf-page");
    const resources = page.getByTestId("mushaf-study-trigger");
    await resources.click();
    const panel = page.getByTestId("mushaf-study");
    await expect(panel).toBeVisible();
    await expect(panel).toHaveAttribute("data-study-mode", language === "ar" ? "tafsir" : "translation");
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath("resource-header.png") });
    await page.getByTestId("mushaf-study-resource").click();
    await page
      .getByRole("menuitemradio", {
        name: studyText(language, language === "ar" ? "openTranslation" : "openTafsir"),
        exact: true,
      })
      .click();
    await expect(panel).toHaveAttribute("data-study-mode", language === "ar" ? "translation" : "tafsir");
    await page
      .getByTestId("mushaf-study-header")
      .getByRole("button", { name: t(language, "common.close"), exact: true })
      .click();
    await expect(panel).not.toBeVisible();
    await expect(resources).toBeFocused();
    expect(await reader.locator("[data-mushaf-page]").first().getAttribute("data-mushaf-page")).toBe(initial);
  });

  test(`reader focus ${scenario.host}-${scenario.language}-${scenario.width} @cross-browser`, async ({ page }) => {
    const { language } = scenario;
    const { reader, controls, options } = await openMushafReader(page, scenario);
    const initial = await reader.locator("[data-mushaf-page]").first().getAttribute("data-mushaf-page");
    await controls.click();
    await options.getByTestId("mushaf-focus-enter").click();
    const show = page.getByTestId("mushaf-focus-exit");
    await expect(show).toBeVisible();
    await expect(show).toHaveText(copy(language, "show"));
    await show.click();
    await expect(controls).toBeVisible();
    expect(await reader.locator("[data-mushaf-page]").first().getAttribute("data-mushaf-page")).toBe(initial);
  });
}

for (const language of ["ar", "en"] as const) {
  test(`toolbar mode state and keyboard movement ${language} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "midnight", appMaterial: "solid", reduceMotion: true },
          profile: { isGuest: true },
          khatmahPage: 42,
        }),
      );
    }, language);
    await page.goto("/#/quran/42");
    const rail = page.locator('[data-mushaf-chrome="rail"]');
    await expect(rail).toBeVisible();
    const bookmark = rail.getByTestId("mushaf-rail-page-bookmark"),
      meanings = rail.getByTestId("mushaf-difficult-words-switch");
    await bookmark.click();
    await meanings.click();
    const marked = await bookmark.getAttribute("aria-checked"),
      highlighted = await meanings.getAttribute("aria-checked");
    const order = await rail
      .locator("button:visible")
      .evaluateAll((nodes) =>
        nodes
          .map((n) => n.getAttribute("data-testid"))
          .filter((id) => id && !id.startsWith("mushaf-tools-") && id !== "mushaf-toolbar-move"),
      );
    const toggle = rail.getByTestId("mushaf-tools-toggle"),
      dock = rail.getByTestId("mushaf-tools-dock");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(bookmark).toBeVisible();
    await expect(meanings).toBeVisible();
    await expect(rail.getByTestId("mushaf-study-trigger")).toBeVisible();
    await expect(rail.locator(".quran-zoom-trigger")).toBeVisible();
    expect(
      await rail
        .locator("button:visible")
        .evaluateAll((nodes) =>
          nodes
            .map((n) => n.getAttribute("data-testid"))
            .filter((id) => id && !id.startsWith("mushaf-tools-") && id !== "mushaf-toolbar-move"),
        ),
    ).toEqual(order);
    await expect(bookmark).toHaveAttribute("aria-checked", marked!);
    await expect(meanings).toHaveAttribute("aria-checked", highlighted!);
    for (const button of await rail.locator("button:visible").all()) {
      const r = (await button.boundingBox())!;
      expect(r.width).toBeGreaterThanOrEqual(44);
      expect(r.height).toBeGreaterThanOrEqual(44);
    }
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath(`collapsed-${language}.png`) });
    await toggle.click();
    if ((await dock.getAttribute("aria-pressed")) !== "true") {
      await dock.click();
    }
    await expect(dock).toHaveAttribute("aria-pressed", "true");
    await expect(bookmark).toHaveAttribute("aria-checked", marked!);
    await expect(meanings).toHaveAttribute("aria-checked", highlighted!);
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath(`docked-${language}.png`) });
    await dock.click();
    await expect(dock).toHaveAttribute("aria-pressed", "false");
    const handle = rail.getByTestId("mushaf-toolbar-move");
    await handle.focus();
    const before = (await rail.boundingBox())!;
    await handle.press("ArrowUp");
    expect((await rail.boundingBox())!.y).toBeLessThan(before.y);
    await handle.press("Home");
    expect((await rail.boundingBox())!.y).toBeCloseTo(before.y, 0);
    await expect(bookmark).toHaveAttribute("aria-checked", marked!);
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath(`floating-${language}.png`) });
  });
}
