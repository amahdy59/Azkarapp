import { expect, test } from "@playwright/test";

for (const language of ["ar", "en"] as const) {
  for (const width of [320, 390, 768]) {
    test(`compact chrome faces align ${language}/${width} @cross-browser`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "midnight", reduceMotion: true },
            profile: { isGuest: true },
            mushafTheme: "midnight",
            mushafLayout: "single",
            quranWirdPlan: { kind: "daily", dailyPages: 24 },
          }),
        );
      }, language);
      await page.goto("/#/quran/1");
      await expect(page.locator("[data-mushaf-line]").first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      for (const band of await page.locator(".mushaf-control-band").all()) {
        const faces = await band.locator(".mushaf-furniture-pill, .mushaf-daily-progress-action").evaluateAll((nodes) =>
          nodes
            .map((node) => {
              const r = node.getBoundingClientRect();
              const progress = node.matches(".mushaf-daily-progress-action");
              return { top: r.top + (progress ? 2 : 0), height: r.height - (progress ? 4 : 0) };
            })
            .filter((r) => r.height > 0),
        );
        expect(faces.length).toBeGreaterThan(1);
        expect(Math.max(...faces.map((r) => r.top)) - Math.min(...faces.map((r) => r.top))).toBeLessThanOrEqual(1);
        for (const face of faces) expect(face.height).toBe(40);
      }
      await page.screenshot({ path: info.outputPath(`compact-${language}-${width}.png`) });
    });
  }
}
