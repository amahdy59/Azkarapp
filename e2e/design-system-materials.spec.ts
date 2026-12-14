import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const theme of ["light", "dark", "midnight"] as const) {
  for (const material of ["solid", "glass"] as const) {
    test(`shared screen materials follow ${theme} and ${material}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript(
        ({ theme, material }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: {
                language: "en",
                themeMode: theme,
                appMaterial: material,
                paperTexture: true,
                reduceMotion: true,
              },
              profile: { isGuest: true },
              mushafTheme: "follow-app",
            }),
          );
        },
        { theme, material },
      );
      for (const route of ["home", "azkar", "progress", "settings", "learn", "quran/42"]) {
        await page.goto("/#/" + route);
        await expect(page.locator(".app-main")).toBeVisible();
        await expect(page.locator("html")).toHaveClass(new RegExp("theme-" + theme));
        const grain = await page.locator(".app-shell").evaluate((node) => {
          const style = getComputedStyle(node);
          return {
            actual: style.getPropertyValue("--paper-grain").trim(),
            expected: style
              .getPropertyValue(
                document.documentElement.classList.contains("theme-light")
                  ? "--paper-grain-light"
                  : "--paper-grain-dark",
              )
              .trim(),
          };
        });
        expect(grain.actual).toBe(grain.expected);
        const scan = await new AxeBuilder({ page })
          .include(".app-main")
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(scan.violations, route).toEqual([]);
      }
    });
  }
}
