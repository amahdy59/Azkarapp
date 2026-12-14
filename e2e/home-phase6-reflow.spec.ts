import { expect, test } from "@playwright/test";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";

for (const language of ["ar", "en"] as const) {
  for (const [width, scale] of [
    [390, 1],
    [834, 1],
    [1440, 1],
    [320, 2],
  ] as const) {
    test(`@cross-browser ${language} Home routine text remains inside equal cards at ${width}/${scale}`, async ({
      page,
    }, info) => {
      await fixtureReminderCatalogue(page);
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "midnight", homeMaterial: "glass", reduceMotion: true },
            profile: { isGuest: true },
          }),
        );
      }, language);
      await page.goto("/#/home");
      const cards = page.getByTestId("wird-category-card");
      await expect(cards).toHaveCount(4);
      await page.setViewportSize({ width, height: 1000 });
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
      }, scale);
      await page.evaluate(() => document.fonts.ready);
      await cards.first().scrollIntoViewIfNeeded();
      const geometry = await cards.evaluateAll((nodes) =>
        nodes.map((node) => {
          const box = node.getBoundingClientRect();
          const text = [...node.querySelectorAll(".home-wird-caption span")]
            .filter((span) => span.childElementCount === 0 && span.textContent?.trim())
            .map((span) => {
              const range = document.createRange();
              range.selectNodeContents(span);
              const ink = range.getBoundingClientRect();
              return {
                text: span.textContent,
                fits:
                  ink.left >= box.left - 1 &&
                  ink.right <= box.right + 1 &&
                  ink.top >= box.top - 1 &&
                  ink.bottom <= box.bottom + 1,
              };
            });
          return { top: box.top, height: box.height, text };
        }),
      );
      await info.attach(`geometry-${width}-${scale}`, {
        body: JSON.stringify(geometry, null, 2),
        contentType: "application/json",
      });
      expect(
        geometry.flatMap((card) => card.text).filter((text) => !text.fits),
        `${width}/${scale}`,
      ).toEqual([]);
      expect(
        Math.max(...geometry.map((card) => card.height)) - Math.min(...geometry.map((card) => card.height)),
      ).toBeLessThanOrEqual(1);
      await cards
        .first()
        .locator("..")
        .screenshot({ path: info.outputPath(`routine-${width}-${scale}.png`) });
    });
  }
}
