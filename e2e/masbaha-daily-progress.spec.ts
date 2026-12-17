import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { t } from "../src/app/i18n";
for (const language of ["ar", "en"] as const)
  test("daily Masbaha modals save completed rounds in " + language + " @cross-browser", async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, reduceMotion: true, masbahaAppearance: "beads", themeMode: "midnight" },
            masbahaState: {
              count: 0,
              target: 2,
              laps: 0,
              items: { auth_la_hawla_wala_quwwata: { count: 2, target: 5, laps: 0 } },
            },
            profile: { isGuest: true },
          }),
        );
    }, language);
    await page.goto("/#/counter");
    const counter = page.getByTestId("custom-counter-surface");
    await counter.click();
    await counter.click();
    const modal = page.getByTestId("masbaha-completion");
    await expect(modal).toHaveAttribute("data-overlay-surface", "modal");
    const actions = modal.locator(".masbaha-feedback-actions button");
    await expect(actions).toHaveCount(2);
    const geometry = await actions.evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().toJSON()));
    expect(Math.abs(geometry[0]!.width - geometry[1]!.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(geometry[0]!.y - geometry[1]!.y)).toBeLessThanOrEqual(1);
    await page.screenshot({ path: info.outputPath("completion-" + language + ".png") });
    await modal.getByRole("button", { name: t(language, "counter.newRoundShort"), exact: true }).click();
    await page.getByTestId("masbaha-daily-summary").click();
    const progress = page.getByTestId("masbaha-daily-progress");
    await expect(progress.locator(".masbaha-daily-totals strong").first()).toHaveText(language === "ar" ? "١" : "1");
    await expect(progress.locator(".masbaha-daily-totals strong").last()).toHaveText(language === "ar" ? "٢" : "2");
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="masbaha-daily-progress"]').analyze()).violations,
    ).toEqual([]);
    await page.screenshot({ path: info.outputPath("daily-" + language + ".png") });
    await expect(progress.locator(".masbaha-weekly-bars > div")).toHaveCount(7);
    await expect(progress.locator(".masbaha-unfinished button")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("masbaha-daily-summary")).toBeFocused();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            Object.keys(JSON.parse(localStorage.getItem("azkarapp.state.v1")!).masbahaState.completions ?? {}).length,
        ),
      )
      .toBe(1);
    await page.reload();
    await page.getByTestId("masbaha-daily-summary").click();
    await expect(progress.locator(".masbaha-daily-totals strong").first()).toHaveText(language === "ar" ? "١" : "1");
    await page.setViewportSize({ width: 320, height: 568 });
    await page.locator("html").evaluate((el) => {
      el.style.fontSize = "200%";
    });
    expect(await progress.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await page
      .getByTestId("masbaha-daily-progress")
      .getByRole("button", { name: t(language, "common.close"), exact: true })
      .click();
    await page.getByTestId("masbaha-daily-summary").click();
    await progress.locator(".masbaha-unfinished button").click();
    await expect(page.getByTestId("counter-zikr-filter")).toBeFocused();
    await expect(counter).toHaveAttribute("aria-label", language === "ar" ? /٢.*٥/ : /2.*5/);
  });

for (const language of ["ar", "en"] as const)
  test(
    "Masbaha selector keeps the ring stable across long dhikrs in " + language + " @cross-browser",
    async ({ page }, info) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, masbahaAppearance: "beads", reduceMotion: true },
            profile: { isGuest: true },
          }),
        );
      }, language);
      await page.goto("/#/counter");
      const selector = page.getByTestId("counter-zikr-filter");
      await expect(selector).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const before = await page.locator(".masbaha-counter-frame").boundingBox();
      const selectorBefore = await selector.boundingBox();
      const label = await selector.locator(".masbaha-selected-text").boundingBox();
      const textColumn = await selector.locator(":scope > span").boundingBox();
      expect(Math.abs(label!.x + label!.width / 2 - textColumn!.x - textColumn!.width / 2)).toBeLessThanOrEqual(1);
      const summaryBefore = await page.getByTestId("masbaha-daily-summary").boundingBox();
      await selector.click();
      await page.getByTestId("zikr-option-auth_sayyid_al_istighfar").click();
      const after = await page.locator(".masbaha-counter-frame").boundingBox();
      await expect(page.locator(".masbaha-bead-scale")).toHaveCount(0);
      const summaryAfter = await page.getByTestId("masbaha-daily-summary").boundingBox();
      expect(Math.abs(summaryAfter!.y - summaryBefore!.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(after!.y - before!.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(after!.height - before!.height)).toBeLessThanOrEqual(1);
      expect((await selector.boundingBox())!.height).toBeCloseTo(selectorBefore!.height, 0);
      await expect(page.getByTestId("custom-counter-surface")).toHaveCSS("overflow", "visible");
      const overflow = await page.locator(".masbaha-reading").evaluate((el) => el.scrollHeight - el.clientHeight);
      expect(overflow).toBeLessThanOrEqual(1);
      await page.screenshot({ path: info.outputPath("long-selector-" + language + ".png") });
      await selector.click();
      await page.getByTestId("zikr-option-auth_la_hawla_wala_quwwata").click();
      const bounds = await page.locator(".masbaha-reading").boundingBox();
      const beads = await page
        .locator(".masbaha-bead")
        .evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().toJSON()));
      for (const bead of beads) {
        expect(bead.left).toBeGreaterThanOrEqual(bounds!.x + 4);
        expect(bead.right).toBeLessThanOrEqual(bounds!.x + bounds!.width - 4);
      }
      await page.screenshot({ path: info.outputPath("unclipped-beads-" + language + ".png") });
    },
  );

test("tassel pivots at the bead edge and settles after repeated taps @cross-browser", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "en", reduceMotion: false, masbahaAppearance: "beads" },
        profile: { isGuest: true },
      }),
    );
  });
  await page.goto("/#/counter");
  const tail = page.locator(".masbaha-tassel");
  await expect(tail).toBeVisible();
  const gap = await tail.evaluate(
    (el) => el.getBoundingClientRect().top - el.parentElement!.getBoundingClientRect().bottom,
  );
  expect(Math.abs(gap)).toBeLessThanOrEqual(1);
  const counter = page.getByTestId("custom-counter-surface");
  const animations = () =>
    counter.evaluate((el: HTMLButtonElement) => {
      el.click();
      const active = el.querySelector(".masbaha-tassel")!.getAnimations();
      for (const animation of active) {
        const effect = animation.effect as KeyframeEffect;
        const angles = effect.getKeyframes().map((frame) => parseFloat(String(frame.rotate)));
        if (angles.some((angle) => !Number.isFinite(angle) || angle < 0 || angle > 2.25)) {
          throw new Error("Tassel exceeded its single-sided sway limit");
        }
      }
      return active.length;
    });
  expect(await animations()).toBe(1);
  expect(await animations()).toBe(1);
  await expect.poll(() => tail.evaluate((el) => el.getAnimations().length)).toBe(0);
  await expect(counter).toHaveAttribute("aria-label", /2 \/ 100/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await animations()).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator("html").evaluate((el) => el.classList.add("reduce-motion"));
  expect(await animations()).toBe(0);
});
