import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const config of [
  { language: "en", width: 390, theme: "midnight", material: "glass", scale: "100%" },
  { language: "ar", width: 320, theme: "light", material: "solid", scale: "200%" },
  { language: "en", width: 1440, theme: "light", material: "solid", scale: "100%" },
  { language: "ar", width: 768, theme: "dark", material: "solid", scale: "100%" },
]) {
  test(`@cross-browser sticky ${config.language} ${config.width} navigation keeps readable titles and protects content`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: config.width, height: 900 });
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
    for (const stage of ["lesson-W-00", "lessons", "w08"]) {
      await page.goto(`/#/learn/guides/wudu/${stage}`);
      const nav = page.locator(".worship-navigation");
      await expect(nav).toBeVisible();
      await page.evaluate((scale) => {
        document.documentElement.style.fontSize = scale;
      }, config.scale);
      const framed = stage !== "lessons";
      const viewport = page.locator(".app-screen-surface").filter({ has: nav });
      await viewport.evaluate((el) => {
        el.scrollTop = 0;
      });
      await expect(nav).not.toHaveAttribute("data-scrolled");
      if (stage === "lesson-W-00") await expect(nav.getByRole("heading", { level: 1 })).toBeVisible();
      const initialHeight = await nav.evaluate((el) => el.getBoundingClientRect().height);
      await viewport.evaluate((el) => {
        el.scrollTop = el.scrollHeight / 2;
      });
      const canScroll = await viewport.evaluate((el) => el.scrollHeight - el.clientHeight > 8);
      if (canScroll) {
        await expect(nav).toHaveAttribute("data-scrolled", "true");
        await expect(nav.locator(".worship-navigation-title")).toBeVisible();
      } else await expect(nav).not.toHaveAttribute("data-scrolled");
      const metrics = await nav.evaluate((el, framed) => {
        const r = el.getBoundingClientRect();
        const shell = el.closest(".app-screen-surface")!;
        const parent = shell
          .querySelector(framed ? ".worship-lesson-viewport" : ".worship-curriculum")!
          .getBoundingClientRect();
        const buttons = [...el.querySelectorAll("button")].map((button) => {
          const b = button.getBoundingClientRect();
          return {
            width: b.width,
            height: b.height,
            hit: button.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)),
          };
        });
        return {
          top: r.top,
          parentTop: shell.getBoundingClientRect().top,
          left: r.left,
          right: r.right,
          parentLeft: parent.left,
          parentRight: parent.right,
          height: r.height,
          overflow: el.scrollWidth > el.clientWidth + 1,
          color: getComputedStyle(el).backgroundColor,
          buttons,
        };
      }, framed);
      expect(Math.abs(metrics.top - metrics.parentTop)).toBeLessThan(2);
      expect(Math.abs(metrics.left - metrics.parentLeft)).toBeLessThan(2);
      expect(Math.abs(metrics.right - metrics.parentRight)).toBeLessThan(2);
      expect(Math.abs(metrics.height - initialHeight)).toBeLessThan(1);
      expect(metrics.height).toBeLessThan(config.scale === "200%" && stage === "lesson-W-00" ? 140 : 65);
      expect(metrics.overflow).toBe(false);
      expect(metrics.color).not.toMatch(/transparent|rgba\([^)]*,\s*0\)/);
      for (const b of metrics.buttons) {
        expect(b.width).toBeGreaterThanOrEqual(44);
        expect(b.height).toBeGreaterThanOrEqual(44);
        expect(b.hit).toBe(true);
      }
      if (stage === "lesson-W-00") {
        await expect(nav.locator(".worship-navigation-position")).toHaveCount(0);
        const title = nav.locator(".worship-navigation-title-text");
        const titleInk = await title.evaluate((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const text = range.getBoundingClientRect();
          const box = el.closest("h1")!.getBoundingClientRect();
          const nav = el.closest("nav")!.getBoundingClientRect();
          return {
            width: el.closest("h1")!.getBoundingClientRect().width,
            text: { left: text.left, right: text.right, top: text.top, bottom: text.bottom },
            box: { left: box.left, right: box.right },
            nav: { top: nav.top, bottom: nav.bottom },
            contained:
              text.left >= box.left - 1 &&
              text.right <= box.right + 1 &&
              text.top >= nav.top &&
              text.bottom <= nav.bottom,
          };
        });
        expect(titleInk.width).toBeGreaterThan(140);
        expect(titleInk.contained, JSON.stringify(titleInk)).toBe(true);
        await expect(page.locator(".curriculum-lesson-heading .curriculum-eyebrow")).toHaveCount(0);
        const mapSummary = page.locator(".curriculum-map-disclosure > summary");
        expect(await mapSummary.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
        if (config.scale === "100%")
          expect(
            await page.locator(".curriculum-map-disclosure").evaluate((el) => el.getBoundingClientRect().height),
          ).toBeLessThan(65);
        const next = page.getByRole("button", {
          name: config.language === "ar" ? "الخطوة التالية" : "Next step",
          exact: true,
        });
        await next.focus();
        await page.keyboard.press("Enter");
        const heading = page.locator("#curriculum-step-heading");
        await expect(heading).toBeFocused();
        expect(await heading.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(
          await nav.evaluate((el) => el.getBoundingClientRect().bottom),
        );
        const sources = page.getByRole("button", {
          name: config.language === "ar" ? "المصادر وتفصيل التعليم" : "Sources and teaching detail",
          exact: true,
        });
        await sources.click();
        await expect(page.getByRole("dialog")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(sources).toBeFocused();
      }
      await viewport.evaluate((el) => {
        el.scrollTop = el.scrollHeight / 2;
      });
      if (await viewport.evaluate((el) => el.scrollHeight - el.clientHeight > 8)) {
        await expect(nav).toHaveAttribute("data-scrolled", "true");
        await expect(nav.locator(".worship-navigation-title")).toBeVisible();
      }
      if (info.project.name === "desktop-chromium") {
        await page.screenshot({
          path: info.outputPath(`${stage}-${config.language}-${config.width}.png`),
        });
      }
      const axe = await new AxeBuilder({ page })
        .include(".worship-navigation")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(axe.violations).toEqual([]);
      if (stage !== "lessons") {
        await nav
          .getByRole("button", { name: config.language === "ar" ? "كل الدروس" : "All lessons", exact: true })
          .click();
        await expect(page.locator(".curriculum-contents")).toBeVisible();
      }
    }
  });
}
