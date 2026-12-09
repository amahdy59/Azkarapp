import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";

for (const language of ["ar", "en"] as const) {
  for (const owner of ["quran", "surah"] as const) {
    test(`tablet Mushaf keyboard and button parity ${language}/${owner} @cross-browser`, async ({ page }, info) => {
      await page.setViewportSize({ width: 834, height: 1112 });
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, reduceMotion: true },
            profile: { isGuest: true },
            mushafLayout: "single",
          }),
        );
      }, language);
      await page.goto(owner === "quran" ? "/#/quran/42" : "/#/azkar/friday-kahf/1", { waitUntil: "domcontentloaded" });
      if (owner === "surah") await page.getByTestId("reader-mushaf-button").click();
      const reader = page.locator(".mushaf-reader-viewer");
      const source = reader.locator(".mushaf-paper [data-mushaf-page]");
      const initial = owner === "quran" ? 42 : 293;
      await expect(source).toHaveAttribute("data-mushaf-page", String(initial));
      const next = reader.getByTestId("mushaf-tablet-next");
      const previous = reader.getByTestId("mushaf-tablet-previous");
      await expect(next).toHaveAttribute("title", `${t(language, "common.next")} — ${t(language, "mushaf.keyNext")}`);
      expect((await next.boundingBox())!.x).toBeLessThan((await previous.boundingBox())!.x);
      await next.focus();
      await page.keyboard.press("Enter");
      await expect(source).toHaveAttribute("data-mushaf-page", String(initial + 1));
      await expect(next).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(source).toHaveAttribute("data-mushaf-page", String(initial));
      await page.keyboard.press("ArrowLeft");
      await expect(source).toHaveAttribute("data-mushaf-page", String(initial + 1));
      await previous.focus();
      await page.keyboard.press("Space");
      await expect(source).toHaveAttribute("data-mushaf-page", String(initial));
      // Rotating with a hardware keyboard keeps the same one-page direction.
      await page.setViewportSize({ width: 1112, height: 834 });
      await expect(source).toHaveAttribute("data-mushaf-page", String(initial));
      await reader.locator(".mushaf-paper").focus();
      await page.keyboard.press("PageDown");
      await expect(source).toHaveAttribute("data-mushaf-page", String(initial + 1));
      await page.keyboard.press("PageUp");
      await expect(source).toHaveAttribute("data-mushaf-page", String(initial));
      await page.keyboard.press("Control+ArrowLeft");
      await expect(source).toHaveAttribute("data-mushaf-page", String(initial));
      if (info.project.name === "desktop-chromium")
        await page.screenshot({ path: info.outputPath("tablet-keyboard.png"), scale: "css" });
    });
  }
}
