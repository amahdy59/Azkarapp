import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

const variants = ["classic", "refined"] as const;
const cases = [
  { language: "ar" as const, width: 320, name: "ar-phone" },
  { language: "en" as const, width: 320, name: "en-phone" },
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
      if (variant === "refined" && view.width < 600) {
        const summary = strip.locator(".home-prayer-summary-context");
        const disclosure = strip.getByTestId("home-prayer-disclosure");
        expect(
          await summary.evaluate((node) =>
            Boolean(
              node.compareDocumentPosition(node.parentElement!.querySelector("button.home-prayer-disclosure")!) &
              Node.DOCUMENT_POSITION_FOLLOWING,
            ),
          ),
        ).toBe(true);
        const summaryBox = await summary.boundingBox();
        const disclosureBox = await disclosure.boundingBox();
        expect(disclosureBox!.y).toBeGreaterThanOrEqual(summaryBox!.y + summaryBox!.height - 1);
      }
      if (view.width === 320 || view.width === 1440) {
        await page.locator("html").evaluate((node) => (node.style.fontSize = "200%"));
        const countdown = strip.locator("[data-prayer-countdown-line]");
        await expect(countdown).toBeVisible();
        expect(await countdown.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await strip.screenshot({
          path: testInfo.outputPath(`${variant}-${view.name}-200.png`),
          animations: "disabled",
        });
      }
    });
  }
}
