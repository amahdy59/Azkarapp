import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const config of [
  { language: "en", width: 390, scale: "100%", theme: "midnight", material: "glass" },
  { language: "ar", width: 320, scale: "200%", theme: "light", material: "solid" },
  { language: "ar", width: 768, scale: "100%", theme: "dark", material: "solid" },
  { language: "en", width: 1440, scale: "100%", theme: "light", material: "solid" },
]) {
  test(`@cross-browser instruction first ${config.language} ${config.width} optional learning stays out of the reading flow`, async ({
    page,
  }, info) => {
    const ar = config.language === "ar";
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
    await page.goto("/#/learn/guides/prayer/lesson-P-G");
    const lesson = page.locator(".worship-curriculum[data-lesson='P-G']");
    await expect(lesson).toBeVisible();
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = scale;
    }, config.scale);
    const pane = page.locator("[data-worship-scroll]");
    await pane.evaluate((el) => {
      el.scrollTop = 0;
    });
    const nav = page.locator(".worship-navigation");
    await expect(nav.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    expect(await lesson.evaluate((el) => el.firstElementChild?.classList.contains("curriculum-instruction"))).toBe(
      true,
    );
    const instruction = page.locator(".curriculum-instruction");
    const gap = await instruction.evaluate(
      (el) =>
        el.getBoundingClientRect().top - document.querySelector(".worship-navigation")!.getBoundingClientRect().bottom,
    );
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(32);
    await expect(page.locator(".curriculum-practice-disclosure")).toHaveCount(0);
    await expect(page.getByRole("button", { name: ar ? "إتمام الدرس" : "Complete lesson", exact: true })).toHaveCount(
      0,
    );
    const saveName = ar ? "احفظ هذا الدرس" : "Save this lesson";
    await expect(page.getByRole("button", { name: saveName })).toHaveCount(1);
    expect(await page.getByRole("button", { name: saveName }).evaluate((el) => el.closest("details"))).toBeNull();

    if (info.project.name === "desktop-chromium") {
      await page.screenshot({ path: info.outputPath(`entry-${config.language}-${config.width}.png`) });
    }
    const about = page.locator(".curriculum-about > summary");
    await about.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".curriculum-objective")).toBeVisible();
    await page.getByRole("button", { name: saveName, exact: true }).click();
    await expect(
      page.getByRole("button", { name: ar ? "أزل الدرس المحفوظ" : "Remove saved lesson", exact: true }),
    ).toBeVisible();
    const together = page.getByRole("button", { name: ar ? "نتعلّم معًا" : "Learn together", exact: true });
    await together.click();
    await expect(together).toHaveAttribute("aria-pressed", "true");
    await about.focus();
    await page.keyboard.press("Enter");
    const next = page.getByRole("button", { name: ar ? "الخطوة التالية" : "Next step", exact: true });
    for (let i = 0; i < 3; i++) {
      await next.focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("#curriculum-step-heading")).toBeFocused();
    }
    const practice = page.locator(".curriculum-practice-disclosure");
    await expect(practice).not.toHaveAttribute("open");
    await expect(page.getByRole("button", { name: ar ? /^الدرس التالي:/ : /^Next lesson:/ })).toBeVisible();
    await expect(page.getByRole("button", { name: ar ? "إتمام الدرس" : "Complete lesson", exact: true })).toHaveCount(
      0,
    );
    const summary = practice.locator("summary");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(practice).toHaveAttribute("open");
    const reveal = page.getByRole("button", { name: ar ? "اعرض الشرح" : "Show the explanation", exact: true });
    await reveal.click();
    await expect(page.locator("#curriculum-practice-answer")).toBeVisible();
    await page
      .getByRole("button", { name: ar ? "جرّب السؤال مرة أخرى" : "Try the question again", exact: true })
      .click();
    await expect(page.locator("#curriculum-practice-answer")).toBeHidden();
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(practice).not.toHaveAttribute("open");
    await expect(summary).toBeFocused();
    expect(await pane.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    const axe = await new AxeBuilder({ page })
      .include(".curriculum-screen")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
    if (info.project.name === "desktop-chromium") {
      await practice.scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath(`end-${config.language}-${config.width}.png`) });
    }
    await page.getByRole("button", { name: ar ? "السابق" : "Previous", exact: true }).click();
    await expect(practice).toHaveCount(0);
    await next.click();
    await expect(practice).not.toHaveAttribute("open");
    await practice.locator("summary").click();
    await expect(reveal).toHaveAttribute("aria-expanded", "false");
  });
}
