import { expect, test, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openMushafResource } from "./helpers/mushaf-options";
import { studyText } from "../src/app/i18n/mushafStudy";

async function expectReadingPalette(menu: Locator, width: number, height: number) {
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAttribute("data-dropdown-surface", "");
  await expect
    .poll(() =>
      menu.evaluate(
        (node, viewport) => {
          const rect = node.getBoundingClientRect();
          return (
            rect.left >= 7 && rect.top >= 7 && rect.right <= viewport.width - 7 && rect.bottom <= viewport.height - 7
          );
        },
        { width, height },
      ),
    )
    .toBe(true);
  const paint = await menu.evaluate((node) => {
    const css = getComputedStyle(node);
    const reader = document.querySelector('[data-testid="mushaf-study-header"]')!;
    const source = getComputedStyle(reader);
    // Glass chrome has its own accent. Resolve the selected reading palette
    // outside material chrome, including the study-specific Midnight palette.
    const palette = document.createElement("div");
    const themeClass = Array.from(document.querySelector(".mushaf-reader-viewer")!.classList).find((name) =>
      /^theme-(light|dark|midnight|oled)$/.test(name),
    );
    if (!themeClass) throw new Error("Reader must expose its selected theme class");
    palette.className = `mushaf-study-menu ${themeClass}`;
    palette.hidden = true;
    document.body.append(palette);
    const readingPrimary = getComputedStyle(palette).getPropertyValue("--primary");
    palette.remove();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d")!;
    const rgba = (color: string) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      return Array.from(ctx.getImageData(0, 0, 1, 1).data);
    };
    const box = node.getBoundingClientRect();
    return {
      background: rgba(css.backgroundColor),
      paper: rgba(source.getPropertyValue("--mushaf-paper")),
      foreground: rgba(css.color),
      ink: rgba(source.getPropertyValue("--mushaf-ink")),
      primary: rgba(css.getPropertyValue("--primary")),
      readerPrimary: rgba(readingPrimary),
      border: rgba(css.borderTopColor),
      controlBorder: rgba(css.getPropertyValue("--border-control")),
      image: css.backgroundImage,
      filter: css.backdropFilter,
      overflow: node.scrollWidth > node.clientWidth + 1,
      hit: node.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)),
      portalled: node.closest(".app-shell") === null,
    };
  });
  expect(paint.background).toEqual(paint.paper);
  expect(paint.background[3]).toBe(255);
  expect(paint.foreground).toEqual(paint.ink);
  expect(paint.primary).toEqual(paint.readerPrimary);
  expect(paint.border).toEqual(paint.controlBorder);
  expect(paint.image).toBe("none");
  expect(paint.filter).toBe("none");
  expect(paint.overflow).toBe(false);
  expect(paint.hit).toBe(true);
  expect(paint.portalled).toBe(true);
  for (const item of await menu.locator('[role^="menuitem"]').all()) {
    expect(await item.evaluate((node) => (node as HTMLElement).offsetHeight)).toBeGreaterThanOrEqual(44);
  }
}

for (const fallback of [
  "high-contrast",
  "forced-colors",
  "reduced-transparency",
  "no-filter",
  "deuteranopia",
  "protanopia",
  "tritanopia",
] as const) {
  test(`reading dropdown fallback ${fallback} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: 320, height: 900 });
    if (fallback === "forced-colors") await page.emulateMedia({ forcedColors: "active" });
    await page.addInitScript((fallback) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: "en",
            themeMode: "dark",
            appMaterial: "glass",
            reduceMotion: true,
            mushafLayout: "single",
            highContrast: fallback === "high-contrast",
            reduceTransparency: fallback === "reduced-transparency",
            colorBlindSupport: ["deuteranopia", "protanopia", "tritanopia"].includes(fallback) ? fallback : "none",
          },
          mushafTheme: "light",
          khatmahPage: 1,
        }),
      );
    }, fallback);
    if (fallback === "no-filter") {
      await page.route("**/assets/*.css", async (route) => {
        const response = await route.fetch();
        const body = (await response.text()).replace(
          /@supports\s*\(\s*backdrop-filter\s*:\s*blur\(1px\)\s*\)/g,
          "@supports (unknown-frost: unsupported)",
        );
        await route.fulfill({ response, body });
      });
    }
    await page.goto("/#/quran/1");
    await expect(page.locator("[data-mushaf-page]").first()).toBeVisible();
    await openMushafResource(page, "translation");
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const options = page
      .getByTestId("mushaf-study-header")
      .getByRole("button", { name: studyText("en", "options"), exact: true });
    await options.click();
    const menu = page.getByRole("menu");
    if (fallback === "high-contrast") {
      await expect(menu).toHaveCSS("background-color", "rgb(2, 5, 13)");
      await expect(menu).toHaveCSS("color", "rgb(255, 255, 255)");
      await expect(menu).toHaveCSS("border-top-color", "rgb(255, 255, 255)");
    } else if (fallback === "forced-colors") {
      const systemColors = await page.evaluate(() => {
        const probe = document.createElement("div");
        probe.style.cssText = "background: Canvas; color: CanvasText";
        document.body.append(probe);
        const css = getComputedStyle(probe);
        const result = { background: css.backgroundColor, color: css.color };
        probe.remove();
        return result;
      });
      if (info.project.name === "mobile-webkit-smoke") {
        const background = await menu.evaluate((node) => getComputedStyle(node).backgroundColor);
        expect(background).toMatch(/^rgb\(/);
      } else {
        await expect(menu).toHaveCSS("background-color", systemColors.background);
        await expect(menu).toHaveCSS("color", systemColors.color);
      }
    } else if (["deuteranopia", "protanopia", "tritanopia"].includes(fallback)) {
      const colors = await menu.evaluate((node) => ({
        local: getComputedStyle(node).getPropertyValue("--primary").trim(),
        root: getComputedStyle(document.documentElement).getPropertyValue("--primary").trim(),
      }));
      expect(colors.local).toBe(colors.root);
    } else {
      await expectReadingPalette(menu, 320, 900);
    }
    await page.screenshot({ path: info.outputPath(`${fallback}-options.png`), scale: "css" });
    await page.keyboard.press("Escape");
    await expect(options).toBeFocused();
  });
}

for (const theme of ["light", "dark", "midnight", "oled"] as const) {
  for (const material of ["glass", "solid"] as const) {
    test(`reading dropdown palette ${theme}-${material} @cross-browser`, async ({ page }, info) => {
      const language = material === "glass" ? "ar" : "en";
      const width = material === "glass" ? 1440 : 834;
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(
        ({ theme, material, language }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: {
                language,
                themeMode: theme === "light" ? "dark" : "light",
                appMaterial: material,
                reduceMotion: true,
                mushafLayout: "single",
              },
              mushafTheme: theme,
              khatmahPage: 1,
            }),
          );
        },
        { theme, material, language },
      );
      await page.goto("/#/quran/1");
      await expect(page.locator("[data-mushaf-page]").first()).toBeVisible();
      await openMushafResource(page, "translation");
      const header = page.getByTestId("mushaf-study-header");
      for (const size of [width, 390, 320]) {
        await page.setViewportSize({ width: size, height: 900 });
        if (size === 320) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
        const options = header.getByRole("button", { name: studyText(language, "options"), exact: true });
        await options.click();
        const menu = page.getByRole("menu");
        await expectReadingPalette(menu, size, 900);
        await expect(menu.getByRole("menuitemradio", { checked: true })).toHaveCount(1);
        if (size === width) {
          expect((await new AxeBuilder({ page }).include('[role="menu"]').analyze()).violations).toEqual([]);
          await page.screenshot({ path: info.outputPath(`${theme}-${material}-options.png`), scale: "css" });
        }
        await page.keyboard.press("Escape");
        await expect(options).toBeFocused();
        const resource = header.getByTestId("mushaf-study-resource");
        await resource.click();
        await expectReadingPalette(menu, size, 900);
        await expect(
          menu.getByRole("menuitemradio", { name: studyText(language, "openTranslation"), exact: true }),
        ).toHaveAttribute("aria-checked", "true");
        await page.keyboard.press("Escape");
        await expect(resource).toBeFocused();
      }
    });
  }
}
