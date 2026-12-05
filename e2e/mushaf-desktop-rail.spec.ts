import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { MUSHAF_RAIL_WIDTH } from "../src/app/components/mushafRailMetrics";
for (const language of ["ar", "en"] as const)
  for (const scenario of [
    { width: 1440, height: 1000, scale: 1, theme: "light", material: "solid" },
    { width: 1280, height: 720, scale: 1, theme: "glass", material: "glass" },
    { width: 1024, height: 768, scale: 2, theme: "dark", material: "solid" },
  ])
    test(`desktop Mushaf tools breathe and remain reachable ${language}/${scenario.width}/${scenario.scale} @cross-browser`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: scenario.width, height: scenario.height });
      await page.addInitScript(
        ({ language, scenario }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, themeMode: scenario.theme, appMaterial: scenario.material, reduceMotion: true },
              profile: { isGuest: true },
              mushafTheme: "follow-app",
              mushafLayout: "single",
            }),
          );
        },
        { language, scenario },
      );
      await page.goto("/#/quran/42");
      const rail = page.getByTestId("mushaf-tool-rail");
      await expect(rail).toBeVisible();
      await page.evaluate((scale) => (document.documentElement.style.fontSize = `${100 * scale}%`), scenario.scale);
      const metrics = await rail.evaluate((node) => {
        const box = node.getBoundingClientRect();
        return {
          width: box.width,
          buttons: [...node.querySelectorAll("button")].map((button) => {
            const rect = button.getBoundingClientRect(),
              label = button.lastElementChild?.getBoundingClientRect(),
              style = getComputedStyle(button);
            return {
              tool: button.dataset.tool,
              width: rect.width,
              height: rect.height,
              left: rect.left,
              right: rect.right,
              top: rect.top,
              bottom: rect.bottom,
              padding: parseFloat(style.paddingInlineStart),
              labelInside: !label || (label.left >= rect.left + 6 && label.right <= rect.right - 6),
              overflow: button.scrollWidth > button.clientWidth + 1,
            };
          }),
          groups: [...node.querySelectorAll(".mushaf-rail-group")].map((group) => {
            const buttons = [...group.querySelectorAll("button")];
            return buttons
              .slice(1)
              .map((button, i) => button.getBoundingClientRect().top - buttons[i]!.getBoundingClientRect().bottom);
          }),
          bandGaps: [...node.querySelectorAll(".mushaf-rail-band")].map(
            (band) =>
              parseFloat(getComputedStyle(band).marginBlockStart) +
              parseFloat(getComputedStyle(band).paddingBlockStart),
          ),
        };
      });
      expect(metrics.width).toBe(scenario.width < 1200 ? MUSHAF_RAIL_WIDTH.compact : MUSHAF_RAIL_WIDTH.regular);
      for (const button of metrics.buttons) {
        expect(button.width).toBeGreaterThanOrEqual(44);
        expect(button.height).toBeGreaterThanOrEqual(64);
        expect(button.padding).toBeGreaterThanOrEqual(8);
        expect(button.labelInside).toBe(true);
        expect(button.overflow).toBe(false);
      }
      for (const gap of metrics.groups.flat()) expect(gap).toBeGreaterThanOrEqual(7.9);
      for (const gap of metrics.bandGaps) expect(gap).toBeGreaterThanOrEqual(31.9);
      for (const tool of ["previous", "next", "listen", "page-bookmark", "word-meanings", "focus", "settings", "more"])
        expect(metrics.buttons.map((button) => button.tool)).toContain(tool);
      const settings = page.getByTestId("mushaf-settings-trigger");
      await settings.focus();
      await settings.press("Enter");
      await expect(page.getByTestId("mushaf-settings-sheet")).toBeVisible();
      await expect(page.getByTestId("mushaf-tajweed-options")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(settings).toBeFocused();
      const more = page.getByTestId("mushaf-rail-more");
      await more.focus();
      await expect(more).toBeInViewport();
      await expect(more).toBeFocused();
      expect((await new AxeBuilder({ page }).include('[data-testid="mushaf-tool-rail"]').analyze()).violations).toEqual(
        [],
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
      // Show the start of the rail in normal screenshots; enlarged cases retain
      // the focused final action to demonstrate native scrolling recovery.
      if (scenario.scale === 1) await rail.evaluate((node) => (node.scrollTop = 0));
      await page.screenshot({
        path: info.outputPath(`desktop-rail-${language}-${scenario.width}-${scenario.scale}.png`),
      });
      await rail.screenshot({
        path: info.outputPath(`rail-detail-${language}-${scenario.width}-${scenario.scale}.png`),
      });
    });
