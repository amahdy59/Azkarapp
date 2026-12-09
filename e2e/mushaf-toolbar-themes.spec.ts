import { test, expect } from "@playwright/test";
const variants = ["light", "dark", "midnight", "oled"] as const;
for (const variant of variants)
  test(`Tafsir selected state has a contrasting face in ${variant} @cross-browser`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript((variant) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: "ar",
            themeMode: variant === "oled" ? "midnight" : variant,
            appMaterial: "solid",
            reduceMotion: true,
          },
          profile: { isGuest: true },
          mushafTheme: variant,
          khatmahPage: 42,
        }),
      );
    }, variant);
    await page.goto("/#/quran/42");
    const rail = page.locator('[data-mushaf-chrome="rail"]');
    await expect(rail).toBeVisible();
    const study = rail.getByTestId("mushaf-study-trigger");
    await study.click();
    await expect(study).toHaveAttribute("aria-expanded", "true");
    const selectionContrast = await study.evaluate((selected) => {
      const selectedFace = selected.querySelector<HTMLElement>(".mushaf-furniture-pill") ?? selected;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d")!;
      const luminance = (color: string) => {
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const channels = context.getImageData(0, 0, 1, 1).data;
        return [0, 1, 2]
          .map((index) => {
            const value = channels[index]! / 255;
            return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
          })
          .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index]!, 0);
      };
      const selectedLight = luminance(getComputedStyle(selectedFace).backgroundColor);
      const inkLight = luminance(getComputedStyle(selectedFace).color);
      return (Math.max(selectedLight, inkLight) + 0.05) / (Math.min(selectedLight, inkLight) + 0.05);
    });
    expect(selectionContrast, "selected Tafsir foreground against its face").toBeGreaterThanOrEqual(4.5);
  });
