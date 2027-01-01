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
            Object.defineProperty(window, "DeviceOrientationEvent", {
              configurable: true,
              value: class extends Event {},
            });
            window.setInterval(() => {
              window.dispatchEvent(
                Object.assign(new Event("deviceorientation"), {
                  webkitCompassHeading: 100,
                  webkitCompassAccuracy: 40,
                }),
              );
            }, 100);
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
        // Poor simulated compass accuracy enters the same calibration state
        // across engines. The Kaaba stays decorative while the accessible
        // button and its tooltip retain the concise guidance.
        await expect(qibla).toHaveAttribute("data-qibla-state", "uncertain");
        await expect(qibla.locator(".home-qibla-inline-status")).toHaveCount(0);
        await expect(qibla.getByTestId("home-qibla-mini-dial")).toHaveCount(0);
        await expect(qibla.getByTestId("home-qibla-kaaba-mark")).toBeVisible();
        await expect(bar.locator(".home-prayer-summary-label")).toHaveText(
          language === "ar" ? "متبقٍّ على الفجر" : "Fajr in",
        );
        await expect(city.locator("svg")).toHaveCount(1);
        await expect(bar.locator(".home-prayer-identity, .home-prayer-summary-time")).toHaveCount(0);
        await expect(page.getByTestId("home-location")).toHaveCount(1);
        await expect(bar.locator(".home-location-caption")).toBeVisible();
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
            timerAlignment: (() => {
              const label = node.querySelector(".home-prayer-summary-label")!.getBoundingClientRect();
              const digits = node.querySelector("#home-prayer-countdown")!.getBoundingClientRect();
              return Math.abs(label.left + label.width / 2 - digits.left - digits.width / 2);
            })(),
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
        expect(geometry.timerAlignment).toBeLessThanOrEqual(1);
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
          expect(geometry.height).toBeLessThanOrEqual(80);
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
          expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(14);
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

test("morning times stay beside the prayer schedule on phone, tablet and desktop", async ({ page }, info) => {
  await fixtureReminderCatalogue(page);
  await page.clock.setFixedTime(new Date("2026-09-06T07:00:00+03:00"));
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: {
          language: "ar",
          themeMode: "midnight",
          appMaterial: "glass",
          homeMaterial: "glass",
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
  });
  await page.goto("/#/home");

  for (const width of [390, 834, 900, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    const strip = page.getByTestId("home-morning-times");
    await expect(strip).toBeVisible();
    await expect(strip.locator(":scope > span")).toHaveCount(2);
    await expect(strip).not.toContainText("الفجر");
    await expect(strip).toContainText("الشروق");
    await expect(strip).toContainText("الضحى");
    await expect(strip).not.toContainText("تقريبًا");
    await expect(strip.locator(":scope > span").last()).toHaveAttribute("title", /تقديرية/);
    if (width === 390) {
      const columns = await strip
        .locator(":scope > span")
        .evaluateAll((cells) => cells.map((cell) => Math.round(cell.getBoundingClientRect().width)));
      expect(Math.max(...columns) - Math.min(...columns)).toBeLessThanOrEqual(1);
    }
    await expect(page.getByTestId("home-all-prayers-row").locator("article")).toHaveCount(5);
    const cardBorders = await page
      .getByTestId("home-all-prayers-row")
      .locator("article")
      .evaluateAll((cards) => cards.map((card) => getComputedStyle(card).borderTopWidth));
    expect(cardBorders).toEqual(["0px", "0px", "0px", "0px", "0px"]);
    if (width === 390) expect((await strip.boundingBox())!.height).toBeLessThanOrEqual(56);
    const prayerRow = (await page.getByTestId("home-all-prayers-row").boundingBox())!;
    const morning = (await strip.boundingBox())!;
    if (width === 1440) expect(morning.width).toBeLessThan(prayerRow.width / 2);
    else expect(Math.abs(morning.width - prayerRow.width)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    await page.screenshot({ path: info.outputPath(`morning-times-${width}.png`), scale: "css" });
  }
  await page.setViewportSize({ width: 320, height: 1000 });
  await page.locator("html").evaluate((node) => {
    node.style.fontSize = "200%";
  });
  await expect(page.getByTestId("home-morning-times")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({ path: info.outputPath("morning-times-320-enlarged.png"), scale: "css" });
});
