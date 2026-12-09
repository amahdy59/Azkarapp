import { openMushafOptions, setMushafReadingScale } from "./helpers/mushaf-options";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";

for (const language of ["ar", "en"] as const) {
  test.describe(language, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.setViewportSize({ width: language === "ar" ? 390 : 1440, height: 900 });
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({ settings: { language, reduceMotion: false }, profile: { isGuest: true } }),
        );
      }, language);
    });

    test(`category cards reveal their icon without moving the reading surface in ${language} @cross-browser`, async ({
      page,
    }, info) => {
      await page.goto("/#/azkar");
      const card = page.getByTestId("category-card-morning");
      const icon = card.locator(".control-cue");
      await expect(card).toBeVisible();
      const resting = await card.boundingBox();
      if (await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)) {
        await card.hover();
        await expect(icon).toHaveCSS("scale", "1.05");
        expect(await card.boundingBox()).toEqual(resting);
        await page.screenshot({ path: info.outputPath(`category-hover-${language}.png`) });
        await page.mouse.move(0, 0);
      }
      await page.keyboard.press("Tab");
      await card.focus();
      await expect(icon).toHaveCSS("scale", "1.05");
      expect(await card.boundingBox()).toEqual(resting);
      await page.evaluate(() => document.documentElement.classList.add("reduce-motion"));
      await expect(icon).toHaveCSS("scale", "1");
      await page.evaluate(() => document.documentElement.classList.remove("reduce-motion"));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(icon).toHaveCSS("scale", "1");
    });

    test(`Home cues share keyboard feedback and both still alternatives in ${language} @cross-browser`, async ({
      page,
    }, info) => {
      await page.goto("/#/home");
      const action = page.getByTestId("home-tool-masbaha");
      const cue = action.locator(".control-cue").first();
      await expect(action).toBeVisible();
      await action.scrollIntoViewIfNeeded();
      await page.keyboard.press("Tab");
      await action.focus();
      await expect(cue).toHaveCSS("scale", "1.05");
      await expect(cue).toHaveCSS("transition-property", "scale");
      const arrow = action.locator("[data-rtl-flip]");
      const rotation = await arrow.evaluate((node) => getComputedStyle(node).transform);
      await page.screenshot({ path: info.outputPath(`keyboard-cue-${language}.png`) });
      await page.keyboard.down(" ");
      await expect(action).toHaveAttribute("data-key-pressed", "");
      await page.keyboard.press("Escape");
      await expect(action).not.toHaveAttribute("data-key-pressed");
      // Cancel through real focus loss; optional neighboring actions vary by
      // settings, and Tab from the last button may enter browser chrome.
      await action.evaluate((node) => (node as HTMLElement).blur());
      await expect(action).not.toBeFocused();
      await page.keyboard.up(" ");
      await expect(page).toHaveURL(/#\/home$/);
      if (await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)) {
        await action.evaluate((node) => (node as HTMLElement).blur());
        await action.hover();
        await expect(cue).toHaveCSS("scale", "1.05");
        await page.mouse.move(0, 0);
      }
      await action.focus();
      await page.evaluate(() => document.documentElement.classList.add("reduce-motion"));
      await expect(cue).toHaveCSS("scale", "1");
      await page.keyboard.down(" ");
      await expect(action).toHaveCSS("transform", "none");
      await expect(action).toHaveCSS("opacity", "0.88");
      await action.evaluate((node) => (node as HTMLElement).blur());
      await expect(action).not.toBeFocused();
      await page.keyboard.up(" ");
      await page.evaluate(() => document.documentElement.classList.remove("reduce-motion"));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await action.focus();
      await expect(cue).toHaveCSS("scale", "1");
      await expect(arrow).toHaveCSS("transform", rotation);
      await page.screenshot({ path: info.outputPath(`still-cue-${language}.png`) });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await action.evaluate((node) => node.setAttribute("aria-disabled", "true"));
      await expect(cue).toHaveCSS("scale", "1");
      await action.evaluate((node) => node.removeAttribute("aria-disabled"));
      await expect(cue).toHaveCSS("scale", "1.05");
      // A pointer begins a new interaction; it cannot leave an old key press latched.
      await page.keyboard.down(" ");
      await page.mouse.move(0, 0);
      await page.mouse.down();
      await expect(action).not.toHaveAttribute("data-key-pressed");
      await page.mouse.up();
      await action.evaluate((node) => (node as HTMLElement).blur());
      await page.keyboard.up(" ");
    });

    test(`dedicated size buttons retain immediate values in ${language} @cross-browser`, async ({ page }, info) => {
      await page.route("https://verses.quran.foundation/**", (route) => route.abort());
      await page.goto("/#/quran/42");
      const options = await openMushafOptions(page, "appearance");
      await expect(options.getByRole("slider")).toHaveCount(0);
      await page.keyboard.press("Escape");
      const header = await setMushafReadingScale(page, 150);
      const larger = header.getByRole("button", { name: t(language, "quranZoom.larger"), exact: true });
      const smaller = header.getByRole("button", { name: t(language, "quranZoom.smaller"), exact: true });
      await larger.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(larger).toBeFocused();
      await larger.press("Enter");
      await expect(header.locator("output")).toHaveText(language === "ar" ? "١٧٥%" : "175%");
      await expect(larger).toHaveCSS("outline-style", "solid");
      await page.screenshot({ path: info.outputPath(`size-engaged-${language}.png`) });
      for (const preference of ["app", "os"] as const) {
        if (preference === "app") await page.evaluate(() => document.documentElement.classList.add("reduce-motion"));
        else {
          await page.evaluate(() => document.documentElement.classList.remove("reduce-motion"));
          await page.emulateMedia({ reducedMotion: "reduce" });
        }
        await setMushafReadingScale(page, 250);
        await expect(larger).toBeDisabled();
        await expect(header.locator("output")).toHaveText(language === "ar" ? "٢٥٠%" : "250%");
        await smaller.focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
        await expect(smaller).toBeFocused();
        await expect(smaller).toHaveCSS("outline-style", "solid");
        const duration = await smaller.evaluate((node) =>
          Math.max(...getComputedStyle(node).transitionDuration.split(",").map(Number.parseFloat)),
        );
        expect(duration).toBeLessThanOrEqual(0.1);
        await setMushafReadingScale(page, 125);
        await expect(header.locator("output")).toHaveText(language === "ar" ? "١٢٥%" : "125%");
      }
      await header.getByRole("button", { name: t(language, "quranZoom.pageView"), exact: true }).click();
      await expect(header).toBeHidden();
    });
  });
}
