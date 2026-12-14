import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";

const scenarios = [
  { name: "phone-solid", width: 390, scale: 1, themeMode: "light", appMaterial: "solid" },
  { name: "narrow-glass", width: 320, scale: 2, themeMode: "dark", appMaterial: "glass" },
  { name: "tablet-glass", width: 834, scale: 1, themeMode: "midnight", appMaterial: "glass" },
  { name: "desktop-solid", width: 1440, scale: 1, themeMode: "light", appMaterial: "solid" },
  { name: "high-contrast", width: 320, scale: 2, themeMode: "midnight", appMaterial: "glass" },
  { name: "reduce-transparency", width: 320, scale: 2, themeMode: "dark", appMaterial: "glass" },
  { name: "forced-colors", width: 320, scale: 2, themeMode: "light", appMaterial: "solid" },
] as const;

for (const language of ["ar", "en"] as const) {
  for (const scenario of scenarios) {
    test(`@cross-browser ${language} welcome offline scope ${scenario.name}`, async ({ page }, info) => {
      await page.setViewportSize({ width: scenario.width, height: 900 });
      if (scenario.name === "forced-colors") await page.emulateMedia({ forcedColors: "active" });
      await page.addInitScript(
        ({ language, scenario }) => {
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: {
                language,
                themeMode: scenario.themeMode,
                appMaterial: scenario.appMaterial,
                highContrast: scenario.name === "high-contrast",
                reduceTransparency: scenario.name === "reduce-transparency",
                reduceMotion: true,
              },
              profile: { isGuest: true },
            }),
          );
        },
        { language, scenario },
      );
      await page.goto("/");
      await page.getByTestId(`language-option-${language}`).click();
      await page.getByTestId("confirm-language").click();
      await expect(page.getByRole("heading", { name: t(language, "onboarding.title"), exact: true })).toBeVisible();
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
      }, scenario.scale);
      await page.evaluate(() => document.fonts.ready);
      const resources = page.getByTestId("onboarding-offline-resources");
      await expect(resources).toHaveText(t(language, "onboarding.offlineResources"));
      await expect(page.getByTestId("onboarding-feature-list")).toContainText(t(language, "onboarding.feature3"));
      await resources.scrollIntoViewIfNeeded();
      const textGeometry = await page
        .locator('[data-testid="onboarding-feature-list"] p, [data-testid="onboarding-offline-resources"]')
        .evaluateAll((nodes) =>
          nodes.map((node) => {
            const box = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            const range = document.createRange();
            range.selectNodeContents(node);
            const ink = range.getBoundingClientRect();
            return {
              text: node.textContent,
              lineHeight: parseFloat(style.lineHeight),
              fontSize: parseFloat(style.fontSize),
              fits: ink.left >= box.left - 1 && ink.right <= box.right + 1,
            };
          }),
        );
      await info.attach("text-geometry", {
        body: JSON.stringify(textGeometry, null, 2),
        contentType: "application/json",
      });
      for (const text of textGeometry) {
        expect(text.fits, text.text ?? "").toBe(true);
        expect(text.lineHeight).toBeGreaterThanOrEqual(text.fontSize);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(scenario.width);
      expect((await new AxeBuilder({ page }).include('[data-testid="pre-app-content"]').analyze()).violations).toEqual(
        [],
      );
      await page.screenshot({ path: info.outputPath("welcome.png"), fullPage: true });
      for (const id of ["onboarding-skip", "onboarding-get-started"]) {
        const action = page.getByTestId(id);
        await action.focus();
        await expect(action).toBeFocused();
        const box = (await action.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(
          await action.evaluate((node) => {
            const box = node.getBoundingClientRect();
            return node.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
          }),
        ).toBe(true);
      }
      const action = page.getByTestId(scenario.scale === 2 ? "onboarding-skip" : "onboarding-get-started");
      await action.focus();
      await page.keyboard.press("Enter");
      const setup = page.getByTestId("first-use-setup");
      await expect(setup).toBeVisible();
      await setup.getByTestId("modal-close-button").click();
      await expect(page.getByTestId("home-primary-cta")).toBeVisible();
    });
  }
}
