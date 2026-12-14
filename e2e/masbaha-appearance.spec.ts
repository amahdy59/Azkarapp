import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function openCounter(page: Page, language: "ar" | "en", style = "landscape", extra = {}) {
  await page.addInitScript(
    ({ language, style, extra }) => {
      if (sessionStorage.getItem("masbaha-appearance-fixture")) return;
      sessionStorage.setItem("masbaha-appearance-fixture", "true");
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "light", masbahaAppearance: style, ...extra },
          profile: { isGuest: true },
          masbahaState: { count: 27, target: 100, laps: 2, selectedZikrId: "auth_subhanallah_wabihamdihi" },
        }),
      );
    },
    { language, style, extra },
  );
  await page.goto("/#/counter");
  await expect(page.locator("[data-masbaha-appearance]")).toHaveAttribute("data-masbaha-appearance", style);
}

for (const language of ["ar", "en"] as const) {
  for (const style of ["landscape", "minimal", "beads"]) {
    test(`@cross-browser ${language} ${style} appearance preserves counting, drafts, focus and reload`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await openCounter(page, language, style);
      const surface = page.getByTestId("custom-counter-surface");
      const number = surface.locator(".counter-number");
      const initial = language === "ar" ? "٢٧" : "27";
      await expect(number).toHaveText(initial);
      await expect(page.locator("html")).toHaveClass(/theme-light/);
      await expect(surface.locator("button")).toHaveCount(0);
      await expect(surface.locator(".masbaha-ring-guide, .masbaha-ring-arm")).toHaveCount(0);
      await expect
        .poll(() =>
          page
            .locator(".masbaha-main img")
            .evaluateAll((images) => images.every((image) => (image as HTMLImageElement).naturalWidth > 0)),
        )
        .toBe(true);
      const symmetry = await page.evaluate(() => {
        const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const center = (selector: string) => {
          const rect = box(selector);
          return rect.x + rect.width / 2;
        };
        const actions = Array.from(document.querySelectorAll(".masbaha-actions button")).map((node) =>
          node.getBoundingClientRect(),
        );
        return {
          delta: Math.abs(center(".masbaha-dhikr") - center(".masbaha-counter-frame")),
          widths: actions.map((rect) => rect.width),
          heights: actions.map((rect) => rect.height),
          fills: Array.from(document.querySelectorAll(".masbaha-actions button")).map(
            (node) => getComputedStyle(node).backgroundColor,
          ),
        };
      });
      expect(symmetry.delta).toBeLessThan(1);
      expect(Math.max(...symmetry.widths) - Math.min(...symmetry.widths)).toBeLessThan(1);
      expect(Math.max(...symmetry.heights) - Math.min(...symmetry.heights)).toBeLessThan(1);
      expect(symmetry.fills.every((fill) => fill !== "rgba(0, 0, 0, 0)")).toBe(true);
      await page.screenshot({ path: info.outputPath(`${language}-${style}-phone.png`) });

      await page.getByTestId("masbaha-settings-trigger").click();
      const sheet = page.getByTestId("masbaha-settings-sheet");
      const names = language === "ar" ? ["منظر طبيعي", "بسيط", "خرز"] : ["Landscape", "Minimal", "Beads"];
      const next = (["landscape", "minimal", "beads"].indexOf(style) + 1) % 3;
      await sheet.getByRole("radio", { name: names[next], exact: true }).click();
      const sheetPaint = await sheet.evaluate((element) => {
        const css = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        return {
          background: css.backgroundColor,
          alpha: css.opacity,
          hit: element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + 20)),
        };
      });
      expect(sheetPaint.background).not.toMatch(/rgba\([^)]*, 0\)|transparent/);
      expect(sheetPaint.alpha).toBe("1");
      expect(sheetPaint.hit).toBe(true);
      await page.screenshot({ path: info.outputPath(`${language}-${style}-settings.png`) });
      await sheet.getByRole("button", { name: language === "ar" ? "إلغاء" : "Cancel", exact: true }).click();
      await expect(page.locator("[data-masbaha-appearance]")).toHaveAttribute("data-masbaha-appearance", style);
      await expect(number).toHaveText(initial);
      await expect(page.getByTestId("masbaha-settings-trigger")).toBeFocused();

      await page.getByTestId("reader-tools-toggle").click();
      await expect(number).toHaveText(initial);
      await page.getByTestId("reader-tools-toggle").click();
      for (let i = 0; i < 12; i++) await surface.click({ force: true });
      await expect(number).toHaveText(language === "ar" ? "٣٩" : "39");
      await page.getByRole("button", { name: language === "ar" ? "التراجع عن عدّة واحدة" : "Undo one count" }).click();
      await expect(number).toHaveText(language === "ar" ? "٣٨" : "38");
      await page.getByTestId("masbaha-settings-trigger").click();
      await sheet.getByRole("radio", { name: names[next], exact: true }).click();
      await sheet.getByRole("button", { name: language === "ar" ? "حفظ" : "Save", exact: true }).click();
      const selected = ["landscape", "minimal", "beads"][next]!;
      await expect(page.locator("[data-masbaha-appearance]")).toHaveAttribute("data-masbaha-appearance", selected);
      await expect(number).toHaveText(language === "ar" ? "٣٨" : "38");
      await expect
        .poll(() =>
          page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.masbahaAppearance),
        )
        .toBe(selected);
      await page.goto("/#/home");
      await page.goto("/#/counter");
      await expect(page.locator("[data-masbaha-appearance]")).toHaveAttribute("data-masbaha-appearance", selected);
      await page.reload();
      await expect(page.locator("[data-masbaha-appearance]")).toHaveAttribute("data-masbaha-appearance", selected);
      await expect(page.getByTestId("custom-counter-surface").locator(".counter-number")).toHaveText(
        language === "ar" ? "٣٨" : "38",
      );
    });

    test(`${language} ${style} 320px enlarged text keeps numbers and every action reachable`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await openCounter(page, language, style);
      await page.evaluate(() => document.documentElement.style.setProperty("--font-size", "32px"));
      const surface = page.getByTestId("custom-counter-surface");
      const geometry = await surface.evaluate((element) => {
        const number = element.querySelector(".counter-number")!.getBoundingClientRect();
        const target = element.querySelector(".masbaha-ring-target")!.getBoundingClientRect();
        const rect = element.getBoundingClientRect();
        return { gap: target.top - number.bottom, left: rect.left, right: rect.right, width: innerWidth };
      });
      expect(geometry.gap).toBeGreaterThanOrEqual(0);
      expect(geometry.left).toBeGreaterThanOrEqual(0);
      expect(geometry.right).toBeLessThanOrEqual(geometry.width);
      for (const button of await page.getByTestId("masbaha-support-actions").getByRole("button").all()) {
        await button.scrollIntoViewIfNeeded();
        await expect(button).toBeInViewport();
      }
      await page.getByTestId("masbaha-settings-trigger").click();
      const sheet = page.getByTestId("masbaha-settings-sheet");
      const result = await new AxeBuilder({ page }).include('[data-testid="masbaha-settings-sheet"]').analyze();
      expect(result.violations).toEqual([]);
      await page.screenshot({ path: info.outputPath(`${language}-${style}-320-enlarged-settings.png`) });
      await sheet.getByRole("button", { name: language === "ar" ? "إلغاء" : "Cancel", exact: true }).click();
    });
  }
}

for (const style of ["landscape", "minimal", "beads"]) {
  test(`@cross-browser ${style} remains legible under Glass and desktop/tablet geometry`, async ({ page }, info) => {
    await openCounter(page, "ar", style, { appMaterial: "glass" });
    for (const viewport of [
      { width: 834, height: 1112 },
      { width: 1440, height: 1000 },
    ]) {
      await page.setViewportSize(viewport);
      await page.screenshot({ path: info.outputPath(`${style}-${viewport.width}.png`) });
      await page.getByTestId("masbaha-settings-trigger").click();
      const result = await new AxeBuilder({ page }).include('[data-testid="masbaha-settings-sheet"]').analyze();
      expect(result.violations).toEqual([]);
      await page.getByTestId("masbaha-settings-sheet").getByRole("button", { name: "إلغاء", exact: true }).click();
    }
  });
}

for (const setting of ["highContrast", "reduceTransparency"]) {
  test(`@cross-browser Beads respects ${setting} with Glass and protected sheets`, async ({ page }) => {
    await page.setViewportSize({ width: 834, height: 1112 });
    await openCounter(page, "en", "beads", { [setting]: true, appMaterial: "glass" });
    await expect(page.locator(".masbaha-beads")).toBeHidden();
    await page.getByTestId("masbaha-settings-trigger").click();
    const result = await new AxeBuilder({ page }).include('[data-testid="masbaha-settings-sheet"]').analyze();
    expect(result.violations).toEqual([]);
  });
}

for (const look of ["landscape", "minimal", "beads"]) {
  test(`@cross-browser global Appearance changes ${look} design independently of color`, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openCounter(page, "en");
    await page.goto("/#/settings/appearance");
    const design = page.getByRole("radiogroup", { name: "Masbaha design" });
    await design
      .getByRole("radio", {
        name: look === "landscape" ? "Landscape" : look === "minimal" ? "Minimal" : "Beads",
        exact: true,
      })
      .click();
    for (const theme of ["light", "dark", "midnight"]) {
      await page.getByTestId(`theme-option-${theme}`).click();
      await page.goto("/#/counter");
      await expect(page.locator("html")).toHaveClass(new RegExp(`theme-${theme}`));
      await expect(page.locator("[data-masbaha-appearance]")).toHaveAttribute("data-masbaha-appearance", look);
      const colors = await page.locator(".masbaha-screen").evaluate((node) => ({
        expected: getComputedStyle(document.documentElement).getPropertyValue("--background").trim(),
        actual: getComputedStyle(node).getPropertyValue("--background").trim(),
      }));
      expect(colors.actual).toBe(colors.expected);
      await expect(page.getByTestId("custom-counter-surface").locator(".counter-number")).toHaveText("27");
      await expect
        .poll(() =>
          page
            .locator(".masbaha-main img")
            .evaluateAll((images) => images.every((image) => (image as HTMLImageElement).naturalWidth > 0)),
        )
        .toBe(true);
      await page.screenshot({ path: info.outputPath(`${look}-${theme}-phone.png`) });
      expect((await new AxeBuilder({ page }).include(".masbaha-screen").analyze()).violations).toEqual([]);
      await page.goto("/#/settings/appearance");
    }
    await page.screenshot({ path: info.outputPath(`${look}-global-settings.png`) });
  });
}

test("@cross-browser desktop landscape scenery spans full screen width with centered edge-faded mosque", async ({
  page,
}, info) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  for (const [language, themeMode, appMaterial, width, height] of [
    ["ar", "midnight", "solid", 1440, 900],
    ["en", "midnight", "solid", 1280, 720],
    ["ar", "midnight", "solid", 1680, 988],
    ["ar", "light", "solid", 1440, 900],
    ["en", "dark", "solid", 1440, 900],
    ["ar", "midnight", "glass", 1440, 900],
    ["en", "midnight", "solid", 639, 900],
    ["en", "midnight", "solid", 640, 900],
    ["ar", "midnight", "solid", 768, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      ({ language, themeMode, appMaterial }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode, appMaterial, masbahaAppearance: "landscape" },
            profile: { isGuest: true },
            masbahaState: { count: 27, target: 100, laps: 2, selectedZikrId: "auth_subhanallah_wabihamdihi" },
          }),
        );
      },
      { language, themeMode, appMaterial },
    );
    await page.goto(`/?desktop-scenery=${language}-${themeMode}-${appMaterial}-${width}#/counter`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator("[data-masbaha-appearance]")).toHaveAttribute("data-masbaha-appearance", "landscape");
    await expect
      .poll(() =>
        page
          .locator(".masbaha-main img")
          .evaluateAll((images) => images.every((image) => (image as HTMLImageElement).naturalWidth > 0)),
      )
      .toBe(true);

    await page.evaluate(() => document.fonts.ready);
    const geometry = await page.evaluate(() => {
      const screen = document.querySelector(".masbaha-screen")!.getBoundingClientRect();
      const scenery = document.querySelector(".masbaha-scenery")!.getBoundingClientRect();
      const hills = document.querySelector(".masbaha-hills")!.getBoundingClientRect();
      const mosque = document.querySelector(".masbaha-mosque")!.getBoundingClientRect();
      const reading = document.querySelector(".masbaha-reading")!;
      const actionHits = Array.from(document.querySelectorAll(".masbaha-actions button")).every((node) => {
        const b = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
      });
      return {
        screenWidth: screen.width,
        sceneryLeftDelta: Math.abs(scenery.left - screen.left),
        sceneryRightDelta: Math.abs(scenery.right - screen.right),
        hillsWidthDelta: Math.abs(hills.width - scenery.width),
        hillsTopClipped: scenery.top - hills.top,
        mosqueCenterDelta: Math.abs(mosque.left + mosque.width / 2 - (scenery.left + scenery.width / 2)),
        mosqueTopClipped: scenery.top - mosque.top,
        mosqueAspectDelta: Math.abs(mosque.width / mosque.height - 900 / 260),
        mosqueMask: getComputedStyle(document.querySelector(".masbaha-mosque")!).maskImage,
        sceneryMask: getComputedStyle(document.querySelector(".masbaha-scenery")!).maskImage,
        actionHits,
        horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
        verticalOverflow: reading.scrollHeight - reading.clientHeight,
      };
    });

    expect(geometry.sceneryLeftDelta).toBeLessThanOrEqual(1);
    expect(geometry.sceneryRightDelta).toBeLessThanOrEqual(1);
    expect(geometry.hillsWidthDelta).toBeLessThanOrEqual(1);
    expect(geometry.hillsTopClipped).toBeLessThanOrEqual(1);
    expect(geometry.mosqueCenterDelta).toBeLessThanOrEqual(1.5);
    expect(geometry.mosqueTopClipped).toBeLessThanOrEqual(1);
    expect(geometry.mosqueAspectDelta).toBeLessThan(0.05);
    expect(geometry.mosqueMask).toContain("gradient");
    expect(geometry.sceneryMask).toContain("gradient");
    expect(geometry.actionHits).toBe(true);
    expect(geometry.horizontalOverflow).toBeLessThanOrEqual(1);
    expect(geometry.verticalOverflow).toBeLessThanOrEqual(1);

    if ([1440, 1680, 1280, 640, 639].includes(width)) {
      await page.screenshot({ path: info.outputPath(`desktop-${language}-${themeMode}-${appMaterial}-${width}.png`) });
    }
  }
});
