import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";
import { getPrayerTimeline } from "../src/app/prayerTimeline";
import { DEFAULT_LOCATION } from "../src/app/content/prayerCalculation";

async function openHome(page: Page, language: "ar" | "en", material: "glass" | "solid") {
  await fixtureReminderCatalogue(page);
  await page.clock.install({ time: new Date("2026-12-07T04:00:00+02:00") });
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
            reduceMotion: false,
            location: {
              latitude: 30.0444,
              longitude: 31.2357,
              timeZone: "Africa/Cairo",
              calculationMethod: 5,
              cityName: "القاهرة",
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
  await expect(page.getByTestId("home-prayer-status")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

for (const language of ["ar", "en"] as const) {
  for (const material of ["glass", "solid"] as const) {
    // Each viewport retains every assertion and its own unchanged timeout.
    for (const width of [390, 834, 1440, 320]) {
      test(`compact prayer status ${language} ${material} ${width}px @cross-browser`, async ({ page }, info) => {
        await page.setViewportSize({ width, height: width === 834 ? 1112 : 900 });
        await openHome(page, language, material);
        await page.locator("html").evaluate((node, enlarged) => {
          node.style.fontSize = enlarged ? "200%" : "";
        }, width === 320);
        const status = page.getByTestId("home-prayer-status");
        const card = page.getByTestId("home-prayer-interval");
        const progress = status.getByRole("progressbar");
        await expect(card.getByRole("progressbar")).toHaveCount(1);
        await expect(progress).toHaveAttribute("aria-valuetext", /.+/);
        if (width < 600) await expect(card.locator("[data-summary-prayer-icon]")).toHaveCount(0);
        else {
          await expect(card.locator("[data-summary-prayer-icon]")).toHaveAttribute("aria-hidden", "true");
          await expect(card.locator("[data-summary-prayer-icon]")).toBeVisible();
        }
        await expect(card.getByTestId("home-qibla-control")).toHaveCount(width < 900 ? 1 : 0);
        if (width < 900) {
          const qibla = card.getByTestId("home-qibla-control");
          await expect(qibla).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
          await expect(qibla).toHaveCSS("background-image", "none");
          await expect(qibla).toHaveCSS("backdrop-filter", "none");
        }
        await expect(card.getByTestId("home-prayer-disclosure")).toHaveCSS("border-top-width", "0px");
        await expect(page.getByTestId("home-prayer-utility-row").getByTestId("home-qibla-control")).toHaveCount(0);
        const geometry = await status.evaluate((node) => {
          const card = node.querySelector('[data-testid="home-prayer-interval"]')!;
          const bar = node.querySelector('[role="progressbar"]')!;
          const bounds = card.getBoundingClientRect();
          return {
            height: bounds.height,
            progressAtTop:
              Math.abs(bar.getBoundingClientRect().top - bounds.top) <= 1 &&
              bar.getBoundingClientRect().bottom < bounds.top + 5,
            overflow: node.scrollWidth - node.clientWidth,
            documentOverflow: document.documentElement.scrollWidth - innerWidth,
            buttons: [...card.querySelectorAll("button")].map((button) => {
              const rect = button.getBoundingClientRect();
              return { width: rect.width, height: rect.height, fits: button.scrollWidth <= button.clientWidth + 1 };
            }),
            inkFits: [...card.querySelectorAll("strong, bdi, .home-qibla-status > span")]
              .filter((text) => !text.closest(".sr-only"))
              .every((text) => {
                const range = document.createRange();
                range.selectNodeContents(text);
                return [...range.getClientRects()]
                  .filter((r) => r.width > 0)
                  .every(
                    (r) =>
                      r.left >= bounds.left &&
                      r.right <= bounds.right &&
                      r.top >= bounds.top &&
                      r.bottom <= bounds.bottom,
                  );
              }),
            ink: [...card.querySelectorAll("strong, bdi, .home-qibla-status > span")]
              .filter((text) => !text.closest(".sr-only"))
              .map((text) => {
                const range = document.createRange();
                range.selectNodeContents(text);
                return {
                  text: text.textContent,
                  card: { left: bounds.left, right: bounds.right, top: bounds.top, bottom: bounds.bottom },
                  rects: [...range.getClientRects()].map((r) => ({
                    left: r.left,
                    right: r.right,
                    top: r.top,
                    bottom: r.bottom,
                  })),
                };
              }),
          };
        });
        expect(geometry.progressAtTop).toBe(true);
        expect(geometry.overflow).toBeLessThanOrEqual(1);
        expect(geometry.documentOverflow).toBeLessThanOrEqual(1);
        expect(geometry.inkFits, JSON.stringify(geometry.ink)).toBe(true);
        for (const button of geometry.buttons) {
          expect(button.width).toBeGreaterThanOrEqual(44);
          expect(button.height).toBeGreaterThanOrEqual(44);
          expect(button.fits).toBe(true);
        }
        if (width >= 600) expect(geometry.height).toBeLessThanOrEqual(88);
        else if (width !== 320) expect(geometry.height).toBeLessThanOrEqual(76);
        for (const preference of ["high-contrast", "reduce-transparency", "reduce-motion"]) {
          await page.locator("html").evaluate((node, name) => node.classList.add(name), preference);
          await expect(card).toBeVisible();
          expect(await card.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
          await page.locator("html").evaluate((node, name) => node.classList.remove(name), preference);
        }
        await page.emulateMedia({ reducedMotion: "reduce" });
        await expect(progress.locator('[data-slot="progress-fill"]')).toHaveCSS("transition-duration", "0s");
        await page.screenshot({
          path: `output/playwright/compact-prayer-status/${info.project.name}-${language}-${material}-${width}.png`,
          scale: "css",
        });
        await status.screenshot({
          path: `output/playwright/compact-prayer-status/${info.project.name}-${language}-${material}-${width}-strip.png`,
          scale: "css",
        });
        expect(
          (await new AxeBuilder({ page }).include('[data-testid="home-prayer-status"]').analyze()).violations,
        ).toEqual([]);
        const disclosure = page.getByTestId("home-prayer-disclosure");
        await disclosure.focus();
        await page.keyboard.press("Enter");
        await expect(disclosure).toHaveAttribute("aria-expanded", "false");
        if (width < 900) await expect(page.getByTestId("home-qibla-control")).toBeVisible();
        else await expect(page.getByTestId("home-qibla-control")).toHaveCount(0);
        await expect(disclosure).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(disclosure).toHaveAttribute("aria-expanded", "true");
      });
    }
  }
}

test("countdown hands over to sunrise while Fajr becomes current @cross-browser", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openHome(page, "en", "solid");
  const { next } = getPrayerTimeline(new Date("2026-12-07T04:00:00+02:00"), DEFAULT_LOCATION);
  const progress = page.getByTestId("home-prayer-status").getByRole("progressbar");
  await page.clock.setSystemTime(new Date(next.at - 120_000));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(progress).toHaveAccessibleName("Prayer interval elapsed");
  const before = Number(await progress.getAttribute("aria-valuenow"));
  await page.clock.runFor(60_100);
  await expect.poll(async () => Number(await progress.getAttribute("aria-valuenow"))).toBeGreaterThan(before);
  await page.clock.setFixedTime(new Date(next.at));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(progress).toHaveCount(0);
  await expect(page.getByTestId("home-prayer-interval")).toHaveAttribute("data-supporting-moment", "true");
  const timer = page.getByRole("timer").and(page.locator("#home-prayer-countdown"));
  await expect(timer).toHaveAccessibleName(/sunrise/i);
  const dhuhr = page.getByTestId("prayer-card-dhuhr");
  await expect(dhuhr).toHaveAttribute("data-prayer-state", "next");
  await expect(dhuhr.getByRole("button")).toHaveAccessibleName(/Dhuhr/);
  await expect(dhuhr.locator("[data-prayer-time]")).toBeVisible();
  await expect(page.getByTestId("prayer-card-fajr")).toHaveAttribute("aria-current", "step");
  expect(await timer.evaluate((node) => Boolean(node.closest("[aria-live]")))).toBe(false);
});
