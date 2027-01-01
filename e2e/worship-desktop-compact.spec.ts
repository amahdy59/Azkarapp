import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const config of [
  { language: "ar", width: 1440, height: 900, scale: "100%", theme: "midnight", material: "glass" },
  { language: "en", width: 1440, height: 900, scale: "100%", theme: "light", material: "solid" },
  { language: "ar", width: 1855, height: 871, scale: "150%", theme: "midnight", material: "solid" },
  { language: "en", width: 1280, height: 720, scale: "100%", theme: "dark", material: "solid" },
  { language: "ar", width: 1440, height: 900, scale: "200%", theme: "light", material: "solid" },
]) {
  test(`@cross-browser compact desktop worship ${config.language} ${config.width} ${config.scale} retains progress on selection`, async ({
    page,
  }, info) => {
    const ar = config.language === "ar";
    await page.setViewportSize({ width: config.width, height: config.height });
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript((config) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: config.language,
            themeMode: config.theme,
            appMaterial: config.material,
            reduceMotion: true,
          },
        }),
      );
    }, config);
    for (const guide of ["wudu", "prayer"]) {
      await page.goto(`/#/learn/guides/${guide}/lesson-${guide === "wudu" ? "W-00" : "P-00"}`);
      const pane = page.locator(".worship-lesson-shell");
      const progress = page.locator(".curriculum-step-header");
      const heading = page.locator("#curriculum-step-heading");
      await expect(heading).toBeVisible();
      await page.evaluate((scale) => {
        document.documentElement.style.fontSize = scale;
      }, config.scale);
      await page.evaluate(() => document.fonts.ready);
      await pane.evaluate((el) => {
        el.scrollTop = 0;
      });
      await expect(progress).toBeVisible();
      const assertProgress = async () => {
        const metrics = await progress.evaluate((el) => {
          const p = el.getBoundingClientRect();
          const n = el.closest(".curriculum-screen")!.querySelector(".worship-navigation")!.getBoundingClientRect();
          return {
            top: p.top,
            bottom: p.bottom,
            navBottom: n.bottom,
            documentScroll: document.scrollingElement?.scrollTop ?? 0,
          };
        });
        expect(metrics.top).toBeGreaterThanOrEqual(metrics.navBottom);
        expect(metrics.bottom).toBeLessThanOrEqual(config.height);
        expect(metrics.documentScroll).toBe(0);
      };
      await assertProgress();
      const firstImage = page.locator(".worship-image-frame");
      const imageBounds = (await firstImage.boundingBox())!;
      // Firefox can report a fractional CSS pixel below the exact 200px track.
      expect(imageBounds.width + 0.001).toBeGreaterThanOrEqual(200);
      expect(imageBounds.x).toBeGreaterThanOrEqual(0);
      expect(imageBounds.x + imageBounds.width).toBeLessThanOrEqual(config.width);
      expect(imageBounds.height).toBeLessThanOrEqual(config.height * 0.34 + 1);
      const factor = parseFloat(config.scale) / 100;
      // Read independent style/geometry once, keeping every assertion while reducing browser IPC.
      const style = await page.locator(".curriculum-instruction").evaluate((root) => {
        const read = (selector: string) => {
          const el = (root.querySelector<HTMLElement>(selector) ??
            root.closest(".curriculum-screen")!.querySelector<HTMLElement>(selector))!;
          const css = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return {
            family: css.fontFamily,
            size: parseFloat(css.fontSize),
            weight: css.fontWeight,
            x: r.x,
            y: r.y,
            width: r.width,
            height: r.height,
          };
        };
        return {
          prose: read(".curriculum-instruction-text"),
          heading: read(".curriculum-step-title"),
          sacred: read(".worship-supplication-arabic"),
          title: read(".worship-supplication-title"),
          eyebrow: read(".worship-supplication-eyebrow"),
          next: read(".curriculum-btn-primary"),
          clause: read(".curriculum-action-groups > li"),
          panel: read(".worship-supplication-card"),
          label: read(".worship-supplication-header"),
          progress: read(".curriculum-step-header"),
          listen: root.querySelector(".worship-audio-toggle") ? read(".worship-audio-toggle") : null,
          resourcesAlignment: getComputedStyle(
            root.closest(".curriculum-screen")!.querySelector(".curriculum-resources")!,
          ).justifyContent,
        };
      });
      expect(style.prose.size).toBeCloseTo((ar ? 18 : 16) * factor, 1);
      expect(style.heading.size).toBeCloseTo(20 * factor, 1);
      expect(style.sacred.size).toBeCloseTo(24 * factor, 1);
      for (const role of [style.heading, style.title, style.sacred, style.next])
        expect(role.family).toBe(style.prose.family);
      expect(style.heading.weight).toBe("700");
      expect(style.sacred.weight).toBe("400");
      expect(style.eyebrow.size).toBeCloseTo(14 * factor, 1);
      expect(
        Math.abs(
          ar
            ? style.heading.x + style.heading.width - style.clause.x - style.clause.width
            : style.heading.x - style.clause.x,
        ),
      ).toBeLessThanOrEqual(1);
      expect(style.resourcesAlignment).toBe("center");
      await expect(page.locator(".worship-stepper-status")).toHaveCount(0);
      if (config.scale === "100%") expect(style.progress.height).toBeLessThanOrEqual(60);
      const next = page.getByRole("button", { name: ar ? "الخطوة التالية" : "Next step", exact: true });
      if (config.scale === "100%" && config.height === 900)
        expect(style.next.y + style.next.height).toBeLessThan(config.height);
      if (ar && config.scale === "100%") {
        const { panel, label, sacred: text } = style;
        expect(panel.width).toBeLessThanOrEqual(style.clause.width + 1);
        expect(panel.height).toBeLessThanOrEqual(110);
        expect(Math.abs(label.x + label.width - text.x - text.width)).toBeLessThanOrEqual(1);
        expect(Math.abs(panel.x + panel.width - text.x - text.width)).toBeLessThanOrEqual(1);
        if (guide === "wudu") {
          const listen = style.listen!;
          expect(text.x - listen.x - listen.width).toBeGreaterThanOrEqual(8);
          expect(text.x - listen.x - listen.width).toBeLessThanOrEqual(16);
          expect(Math.abs(text.y + text.height / 2 - listen.y - listen.height / 2)).toBeLessThanOrEqual(1);
        }
      }
      const steps = progress.getByRole("button");
      for (const index of [1, 2, 0]) {
        const selected = steps.nth(index);
        const before = await pane.evaluate((el) => el.scrollTop);
        await selected.click();
        await expect(selected).toHaveAttribute("aria-current", "step");
        await expect(selected).toBeFocused();
        expect(Math.abs((await pane.evaluate((el) => el.scrollTop)) - before)).toBeLessThanOrEqual(1);
        await assertProgress();
        await expect(heading).toHaveAccessibleName(new RegExp(ar ? `الخطوة ${index + 1}` : `Step ${index + 1}`));
      }
      const selected = steps.nth(3);
      await selected.focus();
      const beforeKeyboard = await pane.evaluate((el) => el.scrollTop);
      await page.keyboard.press("Enter");
      await expect(selected).toBeFocused();
      await expect(selected).toHaveAttribute("aria-current", "step");
      expect(Math.abs((await pane.evaluate((el) => el.scrollTop)) - beforeKeyboard)).toBeLessThanOrEqual(1);
      await assertProgress();
      await steps.first().click();
      await next.click();
      await expect(heading).toBeFocused();
      await assertProgress();
      await page.getByRole("button", { name: ar ? "السابق" : "Previous", exact: true }).click();
      await expect(heading).toBeFocused();
      await assertProgress();
      await expect(page.locator(".worship-supplication-section summary")).toHaveCount(0);
      await expect(page.locator(".worship-supplication-arabic").first()).toBeVisible();
      const image = page.getByTestId("worship-artwork").first();
      await expect(image).toHaveCSS("object-fit", "contain");
      expect(await pane.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      if (config.scale === "100%") {
        const bounds = await progress.getByRole("button").evaluateAll((buttons) =>
          buttons.map((button) => {
            const r = button.getBoundingClientRect();
            return { width: r.width, height: r.height };
          }),
        );
        for (const button of bounds) {
          expect(button.width).toBeGreaterThanOrEqual(44);
          expect(button.height).toBeGreaterThanOrEqual(44);
        }
      }
      const axe = await new AxeBuilder({ page })
        .include(".curriculum-screen")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(axe.violations).toEqual([]);
      if (info.project.name === "desktop-chromium") {
        await page.screenshot({
          path: info.outputPath(`${guide}-${config.language}-${config.width}-${config.scale}.png`),
        });
        await page
          .locator(".worship-supplication-card")
          .first()
          .screenshot({
            path: info.outputPath(`${guide}-words-${config.language}-${config.width}-${config.scale}.png`),
          });
      }
    }
  });
}

for (const language of ["en", "ar"]) {
  for (const scale of [100, 200]) {
    test(`@cross-browser compact worship ${language} ${scale}% preserves long recitations and text-only steps`, async ({
      page,
    }, info) => {
      const ar = language === "ar";
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({ settings: { language, themeMode: "midnight", appMaterial: "glass", reduceMotion: true } }),
        );
      }, language);
      await page.goto("/#/learn/guides/prayer/lesson-P-00");
      const heading = page.locator("#curriculum-step-heading");
      await expect(heading).toBeVisible();
      await page.evaluate((scale) => {
        document.documentElement.style.fontSize = `${scale}%`;
      }, scale);
      await page.getByRole("button", { name: ar ? "الخطوة التالية" : "Next step", exact: true }).click();
      await expect(heading).toBeFocused();
      const entries = page.locator(".worship-supplication-entry");
      await expect(entries).toHaveCount(5);
      await expect(page.locator(".worship-supplication-section summary")).toHaveCount(0);
      for (const entry of await entries.all()) {
        await expect(entry.locator(".worship-supplication-arabic")).toBeVisible();
        expect(await entry.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
        expect(await entry.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
      }
      const last = entries.last().locator(".worship-supplication-arabic");
      await last.scrollIntoViewIfNeeded();
      await expect(last).toBeInViewport();
      const next = page.getByRole("button", { name: ar ? "الخطوة التالية" : "Next step", exact: true });
      await next.click();
      await expect(heading).toBeFocused();
      expect((await page.locator(".curriculum-step-header").boundingBox())!.y).toBeGreaterThanOrEqual(
        (await page.locator(".worship-navigation").boundingBox())!.height,
      );
      for (const config of [
        { guide: "wudu", lesson: "W-D", index: 3 },
        { guide: "prayer", lesson: "P-E", index: 2 },
      ]) {
        await page.goto(`/#/learn/guides/${config.guide}/lesson-${config.lesson}`);
        await expect(heading).toBeVisible();
        await page.evaluate((scale) => {
          document.documentElement.style.fontSize = `${scale}%`;
        }, scale);
        await page.locator(".curriculum-step-header button").nth(config.index).click();
        await expect(page.locator(".worship-curriculum")).toHaveAttribute("data-single-column", "true");
        const pane = page.locator(".worship-lesson-shell");
        expect(await pane.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
        expect(await page.evaluate(() => document.scrollingElement?.scrollTop ?? 0)).toBe(0);
        if (info.project.name === "desktop-chromium")
          await page.screenshot({ path: info.outputPath(`${config.guide}-text-${language}-${scale}.png`) });
      }
      const axe = await new AxeBuilder({ page })
        .include(".curriculum-screen")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(axe.violations).toEqual([]);
    });
  }
}
