import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const language of ["ar", "en"])
  for (const guide of ["wudu", "prayer"]) {
    test(`@cross-browser basic ${guide} ${language} shares fixed navigation and keyboard ownership`, async ({
      page,
    }) => {
      const ar = language === "ar";
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language, reduceMotion: true } }));
      }, language);
      const prefix = guide === "wudu" ? "w" : "p";
      await page.goto(`/#/learn/guides/${guide}/${prefix}00`);
      const title = page.locator(".worship-stage-title");
      const pane = page.locator("[data-worship-scroll]");
      const controls = page.locator(".worship-step-controls");
      await expect(title).toBeVisible();
      await expect(controls.getByRole("button").first()).toBeDisabled();
      const initial = await controls.getByRole("button").evaluateAll((nodes) =>
        nodes.map((n) => {
          const r = n.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: r.height };
        }),
      );
      await pane.focus();
      await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
      await expect(page).toHaveURL(new RegExp(`${prefix}01$`));
      await expect(title).toBeFocused();
      const current = await controls.getByRole("button").evaluateAll((nodes) =>
        nodes.map((n) => {
          const r = n.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: r.height };
        }),
      );
      expect(current).toEqual(initial);
      await page.keyboard.press(ar ? "ArrowRight" : "ArrowLeft");
      await expect(page).toHaveURL(new RegExp(`${prefix}00$`));
      await expect(title).toBeFocused();
      const sources = page
        .locator(".worship-instruction")
        .getByRole("button", { name: ar ? "مصادر هذه الخطوة" : "Sources for this step", exact: true });
      await sources.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press(ar ? "ArrowLeft" : "ArrowRight");
      await expect(page).toHaveURL(new RegExp(`${prefix}00$`));
      await page.keyboard.press("Escape");
      await expect(sources).toBeFocused();
    });
  }

for (const config of [
  { language: "ar", width: 1440, height: 900, scale: 100, theme: "midnight", material: "glass" },
  { language: "en", width: 1440, height: 900, scale: 100, theme: "light", material: "solid" },
  { language: "ar", width: 390, height: 844, scale: 100, theme: "midnight", material: "glass" },
  { language: "ar", width: 320, height: 900, scale: 200, theme: "light", material: "solid" },
  { language: "en", width: 1280, height: 400, scale: 100, theme: "dark", material: "solid" },
])
  for (const guide of ["wudu", "prayer"]) {
    test(`@cross-browser fixed lesson frame ${guide} ${config.language} ${config.width} ${config.height} ${config.scale}%`, async ({
      page,
    }, info) => {
      const ar = config.language === "ar";
      const nextKey = ar ? "ArrowLeft" : "ArrowRight";
      const previousKey = ar ? "ArrowRight" : "ArrowLeft";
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
      await page.goto(`/#/learn/guides/${guide}/lesson-${guide === "wudu" ? "W-00" : "P-00"}`);
      const heading = page.locator("#curriculum-step-heading");
      await expect(heading).toBeVisible();
      await page.evaluate((scale) => {
        document.documentElement.style.fontSize = `${scale}%`;
      }, config.scale);
      await page.evaluate(() => document.fonts.ready);
      const shell = page.locator(".worship-lesson-shell");
      const pane = page.locator("[data-worship-scroll]");
      const controls = page.locator(".worship-step-controls");
      const previous = controls.getByRole("button").first();
      const next = controls.getByRole("button").last();
      await expect(previous).toBeDisabled();
      await expect(controls.getByRole("button")).toHaveCount(2);
      const measure = () =>
        controls.evaluate((el) =>
          [...el.querySelectorAll("button")].map((button) => {
            const r = button.getBoundingClientRect();
            const face = button.querySelector(".worship-step-control-face")!.getBoundingClientRect();
            return {
              x: r.x,
              y: r.y,
              width: r.width,
              height: r.height,
              faceX: face.x,
              faceY: face.y,
              faceHeight: face.height,
            };
          }),
        );
      const initial = await measure();
      const desktop = config.width / (config.scale / 100) >= 1024 && config.height > 480;
      expect(await controls.evaluate((el) => getComputedStyle(el).position)).toBe(desktop ? "absolute" : "static");
      for (const bounds of initial) {
        expect(bounds.width).toBeGreaterThanOrEqual(44);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
      }
      if (desktop) {
        const viewport = (await page.locator(".worship-lesson-viewport").boundingBox())!;
        expect(
          Math.abs(initial[0]!.faceY + initial[0]!.faceHeight / 2 - viewport.y - viewport.height * 0.4),
        ).toBeLessThanOrEqual(1);
        expect(ar ? initial[1]!.x < initial[0]!.x : initial[1]!.x > initial[0]!.x).toBe(true);
        const reading = (await pane.boundingBox())!;
        for (const b of initial)
          expect(b.x + b.width <= reading.x + 1 || b.x >= reading.x + reading.width - 1).toBe(true);
      }
      if (info.project.name === "desktop-chromium")
        await page.screenshot({
          path: info.outputPath(`${guide}-first-${config.language}-${config.width}-${config.scale}.png`),
        });

      if (guide === "wudu") {
        const media = page.locator("[data-lesson-media]");
        await media.scrollIntoViewIfNeeded();
        const picker = media.getByRole("combobox");
        const first = (await picker.getAttribute("data-selected-value"))!;
        await media.focus();
        const before = await pane.evaluate((el) => el.scrollTop);
        await page.keyboard.press(nextKey);
        await expect(picker).not.toHaveAttribute("data-selected-value", first);
        await expect(heading).toHaveAccessibleName(/(?:Step 1|الخطوة 1)/);
        expect(Math.abs((await pane.evaluate((el) => el.scrollTop)) - before)).toBeLessThanOrEqual(1);
        await page.keyboard.press(previousKey);
        await expect(picker).toHaveAttribute("data-selected-value", first);
        const enlarge = media.getByRole("button", { name: ar ? "تكبير الصورة" : "Enlarge image", exact: true });
        await enlarge.click();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await dialog.getByRole("button", { name: ar ? "الصورة التالية" : "Next image", exact: true }).focus();
        await page.keyboard.press(nextKey);
        await expect(dialog.getByRole("combobox")).not.toHaveAttribute("data-selected-value", first);
        // The modal correctly hides the underlying lesson from the accessibility tree.
        await expect(heading).toHaveAttribute("aria-label", /(?:Step 1|الخطوة 1)/);
        await page.keyboard.press("Escape");
        await expect(enlarge).toBeFocused();
      }

      await pane.focus();
      await page.keyboard.press(nextKey);
      await expect(heading).toHaveAccessibleName(/(?:Step 2|الخطوة 2)/);
      await expect(heading).toBeFocused();
      await page.keyboard.press(previousKey);
      await expect(heading).toHaveAccessibleName(/(?:Step 1|الخطوة 1)/);
      const count = guide === "wudu" ? 5 : 8;
      for (let step = 2; step <= count; step++) {
        // Exercise pointer entry and native keyboard continuation. The existing
        // curriculum journey separately exercises pointer activation throughout.
        if (step === 2) await next.click();
        else await next.press("Enter");
        await expect(heading).toHaveAccessibleName(new RegExp(ar ? `الخطوة ${step}` : `Step ${step}`));
        await expect(heading).toBeFocused();
        if (config.height > 480) {
          const current = await measure();
          for (let i = 0; i < 2; i++)
            for (const key of ["x", "y", "width", "height", "faceX", "faceY"] as const)
              expect(
                Math.abs(current[i]![key] - initial[i]![key]),
                JSON.stringify({ step, i, key, initial: initial[i], current: current[i] }),
              ).toBeLessThanOrEqual(1);
        }
      }
      await expect(next).toHaveAccessibleName(ar ? /^الدرس التالي:/ : /^Next lesson:/);
      await expect(page.locator(".worship-supplication-section summary")).toHaveCount(0);
      expect(
        await pane.evaluate((el) => el.scrollWidth - el.clientWidth),
        JSON.stringify(
          await pane.evaluate((el) => {
            const p = el.getBoundingClientRect();
            return [...el.querySelectorAll("*")]
              .filter((n) => {
                const r = n.getBoundingClientRect();
                return r.width > 0 && (r.left < p.left - 1 || r.right > p.right + 1);
              })
              .map((n) => ({ tag: n.tagName, cls: n.className, width: n.getBoundingClientRect().width }));
          }),
        ),
      ).toBeLessThanOrEqual(1);
      expect(await shell.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.scrollingElement?.scrollTop ?? 0)).toBe(0);
      const axe = await new AxeBuilder({ page })
        .include(".worship-lesson-shell")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(axe.violations).toEqual([]);
      if (info.project.name === "desktop-chromium")
        await page.screenshot({
          path: info.outputPath(`${guide}-final-${config.language}-${config.width}-${config.scale}.png`),
        });
    });
  }
