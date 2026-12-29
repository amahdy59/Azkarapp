import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { t } from "../src/app/i18n";

for (const scenario of [
  { width: 390, height: 844, scale: 1, language: "ar", theme: "dark" },
  { width: 320, height: 844, scale: 2, language: "ar", theme: "light" },
  { width: 834, height: 1112, scale: 1, language: "en", theme: "midnight" },
  { width: 1440, height: 900, scale: 1, language: "en", theme: "light" },
  { width: 1440, height: 900, scale: 1, language: "ar", theme: "midnight" },
] as const) {
  test(`scrollable Quran zoom has one size header and returns at 100% ${scenario.width}/${scenario.scale}/${scenario.language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize(scenario);
    await page.addInitScript((scenario) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: scenario.language,
            themeMode: scenario.theme,
            mushafTheme: scenario.theme,
            appMaterial: scenario.theme === "midnight" ? "glass" : "solid",
            reduceMotion: true,
            mushafLayout: "single",
          },
          profile: { isGuest: true },
        }),
      );
    }, scenario);
    await page.goto("/#/quran/42");
    const paper = page.locator(".mushaf-paper");
    await expect(paper.locator("[data-mushaf-rendering]").first()).toHaveAttribute("data-mushaf-rendering", "qcf-v2");
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const original = await paper.locator("[data-mushaf-line-content]").allTextContents();
    const data = (await (await page.request.get("/data/mushaf/42.json")).json()) as {
      k: string;
      w: [number, number, number, string, string][];
    }[];
    const expected = data.flatMap((verse) => verse.w.map((word) => `${verse.k}:${word[0]}`));
    const trigger = page.getByRole("button", { name: t(scenario.language, "quranZoom.open"), exact: true });
    await trigger.click();
    const region = page.getByTestId("quran-enlarged-reading");
    const header = page.getByTestId("quran-zoom-header");
    const text = region.getByTestId("quran-enlarged-text");
    await expect(region).toBeFocused();
    await expect(header).toHaveCount(1);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator(".mushaf-control-band--top")).toHaveCount(0);
    await expect(page.getByTestId("enlarged-size-trigger")).toHaveCount(0);
    await expect(header.locator(".quran-portion-navigation")).toHaveCount(0);
    await expect(page.getByTestId("quran-zoom-location")).toContainText(
      t(scenario.language, "mushaf.juzLabel", { juz: scenario.language === "ar" ? "٣" : "3" }),
    );
    await expect(page.locator(".mushaf-control-band--bottom")).toHaveCount(0);
    await expect(region.locator("footer")).toHaveCount(0);
    await expect(trigger).toHaveCount(0);
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = scale * 100 + "%";
    }, scenario.scale);
    const headerGeometry = await header.evaluate((node) => {
      const bounds = node.getBoundingClientRect();
      const items = [".quran-zoom-identity", ".quran-zoom-location", ".quran-zoom-actions"].map((selector) => {
        const rect = node.querySelector(selector)!.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
      });
      const icon = node.querySelector(".quran-zoom-actions .mushaf-furniture-pill > svg")!.getBoundingClientRect();
      return {
        bounds: { left: bounds.left, right: bounds.right, top: bounds.top, bottom: bounds.bottom },
        items,
        iconWidth: icon.width,
        overflow: node.scrollWidth - node.clientWidth,
      };
    });
    expect(headerGeometry.overflow).toBeLessThanOrEqual(1);
    for (const item of headerGeometry.items) {
      expect(item.left).toBeGreaterThanOrEqual(headerGeometry.bounds.left - 1);
      expect(item.right).toBeLessThanOrEqual(headerGeometry.bounds.right + 1);
      expect(item.top).toBeGreaterThanOrEqual(headerGeometry.bounds.top - 1);
      expect(item.bottom).toBeLessThanOrEqual(headerGeometry.bounds.bottom + 1);
    }
    for (let left = 0; left < headerGeometry.items.length; left++) {
      for (let right = left + 1; right < headerGeometry.items.length; right++) {
        const a = headerGeometry.items[left]!;
        const b = headerGeometry.items[right]!;
        expect(
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1,
        ).toBe(false);
      }
    }
    expect(headerGeometry.iconWidth).toBeLessThanOrEqual(20);
    await expect(text).toHaveAttribute("data-layout-ready", "true");
    expect(
      await text
        .locator("[data-zoom-word]")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-zoom-word"))),
    ).toEqual(expected);
    expect(
      await region.evaluate(
        (node) => node.scrollHeight > node.clientHeight && node.scrollWidth <= node.clientWidth + 1,
      ),
    ).toBe(true);
    expect(
      await text.evaluate((node) => {
        const view = node.parentElement!.getBoundingClientRect();
        return [...node.querySelectorAll("[data-zoom-word]")].every((word) => {
          const r = word.getBoundingClientRect();
          return r.left >= view.left - 1 && r.right <= view.right + 1;
        });
      }),
    ).toBe(true);
    const pageTurns = page.locator(".mushaf-zoom-page-turns");
    const turnsBefore = await pageTurns.boundingBox();
    if (scenario.width < 600) {
      await expect(pageTurns).toBeHidden();
      const textWidth = (await text.boundingBox())!.width;
      expect(textWidth).toBeGreaterThan(scenario.width - 140);
    }
    await region.press("End");
    await expect.poll(() => region.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    await expect
      .poll(() => region.evaluate((node) => node.scrollHeight - node.scrollTop - node.clientHeight))
      .toBeLessThanOrEqual(2);
    expect(await pageTurns.boundingBox()).toEqual(turnsBefore);
    await page.screenshot({ path: info.outputPath("zoom-page-end-" + scenario.width + ".png") });
    await region.press("Home");
    await expect.poll(() => region.evaluate((node) => node.scrollTop)).toBe(0);
    for (const control of await header.getByRole("button").filter({ visible: true }).all()) {
      const box = (await control.boundingBox())!;
      expect(Number(box.width.toFixed(3))).toBeGreaterThanOrEqual(44);
      expect(Number(box.height.toFixed(3))).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(scenario.width + 1);
      const hittable = await control.evaluate((node) => {
        const r = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      });
      expect(hittable).toBe(true);
    }
    const area = (await paper.boundingBox())!;
    const frame = (await region.boundingBox())!;
    expect(frame.y).toBeGreaterThanOrEqual(area.y - 1);
    expect(frame.y + frame.height).toBeLessThanOrEqual(area.y + area.height + 1);
    const visibleWord = () => text.locator("[data-zoom-word]").first().getAttribute("data-zoom-word");
    const anchor = await visibleWord();
    await header.getByRole("button", { name: t(scenario.language, "quranZoom.larger"), exact: true }).click();
    await expect(text).toHaveAttribute("data-layout-ready", "true");
    await expect(text.locator(`[data-zoom-word="${anchor}"]`)).toBeVisible();
    await expect(page).toHaveURL(/quran\/42$/);
    expect((await new AxeBuilder({ page }).include(".mushaf-reader-viewer").analyze()).violations).toEqual([]);
    await page.screenshot({ path: info.outputPath(`header-zoom-${scenario.width}.png`) });
    if (scenario.width < 600) await expect(page.getByTestId("mushaf-zoom-fullscreen")).toBeHidden();
    else await expect(page.getByTestId("mushaf-zoom-fullscreen")).toBeVisible();
    await expect(header.getByTestId("mushaf-rail-listen")).toBeVisible();
    if (!(await page.getByTestId("mushaf-zoom-tools-panel").isVisible())) {
      await page.getByTestId("mushaf-zoom-tools").click();
    }
    const tools = page.getByTestId("mushaf-zoom-tools-panel");
    const presets = tools.getByRole("group", { name: t(scenario.language, "quranZoom.size"), exact: true });
    await expect(presets.getByRole("button")).toHaveCount(6);
    await expect(tools).toHaveAttribute("data-dropdown-surface", "");
    await expect(tools).toHaveCSS("opacity", "1");
    await expect(tools.getByTestId("mushaf-study-trigger")).toHaveCount(0);
    await expect(tools.getByTestId("mushaf-difficult-words-switch")).toHaveCount(0);
    await expect(tools.getByTestId("mushaf-rail-page-bookmark")).toBeVisible();
    expect(
      await tools.evaluate((node) => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const context = canvas.getContext("2d")!;
        context.fillStyle = getComputedStyle(node).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        return context.getImageData(0, 0, 1, 1).data[3];
      }),
    ).toBe(255);
    const toolsBox = (await tools.boundingBox())!;
    expect(toolsBox.x).toBeGreaterThanOrEqual(0);
    expect(toolsBox.x + toolsBox.width).toBeLessThanOrEqual(scenario.width + 1);
    expect(toolsBox.y + toolsBox.height).toBeLessThanOrEqual(scenario.height + 1);
    await page.screenshot({ path: info.outputPath(`zoom-tools-${scenario.width}.png`) });
    await tools.focus();
    await page.keyboard.press("Escape");
    await expect(tools).toBeHidden();
    await expect(region).toBeVisible();
    await expect(page.getByTestId("mushaf-zoom-tools")).toBeFocused();
    // Page view is the same reset as reducing to 100%.
    await header.getByRole("button", { name: t(scenario.language, "quranZoom.pageView") }).click();
    await expect(region).toHaveCount(0);
    await expect(trigger).toBeFocused();
    expect(await paper.locator("[data-mushaf-line-content]").allTextContents()).toEqual(original);
    await trigger.click();
    const smaller = header.getByRole("button", { name: t(scenario.language, "quranZoom.smaller"), exact: true });
    await smaller.click();
    await smaller.click();
    await expect(region).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(paper).toHaveAttribute("data-magnified", "false");
    expect(await paper.locator("[data-mushaf-line-content]").allTextContents()).toEqual(original);
    await trigger.click();
    if (!(await page.getByTestId("mushaf-zoom-tools-panel").isVisible())) {
      await page.getByTestId("mushaf-zoom-tools").click();
    }
    await region.evaluate((node) => {
      node.scrollTop = 180;
    });
    const scrollBefore = await region.evaluate((node) => node.scrollTop);
    await page.getByTestId("mushaf-zoom-tools-panel").getByTestId("mushaf-rail-page-bookmark").click();
    await expect(region).toBeVisible();
    await expect.poll(() => region.evaluate((node) => node.scrollTop)).toBe(scrollBefore);
    if (!(await page.getByTestId("mushaf-zoom-tools-panel").isVisible())) {
      await page.getByTestId("mushaf-zoom-tools").click();
    }
    await page.getByTestId("mushaf-zoom-tools-panel").getByTestId("mushaf-settings-trigger").click();
    await expect(region).toHaveCount(1);
    const appearance = page.getByTestId("mushaf-settings-sheet");
    await expect(appearance).toBeVisible();
    await expect(appearance.getByRole("tab")).toHaveCount(1);
    const scaleBefore = await header.locator("output").innerText();
    await appearance.getByTestId("mushaf-theme-option-dark").click();
    await page.keyboard.press("Escape");
    await expect(appearance).toBeHidden();
    await expect(region).toBeVisible();
    await expect(header.locator("output")).toHaveText(scaleBefore);
    await expect.poll(() => region.evaluate((node) => node.scrollTop)).toBe(scrollBefore);
  });
}

for (const language of ["ar", "en"] as const) {
  test(`surah enlargement retains fullscreen, bookmark and reading options ${language} @cross-browser`, async ({
    page,
    browserName,
  }, info) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            themeMode: "midnight",
            mushafTheme: "midnight",
            appMaterial: "glass",
            reduceMotion: true,
          },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.goto("/#/azkar/friday-kahf/1");
    await page.getByTestId("reader-mushaf-button").click();
    await page.getByRole("button", { name: t(language, "quranZoom.open"), exact: true }).click();
    const region = page.getByTestId("quran-enlarged-reading");
    await expect(region).toBeVisible();
    const fullscreen = page.getByTestId("mushaf-zoom-fullscreen");
    await expect(fullscreen).toBeVisible();
    if (browserName === "chromium") {
      await fullscreen.click();
      await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
      await expect(fullscreen).toHaveAccessibleName(t(language, "mushaf.exitFullscreen"));
      await fullscreen.click();
      await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);
      await expect(region).toBeVisible();
    }
    await page.screenshot({ path: info.outputPath(`surah-enlarged-${language}.png`) });
    if (!(await page.getByTestId("mushaf-zoom-tools-panel").isVisible())) {
      await page.getByTestId("mushaf-zoom-tools").click();
    }
    const tools = page.getByTestId("mushaf-zoom-tools-panel");
    const bookmark = tools.getByTestId("mushaf-rail-page-bookmark");
    await expect(bookmark).toBeVisible();
    const wasMarked = await bookmark.getAttribute("aria-checked");
    await bookmark.click();
    await expect(region).toBeVisible();
    if (!(await page.getByTestId("mushaf-zoom-tools-panel").isVisible())) {
      await page.getByTestId("mushaf-zoom-tools").click();
    }
    await expect(bookmark).toHaveAttribute("aria-checked", wasMarked === "true" ? "false" : "true");
    await tools.getByTestId("mushaf-settings-trigger").click();
    await expect(region).toBeVisible();
    await expect(page.getByTestId("mushaf-settings-sheet")).toBeVisible();
  });
}

test("two fingers open enlarged Quran without turning the page @cross-browser", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en", reduceMotion: true }, profile: { isGuest: true } }),
    );
  });
  await page.goto("/#/quran/42");
  const paper = page.locator(".mushaf-paper");
  await expect(paper).toBeVisible();
  await paper.evaluate((node) => {
    const touch = (id: number, x: number) => ({ identifier: id, target: node, clientX: x, clientY: 250 });
    const send = (type: string, touches: object[]) => {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(event, "touches", { value: touches });
      Object.defineProperty(event, "changedTouches", { value: [touch(1, 90)] });
      node.dispatchEvent(event);
    };
    send("touchstart", [touch(1, 140), touch(2, 240)]);
    send("touchmove", [touch(1, 100), touch(2, 280)]);
    send("touchend", []);
    (node as HTMLElement).click();
  });
  await expect(page.getByTestId("quran-enlarged-reading")).toBeVisible();
  await expect(page).toHaveURL(/quran\/42$/);
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("quran-enlarged-reading")).toBeHidden();
});
