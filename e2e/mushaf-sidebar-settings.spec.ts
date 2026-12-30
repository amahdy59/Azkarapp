import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

for (const scenario of [
  { language: "ar", width: 1440, height: 900, side: "right", owner: "wird", scale: 1, theme: "midnight" },
  { language: "en", width: 1024, height: 600, side: "left", owner: "surah", scale: 1, theme: "light" },
  { language: "ar", width: 1280, height: 720, side: "right", owner: "wird", scale: 2, theme: "dark" },
] as const) {
  async function openSidebar(page: Page) {
    await page.setViewportSize(scenario);
    await page.addInitScript((s) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: s.language, themeMode: s.theme, reduceMotion: true, appMaterial: "glass" },
          profile: { isGuest: true },
          khatmahPage: 562,
          mushafLayout: "spread",
          mushafTheme: s.theme,
          mushafToolbarSide: s.side,
        }),
      );
    }, scenario);
    await page.goto(scenario.owner === "wird" ? "/#/quran/562" : "/#/azkar/friday-kahf/1");
    if (scenario.owner === "surah") await page.getByTestId("reader-mushaf-button").click();
    const reader = page.locator(".mushaf-reader-viewer");
    const rail = reader.locator('[data-mushaf-chrome="rail"]');
    const settings = rail.getByTestId("mushaf-settings-trigger");
    const dock = rail.getByTestId("mushaf-tools-dock");
    const toggle = rail.getByTestId("mushaf-tools-toggle");
    if ((await rail.getAttribute("data-rail-collapsed")) === "true") await toggle.click();
    await dock.click();
    await expect(settings).toBeVisible();
    await expect(settings).not.toContainText(/mushaf\./u);
    await expect.poll(() => reader.locator("[data-ayah-key]").count()).toBeGreaterThan(0);
    await expect(reader.locator("[data-mushaf-column] > div")).toHaveCount(30);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = `${scale * 100}%`;
    }, scenario.scale);
    await expect(reader.locator(".mushaf-desktop-header").getByTestId("mushaf-settings-trigger")).toHaveCount(0);
    const source = await reader.locator("[data-mushaf-column]").allTextContents();
    const icon = await dock.locator("svg").first().innerHTML();
    const utilityAlignment = () =>
      rail.evaluate((node) => {
        const main = node.querySelector(".mushaf-rail-playback button")!.getBoundingClientRect();
        return [...node.querySelectorAll(".mushaf-rail-presentation-controls button")]
          .filter((button) => button.getBoundingClientRect().width > 0)
          .map((button) => {
            const r = button.getBoundingClientRect();
            return {
              inside: r.left >= main.left - 1 && r.right <= main.right + 1,
              width: r.width,
              height: r.height,
              mainWidth: main.width,
            };
          });
      });
    return { reader, rail, settings, dock, toggle, source, icon, utilityAlignment };
  }
  test(`sidebar settings and dock padding ${scenario.language}/${scenario.width}/${scenario.scale} @cross-browser`, async ({
    page,
  }, info) => {
    const { reader, rail, settings, dock, toggle, source, icon, utilityAlignment } = await openSidebar(page);
    for (const utility of await utilityAlignment()) {
      expect(utility.inside).toBe(true);
      expect(utility.width).toBeLessThanOrEqual(utility.mainWidth + 1);
      if (scenario.scale === 1) expect(utility.height).toBe(44);
    }
    // End the earlier mouse interaction before testing keyboard tooltip state.
    await page.mouse.move(0, 0);
    await expect(dock.locator("svg").first()).toBeVisible();
    await dock.focus();
    await dock.press("Enter");
    await expect(dock).toBeFocused();
    await expect(dock).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await toggle.focus();
    await dock.focus();
    await expect(page.getByRole("tooltip")).toHaveText(scenario.language === "ar" ? "تعويم الأدوات" : "Float tools");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await expect(dock).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const utilityColors = await rail.evaluate((node) => {
      const main = getComputedStyle(node.querySelector(".mushaf-rail-settings .mushaf-furniture-pill")!);
      return [...node.querySelectorAll(".mushaf-utility-action .mushaf-furniture-pill")].map((utility) => {
        const style = getComputedStyle(utility);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const paint = canvas.getContext("2d")!;
        paint.clearRect(0, 0, 1, 1);
        paint.fillStyle = style.backgroundColor;
        paint.fillRect(0, 0, 1, 1);
        return {
          neutralBorder: style.borderColor === main.borderColor,
          neutralFill: paint.getImageData(0, 0, 1, 1).data[3] === 0,
          fill: style.backgroundColor,
        };
      });
    });
    for (const colors of utilityColors) {
      expect(colors.neutralBorder, colors.fill).toBe(true);
      expect(colors.neutralFill, colors.fill).toBe(true);
    }
    expect(await dock.locator("svg").first().innerHTML()).not.toBe(icon);
    const padding = await rail.evaluate((node) => {
      const box = node.getBoundingClientRect();
      return {
        top: node.querySelector('[data-testid="mushaf-tools-toggle"]')!.getBoundingClientRect().top - box.top,
        bottom: box.bottom - node.querySelector(".mushaf-rail-enlarge button")!.getBoundingClientRect().bottom,
      };
    });
    expect(padding.top).toBeGreaterThanOrEqual(16);
    expect(padding.bottom).toBeGreaterThanOrEqual(16);
    for (const utility of await utilityAlignment()) {
      expect(utility.inside).toBe(true);
      expect(utility.width).toBeLessThanOrEqual(utility.mainWidth + 1);
      if (scenario.scale === 1) expect(utility.height).toBe(44);
    }
    await expect(settings).toHaveAttribute("dir", scenario.language === "ar" ? "rtl" : "ltr");
    if (scenario.scale === 1) {
      const shapes = await rail.evaluate((node) =>
        [
          node.querySelector(".mushaf-rail-playback .mushaf-furniture-pill")!,
          node.querySelector(".mushaf-rail-settings .mushaf-furniture-pill")!,
          node.querySelector(".mushaf-rail-enlarge .mushaf-furniture-pill")!,
          node.querySelector('[data-testid="mushaf-rail-page-bookmark"]')!,
        ].map((action) => {
          const r = action.getBoundingClientRect();
          return [r.width, r.height];
        }),
      );
      for (const shape of shapes) {
        expect(shape[0]).toBeCloseTo(shapes[0]![0]!, 0);
        expect(shape[1]).toBe(44);
      }
    }
    for (const button of [settings, dock, toggle, rail.getByTestId("mushaf-rail-listen")]) {
      const box = (await button.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(
        await button.evaluate((node) => {
          const r = node.getBoundingClientRect();
          const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return hit === node || Boolean(hit && node.contains(hit));
        }),
      ).toBe(true);
    }
    await settings.focus();
    await settings.press("Enter");
    await expect(page.getByTestId("mushaf-settings-sheet")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(settings).toBeFocused();
    await expect(page).not.toHaveURL(/settings/u);
    expect(await reader.locator("[data-mushaf-column]").allTextContents()).toEqual(source);
    await page.mouse.move(0, 0);
    await page.screenshot({ path: info.outputPath("sidebar-docked.png"), scale: "css" });
  });
  test(`collapsed sidebar and floating accessibility ${scenario.language}/${scenario.width}/${scenario.scale} @cross-browser`, async ({
    page,
  }, info) => {
    const { reader, rail, settings, dock, toggle, source, icon, utilityAlignment } = await openSidebar(page);
    await dock.focus();
    await dock.press("Enter");
    await expect(dock).toHaveAttribute("aria-pressed", "true");
    await page.mouse.move(0, 0);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    for (const utility of await utilityAlignment()) {
      expect(utility.inside).toBe(true);
      expect(utility.width).toBe(44);
      expect(utility.mainWidth).toBe(44);
    }
    await expect(settings).toBeVisible();
    await expect(rail.getByTestId("mushaf-rail-listen")).toBeVisible();
    await expect(dock).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await dock.focus();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    const settingsName = scenario.language === "ar" ? "خيارات القراءة" : "Reading options";
    await expect(settings).toHaveAccessibleName(settingsName);
    const caption = settings.locator(".mushaf-rail-label");
    if (scenario.scale === 1) await expect(caption).toBeVisible();
    else await expect(caption).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.mouse.move(0, 0);
    // Move through the collapsed rail using keyboard modality.
    await page.keyboard.press("Tab");
    await settings.focus();
    await expect(page.getByRole("tooltip")).toHaveText(settingsName);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await dock.hover();
    const help = page.getByRole("tooltip");
    await expect(help).toBeVisible();
    await expect(help).toHaveAttribute("data-dropdown-surface", "");
    await help.hover();
    await expect(help).toBeVisible();
    const helpSurface = await help.evaluate((node) => {
      const r = node.getBoundingClientRect();
      const fill = getComputedStyle(node).backgroundColor;
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return {
        inside: r.x >= 0 && r.y >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
        fill,
        hittable: hit === node || Boolean(hit && node.contains(hit)),
      };
    });
    expect(helpSurface.inside).toBe(true);
    expect(helpSurface.hittable).toBe(true);
    expect(helpSurface.fill).toMatch(/^rgb\(/u);
    expect(
      (await new AxeBuilder({ page }).include(".control-tooltip").withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze())
        .violations,
    ).toEqual([]);
    await page.screenshot({ path: info.outputPath("sidebar-tooltip.png"), scale: "css" });
    await page.keyboard.press("Escape");
    await expect(help).toHaveCount(0);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.mouse.move(0, 0);
    await settings.focus();
    await settings.press("Enter");
    await expect(page.getByTestId("mushaf-settings-sheet")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(settings).toBeFocused();
    await page.screenshot({ path: info.outputPath("sidebar-collapsed.png"), scale: "css" });
    await toggle.click();
    await dock.click();
    await expect(dock).toHaveAttribute("aria-pressed", "false");
    expect(await dock.locator("svg").first().innerHTML()).toBe(icon);
    await expect(rail.locator(".mushaf-rail-enlarge button")).toBeVisible();
    expect(await reader.locator("[data-mushaf-column]").allTextContents()).toEqual(source);
    expect(
      (
        await new AxeBuilder({ page })
          .include(".mushaf-reader-viewer")
          .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.screenshot({ path: info.outputPath("sidebar-floating.png"), scale: "css" });
  });
}
