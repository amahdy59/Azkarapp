import { installStableLayoutAudio } from "./helpers/stable-layout-audio";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { getMagneticDeclination } from "../src/app/content/geomagnetic";
import { getQiblaBearing, normalizeDegrees } from "../src/app/qibla";
import { t } from "../src/app/i18n";
import { DEFAULT_APP_STATE } from "../src/app/state";

const CAIRO = {
  latitude: 30.0444,
  longitude: 31.2357,
  calculationMethod: 5,
  timeZone: "Africa/Cairo",
  autoDetect: false,
  adjustments: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
};

type SensorHarnessOptions = {
  requirePermission?: "granted" | "denied" | "pending";
};

async function installCompassHarness(page: Page, options: SensorHarnessOptions = {}) {
  await page.addInitScript(({ requirePermission }) => {
    const tracker = {
      activeListeners: 0,
      totalAdds: 0,
      permissionCalls: 0,
      vibrations: [] as unknown[],
    };
    (
      window as unknown as { __qiblaHarness: typeof tracker; __resolvePermission?: (v: string) => void }
    ).__qiblaHarness = tracker;

    const origAdd = window.addEventListener.bind(window);
    const origRemove = window.removeEventListener.bind(window);
    window.addEventListener = function (type: string, listener: EventListenerOrEventListenerObject, opts?: unknown) {
      if (type === "deviceorientation" || type === "deviceorientationabsolute") {
        tracker.activeListeners += 1;
        tracker.totalAdds += 1;
      }
      return origAdd(type, listener, opts as AddEventListenerOptions);
    };
    window.removeEventListener = function (type: string, listener: EventListenerOrEventListenerObject, opts?: unknown) {
      if (type === "deviceorientation" || type === "deviceorientationabsolute") {
        tracker.activeListeners = Math.max(0, tracker.activeListeners - 1);
      }
      return origRemove(type, listener, opts as EventListenerOptions);
    };

    Object.defineProperty(navigator, "vibrate", {
      configurable: true,
      value: (pattern: unknown) => {
        tracker.vibrations.push(pattern);
        return true;
      },
    });

    class MockOrientationEvent extends Event {
      webkitCompassHeading?: number;
      webkitCompassAccuracy?: number;
      alpha?: number | null;
      beta?: number | null;
      gamma?: number | null;
      absolute?: boolean;

      static requestPermission = requirePermission
        ? async () => {
            tracker.permissionCalls += 1;
            if (requirePermission === "pending") {
              return await new Promise<string>((resolve) => {
                (window as unknown as { __resolvePermission?: (v: string) => void }).__resolvePermission = resolve;
              });
            }
            return requirePermission;
          }
        : undefined;
    }

    Object.defineProperty(window, "DeviceOrientationEvent", {
      configurable: true,
      value: MockOrientationEvent,
    });

    for (const name of ["deviceorientation", "deviceorientationabsolute"]) {
      origAdd(
        name,
        (event) => {
          if (event.isTrusted) event.stopImmediatePropagation();
        },
        true,
      );
    }
  }, options);
}

async function emitCompass(page: Page, magneticHeading: number, accuracy: number | null = 4) {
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

async function openHomeWithSettings(page: Page, language: "ar" | "en", settings: Record<string, unknown> = {}) {
  await page.clock.install({ time: new Date("2026-10-14T15:10:00+03:00") });
  await page.addInitScript(
    ({ language, settings, reminders }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            themeMode: "midnight",
            appMaterial: "glass",
            homeMaterial: "glass",
            reduceMotion: true,
            hapticFeedback: true,
            reminders,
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
    },
    { language, settings, reminders: DEFAULT_APP_STATE.settings.reminders },
  );
  await page.goto("/#/home");
  await expect(page.getByTestId("home-hero")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function captureMini(page: Page, name: string) {
  await page
    .getByTestId("home-prayer-interval")
    .screenshot({ path: test.info().outputPath(`${name}.png`), scale: "css" });
}

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser compact Home Qiblah works automatically without tapping (${language})`, async ({ page }) => {
    await installCompassHarness(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await openHomeWithSettings(page, language, {
      themeMode: language === "ar" ? "midnight" : "light",
      appMaterial: language === "ar" ? "glass" : "solid",
      homeMaterial: language === "ar" ? "glass" : "solid",
    });

    const control = page.getByTestId("home-qibla-control");
    await expect(control).toBeVisible();
    await expect(page.getByTestId("home-tool-qibla")).toHaveCount(0);
    await expect(page.getByTestId("home-tool-masbaha")).toBeVisible();

    // Sensor listener starts automatically on Home load without any tap or permission prompt.
    await expect(control).toHaveAttribute("data-qibla-state", "waiting");
    await captureMini(page, `${language}-waiting`);
    const autoHarness = await page.evaluate(
      () => (window as unknown as { __qiblaHarness: { totalAdds: number; permissionCalls: number } }).__qiblaHarness,
    );
    expect(autoHarness.totalAdds).toBeGreaterThan(0);
    expect(autoHarness.permissionCalls).toBe(0);

    // Compact Qiblah shares the status strip above all five timings, without a second surface.
    const layout = await page.evaluate(() => {
      const summary = document.querySelector('[data-testid="home-prayer-interval"]')!.getBoundingClientRect();
      const qibla = document.querySelector('[data-testid="home-qibla-control"]')!.getBoundingClientRect();
      const hero = document.querySelector('[data-testid="home-hero"]')!.getBoundingClientRect();
      const prayers = document.querySelector('[data-testid="home-all-prayers-row"]')!.getBoundingClientRect();
      return {
        insideSummary: qibla.top >= summary.top && qibla.bottom <= summary.bottom,
        height: qibla.height,
        abovePrayers: summary.bottom <= prayers.top,
        aboveHero: summary.bottom <= hero.top + 1,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    expect(layout.insideSummary).toBe(true);
    expect(layout.height).toBeGreaterThanOrEqual(44);
    expect(layout.height).toBeLessThanOrEqual(66);
    expect(layout.abovePrayers).toBe(true);
    expect(layout.aboveHero).toBe(true);
    expect(layout.overflow).toBeLessThanOrEqual(1);

    // The fixture supplies normalized reminders up front. Persistence assertions
    // must not depend on the timing of the app's unrelated first debounced save.
    await expect
      .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.reminders))
      .toBeDefined();
    const snapshotBefore = await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings;
      return { location: s.location, reminders: s.reminders };
    });

    // Simulated live turn arrives immediately with ZERO clicks -> shows live direction & clockwise needle!
    const bearing = getQiblaBearing(CAIRO.latitude, CAIRO.longitude);
    const declination =
      getMagneticDeclination(CAIRO.latitude, CAIRO.longitude, new Date("2026-10-14T00:00:00Z"), 0) ?? 0;
    const alignedMagnetic = normalizeDegrees(bearing - declination);
    const rightTurnMagnetic = normalizeDegrees(alignedMagnetic - 30);

    await emitCompass(page, rightTurnMagnetic, 4);
    await expect(control).toHaveAttribute("data-qibla-state", "live");
    await expect(control).toContainText(language === "ar" ? "يمينًا ٣٠°" : "30° right");
    const needleTransform = await control.getByTestId("home-qibla-mini-needle").getAttribute("transform");
    const angleMatch = needleTransform?.match(/rotate\((-?\d+(?:\.\d+)?) 18 18\)/);
    expect(angleMatch).not.toBeNull();
    expect(Number(angleMatch![1])).toBeCloseTo(30, 1);
    await captureMini(page, `${language}-live-right`);
    for (let i = 0; i < 18; i++) await emitCompass(page, normalizeDegrees(alignedMagnetic + 30), 4);
    const left = await control.getByTestId("home-qibla-mini-needle").getAttribute("transform");
    expect(Number(left!.match(/rotate\((-?\d+(?:\.\d+)?)/)![1])).toBeLessThan(-29);
    await captureMini(page, `${language}-live-left`);
    for (let i = 0; i < 18; i++) await emitCompass(page, rightTurnMagnetic, 4);

    await page.screenshot({
      path: `output/playwright/milestone-1-home-qibla/milestone-1-${language}-auto-live-no-tap.png`,
    });

    // Remains visible and live when prayer timings are collapsed.
    await page.getByTestId("home-prayer-disclosure").click();
    await expect(page.getByTestId("home-prayer-disclosure")).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByTestId("home-location")).toBeVisible();
    // Real sensors stream continuously; refresh the simulated sample after
    // disclosure/screenshot work so slower engines do not test an expired one.
    await emitCompass(page, rightTurnMagnetic, 4);
    await expect(control).toHaveAttribute("data-qibla-state", "live");
    if (language === "ar") {
      await page.screenshot({
        path: "output/playwright/milestone-1-home-qibla/milestone-1-ar-collapsed-timings.png",
      });
    }
    await page.getByTestId("home-prayer-disclosure").click();
    await expect(page.getByTestId("home-prayer-disclosure")).toHaveAttribute("aria-expanded", "true");

    // Unknown accuracy must never confirm alignment even if pointed at Kaaba past 350ms.
    for (let i = 0; i < 14; i++) {
      await emitCompass(page, alignedMagnetic, null);
    }
    await page.clock.fastForward(450);
    await expect(control).not.toHaveAttribute("data-qibla-state", "aligned");
    expect(
      await page.evaluate(
        () => (window as unknown as { __qiblaHarness: { vibrations: unknown[] } }).__qiblaHarness.vibrations.length,
      ),
    ).toBe(0);

    // Known good accuracy confirms alignment after 350ms dwell with a single haptic.
    for (let i = 0; i < 14; i++) {
      await emitCompass(page, alignedMagnetic, 4);
    }
    await page.clock.fastForward(350);
    await expect(control).toHaveAttribute("data-qibla-state", "aligned");
    await expect(control).toContainText(t(language, "qibla.homeAligned"));
    await expect(control.getByTestId("home-qibla-aligned-mark")).toHaveCount(1);
    await captureMini(page, `${language}-aligned`);
    expect(
      await page.evaluate(
        () => (window as unknown as { __qiblaHarness: { vibrations: unknown[] } }).__qiblaHarness.vibrations.length,
      ),
    ).toBe(1);
    await page.screenshot({
      path: `output/playwright/milestone-1-home-qibla/milestone-1-${language}-aligned.png`,
    });

    // Poor accuracy immediately drops confirmation and reports uncertain state.
    await emitCompass(page, alignedMagnetic, 25);
    await expect(control).toHaveAttribute("data-qibla-state", "uncertain");
    await expect(control).toContainText(t(language, "qibla.homeCalibrateShort"));
    await expect(control.getByTestId("home-qibla-mini-needle")).toHaveCount(0);
    await expect(control.getByTestId("home-qibla-kaaba-mark")).toBeVisible();
    await captureMini(page, `${language}-calibrate`);
    await expect(control).toHaveAccessibleName(new RegExp(t(language, "qibla.homeUncertain")));
    if (language === "ar") {
      await page.screenshot({
        path: "output/playwright/milestone-1-home-qibla/milestone-1-ar-uncertain.png",
      });
    }

    // Stale sensor samples remove the needle instead of leaving a plausible frozen direction.
    await emitCompass(page, rightTurnMagnetic, 4);
    await page.clock.fastForward(5100);
    await expect(control).toHaveAttribute("data-qibla-state", "uncertain");
    await expect(control.getByTestId("home-qibla-mini-needle")).toHaveCount(0);
    await expect(control.getByTestId("home-qibla-kaaba-mark")).toBeVisible();
    await captureMini(page, `${language}-stale`);

    // Document hidden clears guidance cleanly and requires fresh valid reading on resume.
    await emitCompass(page, rightTurnMagnetic, 4);
    await expect(control).toHaveAttribute("data-qibla-state", "live");
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(control).toHaveAttribute("data-qibla-state", "uncertain");
    await expect(control).toContainText(t(language, "qibla.compassPausedShort"));
    await captureMini(page, `${language}-paused`);
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(control).toHaveAttribute("data-qibla-state", "waiting");

    // Fresh live reading updates immediately and a single tap opens full Qiblah without listener leak.
    await emitCompass(page, rightTurnMagnetic, 4);
    await expect(control).toHaveAttribute("data-qibla-state", "live");

    const axe = await new AxeBuilder({ page }).include("#main-content").analyze();
    expect(axe.violations).toEqual([]);

    await control.click();
    await expect(page).toHaveURL(/#\/qibla$/);
    await expect(page.getByRole("heading", { name: t(language, "qibla.title"), exact: true, level: 1 })).toBeVisible();

    const afterNav = await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings;
      return {
        activeListeners: (window as unknown as { __qiblaHarness: { activeListeners: number } }).__qiblaHarness
          .activeListeners,
        settings: { location: s.location, reminders: s.reminders },
      };
    });
    // Only QiblaScreen owns a single active sensor subscription (Home removed its listeners on navigation).
    expect(afterNav.activeListeners).toBe(2);
    expect(afterNav.settings).toEqual(snapshotBefore);
  });
}

test("Home Qiblah handles iOS permissionRequired automatically without unsolicited prompts or repeat calls", async ({
  page,
}) => {
  await installCompassHarness(page, { requirePermission: "pending" });
  await page.setViewportSize({ width: 390, height: 844 });
  await openHomeWithSettings(page, "ar");

  const control = page.getByTestId("home-qibla-control");
  await expect(control).toHaveAttribute("data-qibla-state", "permissionRequired");
  await expect(control).toContainText(t("ar", "qibla.homeEnableShort"));
  await expect(control).toHaveAccessibleName(new RegExp(t("ar", "qibla.homePermissionNeeded")));
  expect(
    await page.evaluate(
      () => (window as unknown as { __qiblaHarness: { permissionCalls: number } }).__qiblaHarness.permissionCalls,
    ),
  ).toBe(0);
  await page.screenshot({
    path: "output/playwright/milestone-1-home-qibla/milestone-1-ar-permission-required.png",
  });

  await captureMini(page, "ar-permission");
  // Explicit user gesture calls requestPermission once; rapid duplicate tap while pending does not repeat.
  await control.click();
  await control.click({ force: true });
  expect(
    await page.evaluate(
      () => (window as unknown as { __qiblaHarness: { permissionCalls: number } }).__qiblaHarness.permissionCalls,
    ),
  ).toBe(1);

  // Denying switches to unavailable state, which opens the full Qiblah page for static fallback.
  await page.evaluate(() => {
    (window as unknown as { __resolvePermission?: (v: string) => void }).__resolvePermission?.("denied");
  });
  await expect(control).toHaveAttribute("data-qibla-state", "unavailable");
  await captureMini(page, "ar-denied");
  await control.click();
  await expect(page).toHaveURL(/#\/qibla$/);
});

test("Home Qiblah responsive matrix: 320px at 200% text with long city, 768px tablet, 1440px desktop, high-contrast", async ({
  page,
}) => {
  await installCompassHarness(page);

  await page.setViewportSize({ width: 320, height: 700 });
  await openHomeWithSettings(page, "ar", {
    location: {
      ...CAIRO,
      cityName: "السادس من أكتوبر",
    },
  });
  const bearing = getQiblaBearing(CAIRO.latitude, CAIRO.longitude);
  const declination = getMagneticDeclination(CAIRO.latitude, CAIRO.longitude, new Date("2026-10-14T00:00:00Z"), 0) ?? 0;
  await emitCompass(page, normalizeDegrees(bearing - declination - 30), 4);

  await page.locator("html").evaluate((el) => {
    el.style.fontSize = "200%";
  });
  const control = page.getByTestId("home-qibla-control");
  await control.scrollIntoViewIfNeeded();
  await emitCompass(page, normalizeDegrees(bearing - declination - 30), 4);
  await expect(control).toHaveAttribute("data-qibla-state", "live");
  const box320 = await control.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return {
      width: r.width,
      height: r.height,
      scrollOverflow: el.scrollWidth - el.clientWidth,
      docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  expect(box320.width).toBeGreaterThanOrEqual(44);
  expect(box320.height).toBeGreaterThanOrEqual(44);
  expect(box320.scrollOverflow).toBeLessThanOrEqual(1);
  expect(box320.docOverflow).toBeLessThanOrEqual(1);
  await page.screenshot({
    path: "output/playwright/milestone-1-home-qibla/milestone-1-ar-320-200pct-reflow.png",
  });
  await page.locator("html").evaluate((el) => {
    el.style.fontSize = "";
  });

  // Tablet 768px shows live compact Qiblah automatically beside city.
  await page.setViewportSize({ width: 768, height: 1024 });
  await control.scrollIntoViewIfNeeded();
  await emitCompass(page, normalizeDegrees(bearing - declination - 30), 4);
  await expect(control).toHaveAttribute("data-qibla-state", "live");
  await page.screenshot({
    path: "output/playwright/milestone-1-home-qibla/milestone-1-ar-tablet-768.png",
  });

  // High Contrast mode keeps distinct crisp contrast.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("html").evaluate((el) => el.classList.add("high-contrast"));
  await control.scrollIntoViewIfNeeded();
  await emitCompass(page, normalizeDegrees(bearing - declination - 30), 4);
  await expect(control).toHaveAttribute("data-qibla-state", "live");
  await page.screenshot({
    path: "output/playwright/milestone-1-home-qibla/milestone-1-ar-high-contrast.png",
  });

  // Desktop 1440px preserves existing rule: no Home Qiblah shortcut added.
  await page.locator("html").evaluate((el) => el.classList.remove("high-contrast"));
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(control).toHaveCount(0);
  await expect(page.getByTestId("home-tool-qibla")).toHaveCount(0);
  await expect(page.getByTestId("home-tool-masbaha")).toBeVisible();
  await page.screenshot({
    path: "output/playwright/milestone-1-home-qibla/milestone-1-ar-desktop-1440.png",
  });
});

for (const language of ["ar", "en"] as const) {
  test("Home Qiblah return and Masbaha count recovery in " + language + " @cross-browser", async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await installCompassHarness(page, { requirePermission: "denied" });
    await openHomeWithSettings(page, language);
    const qibla = page.getByTestId("home-qibla-control");
    await expect(qibla).toHaveAttribute("data-qibla-state", "permissionRequired");
    await qibla.click();
    await expect(qibla).toHaveAttribute("data-qibla-state", "unavailable");
    await qibla.click();
    await expect(page).toHaveURL(/qibla/);
    await expect(page.locator(".qibla-dial")).toBeVisible();
    await page.goBack();
    await expect(page.getByTestId("home-hero")).toBeVisible();
    const nav = page.getByTestId("nav-masbaha");
    await nav.click();
    await expect(page).toHaveURL(/#\/counter$/);
    const counter = page.getByTestId("custom-counter-surface");
    await counter.click();
    const counted = await counter.getAttribute("aria-label");
    await page.getByTestId("masbaha-reference-direct").click();
    await expect(page.getByTestId("custom-counter-reference-sheet")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("masbaha-reference-direct")).toBeFocused();
    await page.getByTestId("masbaha-share-direct").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("masbaha-share-direct")).toBeFocused();
    await page.getByTestId("masbaha-reset-direct").click();
    await page.getByRole("button", { name: t(language, "common.cancel"), exact: true }).click();
    await expect(page.getByTestId("masbaha-reset-direct")).toBeFocused();
    await expect(counter).toHaveAttribute("aria-label", counted!);
    await page.goBack();
    await expect(page.getByTestId("home-hero")).toBeVisible();
    await nav.click();
    await expect(counter).toHaveAttribute("aria-label", counted!);
    await page.screenshot({ path: info.outputPath("phase3-" + language + "-phone.png") });
    await page.getByTestId("masbaha-reset-direct").click();
    await page.getByRole("button", { name: t(language, "counter.resetToZero"), exact: true }).click();
    await expect(page.getByTestId("counter-zikr-filter")).toBeFocused();
    await expect(page.getByTestId("masbaha-reset-direct")).toBeDisabled();
  });
}

test("Arabic Home utilities stay reachable with enlarged text and a playing dock @cross-browser", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await installStableLayoutAudio(page);
  await installCompassHarness(page);
  await openHomeWithSettings(page, "ar");
  await page.goto("/#/azkar/morning/1");
  await page.getByTestId("reader-audio-dock-button").click();
  const player = page.getByRole("region", { name: t("ar", "audioPlayer.region"), exact: true });
  await expect(player).toBeVisible();
  await page.evaluate(() => {
    location.hash = "#/home";
    document.documentElement.style.fontSize = "200%";
  });
  const qibla = page.getByTestId("home-qibla-control");
  await qibla.click();
  await expect(page).toHaveURL(/#\/qibla$/);
  await page.goBack();
  await page.getByTestId("nav-masbaha").click();
  await expect(player).toBeVisible();
  const counter = page.getByTestId("custom-counter-surface");
  await counter.click();
  const count = await counter.getAttribute("aria-label");
  await page.getByTestId("masbaha-reference-direct").click();
  await expect(page.getByTestId("custom-counter-reference-sheet")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(counter).toHaveAttribute("aria-label", count!);
});
