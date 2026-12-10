import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { listeningCases, openListeningPage } from "./helpers/quran-listening";
import { t } from "../src/app/i18n";
import {
  MUSHAF_HOVER_SCENARIOS,
  MUSHAF_RAIL_GROUPS,
  captureControl,
  expectInteractionContrast,
  runRailContrastSpec,
} from "./helpers/mushaf-hover-contrast";

// Pointer-hover checks use desktop geometry.
test.use({ isMobile: false, hasTouch: false, deviceScaleFactor: 1 });

for (const width of [390, 1440])
  test(`completion action keeps distinct focus and hover ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "ar", themeMode: "midnight", reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
    });
    await page.goto("/#/azkar/friday-kahf/1");
    await page.getByTestId("reader-mushaf-button").click();
    await expect(page.getByTestId("mushaf-immersive")).toBeVisible();
    await page.keyboard.press("End");
    const complete = page.getByTestId("mushaf-immersive-return");
    await expect(complete).toBeVisible();
    await expectInteractionContrast(
      page,
      complete,
      width === 390 ? complete.locator(".mushaf-furniture-pill") : complete,
    );
    await page.screenshot({ path: info.outputPath("completion-focus.png") });
    await complete.click();
    await expect(page.getByTestId("mushaf-immersive")).toBeHidden();
  });

for (const language of ["ar", "en"] as const)
  test(`expanded study trigger retains contrast on hover and focus ${language}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "midnight", reduceMotion: true },
          profile: { isGuest: true },
          mushafLayout: "single",
        }),
      );
    }, language);
    await page.goto("/#/quran/42");
    const study = page.getByTestId("mushaf-study-trigger");
    await expect(study).toBeVisible();
    await study.click();
    await expect(study).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(
      page.getByRole("dialog").getByRole("button", { name: t(language, "common.close"), exact: true }),
    ).toBeFocused();
    // Keyboard focus opens the shared control help, which consumes the first
    // Escape (see the tooltip contract); the study surface closes on the next.
    await page.keyboard.press("Escape");
    if ((await study.getAttribute("aria-expanded")) === "true") await page.keyboard.press("Escape");
    await expect(study).toHaveAttribute("aria-expanded", "false");
    await expect(study).toBeFocused();
    await expectInteractionContrast(page, study);
    await captureControl(page, study, info.outputPath("study-return-focus.png"));
  });

for (const language of ["ar", "en"] as const)
  for (const width of [390, 768, 320])
    for (const id of ["mushaf-page-bookmark", "mushaf-difficult-words-switch"])
      test(`reader header/footer interaction contrast ${language}/${width}/${id}`, async ({ page }, info) => {
        await page.setViewportSize({ width, height: 1000 });
        await page.addInitScript((language) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, themeMode: "midnight", reduceMotion: true },
              profile: { isGuest: true },
            }),
          );
        }, language);
        await page.goto("/#/quran/42");
        if (width === 320)
          await page.locator("html").evaluate((node) => {
            node.style.fontSize = "200%";
          });
        const button = page.getByTestId(id);
        const surface = button.locator(".mushaf-furniture-pill");
        await expect(button).toBeVisible();
        await expectInteractionContrast(page, button, surface);
        await button.click();
        await expect(button).toHaveAttribute("aria-checked", "true");
        await expectInteractionContrast(page, button, surface);
        await page.screenshot({ path: info.outputPath("selected-chrome-focus.png") });
      });

for (const scenario of MUSHAF_HOVER_SCENARIOS)
  test(`reader rail interaction contrast en/${JSON.stringify(scenario)}`, async ({ page }, info) =>
    runRailContrastSpec({ language: "en", scenario, group: MUSHAF_RAIL_GROUPS[0], page, info }));

for (const scenario of MUSHAF_HOVER_SCENARIOS.slice(0, 2))
  test(`reader rail interaction contrast ar/${JSON.stringify(scenario)}`, async ({ page }, info) =>
    runRailContrastSpec({ language: "ar", scenario, group: MUSHAF_RAIL_GROUPS[0], page, info }));

for (const language of ["ar", "en"] as const)
  test(`follow recitation retains contrast on hover and focus ${language} @cross-browser`, async ({ page }, info) => {
    await openListeningPage(page, listeningCases[0], language, { themeMode: "midnight" });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.evaluate(() => {
      window.location.hash = "/quran/3";
    });
    await page.getByTestId("mushaf-settings-trigger").click();
    const follow = page
      .getByTestId("mushaf-settings-sheet")
      .getByRole("switch", { name: t(language, "quranListening.follow"), exact: true });
    await expect(follow).toHaveAttribute("aria-checked", "true");
    const checkContrast = async () => {
      const result = await new AxeBuilder({ page })
        .include('[data-testid="mushaf-settings-sheet"]')
        .withRules(["color-contrast"])
        .analyze();
      expect(result.violations).toEqual([]);
    };
    await page.keyboard.press("Tab");
    await follow.focus();
    await expect(follow).toBeFocused();
    await expect(follow).toHaveCSS("outline-style", "solid");
    await checkContrast();
    await captureControl(page, follow, info.outputPath("follow-selected-focus.png"));
    await follow.evaluate((node) => node.blur());
    await captureControl(page, follow, info.outputPath("follow-selected.png"));
    await follow.hover();
    await checkContrast();
    await captureControl(page, follow, info.outputPath("follow-selected-hover.png"));
    await page.screenshot({ path: info.outputPath("follow-recitation-hover.png") });
    await follow.click();
    await expect(follow).toHaveAttribute("aria-checked", "false");
    await checkContrast();
  });
