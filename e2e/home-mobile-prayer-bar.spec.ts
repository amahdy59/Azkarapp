import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";

for (const language of ["ar", "en"] as const) {
  for (const material of ["glass", "solid"] as const) {
    for (const size of ["390", "320", "320-200pct"] as const) {
      const enlarged = size === "320-200pct";
      test(`mobile prayer bar ${language} ${material} ${size} @cross-browser`, async ({ page }, info) => {
        await page.setViewportSize({ width: size === "390" ? 390 : 320, height: 1000 });
        await fixtureReminderCatalogue(page);
        await page.clock.setFixedTime(new Date("2026-12-07T04:30:00+02:00"));
        await page.addInitScript(
          ({ language, material }) => {
            localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
            localStorage.setItem(
              "azkarapp.state.v1",
              JSON.stringify({
                settings: {
                  language,
                  themeMode: material === "glass" ? "midnight" : "light",
                  appMaterial: material,
                  homeMaterial: material,
                  reduceMotion: true,
                  location: {
                    latitude: 30.0444,
                    longitude: 31.2357,
                    timeZone: "Africa/Cairo",
                    calculationMethod: 5,
                    cityName: "Cairo",
                    autoDetect: false,
                  },
                },
                profile: { isGuest: true },
              }),
            );
          },
          { language, material },
        );
        await page.goto("/#/home");
        const bar = page.getByTestId("home-prayer-interval");
        await expect(bar).toHaveAttribute("data-mobile-compact", "true");
        if (enlarged)
          await page.locator("html").evaluate((node) => {
            node.style.fontSize = "200%";
          });
        await page.evaluate(() => document.fonts.ready);
        const countdown = bar.getByTestId("home-prayer-disclosure");
        const qibla = bar.getByTestId("home-qibla-control");
        const city = bar.locator(".home-location-change");
        await expect(qibla.locator(".home-qibla-copy")).toHaveClass(/sr-only/);
        // Without sensor data in headless Chromium the dial enters `uncertain`
        // calibration state, showing one concise guidance label without repeating Qibla.
        await expect(qibla).toHaveAttribute("data-qibla-state", "uncertain");
        await expect(qibla.locator(".home-qibla-inline-status")).toHaveText(
          language === "ar" ? "أعد المعايرة" : "Calibrate",
        );
        await expect(qibla.getByTestId("home-qibla-mini-dial")).toBeVisible();
        await expect(city.locator("svg")).toHaveCount(1);
        await expect(bar.locator(".home-prayer-identity, .home-prayer-summary-time")).toHaveCount(0);
        await expect(page.getByTestId("home-location")).toHaveCount(1);
        await expect(bar.locator(".home-location-caption")).toHaveText(language === "ar" ? "القاهرة" : "Cairo");
        await expect(city).toHaveAccessibleName(language === "ar" ? /القاهرة، مصر/ : /Cairo, Egypt/);
        await expect(page.locator("[data-home-location-refresh]")).toHaveCount(0);
        await expect(page.getByTestId("home-all-prayers-row").locator("article")).toHaveCount(5);
        const geometry = await bar.evaluate((node) => {
          const bounds = node.getBoundingClientRect();
          const targets = [...node.querySelectorAll("button")].map((button) => {
            const r = button.getBoundingClientRect();
            return {
              x: r.x,
              y: r.y,
              w: r.width,
              h: r.height,
              fits: button.scrollWidth <= button.clientWidth + 1,
              hit: document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("button") === button,
            };
          });
          return {
            height: bounds.height,
            targets,
            dialSize: node.querySelector(".home-qibla-glyph > svg")!.getBoundingClientRect().width,
            countdownCenter: (() => {
              const r = node.querySelector("#home-prayer-countdown")!.getBoundingClientRect();
              return r.y + r.height / 2;
            })(),
            compassCenter: (() => {
              const r = node.querySelector(".home-qibla-glyph > svg")!.getBoundingClientRect();
              return r.y + r.height / 2;
            })(),
            overflow: document.documentElement.scrollWidth - innerWidth,
            progressTop: node.querySelector('[role="progressbar"]')!.getBoundingClientRect().top - bounds.top,
          };
        });
        expect(geometry.overflow).toBeLessThanOrEqual(1);
        expect(Math.abs(geometry.progressTop)).toBeLessThanOrEqual(1);
        expect(geometry.targets).toHaveLength(3);
        for (const target of geometry.targets) {
          expect(target.w).toBeGreaterThanOrEqual(44);
          expect(target.h).toBeGreaterThanOrEqual(44);
          expect(target.fits).toBe(true);
          expect(target.hit).toBe(true);
        }
        if (enlarged) {
          expect(geometry.targets[0]!.y).toBeLessThan(geometry.targets[1]!.y);
          expect(geometry.targets[1]!.y).toBeLessThan(geometry.targets[2]!.y);
        } else {
          expect(geometry.dialSize).toBe(48);
          expect(Math.abs(geometry.countdownCenter - geometry.compassCenter)).toBeLessThanOrEqual(1);
          expect(geometry.height).toBeLessThanOrEqual(64);
          const positions = await Promise.all(
            [countdown, qibla, city].map(async (target) => (await target.boundingBox())!),
          );
          expect(
            language === "ar"
              ? positions[0]!.x > positions[1]!.x && positions[1]!.x > positions[2]!.x
              : positions[0]!.x < positions[1]!.x && positions[1]!.x < positions[2]!.x,
            JSON.stringify(positions),
          ).toBe(true);
          const centers = positions.map((position) => position.y + position.height / 2);
          expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(8);
        }
        await countdown.focus();
        await page.keyboard.press("Enter");
        await expect(countdown).toHaveAttribute("aria-expanded", "false");
        await expect(city).toBeVisible();
        await expect(qibla).toBeVisible();
        await page.keyboard.press("Space");
        await expect(countdown).toHaveAttribute("aria-expanded", "true");
        await page.keyboard.press("Tab");
        await expect(qibla).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(city).toBeFocused();
        for (const preference of ["high-contrast", "reduce-transparency", "reduce-motion"]) {
          await page.locator("html").evaluate((node, preference) => node.classList.add(preference), preference);
          expect(await bar.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
          await page.locator("html").evaluate((node, preference) => node.classList.remove(preference), preference);
        }
        expect(
          (await new AxeBuilder({ page }).include('[data-testid="home-prayer-status"]').analyze()).violations,
        ).toEqual([]);
        await city.evaluate((node) => (node as HTMLElement).blur());
        await page.screenshot({
          path: info.outputPath(`${info.project.name}-${language}-${material}-${size}.png`),
          scale: "css",
        });
        if (size === "390")
          await bar.screenshot({
            path: info.outputPath(`${info.project.name}-${language}-${material}-bar.png`),
            scale: "css",
          });
        await city.press("Enter");
        await expect(page).toHaveURL(/settings\/location/);
        await expect(
          page.getByRole("button", { name: language === "ar" ? /استخدام موقعي الحالي/ : /Use my current location/ }),
        ).toBeVisible();
      });
    }
  }
}
