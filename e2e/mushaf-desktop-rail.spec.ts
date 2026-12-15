import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readerOptionsText } from "../src/app/i18n/mushafReaderOptions";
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
      const chrome = page.locator('[data-mushaf-chrome="rail"]');
      if ((await chrome.getAttribute("data-rail-collapsed")) === "true")
        await page.getByTestId("mushaf-tools-toggle").click();
      await expect(page.getByTestId("mushaf-rail-previous").locator("svg path")).toHaveAttribute("d", "m9 18 6-6-6-6");
      await expect(page.getByTestId("mushaf-rail-next").locator("svg path")).toHaveAttribute("d", "m15 18-6-6 6-6");

      await page.evaluate((scale) => (document.documentElement.style.fontSize = `${100 * scale}%`), scenario.scale);
      const metrics = await rail.evaluate((node) => {
        const box = node.getBoundingClientRect();
        return {
          width: box.width,
          buttons: [...node.querySelectorAll("button")].map((button) => {
            const rect = button.getBoundingClientRect(),
              labelElement = button.querySelector(".mushaf-rail-label"),
              label =
                labelElement && getComputedStyle(labelElement).display !== "none"
                  ? labelElement.getBoundingClientRect()
                  : null,
              style = getComputedStyle(button);
            // Hidden decorative icons/labels intentionally yield their column.
            // Measure every painted child; display:none has an origin rectangle.
            const content = [...button.children]
              .filter(
                (child) =>
                  !child.classList.contains("mushaf-press-feedback") && getComputedStyle(child).display !== "none",
              )
              .map((child) => child.getBoundingClientRect());
            const contentLeft = Math.min(...content.map((box) => box.left));
            const contentRight = Math.max(...content.map((box) => box.right));
            return {
              tool: button.dataset.tool,
              width: rect.width,
              height: rect.height,
              left: rect.left,
              right: rect.right,
              top: rect.top,
              bottom: rect.bottom,
              padding: parseFloat(style.paddingInlineStart),
              paddingEnd: parseFloat(style.paddingInlineEnd),
              contentCenterOffset: Math.abs((contentLeft + contentRight) / 2 - (rect.left + rect.right) / 2),
              contentInset: Math.min(contentLeft - rect.left, rect.right - contentRight),
              labelInside: !label || (label.left >= rect.left + 6 && label.right <= rect.right - 6),
              textInside: [...button.children]
                .filter(
                  (child) =>
                    getComputedStyle(child).display !== "none" && child.classList.contains("mushaf-rail-label"),
                )
                .every((child) => {
                  const range = document.createRange();
                  range.selectNodeContents(child);
                  const ink = range.getBoundingClientRect();
                  return ink.left >= rect.left + 6 && ink.right <= rect.right - 6;
                }),
              overflow: button.scrollWidth > button.clientWidth + 1,
            };
          }),
          groups: [...node.querySelectorAll(".mushaf-rail-group")].map((group) => {
            const buttons = [...group.querySelectorAll("button")];
            return buttons
              .slice(1)
              .map((button, i) => button.getBoundingClientRect().top - buttons[i]!.getBoundingClientRect().bottom);
          }),
          bandGaps: [...node.querySelectorAll(".mushaf-rail-band")]
            .slice(1)
            .map(
              (band) =>
                parseFloat(getComputedStyle(band).marginBlockStart) +
                parseFloat(getComputedStyle(band).paddingBlockStart),
            ),
        };
      });
      expect(metrics.width).toBe(scenario.width < 1200 ? MUSHAF_RAIL_WIDTH.compact : MUSHAF_RAIL_WIDTH.regular);
      for (const button of metrics.buttons) {
        expect(button.width).toBeGreaterThanOrEqual(44);
        expect(button.height).toBeGreaterThanOrEqual(44);
        expect(button.padding).toBe(scenario.scale > 1 ? 0 : 12);
        expect(button.paddingEnd).toBe(scenario.scale > 1 ? 0 : 8);
        expect(button.contentInset).toBeGreaterThanOrEqual(scenario.scale > 1 ? 0 : 7.9);
        // Full captions use the approved start-aligned icon/label tracks.
        expect(button.labelInside).toBe(true);
        expect(button.textInside).toBe(true);
        expect(button.overflow).toBe(false);
      }
      for (const gap of metrics.groups.flat()) expect(gap).toBeGreaterThanOrEqual(3.9);
      for (const gap of metrics.bandGaps) expect(gap).toBeGreaterThanOrEqual(7.9);
      for (const tool of ["page-bookmark", "word-meanings", "study"])
        expect(metrics.buttons.map((button) => button.tool)).toContain(tool);
      await expect(page.getByTestId("mushaf-rail-listen")).toBeVisible();
      for (const tool of ["previous", "next", "settings"])
        expect(metrics.buttons.map((button) => button.tool)).not.toContain(tool);
      await expect(page.locator(".mushaf-canvas-turns").getByTestId("mushaf-rail-previous")).toBeVisible();
      await expect(page.locator(".mushaf-canvas-turns").getByTestId("mushaf-rail-next")).toBeVisible();
      await expect(page.locator('[data-mushaf-chrome="rail"]').getByTestId("mushaf-settings-trigger")).toBeVisible();
      await expect(page.locator(".mushaf-desktop-header").getByTestId("mushaf-settings-trigger")).toHaveCount(0);
      const settings = page.getByTestId("mushaf-settings-trigger");
      await settings.focus();
      await settings.press("Enter");
      await expect(page.getByTestId("mushaf-settings-sheet")).toBeVisible();
      await page
        .getByTestId("mushaf-settings-sheet")
        .getByRole("tab", { name: readerOptionsText(language, "appearance"), exact: true })
        .click();
      await expect(page.getByTestId("mushaf-theme-option-light")).toBeVisible();
      await page
        .getByTestId("mushaf-settings-sheet")
        .getByRole("tab", { name: readerOptionsText(language, "tajweed"), exact: true })
        .click();
      // The browser fixture explicitly enables optional source delivery.
      await expect(page.getByTestId("mushaf-tajweed-options")).toBeVisible();
      await expect(page.getByTestId("mushaf-settings-sheet").getByRole("slider")).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(settings).toBeFocused();
      const more = page.getByTestId("mushaf-study-trigger");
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
      if (info.project.name === "desktop-chromium") {
        await page.screenshot({
          path: info.outputPath(`desktop-rail-${language}-${scenario.width}-${scenario.scale}.png`),
        });
        await rail.screenshot({
          path: info.outputPath(`rail-detail-${language}-${scenario.width}-${scenario.scale}.png`),
        });
      }
    });
