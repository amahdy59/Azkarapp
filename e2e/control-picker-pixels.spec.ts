import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";
import { chooseWirdOption } from "./helpers/wird";

for (const language of ["ar", "en"] as const) {
  for (const appearance of [
    { themeMode: "light", appMaterial: "glass" },
    { themeMode: "dark", appMaterial: "solid" },
    { themeMode: "midnight", appMaterial: "glass" },
  ] as const) {
    test(`protected picker pixels obscure the backdrop in ${language} ${appearance.themeMode} @cross-browser`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await page.addInitScript(
        ({ language, appearance }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, ...appearance, reduceMotion: true },
              profile: { isGuest: true },
              quranWirdPlan: { kind: "daily", dailyPages: 4, startedDayKey: "2026-10-01" },
            }),
          );
        },
        { language, appearance },
      );
      await page.goto("/#/quran-wird");
      await page.getByRole("button", { name: t(language, "mushaf.editPlan"), exact: true }).click();
      await chooseWirdOption(page, language, "plan", "repeating");
      const trigger = page.getByRole("combobox", { name: new RegExp(`^${t(language, "mushaf.selectJuz")}`) });
      await trigger.click();
      const popup = page.locator('[data-slot="combobox-content"]');
      const option = popup.getByRole("option").first();
      await expect(option).toBeInViewport();
      await page.evaluate(() => document.fonts.ready);
      // Paint a sibling in the portal's own stacking context, directly behind the protected surface.
      const backdrop = await popup.evaluateHandle((surface) => {
        const element = document.createElement("div");
        Object.assign(element.style, { position: "absolute", inset: "0", zIndex: "-1", pointerEvents: "none" });
        element.setAttribute("aria-hidden", "true");
        surface.before(element);
        return element;
      });
      const box = await option.boundingBox();
      if (!box) throw new Error("Expected a rendered option");
      // Interior pixels include real option text but exclude the scrollport edge and rounded corners.
      const clip = {
        x: Math.ceil(box.x + 6),
        y: Math.ceil(box.y + 4),
        width: Math.floor(box.width - 12),
        height: Math.floor(box.height - 8),
      };
      const capture = async (color: string) => {
        await backdrop.evaluate((el, value) => {
          el.style.background = value;
        }, color);
        return page.screenshot({ clip, scale: "css", animations: "disabled", caret: "hide" });
      };
      const light = await capture("white");
      const dark = await capture("black");
      if (!light.equals(dark)) {
        await info.attach("option-over-white", { body: light, contentType: "image/png" });
        await info.attach("option-over-black", { body: dark, contentType: "image/png" });
      }
      expect(light.equals(dark), "Rendered option pixels changed with the underlying color").toBe(true);
      // Positive control: exactly the same crop must detect the backdrop when the popup is transparent.
      await popup.evaluate((el) => {
        el.style.opacity = "0";
      });
      expect((await capture("white")).equals(await capture("black")), "Backdrop must cover the inspected pixels").toBe(
        false,
      );
      await popup.evaluate((el) => {
        el.style.removeProperty("opacity");
      });
      await backdrop.evaluate((el) => el.remove());
      await backdrop.dispose();
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    });
  }
}
