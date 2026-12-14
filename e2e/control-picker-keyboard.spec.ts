import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";
import { chooseWirdOption } from "./helpers/wird";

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
    test(`@cross-browser ${language} touch-to-keyboard picker ${scenario.name}`, async ({ page }, info) => {
      await page.setViewportSize({ width: scenario.width, height: 900 });
      if (scenario.name === "forced-colors") await page.emulateMedia({ forcedColors: "active" });
      await page.addInitScript(
        ({ language, scenario }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: {
                language,
                themeMode: scenario.themeMode,
                appMaterial: scenario.appMaterial,
                reduceMotion: true,
                highContrast: scenario.name === "high-contrast",
                reduceTransparency: scenario.name === "reduce-transparency",
              },
              profile: { isGuest: true },
              quranWirdPlan: { kind: "daily", dailyPages: 4, startedDayKey: "2026-10-01" },
            }),
          );
        },
        { language, scenario },
      );
      await page.goto("/#/quran-wird");
      const edit = page.getByRole("button", { name: t(language, "mushaf.editPlan"), exact: true });
      await edit.click();
      const parent = page.getByTestId("quran-plan-dialog");
      await chooseWirdOption(page, language, "plan", "repeating");
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
      }, scenario.scale);
      await page.evaluate(() => document.fonts.ready);
      const savedPlan = await page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).quranWirdPlan);
      const trigger = page.getByTestId("quran-wird-juz-select");
      const popup = page.locator('[data-slot="combobox-content"]');
      await trigger.scrollIntoViewIfNeeded();
      // Enter touch modality without relying on engine-specific mobile emulation.
      // This is a simulated pointer sequence, not physical keyboard/IME acceptance.
      const touchOpen = async () => {
        await trigger.evaluate((node: HTMLButtonElement) => {
          node.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true }));
          node.click();
        });
        await expect(popup).toBeFocused();
      };
      await touchOpen();
      const search = popup.getByRole("textbox");
      await expect(search).not.toBeFocused();
      const searchTop = (await search.boundingBox())!.y;
      await page.keyboard.press("End");
      await expect(search).toBeFocused();
      await expect(search).toHaveAttribute("aria-activedescendant", /-option-30$/);
      expect(Math.abs((await search.boundingBox())!.y - searchTop)).toBeLessThanOrEqual(1);
      await page.keyboard.press("ArrowDown");
      await expect(search).toHaveAttribute("aria-activedescendant", /-option-1$/);
      await page.keyboard.press("ArrowDown");
      await expect(search).toHaveAttribute("aria-activedescendant", /-option-2$/);
      const activeId = await search.getAttribute("aria-activedescendant");
      // Home/End inside search must still edit text rather than jump options.
      await page.keyboard.press("Home");
      await page.keyboard.press("End");
      await expect(search).toHaveAttribute("aria-activedescendant", activeId!);
      await expect(parent).toBeVisible();
      await expect
        .poll(() =>
          popup.evaluate((node) => {
            const box = node.getBoundingClientRect();
            return box.left >= 7 && box.top >= 7 && box.right <= innerWidth - 7 && box.bottom <= innerHeight - 7;
          }),
        )
        .toBe(true);
      const geometry = await popup.evaluate((node) => {
        const box = node.getBoundingClientRect();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = getComputedStyle(node).backgroundColor;
        ctx.fillRect(0, 0, 1, 1);
        const options = [...node.querySelectorAll<HTMLElement>('[role="option"]')];
        return {
          width: box.width,
          height: box.height,
          alpha: ctx.getImageData(0, 0, 1, 1).data[3],
          overflow: node.scrollWidth > node.clientWidth + 1,
          aboveContent: [
            [0.2, 0.2],
            [0.5, 0.5],
            [0.8, 0.8],
          ].every(([x, y]) =>
            node.contains(document.elementFromPoint(box.x + box.width * x!, box.y + box.height * y!)),
          ),
          targetHeights: options.map((option) => option.getBoundingClientRect().height),
          targetMinimums: options.map((option) => parseFloat(getComputedStyle(option).minHeight)),
          labelsFit: options.every((option) => option.scrollWidth <= option.clientWidth + 1),
          parentDialog: node.parentElement?.closest('[data-testid="quran-plan-dialog"]') !== null,
        };
      });
      await info.attach("picker-geometry", { body: JSON.stringify(geometry), contentType: "application/json" });
      expect(geometry.alpha).toBe(255);
      expect(geometry.overflow).toBe(false);
      expect(geometry.aboveContent).toBe(true);
      expect(Math.min(...geometry.targetMinimums)).toBeGreaterThanOrEqual(44);
      // WebKit reports a 44px target as 43.999969482421875px at some
      // responsive positions. Preserve the CSS minimum and bound only that
      // floating-point measurement error to one thousandth of a CSS pixel.
      expect(Math.min(...geometry.targetHeights)).toBeGreaterThanOrEqual(44 - 0.001);
      expect(geometry.labelsFit).toBe(true);
      expect(geometry.parentDialog).toBe(true);
      const capture = info.outputPath("picker.png");
      await page.screenshot({ path: capture });
      await info.attach("picker", { path: capture, contentType: "image/png" });
      expect((await new AxeBuilder({ page }).include('[data-slot="combobox-content"]').analyze()).violations).toEqual(
        [],
      );
      await page.keyboard.press("Enter");
      await expect(popup).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(parent).toBeVisible();
      await touchOpen();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Escape");
      await expect(popup).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(parent).toBeVisible();
      await trigger.press("Enter");
      await expect(search).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(popup).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(parent).toHaveCount(0);
      await expect(edit).toBeFocused();
      expect(await page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).quranWirdPlan)).toEqual(
        savedPlan,
      );
    });
  }
}
