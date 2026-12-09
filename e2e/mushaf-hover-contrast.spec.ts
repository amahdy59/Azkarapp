import { expect, test } from "@playwright/test";
import { captureControl, expectInteractionContrast } from "./helpers/mushaf-hover-contrast";
import { listeningCases, openListeningPage } from "./helpers/quran-listening";

// Pointer-hover checks use desktop geometry in every engine, including WebKit.
test.use({ isMobile: false, hasTouch: false, deviceScaleFactor: 1 });

for (const width of [390, 1440])
  test(`completion action keeps distinct focus and hover ${width} @cross-browser`, async ({ page }, info) => {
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
  test(`follow recitation retains contrast on hover and focus ${language} @cross-browser`, async ({ page }, info) => {
    await openListeningPage(page, listeningCases[0], language, { themeMode: "midnight" });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.evaluate(() => {
      window.location.hash = "/quran/3";
    });
    const follow = page.getByTestId("mushaf-playback-follow");
    await expect(follow).toHaveAttribute("aria-checked", "true");
    await expectInteractionContrast(page, follow);
    await captureControl(page, follow, info.outputPath("follow-selected-focus.png"));
    await follow.evaluate((node) => node.blur());
    await captureControl(page, follow, info.outputPath("follow-selected.png"));
    await follow.hover();
    await captureControl(page, follow, info.outputPath("follow-selected-hover.png"));
    await page.screenshot({ path: info.outputPath("follow-recitation-hover.png") });
    await follow.click();
    await expect(follow).toHaveAttribute("aria-checked", "false");
    await expectInteractionContrast(page, follow);
  });

for (const language of ["ar", "en"] as const)
  for (const width of [390, 768, 320])
    for (const id of ["mushaf-page-bookmark", "mushaf-difficult-words-switch"])
      test(`reader header/footer interaction contrast ${language}/${width}/${id} @cross-browser`, async ({
        page,
      }, info) => {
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
