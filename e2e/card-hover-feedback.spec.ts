import { expect, test } from "@playwright/test";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";

for (const language of ["ar", "en"]) {
  for (const material of ["solid", "glass"]) {
    test(`Routine hover preserves geometry and focus ${language} ${material} @cross-browser`, async ({
      page,
    }, testInfo) => {
      await fixtureReminderCatalogue(page);
      await page.clock.setFixedTime(new Date("2026-10-14T14:00:00+03:00"));
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.addInitScript(
        ({ language, material }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, homeMaterial: material, reduceMotion: false },
              profile: { isGuest: true },
            }),
          );
        },
        { language, material },
      );
      await page.goto("/#/home");
      const card = page.getByTestId("wird-category-card").first();
      // The async reminder above the routines changes their position when it arrives.
      await expect(page.getByTestId("home-context-companion")).toBeVisible();
      await expect(card).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await card.evaluate((node) => node.scrollIntoView({ behavior: "instant", block: "center" }));
      const before = await card.boundingBox();
      const normal = await card.evaluate((node) => getComputedStyle(node).boxShadow);
      await card.hover();
      if (await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)) {
        await expect.poll(() => card.evaluate((node) => getComputedStyle(node).boxShadow)).not.toBe(normal);
      }
      expect(await card.boundingBox()).toEqual(before);
      await page.mouse.move(0, 0);
      await card.focus();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Shift+Tab");
      await expect(card).toBeFocused();
      await expect(card).toHaveCSS("outline-style", "none");
      expect(await card.evaluate((node) => getComputedStyle(node).boxShadow)).not.toBe("none");
      for (const reduced of ["app", "os"]) {
        if (reduced === "app") await page.locator("html").evaluate((node) => node.classList.add("reduce-motion"));
        else {
          await page.locator("html").evaluate((node) => node.classList.remove("reduce-motion"));
          await page.emulateMedia({ reducedMotion: "reduce" });
        }
        await card.hover();
        await expect(card).toHaveCSS("transform", "none");
        await expect(card.locator(".control-cue").last()).toHaveCSS("scale", "1");
      }
      await page.screenshot({ path: testInfo.outputPath("card-hover.png"), fullPage: false });
    });
  }
}
