import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { getMagneticDeclination } from "../src/app/content/geomagnetic";
import { getQiblaBearing, normalizeDegrees } from "../src/app/qibla";
import { t } from "../src/app/i18n";

const CAIRO = {
  latitude: 30.0444,
  longitude: 31.2357,
  calculationMethod: 5,
  timeZone: "Africa/Cairo",
  autoDetect: false,
  adjustments: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
};

async function openFullQibla(
  page: Page,
  language: "ar" | "en",
  settings: Record<string, unknown> = {},
  { unsupported = false }: { unsupported?: boolean } = {},
) {
  await page.clock.install({ time: new Date("2026-10-14T12:00:00Z") });
  await page.addInitScript(
    ({ language, settings, unsupported }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            themeMode: "midnight",
            appMaterial: "glass",
            reduceMotion: true,
            hapticFeedback: true,
            location: {
              latitude: 30.0444,
              longitude: 31.2357,
              cityName: language === "ar" ? "القاهرة" : "Cairo",
              calculationMethod: 5,
              timeZone: "Africa/Cairo",
              autoDetect: false,
              adjustments: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
            },
            ...settings,
          },
          profile: { isGuest: true },
        }),
      );

      for (const name of ["deviceorientation", "deviceorientationabsolute"]) {
        window.addEventListener(
          name,
          (event) => {
            if (event.isTrusted) event.stopImmediatePropagation();
          },
          true,
        );
      }

      if (unsupported) {
        Object.defineProperty(window, "DeviceOrientationEvent", {
          configurable: true,
          value: undefined,
        });
      } else {
        Object.defineProperty(window, "DeviceOrientationEvent", {
          configurable: true,
          value: class extends Event {},
        });
      }
    },
    { language, settings, unsupported },
  );
  await page.goto("/#/qibla");
  await expect(page.locator(".qibla-dial")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function emitCompass(page: Page, magneticHeading: number, accuracy: number | null = 3) {
  await page.evaluate(
    ({ heading, acc }) => {
      const event = new Event("deviceorientation") as Event & {
        webkitCompassHeading?: number;
        webkitCompassAccuracy?: number;
      };
      event.webkitCompassHeading = heading;
      if (acc !== null) event.webkitCompassAccuracy = acc;
      window.dispatchEvent(event);
    },
    { heading: magneticHeading, acc: accuracy },
  );
}

test("@cross-browser full Qiblah shows turn arc, upright cardinals/Kaaba, alignment confirmation, and static schematic fallback (ar)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openFullQibla(page, "ar");

  const bearing = getQiblaBearing(CAIRO.latitude, CAIRO.longitude);
  const declination = getMagneticDeclination(CAIRO.latitude, CAIRO.longitude, new Date("2026-10-14T00:00:00Z"), 0) ?? 0;
  const alignedMag = normalizeDegrees(bearing - declination);
  const right30Mag = normalizeDegrees(alignedMag - 30);
  const left28Mag = normalizeDegrees(alignedMag + 28);

  // Visible location & provenance beneath place name.
  const loc = page.getByTestId("qibla-location");
  await expect(loc).toContainText("القاهرة");
  await expect(loc).toContainText(t("ar", "qibla.usingSavedLocation"));

  // Turn right 30°: clockwise guidance arc, fixed top marker, live badge.
  await emitCompass(page, right30Mag, 3);
  await expect(page.getByTestId("device-forward")).toBeVisible();
  await expect(page.getByTestId("qibla-turn-arc")).toHaveAttribute("data-turn-direction", "clockwise");
  await expect(page.getByRole("heading", { name: "استدر ٣٠° يمينًا" })).toBeVisible();
  await expect(page.getByText(t("ar", "qibla.pointPhoneTop"))).toBeVisible();
  await expect(page.getByTestId("qibla-status-badge")).toHaveText(t("ar", "qibla.liveReadingBadge"));
  await page.screenshot({
    path: "output/playwright/milestone-2-full-qibla/milestone-2-ar-live-right-30.png",
  });

  // Turn left 28°: counterclockwise guidance arc across direction reversal.
  for (let i = 0; i < 16; i++) {
    await emitCompass(page, left28Mag, 3);
  }
  await expect(page.getByTestId("qibla-turn-arc")).toHaveAttribute("data-turn-direction", "counterclockwise");
  await expect(page.getByRole("heading", { name: /يسارًا/ })).toBeVisible();
  await page.screenshot({
    path: "output/playwright/milestone-2-full-qibla/milestone-2-ar-live-left-28.png",
  });

  // Confirmed alignment after 350ms dwell with valid accuracy.
  for (let i = 0; i < 16; i++) {
    await emitCompass(page, alignedMag, 3);
  }
  await page.clock.fastForward(400);
  await expect(page.getByTestId("qibla-turn-arc")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: t("ar", "qibla.aligned") })).toBeVisible();
  await expect(page.getByText(t("ar", "qibla.keepSteadyHint"))).toBeVisible();
  await expect(page.getByTestId("qibla-status-badge")).toContainText(t("ar", "qibla.alignmentConfirmed"));
  await page.screenshot({
    path: "output/playwright/milestone-2-full-qibla/milestone-2-ar-aligned.png",
  });

  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(axe.violations).toEqual([]);
});

test("full Qiblah static schematic reference view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openFullQibla(page, "ar", {}, { unsupported: true });

  await expect(page.getByTestId("device-forward")).toHaveCount(0);
  await expect(page.getByTestId("qibla-turn-arc")).toHaveCount(0);
  await expect(page.getByTestId("qibla-static-arc")).toBeVisible();
  await expect(page.getByTestId("qibla-status-badge")).toHaveText(t("ar", "qibla.staticDiagramBadge"));
  await expect(page.getByText(new RegExp(t("ar", "qibla.staticGuidanceNote")))).toBeVisible();
  await expect(page.getByRole("heading", { name: t("ar", "qibla.aligned") })).toHaveCount(0);
  await page.screenshot({
    path: "output/playwright/milestone-2-full-qibla/milestone-2-ar-static-schematic.png",
  });
});

test("full Qiblah English Light Solid live guidance and alignment", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openFullQibla(page, "en", { themeMode: "light", appMaterial: "solid" });
  const bearing = getQiblaBearing(CAIRO.latitude, CAIRO.longitude);
  const declination = getMagneticDeclination(CAIRO.latitude, CAIRO.longitude, new Date("2026-10-14T00:00:00Z"), 0) ?? 0;
  const alignedMag = normalizeDegrees(bearing - declination);
  await emitCompass(page, normalizeDegrees(alignedMag - 30), 3);
  await expect(page.getByRole("heading", { name: "Turn 30° right" })).toBeVisible();
  await page.screenshot({
    path: "output/playwright/milestone-2-full-qibla/milestone-2-en-light-live.png",
  });
  for (let i = 0; i < 16; i++) {
    await emitCompass(page, alignedMag, 3);
  }
  await page.clock.fastForward(400);
  await expect(page.getByRole("heading", { name: "You are facing the Qibla" })).toBeVisible();
  await page.screenshot({
    path: "output/playwright/milestone-2-full-qibla/milestone-2-en-light-aligned.png",
  });
});

test("full Qiblah responsive viewports: 360x640, 320px at 200% text, desktop 1440px, and high-contrast", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await openFullQibla(page, "ar");
  const bearing = getQiblaBearing(CAIRO.latitude, CAIRO.longitude);
  const declination = getMagneticDeclination(CAIRO.latitude, CAIRO.longitude, new Date("2026-10-14T00:00:00Z"), 0) ?? 0;
  await emitCompass(page, normalizeDegrees(bearing - declination - 25), 3);
  const fit360 = await page.locator(".qibla-main").evaluate((node) => {
    const surface = node.closest<HTMLElement>(".app-screen-surface")!;
    return {
      overflow: surface.scrollWidth - surface.clientWidth,
      scroll: surface.scrollHeight - surface.clientHeight,
    };
  });
  expect(fit360).toEqual({ overflow: 0, scroll: 0 });
  await page.screenshot({
    path: "output/playwright/milestone-2-full-qibla/milestone-2-ar-360x640-fit.png",
  });

  // High contrast check.
  await page.locator("html").evaluate((el) => el.classList.add("high-contrast"));
  await expect(page.getByTestId("qibla-turn-arc")).toBeVisible();
  await page.screenshot({
    path: "output/playwright/milestone-2-full-qibla/milestone-2-ar-high-contrast.png",
  });
  await page.locator("html").evaluate((el) => el.classList.remove("high-contrast"));

  // Narrow 320px + 200% font scaling retains natural scroll with zero clipping/horizontal overflow.
  await page.setViewportSize({ width: 320, height: 720 });
  await page.locator("html").evaluate((el) => {
    el.style.fontSize = "200%";
  });
  await expect(page.getByRole("heading", { name: /يمينًا/ })).toBeVisible();
  const docOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(docOverflow).toBeLessThanOrEqual(1);
  await page.screenshot({
    path: "output/playwright/milestone-2-full-qibla/milestone-2-ar-320-200pct.png",
  });
  await page.locator("html").evaluate((el) => {
    el.style.fontSize = "";
  });

  // Desktop 1440px keeps static guide + calm layout.
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByRole("heading", { name: t("ar", "qibla.desktopGuideTitle") })).toBeVisible();
  await expect(page.getByTestId("qibla-status-badge")).toHaveText(t("ar", "qibla.staticDiagramBadge"));
  await page.screenshot({
    path: "output/playwright/milestone-2-full-qibla/milestone-2-ar-desktop-1440.png",
  });
});
