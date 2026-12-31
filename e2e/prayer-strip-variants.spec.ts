import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

const variants = ["classic", "refined"] as const;
const cases = [
  { language: "ar" as const, width: 320, name: "ar-phone" },
  { language: "ar" as const, width: 390, name: "ar-wide-phone" },
  { language: "ar" as const, width: 768, name: "ar-tablet" },
  { language: "ar" as const, width: 1440, name: "ar-desktop" },
  { language: "en" as const, width: 390, name: "en-wide-phone" },
  { language: "en" as const, width: 1440, name: "en-desktop" },
];

for (const variant of variants) {
  for (const view of cases) {
    test(`captures ${variant} prayer strip at ${view.name}`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width: view.width, height: view.width < 600 ? 844 : 900 });
      await page.clock.setFixedTime(new Date("2026-09-05T13:40:00+03:00"));
      await page.addInitScript(
        ({ language, variant }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, themeMode: "midnight", reduceMotion: true, prayerStripVariant: variant },
              profile: { isGuest: true },
            }),
          );
        },
        { language: view.language, variant },
      );
      await page.goto("/#/home", { waitUntil: "domcontentloaded" });
      const strip = page.getByTestId("home-prayer-interval");
      await expect(strip).toBeVisible();
      await expect(strip).toHaveAttribute("data-prayer-strip-variant", variant);
      await expect(page.getByTestId("home-prayer-disclosure")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await strip.screenshot({ path: testInfo.outputPath(`${variant}-${view.name}.png`), animations: "disabled" });
    });
  }
}

for (const language of ["ar", "en"] as const) {
  test(`desktop uses one prayer row and retains the Classic phone default in ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.clock.setFixedTime(new Date("2026-09-05T16:02:00+03:00"));
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "midnight", reduceMotion: true },
            profile: { isGuest: true },
          }),
        );
    }, language);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/#/home");
    const strip = page.getByTestId("home-prayer-interval");
    const name = language === "ar" ? "العصر" : "Asr";
    for (const width of [900, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(strip).toHaveAttribute("data-desktop-summary", "true");
      await expect(strip.getByText(name, { exact: true })).toHaveCount(1);
      await expect(strip.getByRole("timer")).toHaveText(language === "ar" ? "٢٥ دقيقة" : "25 minutes");
      await expect(strip.getByRole("timer")).toHaveAccessibleName(
        language === "ar" ? /متبق.*على العصر ٢٥ دقيقة/u : /25 minutes remaining until Asr/u,
      );
      await page.evaluate(() => document.fonts.ready);
      await expect(strip.locator(".home-prayer-summary-icon-frame")).toHaveCSS("width", "32px");
      await expect(strip.locator(".home-prayer-summary-icon")).toHaveCSS("width", "20px");
      expect(
        await strip.evaluate((node) => {
          const parts = [
            ".home-prayer-summary-icon-frame",
            ".home-prayer-summary-name",
            ".home-prayer-summary-time",
            ".home-prayer-summary-label",
            '[role="timer"]',
            ".home-prayer-disclosure",
          ].map((selector) => node.querySelector(selector)!.getBoundingClientRect());
          return parts.every(
            (rect, index) =>
              rect.top < parts[0]!.bottom &&
              rect.bottom > parts[0]!.top &&
              (index === 0 ||
                (getComputedStyle(node).direction === "rtl"
                  ? rect.right <= parts[index - 1]!.left + 1
                  : rect.left >= parts[index - 1]!.right - 1)),
          );
        }),
      ).toBe(true);
      await strip.screenshot({ path: info.outputPath(`prayer-row-${language}-${width}.png`), scale: "css" });
    }
    await page.locator("html").evaluate((node) => (node.style.fontSize = "200%"));
    expect(await strip.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
    await expect(strip.getByRole("timer")).toBeVisible();
    await page.screenshot({ path: info.outputPath(`prayer-enlarged-${language}.png`), scale: "css" });
    await page.locator("html").evaluate((node) => (node.style.fontSize = ""));
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(strip).toHaveAttribute("data-mobile-compact", "true");
    await expect(strip).toHaveAttribute("data-prayer-strip-variant", "classic");
    await expect(strip).not.toHaveAttribute("data-desktop-summary", "true");
    await page.screenshot({ path: info.outputPath(`classic-mobile-${language}.png`), scale: "css" });
    await page.goto("/#/settings");
    await page.getByTestId("settings-sub-appearance").click();
    await page.getByTestId("prayer-strip-refined").click();
    await page.goto("/#/home");
    await expect(strip).toHaveAttribute("data-prayer-strip-variant", "refined");
    await page.reload();
    await expect(strip).toHaveAttribute("data-prayer-strip-variant", "refined");
    await page.goto("/#/settings");
    await page.getByTestId("settings-sub-appearance").click();
    await page.getByTestId("prayer-strip-classic").click();
    await page.goto("/#/home");
    await expect(strip).toHaveAttribute("data-prayer-strip-variant", "classic");
    await page.goto("/#/settings");
    await page.getByTestId("settings-sub-appearance").click();
    const cardsToggle = page.getByRole("switch", {
      name: language === "ar" ? "إظهار بطاقات الصلوات الخمس" : "Show the five prayer cards",
    });
    await expect(cardsToggle).toBeChecked();
    await cardsToggle.click();
    await expect(cardsToggle).not.toBeChecked();
    await page.goto("/#/home");
    await expect(page.getByTestId("home-prayer-interval")).toBeVisible();
    await expect(page.getByTestId("home-all-prayers-row")).toHaveCount(0);
    await page.reload();
    await expect(page.getByTestId("home-all-prayers-row")).toHaveCount(0);
  });
}
