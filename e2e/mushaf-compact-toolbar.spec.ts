import { expect, test } from "@playwright/test";

for (const language of ["ar", "en"] as const) {
  for (const scenario of [
    { width: 1440, height: 900, collapsed: false },
    { width: 1194, height: 834, collapsed: true },
    { width: 1024, height: 768, collapsed: true },
    { width: 960, height: 540, collapsed: true },
  ]) {
    test(`compact Mushaf tools fit without scrolling ${language}/${scenario.width} @cross-browser`, async ({
      page,
    }, info) => {
      await page.setViewportSize(scenario);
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
      await page.goto("/#/quran/42", { waitUntil: "domcontentloaded" });
      const rail = page.locator('[data-mushaf-chrome="rail"]');
      await expect(rail).toBeVisible();
      await expect(rail).toHaveAttribute("data-rail-collapsed", String(scenario.collapsed));
      await page.evaluate(() => document.fonts.ready);
      const checkFit = async (allowScrollRecovery = false) => {
        if (!allowScrollRecovery) {
          await expect
            .poll(() =>
              rail.evaluate((node) => {
                const scroll = node.querySelector<HTMLElement>(".mushaf-rail-content")!;
                return scroll.scrollHeight - scroll.clientHeight;
              }),
            )
            .toBeLessThanOrEqual(1);
        }
        for (const button of await rail.locator("button:visible").all()) {
          await expect(button).toHaveAccessibleName(/\S/);
          await button.scrollIntoViewIfNeeded();
          const box = (await button.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(box.y).toBeGreaterThanOrEqual(0);
          expect(box.y + box.height).toBeLessThanOrEqual(scenario.height);
          expect(
            await button.evaluate((button) => {
              const r = button.getBoundingClientRect();
              return button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
            }),
          ).toBe(true);
        }
      };
      await checkFit();
      await page.screenshot({ path: info.outputPath("default-toolbar.png"), scale: "css" });
      if (scenario.collapsed) {
        await page.getByTestId("mushaf-tools-toggle").click();
        await expect(page.getByTestId("mushaf-tools-toggle")).toBeFocused();
        await checkFit(scenario.height < 740);
        await page.screenshot({ path: info.outputPath("expanded-toolbar.png"), scale: "css" });
      }
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      await checkFit(true);
    });
  }
}
