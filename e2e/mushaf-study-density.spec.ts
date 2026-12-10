import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openMushafResource } from "./helpers/mushaf-options";

const scenarios = [
  { theme: "light", language: "en", width: 1440 },
  { theme: "dark", language: "ar", width: 1440 },
  { theme: "midnight", language: "ar", width: 390 },
  { theme: "light", language: "en", width: 834, glass: true },
  { theme: "midnight", language: "ar", width: 320, enlarged: true },
  { theme: "light", language: "en", width: 320, enlarged: true, forced: true },
] as const;

for (const scenario of scenarios) {
  test(`inline study ${scenario.theme}-${scenario.language}-${scenario.width}${"forced" in scenario ? "-forced" : ""} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: scenario.width, height: 900 });
    await page.route("https://verses.quran.foundation/**", (route) => route.abort());
    await page.addInitScript(
      ({ theme, language, glass }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: theme, appMaterial: glass ? "glass" : "solid", reduceMotion: true },
            mushafTheme: theme,
            mushafLayout: "spread",
            khatmahPage: 3,
          }),
        );
      },
      { ...scenario, glass: "glass" in scenario },
    );
    if ("forced" in scenario) await page.emulateMedia({ forcedColors: "active" });
    await page.goto("/#/quran/3");
    await expect(page.locator("[data-mushaf-page]").first()).toBeVisible();
    const panel = await openMushafResource(page, "tafsir");
    await expect(panel.getByTestId("tafsir-text").first()).toBeVisible();
    if ("enlarged" in scenario) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await page.evaluate(() => document.fonts.ready);
    const frame = await panel.boundingBox();
    for (const mode of ["tafsir", "translation"] as const) {
      await openMushafResource(page, mode);
      const entries = panel.locator(mode === "tafsir" ? "[data-tafsir-verse]" : "[data-translation-verse]");
      const entry = entries.nth(mode === "tafsir" ? 0 : 1);
      const button = entry.getByRole("button");
      const key = (await entry.getAttribute(mode === "tafsir" ? "data-tafsir-verse" : "data-translation-verse"))!;
      const digits = key.split(":")[1]!;
      await expect(button).toHaveText(
        mode === "tafsir" ? digits.replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]!) : digits,
      );
      const before = await entry.boundingBox();
      // Enter keyboard modality before programmatic positioning; Firefox keeps
      // pointer modality after the resource picker until an actual Tab move.
      await page.keyboard.press("Tab");
      await button.focus();
      await page.keyboard.press("Enter");
      await expect(entry).toHaveAttribute("aria-current", "true");
      await expect(button).toBeFocused();
      const after = (await entry.boundingBox())!;
      expect(after.width).toBe(before!.width);
      expect(after.height).toBe(before!.height);
      const geometry = await entry.evaluate((node) => {
        const reference = node.querySelector("button")!;
        const text = node.querySelector('[data-testid="tafsir-text"], .quran-meaning-verse-text')!;
        const range = document.createRange();
        range.selectNodeContents(text);
        const lines = [...range.getClientRects()];
        const marker = reference.getBoundingClientRect();
        const style = getComputedStyle(node);
        return {
          display: style.display,
          rule: style.borderInlineStartWidth,
          direction: style.direction,
          marker: { width: marker.width, height: marker.height, top: marker.top, bottom: marker.bottom },
          first: { top: lines[0]!.top, bottom: lines[0]!.bottom },
          outline: getComputedStyle(reference).outlineWidth,
          fits: node.scrollWidth <= node.clientWidth + 1,
        };
      });
      expect(geometry.display).toBe("block");
      expect(geometry.rule).toBe("3px");
      expect(geometry.direction).toBe(mode === "tafsir" ? "rtl" : "ltr");
      expect(geometry.marker.width).toBeGreaterThanOrEqual(44);
      expect(geometry.marker.height).toBeGreaterThanOrEqual(44);
      expect(geometry.first.top).toBeLessThan(geometry.marker.bottom);
      expect(geometry.first.bottom).toBeGreaterThan(geometry.marker.top);
      expect(geometry.outline).toBe("2px");
      expect(geometry.fits).toBe(true);
      const currentFrame = (await panel.boundingBox())!;
      expect(currentFrame.width).toBe(frame!.width);
      expect(currentFrame.height).toBe(frame!.height);
      await page.mouse.move(0, 0);
      await page.screenshot({ path: info.outputPath(`${mode}.png`), scale: "css" });
    }
    expect(await panel.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    const accessibility = await new AxeBuilder({ page })
      .include('[data-testid="mushaf-study"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(accessibility.violations).toEqual([]);
  });
}
