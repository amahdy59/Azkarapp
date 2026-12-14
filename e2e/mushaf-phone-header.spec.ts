import { expect, test } from "@playwright/test";

for (const language of ["ar", "en"] as const) {
  for (const width of [320, 390, 599, 600]) {
    test(`surah-only phone header ${language}-${width} @cross-browser`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 844 });
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "midnight", reduceMotion: true },
            profile: { isGuest: true },
            mushafTheme: "midnight",
            mushafLayout: "single",
            quranWirdPlan: { kind: "daily", dailyPages: 24 },
          }),
        );
      }, language);
      await page.goto("/#/quran/50");
      const reader = page.locator(".mushaf-reader-viewer");
      await expect(reader.locator("[data-mushaf-line]").first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const header = reader.locator(".mushaf-control-band--top");
      const selector = header.getByTestId("mushaf-top-center-index");
      const progressSummary = header.locator(".mushaf-daily-progress-summary");
      await expect(progressSummary).toHaveCSS("min-height", "40px");
      const visibleHeights = await header.evaluate((node) => {
        const selector = node.querySelector('[data-testid="mushaf-top-center-index"] .mushaf-furniture-pill')!;
        const progress = node.querySelector(".mushaf-daily-progress-summary")!;
        const track = node.querySelector(".mushaf-daily-progress-track")!;
        const frame = node.getBoundingClientRect();
        return {
          selector: selector.getBoundingClientRect().height,
          progress: progress.getBoundingClientRect().height,
          trackToEdge: frame.bottom - track.getBoundingClientRect().bottom,
          trackLeft: track.getBoundingClientRect().left - frame.left,
          trackRight: frame.right - track.getBoundingClientRect().right,
        };
      });
      expect(Math.abs(visibleHeights.selector - visibleHeights.progress)).toBeLessThanOrEqual(1);
      expect(Math.abs(visibleHeights.trackToEdge)).toBeLessThanOrEqual(1);
      expect(Math.abs(visibleHeights.trackLeft - 16)).toBeLessThanOrEqual(1);
      expect(Math.abs(visibleHeights.trackRight - 16)).toBeLessThanOrEqual(1);
      const selectorFill = await selector.locator(".mushaf-furniture-pill").evaluate((node) => ({
        background: getComputedStyle(node).backgroundColor,
        radius: getComputedStyle(node).borderRadius,
      }));
      const progressFace = await header
        .getByTestId("mushaf-daily-progress")
        .getByRole("button")
        .evaluate((node) => {
          const reference = document.createElement("span");
          reference.style.backgroundColor = "color-mix(in srgb, var(--mushaf-ink) 7%, var(--mushaf-paper))";
          node.append(reference);
          const expected = getComputedStyle(reference).backgroundColor;
          reference.remove();
          return {
            background: getComputedStyle(node, "::before").backgroundColor,
            expected,
            radius: getComputedStyle(node).borderRadius,
          };
        });
      expect(progressFace.background).toBe(progressFace.expected);
      expect(progressFace.radius).toBe(selectorFill.radius);
      await expect(selector.locator(".mushaf-location-name")).toBeVisible();
      if (width < 600) {
        await expect(selector.locator(".mushaf-location-juz")).toBeHidden();
        await expect(selector.locator(".mushaf-location-separator")).toBeHidden();
        expect((await header.boundingBox())!.height).toBeLessThanOrEqual(70);
        const selectorBox = (await selector.boundingBox())!;
        const progressBox = (await header.getByTestId("mushaf-daily-progress").getByRole("button").boundingBox())!;
        expect(Math.abs(selectorBox.y - progressBox.y)).toBeLessThanOrEqual(1);
      } else await expect(selector.locator(".mushaf-location-juz")).toBeVisible();

      const targets = await header.locator("button").evaluateAll((nodes) =>
        nodes.map((node) => {
          const rect = node.getBoundingClientRect();
          return {
            width: rect.width,
            height: rect.height,
            hittable: node.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)),
          };
        }),
      );
      for (const target of targets) {
        expect(target.width).toBeGreaterThanOrEqual(44);
        expect(target.height).toBeGreaterThanOrEqual(44);
        expect(target.hittable).toBe(true);
      }
      await selector.focus();
      await selector.press("Enter");
      await expect(selector).toHaveAttribute("aria-expanded", "true");
      await page.keyboard.press("Escape");
      await expect(selector).toHaveAttribute("aria-expanded", "false");
      await expect(selector).toBeFocused();
      await selector.blur();
      if (info.project.name === "desktop-chromium")
        await page.screenshot({ path: `output/playwright/header-symmetry/phone-${language}-${width}.png` });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
}
