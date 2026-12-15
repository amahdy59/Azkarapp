import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { studyText } from "../src/app/i18n/mushafStudy";
import { t } from "../src/app/i18n";

test("study typography and highlight parity", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route("https://verses.quran.foundation/**", (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: {
          language: "ar",
          themeMode: "midnight",
          appMaterial: "solid",
          reduceMotion: true,
          mushafLayout: "single",
        },
        mushafTheme: "midnight",
        khatmahPage: 1,
      }),
    );
  });
  await page.goto("/#/quran/1");
  await page.getByTestId("mushaf-study-trigger").click();
  const panel = page.getByTestId("mushaf-study");
  const tafsir = panel.locator('[data-tafsir-verse][aria-current="true"]');
  await expect(tafsir.getByTestId("tafsir-text")).toHaveCSS("font-size", "20px");
  const appearance = (node: Element) => {
    const style = getComputedStyle(node);
    return {
      rule: style.borderInlineStartColor,
      width: style.borderInlineStartWidth,
      radius: style.borderRadius,
      background: style.backgroundColor,
      text: getComputedStyle(node.querySelector('[data-testid="tafsir-text"], .quran-meaning-verse-text')!).color,
      marker: getComputedStyle(node.querySelector("button")!).color,
    };
  };
  const expected = await tafsir.evaluate(appearance);
  expect(expected.width).toBe("3px");
  expect(expected.text).not.toBe(expected.marker);
  await page.screenshot({ path: info.outputPath("tafsir-matching-highlight.png") });
  await page.getByTestId("mushaf-study-resource").click();
  await page.getByRole("menuitemradio", { name: studyText("ar", "openTranslation"), exact: true }).click();
  const translation = panel.locator('[data-translation-verse][aria-current="true"]');
  await expect(translation).toBeVisible();
  expect(await translation.evaluate(appearance)).toEqual(expected);
  await page.screenshot({ path: info.outputPath("translation-matching-highlight.png") });
});

for (const scenario of [
  { host: "wird", width: 1440, height: 900 },
  { host: "surah", width: 390, height: 844 },
] as const) {
  test(`page tafsir retains all ayahs ${scenario.host} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    await page.route("https://verses.quran.foundation/**", (route) => route.abort());
    await page.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: "ar",
            themeMode: "midnight",
            appMaterial: "solid",
            reduceMotion: true,
            mushafLayout: "single",
          },
          mushafTheme: "midnight",
          khatmahPage: 1,
        }),
      );
    });
    await page.goto(scenario.host === "wird" ? "/#/quran/1" : "/#/azkar/friday-kahf/1");
    if (scenario.host === "surah") await page.getByTestId("reader-mushaf-button").click();
    const reader = page.locator(".mushaf-reader-viewer");
    const source = reader.locator("[data-mushaf-page]").first();
    await expect(source).toBeVisible();
    const pageKeys = () =>
      source
        .locator("[data-ayah-key]")
        .evaluateAll((nodes) => [...new Set(nodes.map((node) => node.getAttribute("data-ayah-key")))]);
    await expect.poll(async () => (await pageKeys()).length).toBeGreaterThan(1);
    const keys = await pageKeys();
    expect(keys.length).toBeGreaterThan(1);
    // A previously selected final ayah must not narrow the toolbar's page scope.
    await source
      .locator(`button[data-ayah-key="${keys.at(-1)}"]`)
      .first()
      .click();
    const studyTrigger = page.getByTestId("mushaf-study-trigger").or(page.getByTestId("mushaf-phone-study")).first();
    await studyTrigger.click();
    const panel = page.getByTestId("mushaf-study");
    await expect(panel).toHaveAttribute("data-study-mode", "tafsir");
    await expect(panel.getByTestId("tafsir-text")).toHaveCount(keys.length);
    expect(
      await panel
        .locator("[data-tafsir-verse]")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-tafsir-verse"))),
    ).toEqual(keys);
    const region = panel.locator(".mushaf-study-prose");
    expect(await region.evaluate((node) => node.scrollTop)).toBe(0);
    const originalText = await panel.getByTestId("tafsir-text").allTextContents();
    await page.screenshot({ path: info.outputPath("page-tafsir-open.png"), scale: "css" });
    const first = panel.getByRole("button", { name: studyText("ar", "select", { reference: keys[0]! }), exact: true });
    await first.focus();
    await first.press("Enter");
    await expect(first).toHaveAttribute("aria-pressed", "true");
    const selected = panel.locator('[data-tafsir-verse][aria-current="true"]');
    await expect(selected).toHaveCSS("border-inline-start-width", "3px");
    await expect(selected.getByTestId("tafsir-text")).toHaveCSS("font-size", "20px");
    await expect(region).toHaveCSS("direction", "rtl");
    const colors = await selected.evaluate((node) => ({
      text: getComputedStyle(node.querySelector('[data-testid="tafsir-text"]')!).color,
      ordinary: getComputedStyle(
        node.parentElement!.querySelector('[data-tafsir-verse]:not([aria-current]) [data-testid="tafsir-text"]')!,
      ).color,
    }));
    expect(colors.text).toBe(colors.ordinary);
    const card = page.locator("[data-mushaf-meaning]");
    if (await card.isVisible()) {
      const cardBounds = (await card.boundingBox())!;
      const scrollBounds = (await region.boundingBox())!;
      expect(Math.abs(scrollBounds.x - cardBounds.x - 1)).toBeLessThanOrEqual(1);
    }
    await page.screenshot({ path: info.outputPath("tafsir-color-selection.png"), scale: "css" });
    const last = panel.getByRole("button", {
      name: studyText("ar", "select", { reference: keys.at(-1)! }),
      exact: true,
    });
    await last.focus();
    await last.press("Enter");
    await expect(last).toHaveAttribute("aria-pressed", "true");
    const ayahOptions = page
      .getByTestId("mushaf-study-header")
      .getByRole("button", { name: studyText("ar", "options"), exact: true });
    await ayahOptions.click();
    await expect(page.getByRole("menuitem", { name: /مشاركة الآية/ })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: t("ar", "reader.copyAyah"), exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(ayahOptions).toBeFocused();
    expect(await panel.getByTestId("tafsir-text").allTextContents()).toEqual(originalText);
    expect(await region.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    await expect(panel.getByTestId("tafsir-source")).toHaveCount(1);
    await expect(panel.getByTestId("tafsir-offline")).toHaveCount(1);
    await page.screenshot({ path: info.outputPath("page-tafsir-selection.png"), scale: "css" });
    await page
      .getByTestId("mushaf-study-header")
      .getByRole("button", { name: t("ar", "common.close"), exact: true })
      .click();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(pageKeys).not.toEqual(keys);
    const nextKeys = await pageKeys();
    await studyTrigger.click();
    await expect(panel.getByTestId("tafsir-text")).toHaveCount(nextKeys.length);
    expect(
      await panel
        .locator("[data-tafsir-verse]")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-tafsir-verse"))),
    ).toEqual(nextKeys);
    expect(await region.evaluate((node) => node.scrollTop)).toBe(0);
  });
}

const scenarios = [
  { host: "wird", language: "en", width: 1440, height: 900 },
  { host: "wird", language: "ar", width: 1440, height: 900, page: 562 },
  { host: "surah", language: "ar", width: 1440, height: 900 },
  { host: "wird", language: "ar", width: 1920, height: 1080 },
  { host: "surah", language: "en", width: 1280, height: 720 },
  { host: "wird", language: "ar", width: 1024, height: 768 },
  { host: "surah", language: "en", width: 390, height: 844 },
  { host: "wird", language: "ar", width: 320, height: 812, enlarged: true },
] as const;

for (const scenario of scenarios) {
  test(`connected study ${scenario.host}-${scenario.language}-${scenario.width} @cross-browser`, async ({
    page,
  }, info) => {
    const { language } = scenario;
    // Retain one complete visual inventory. Re-rasterizing the same pages in
    // each engine is expensive on Windows; every interaction/geometry/axe
    // assertion still runs in all engines, with failure captures from config.
    const capture = info.project.name === "desktop-chromium";
    await page.setViewportSize(scenario);
    await page.route("https://verses.quran.foundation/**", (route) => route.abort());
    await page.addInitScript(
      ({ language, sourcePage }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: {
              language,
              themeMode: "midnight",
              mushafTheme: "midnight",
              appMaterial: "solid",
              reduceMotion: true,
              mushafLayout: "single",
            },
            profile: { isGuest: true },
            mushafLayout: "spread",
            khatmahPage: sourcePage,
          }),
        );
      },
      { language, sourcePage: "page" in scenario ? scenario.page : 293 },
    );
    await page.goto(
      scenario.host === "wird" ? `/#/quran/${"page" in scenario ? scenario.page : 293}` : "/#/azkar/friday-kahf/1",
    );
    if (scenario.host === "surah") await page.getByTestId("reader-mushaf-button").click();
    const reader = page.locator(".mushaf-reader-viewer");
    const expectPageAlignment = async () => {
      if (scenario.width < 1280) return;
      const jump = reader.getByTestId("mushaf-desktop-page-jump");
      await expect(jump).toHaveCount(1);
      await expect
        .poll(() =>
          jump.evaluate((node) => {
            const control = node.getBoundingClientRect();
            const source = node
              .closest(".mushaf-reader-viewer")!
              .querySelector("[data-mushaf-page]")!
              .getBoundingClientRect();
            return Math.abs((control.left + control.right - source.left - source.right) / 2);
          }),
        )
        .toBeLessThanOrEqual(1);
      expect(
        await jump.evaluate((node) => {
          const box = node.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return hit === node || node.contains(hit);
        }),
      ).toBe(true);
      const hint = reader.locator(".mushaf-key-hint");
      await expect
        .poll(() =>
          hint.evaluate((node) => {
            const content = node.closest(".mushaf-reader-viewer")!.querySelector(".mushaf-study")!;
            return Math.abs(node.getBoundingClientRect().left - content.getBoundingClientRect().left);
          }),
        )
        .toBeLessThanOrEqual(1);
      const helpBox = (await hint.boundingBox())!;
      const jumpBox = (await jump.boundingBox())!;
      expect(helpBox.x + helpBox.width + 8).toBeLessThanOrEqual(jumpBox.x);
    };
    await expect(reader.locator("[data-mushaf-page]").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const initialPage = String("page" in scenario ? scenario.page : 293);
    await expect(reader.locator(`[data-mushaf-page="${initialPage}"]`)).toBeVisible();
    if (capture) await page.screenshot({ path: info.outputPath("before.png") });
    const more = page.getByTestId("mushaf-study-trigger");
    await more.click();
    if (language === "ar") {
      await page.getByTestId("mushaf-study-resource").click();
      await page.getByRole("menuitemradio", { name: studyText(language, "openTranslation"), exact: true }).click();
    }
    const panel = page.getByTestId("mushaf-study");
    await expect(panel).toBeVisible();
    if ("enlarged" in scenario) await page.addStyleTag({ content: "html {font-size:200% !important}" });
    const verse = panel.locator("[data-translation-verse]").nth(1);
    await expect(verse).toBeVisible();
    // Container queries settle after an asynchronously mounted panel in WebKit.
    // Measure the actual responsive header before performing selection.
    await expect
      .poll(() =>
        panel.evaluate(() => {
          const header = document.querySelector<HTMLElement>('[data-testid="mushaf-study-header"]')!;
          const context = header.querySelector(".mushaf-study-header-context")!.getBoundingClientRect();
          const title = header.querySelector(".mushaf-study-title")!.getBoundingClientRect();
          const bounds = header.getBoundingClientRect();
          return (
            context.left >= bounds.left &&
            context.right <= bounds.right + 1 &&
            (context.top >= title.bottom - 1 || context.left >= title.right - 1 || context.right <= title.left + 1)
          );
        }),
      )
      .toBe(true);
    const studyHeaderHeight = await page
      .getByTestId("mushaf-study-header")
      .evaluate((node) => node.getBoundingClientRect().height);
    const headerGeometry = () =>
      panel.evaluate((node) => {
        const header = document.querySelector<HTMLElement>('[data-testid="mushaf-study-header"]')!;
        return {
          panel: node.getBoundingClientRect().toJSON(),
          header: header.getBoundingClientRect().toJSON(),
          grid: getComputedStyle(header).gridTemplateColumns,
          context: getComputedStyle(document.querySelector(".mushaf-study-header-context")!).gridColumn,
          title: document.querySelector(".mushaf-study-title")!.getBoundingClientRect().toJSON(),
          parent: node.parentElement!.getBoundingClientRect().toJSON(),
        };
      });
    const initialHeader = await headerGeometry();
    const key = await verse.getAttribute("data-translation-verse");
    await verse.getByRole("button").click();
    await info.attach("header-geometry", {
      body: JSON.stringify({ initial: initialHeader, selected: await headerGeometry() }),
      contentType: "application/json",
    });
    expect(await page.getByTestId("mushaf-study-header").evaluate((node) => node.getBoundingClientRect().height)).toBe(
      studyHeaderHeight,
    );
    await expect(verse).toHaveAttribute("aria-current", "true");
    const translationHighlight = await verse.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        rule: style.borderInlineStartColor,
        width: style.borderInlineStartWidth,
        radius: style.borderRadius,
        background: style.backgroundColor,
        text: getComputedStyle(node.querySelector(".quran-meaning-verse-text")!).color,
        marker: getComputedStyle(node.querySelector("button")!).color,
      };
    });
    await expect(page.getByTestId("mushaf-study-resource")).toBeVisible();
    if (scenario.width >= 1280) {
      await expect(reader.locator("[data-mushaf-page]")).toHaveCount(1);
      await expect(reader.locator('[data-study-selected="true"]').first()).toHaveAttribute("data-ayah-key", key!);
      const firstVerse = panel.locator("[data-translation-verse]").first();
      const firstKey = await firstVerse.getAttribute("data-translation-verse");
      await reader.locator(`button[data-ayah-key="${firstKey}"]`).first().click();
      await expect(firstVerse).toHaveAttribute("aria-current", "true");
      await verse.getByRole("button").click();
      await expect(verse).toHaveAttribute("aria-current", "true");
      const geometry = await panel.evaluate((node) => {
        const p = node.getBoundingClientRect();
        const a = node.closest(".mushaf-paper")!.querySelector("[data-mushaf-page]")!.getBoundingClientRect();
        return { left: p.right <= a.left, width: p.width };
      });
      expect(geometry.left).toBe(true);
      expect(geometry.width).toBeGreaterThan(300);
      await expect(panel).toHaveCSS("border-radius", "0px");
      expect(await panel.locator(".quran-meaning-text").evaluate((node) => getComputedStyle(node).fontFamily)).toMatch(
        /Segoe UI.*system-ui.*sans-serif/i,
      );
      const header = await page
        .getByTestId("mushaf-study-header")
        .locator(".mushaf-study-title")
        .evaluate((title) => {
          const t = title.querySelector(".mushaf-study-capsule")!.getBoundingClientRect();
          const h = title.closest("header")!.getBoundingClientRect();
          return Math.abs((t.left + t.right - h.left - h.right) / 2);
        });
      expect(header).toBeLessThan(55);
      await expect(page.getByTestId("mushaf-rail-next")).toBeVisible();
      await expect(page.getByTestId("mushaf-settings-trigger")).toBeVisible();
    } else {
      await expect(page.getByTestId("mushaf-study-sheet")).toBeVisible();
    }
    if (capture) await page.screenshot({ path: info.outputPath("translation.png") });
    await expectPageAlignment();
    if (scenario.width === 1440 && scenario.host === "wird" && language === "en") {
      for (const action of ["mushaf-tools-dock", "mushaf-tools-toggle", "mushaf-tools-toggle", "mushaf-tools-dock"]) {
        await reader.getByTestId(action).click();
        await expectPageAlignment();
      }
    }
    await info.attach("reading-geometry", {
      body: JSON.stringify(
        await panel.evaluate((node) => {
          const prose = node.querySelector(".quran-meaning-text")!,
            text = prose.querySelector(".quran-meaning-verse-text")!;
          const p = getComputedStyle(prose),
            t = getComputedStyle(text),
            reader = document.querySelector(".mushaf-reader-viewer")!;
          return {
            width: node.getBoundingClientRect().width,
            font: p.fontFamily,
            size: p.fontSize,
            weight: t.fontWeight,
            canvas: getComputedStyle(reader).backgroundColor,
            grain: getComputedStyle(reader).backgroundImage,
            panel: getComputedStyle(node).backgroundImage,
          };
        }),
      ),
      contentType: "application/json",
    });
    const expectedPageKeys = await panel
      .locator("[data-translation-verse]")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-translation-verse")));
    await page.getByTestId("mushaf-study-resource").click();
    await page.getByRole("menuitemradio", { name: studyText(language, "openTafsir"), exact: true }).click();
    await expect(panel).toHaveAttribute("data-study-mode", "tafsir");
    await expectPageAlignment();
    await expect(panel.getByTestId("tafsir-text")).toHaveCount(expectedPageKeys.length);
    const tafsirHighlight = await panel.locator('[data-tafsir-verse][aria-current="true"]').evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        rule: style.borderInlineStartColor,
        width: style.borderInlineStartWidth,
        radius: style.borderRadius,
        background: style.backgroundColor,
        text: getComputedStyle(node.querySelector('[data-testid="tafsir-text"]')!).color,
        marker: getComputedStyle(node.querySelector("button")!).color,
      };
    });
    expect(tafsirHighlight).toEqual(translationHighlight);
    expect(
      await panel
        .locator("[data-tafsir-verse]")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-tafsir-verse"))),
    ).toEqual(expectedPageKeys);
    for (const entry of await panel.getByTestId("tafsir-text").all()) {
      await expect(entry).not.toBeEmpty();
      await expect(entry).toHaveAttribute("lang", "ar");
      await expect(entry).toHaveAttribute("dir", "rtl");
    }
    expect(
      await panel
        .getByTestId("tafsir-offline")
        .evaluate((node) =>
          Boolean(
            node.compareDocumentPosition(node.closest(".tafsir-section")!.querySelector(".tafsir-nav-region")!) &
            Node.DOCUMENT_POSITION_PRECEDING,
          ),
        ),
    ).toBe(true);
    await expect(page.getByTestId("mushaf-study-header").locator(".mushaf-study-title bdi")).toHaveText(
      language === "en" ? key! : key!.replace(/\d/g, (n) => "٠١٢٣٤٥٦٧٨٩"[Number(n)]!),
    );
    const prose = panel.getByRole("region", { name: studyText(language, "tafsir"), exact: true });
    await prose.focus();
    await prose.press("PageDown");
    expect(await reader.locator("[data-mushaf-page]").first().getAttribute("data-mushaf-page")).toBe(initialPage);
    if (capture) {
      // Keyboard scrolling is verified above. Capture the ordinary unfocused
      // reading surface as well, without disguising its required focus ring.
      await prose.evaluate((node) => node.blur());
      await page.screenshot({ path: info.outputPath("tafsir.png") });
    }
    const overflow = await panel.evaluate((node) => node.scrollWidth > node.clientWidth + 1);
    expect(overflow).toBe(false);
    const results = await new AxeBuilder({ page }).include('[data-testid="mushaf-study"]').analyze();
    expect(results.violations).toEqual([]);
    await page
      .getByTestId("mushaf-study-header")
      .getByRole("button", { name: t(language, "common.close"), exact: true })
      .click();
    await expect(panel).toHaveCount(0);
    await expect(more).toBeFocused();
    if (scenario.width >= 1024) {
      await expect(reader.locator(".mushaf-page-controls")).toHaveCSS("position", "static");
    } else {
      await expect(reader.getByTestId("mushaf-desktop-page-jump")).toHaveCount(0);
    }
  });
}

for (const theme of ["light", "dark", "midnight", "oled"] as const) {
  test(`study options stay opaque and readable in ${theme} Glass @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route("https://verses.quran.foundation/**", (route) => route.abort());
    await page.route("**/data/translations/**", (route) => route.abort());
    await page.addInitScript((theme) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "en", themeMode: "midnight", appMaterial: "glass", reduceMotion: true },
          mushafTheme: theme,
          khatmahPage: 562,
        }),
      );
    }, theme);
    await page.goto("/#/quran/562");
    const more = page.getByTestId("mushaf-study-trigger");
    await more.click();
    const panel = page.getByTestId("mushaf-study");
    await expect(panel).toBeVisible();
    await expect(page.getByTestId("mushaf-study-sheet")).toHaveClass(new RegExp(`theme-${theme}`));
    await expect(panel.getByRole("button", { name: t("en", "mushaf.retry"), exact: true })).toBeVisible();
    const options = page.getByTestId("mushaf-study-header").getByRole("button", { name: studyText("en", "options") });
    await options.click();
    const menu = page.getByRole("menu");
    await expect(menu).toHaveAttribute("data-dropdown-surface", "");
    const surface = await menu.evaluate((node) => {
      const s = getComputedStyle(node),
        r = node.getBoundingClientRect();
      return {
        color: s.backgroundColor,
        inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight,
      };
    });
    expect(surface.color).toMatch(/^rgb\(/);
    expect(surface.inside).toBe(true);
    const item = menu.getByRole("menuitemradio", { name: studyText("en", "medium"), exact: true });
    expect(
      await item.evaluate((node) => {
        const r = node.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return hit === node || node.contains(hit);
      }),
    ).toBe(true);
    await page.keyboard.press("Escape");
    await expect(options).toBeFocused();
    await page.unroute("**/data/translations/**");
    await panel.getByRole("button", { name: t("en", "mushaf.retry"), exact: true }).click();
    await expect(panel.locator("[data-translation-verse]").first()).toBeVisible();
    expect((await new AxeBuilder({ page }).include('[data-testid="mushaf-study"]').analyze()).violations).toEqual([]);
    await page.screenshot({ path: info.outputPath(`study-${theme}-glass-reading.png`), scale: "css" });
    await page
      .getByTestId("mushaf-study-header")
      .getByRole("button", { name: t("en", "common.close"), exact: true })
      .click();
    await expect(more).toBeFocused();
    await expect(page).toHaveURL(/quran\/562$/);
  });
}

for (const fallback of ["highContrast", "reduceTransparency", "forcedColors"] as const) {
  test(`study accessibility fallback ${fallback}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce", forcedColors: fallback === "forcedColors" ? "active" : "none" });
    await page.route("https://verses.quran.foundation/**", (route) => route.abort());
    await page.addInitScript((fallback) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "en", themeMode: "midnight", reduceMotion: true, [fallback]: true },
          khatmahPage: 562,
        }),
      );
    }, fallback);
    await page.goto("/#/quran/562");
    const more = page.getByTestId("mushaf-study-trigger");
    await more.click();
    const panel = page.getByTestId("mushaf-study");
    await expect(panel.locator("[data-translation-verse]").first()).toBeVisible();
    await expect(panel).toHaveCSS("background-image", "none");
    await page
      .getByTestId("mushaf-study-header")
      .getByRole("button", { name: studyText("en", "options") })
      .click();
    await page.getByRole("menuitemradio", { name: studyText("en", "large"), exact: true }).click();
    await expect(panel.locator(".quran-meaning-text")).toHaveCSS("font-size", "24px");
    expect(await panel.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    expect((await new AxeBuilder({ page }).include('[data-testid="mushaf-study"]').analyze()).violations).toEqual([]);
    await page
      .getByTestId("mushaf-study-header")
      .getByRole("button", { name: t("en", "common.close"), exact: true })
      .click();
    await expect(more).toBeFocused();
  });
}

test("desktop page arrows and framed panes stay aligned when Tafsir opens @cross-browser", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route("https://verses.quran.foundation/**", (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", themeMode: "midnight", reduceMotion: true, mushafLayout: "single" },
        mushafLayout: "spread",
        khatmahPage: 1,
      }),
    );
  });
  await page.goto("/#/quran/1");
  const reader = page.locator(".mushaf-reader-viewer");
  const arrows = reader.locator(".mushaf-canvas-turns button");
  await expect(arrows).toHaveCount(2);
  await page.evaluate(() => document.fonts.ready);
  const arrowsBorderTheCards = () =>
    reader.evaluate((node) => {
      const paper = node.querySelector(".mushaf-paper")!;
      const cards = [...paper.querySelectorAll("[data-mushaf-page], [data-mushaf-meaning]:has(.mushaf-study)")].map(
        (card) => card.getBoundingClientRect(),
      );
      const buttons = [...node.querySelectorAll(".mushaf-canvas-turns button")].map((button) =>
        button.getBoundingClientRect(),
      );
      const leftGap = Math.min(...cards.map((card) => card.left)) - buttons[1]!.right;
      const rightGap = buttons[0]!.left - Math.max(...cards.map((card) => card.right));
      return leftGap >= 4 && rightGap >= 4 && Math.abs(leftGap - rightGap) <= 4;
    });
  await expect.poll(arrowsBorderTheCards).toBe(true);
  await page.getByTestId("mushaf-study-trigger").click();
  const study = page.getByTestId("mushaf-study");
  await expect(study).toBeVisible();
  await expect(study.getByTestId("tafsir-text").first()).toBeVisible();
  await expect.poll(arrowsBorderTheCards).toBe(true);
  const panes = reader.locator(".mushaf-paper [data-mushaf-page], .mushaf-paper [data-mushaf-meaning]");
  const surfaces = await panes.evaluateAll((nodes) =>
    nodes.map((node) => {
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      return { width: Math.round(box.width), radius: style.borderRadius, color: style.backgroundColor };
    }),
  );
  expect(surfaces).toHaveLength(2);
  expect(surfaces[0]).toEqual(surfaces[1]);
  expect(
    await reader.locator(".mushaf-meaning-gutter").evaluate((node) => node.getBoundingClientRect().width),
  ).toBeCloseTo(43.2, 0);
  expect(
    await reader.locator(".mushaf-meaning-gutter").evaluate((node) => getComputedStyle(node, "::after").display),
  ).toBe("none");
  const frameBalance = await reader.locator(".mushaf-paper [data-mushaf-page]").evaluate((node) => {
    const pageBox = node.getBoundingClientRect();
    const frameBox = node.querySelector(".mushaf-page-frame, .mushaf-opening")!.getBoundingClientRect();
    return Math.abs(frameBox.left - pageBox.left - (pageBox.right - frameBox.right));
  });
  expect(frameBalance).toBeLessThanOrEqual(1);
  const marker = study.locator(".tafsir-page-reference").first();
  const markerSize = await marker.evaluate((node) => {
    const target = node.getBoundingClientRect();
    return { target: target.width, circle: getComputedStyle(node, "::before").width };
  });
  expect(markerSize.target).toBeGreaterThanOrEqual(43.99);
  await expect(marker).toHaveCSS("display", "inline-block");
  await expect(marker).toHaveCSS("border-radius", "6px");
  await expect(study.locator('[data-tafsir-verse][aria-current="true"]').first()).not.toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  if (info.project.name === "desktop-chromium")
    await page.screenshot({ path: info.outputPath("aligned-study-panes.png"), scale: "css" });
  await page.getByTestId("mushaf-study-resource").click();
  await page.getByRole("menuitemradio", { name: studyText("ar", "openTranslation") }).click();
  await expect(study).toHaveAttribute("data-study-mode", "translation");
  await expect.poll(arrowsBorderTheCards).toBe(true);
  const englishFont = await study
    .locator(".quran-meaning-verse-text")
    .first()
    .evaluate((node) => getComputedStyle(node).fontFamily);
  expect(englishFont).toContain("Segoe UI Variable");
  expect(
    await panes.evaluateAll((nodes) =>
      nodes.map((node) => ({
        width: Math.round(node.getBoundingClientRect().width),
        fill: getComputedStyle(node).backgroundColor,
      })),
    ),
  ).toEqual(surfaces.map(({ width, color }) => ({ width, fill: color })));
  await page
    .getByTestId("mushaf-study-header")
    .getByRole("button", { name: t("ar", "common.close"), exact: true })
    .click();
  await reader.getByTestId("mushaf-rail-next").click();
  await expect(reader.locator('[data-mushaf-page="3"]')).toBeVisible();
  await expect.poll(arrowsBorderTheCards).toBe(true);
  const nextPage = reader.locator('[data-mushaf-page="3"]');
  await expect(nextPage).toHaveCSS("border-radius", surfaces[0]!.radius);
  await expect(nextPage).toHaveCSS("background-color", surfaces[0]!.color);
});

for (const width of [390, 768] as const) {
  test(`Mushaf controls remain reachable at ${width}px before and during study @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 844 });
    await page.route("https://verses.quran.foundation/**", (route) => route.abort());
    await page.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language: "ar", themeMode: "midnight", reduceMotion: true }, khatmahPage: 3 }),
      );
    });
    await page.goto("/#/quran/3");
    const reader = page.locator(".mushaf-reader-viewer");
    await expect(reader.locator('[data-mushaf-page="3"]')).toBeVisible();
    const controlCollisions = () =>
      reader.evaluate((node) => {
        const groups = [
          ...node.querySelectorAll<HTMLElement>(".mushaf-control-band--top, .mushaf-control-band--bottom"),
        ];
        return groups.flatMap((group) => {
          const buttons = [...group.querySelectorAll("button")].filter((button) => {
            const box = button.getBoundingClientRect();
            return box.width > 0 && box.height > 0;
          });
          const boxes = buttons.map((button) => button.getBoundingClientRect());
          return boxes.flatMap((box, i) => {
            const issues = [];
            if (box.left < -1 || box.right > innerWidth + 1) issues.push(`${buttons[i]!.ariaLabel}: outside viewport`);
            for (let j = i + 1; j < boxes.length; j++) {
              const other = boxes[j]!;
              if (
                box.right > other.left + 1 &&
                other.right > box.left + 1 &&
                box.bottom > other.top + 1 &&
                other.bottom > box.top + 1
              )
                issues.push(
                  `${buttons[i]!.ariaLabel} ${Math.round(box.left)}-${Math.round(box.right)} / ${buttons[j]!.ariaLabel} ${Math.round(other.left)}-${Math.round(other.right)}: overlap`,
                );
            }
            return issues;
          });
        });
      });
    await expect.poll(controlCollisions).toEqual([]);
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath(`mushaf-${width}-normal.png`), scale: "css" });
    const studyTrigger = page.getByTestId("mushaf-study-trigger").or(page.getByTestId("mushaf-phone-study")).first();
    await studyTrigger.click();
    await expect(page.getByTestId("mushaf-study")).toBeVisible();
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath(`mushaf-${width}-study.png`), scale: "css" });
  });
}
