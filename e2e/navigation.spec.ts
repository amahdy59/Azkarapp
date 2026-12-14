import { clickReaderOption } from "./reader-options";
import { expect, test, type Page } from "@playwright/test";

async function enterAsEnglishGuest(page: Page) {
  await page.goto("/");
  await page.getByTestId("language-option-en").click();
  await page.getByTestId("confirm-language").click();
  await page.getByTestId("onboarding-get-started").click();
  await page.getByTestId("first-use-setup").getByTestId("modal-close-button").click();
}

async function enterAsReturningEnglishGuest(page: Page) {
  await page.clock.setFixedTime(new Date("2026-10-18T08:00:00+03:00"));
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en" } }));
  });
  await page.goto("/#/home");
  await expect(page).toHaveTitle("Azkar - wa-zaker");
}

test("@cross-browser Azkar tab opens the library and exposes search", async ({ page }) => {
  await enterAsEnglishGuest(page);

  await page.getByRole("link", { name: "Azkar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Azkar Library", exact: true })).toBeVisible();
  const filters = page.getByTestId("library-filter-disclosure");
  if (await filters.locator(".responsive-filter-trigger").isVisible()) {
    await expect(page.getByRole("textbox", { name: "Search azkar and duas", exact: true })).toBeHidden();
    await filters.locator(".responsive-filter-trigger").click();
  }
  await expect(page.getByRole("textbox", { name: "Search azkar and duas", exact: true })).toBeVisible();
  const filterSheet = page.getByTestId("library-filter-disclosure-sheet");
  if (await filterSheet.isVisible()) await filterSheet.getByTestId("modal-close-button").click();

  await page.getByTestId("category-card-morning").click();
  await expect(page.locator("h1", { hasText: "Morning Azkar" })).toBeVisible();
  await expect(page.getByText(/\d+ of \d+/).first()).toBeVisible();

  const back = page.getByRole("button", { name: "Back", exact: true });
  if (await back.isVisible()) await back.click();
  else await page.getByTestId("nav-azkar").click();
  await expect(page.getByRole("heading", { name: "Azkar Library", exact: true })).toBeVisible();
});

// Independent viewport flows do not share one nearly exhausted test deadline.
// Onboarding remains exercised by the library flow and dedicated onboarding specs.
for (const viewport of [
  { width: 320, height: 700 },
  { width: 834, height: 1112 },
]) {
  test(`@cross-browser navigation keeps Qibla and Masbaha reachable at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await enterAsReturningEnglishGuest(page);
    await expect(page.getByTestId("nav-settings")).toBeVisible();
    await expect(page.getByTestId("home-qibla-control")).toBeVisible();
    await expect(page.getByTestId("home-tool-qibla")).toHaveCount(0);
    await expect(page.getByTestId("home-tool-masbaha")).toBeVisible();

    const qibla = page.getByTestId("home-qibla-control");
    await qibla.scrollIntoViewIfNeeded();
    await expect(page.getByTestId("home-prayer-disclosure")).toHaveAttribute("aria-expanded", "true");
    // Scroll elevation preserves the explicit timing choice. Settle any finite
    // header feedback before testing the shortcut's pointer target in Firefox.
    await page.getByTestId("home-sticky-prayers").evaluate(async (node) => {
      await Promise.all(
        node
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === "running")
          .map((a) => a.finished.catch(() => undefined)),
      );
    });
    // Compact Qiblah is active automatically on Home; tapping opens the full Qiblah compass directly.
    await expect(qibla).not.toHaveAttribute("data-qibla-state", "initial");
    await qibla.click();
    await expect(page).toHaveURL(/#\/qibla$/);
    await expect(page.getByRole("heading", { name: "Qibla", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Qibla is 136° from north/ })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    if (viewport.width === 320) {
      await expect(page.getByRole("img", { name: /Visual direction to the Kaaba at 136 degrees/ })).toBeVisible();
      await expect(page.getByRole("button", { name: "Enable live compass" })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Stop live compass" })).toHaveCount(0);
      const qiblaSurface = page.locator(".app-screen-surface");
      await expect(qiblaSurface).toHaveCSS("overflow-y", "auto");
      await page.locator("html").evaluate((element) => {
        element.style.fontSize = "200%";
      });
      await expect
        .poll(() => qiblaSurface.evaluate((element) => element.scrollHeight > element.clientHeight))
        .toBe(true);
      await qiblaSurface.evaluate((element) => element.scrollTo({ top: element.scrollHeight }));
      expect(await qiblaSurface.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
      await page.getByRole("button", { name: "Details", exact: true }).click();
      await page.getByTestId("qibla-details").locator("summary").click();
      await expect(page.getByText(/Keep the device flat/)).toBeVisible();
      await page.getByTestId("qibla-details").getByTestId("modal-close-button").click();
      await page.locator("html").evaluate((element) => {
        element.style.fontSize = "";
      });
    }

    await page.getByTestId("nav-home").click();
    await page.getByTestId("home-tool-masbaha").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("home-prayer-disclosure")).toHaveAttribute("aria-expanded", "true");
    await page.getByTestId("home-sticky-prayers").evaluate(async (node) => {
      await Promise.all(
        node
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === "running")
          .map((a) => a.finished.catch(() => undefined)),
      );
    });
    await page.getByTestId("home-tool-masbaha").click();
    await expect(page).toHaveURL(/#\/counter$/);
    await expect(page.getByRole("heading", { name: "Masbaha", exact: true })).toBeVisible();
  });
}

test("@cross-browser navigation switches to wide utilities and opens Settings", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await enterAsReturningEnglishGuest(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".nav-sidebar")).toBeVisible();
  await page.getByTestId("nav-quran").click();
  await expect(page).toHaveURL(/#\/quran(?:[/?]|$)/);
  await expect(page).toHaveTitle("Mushaf - wa-zaker");
  await expect(page.getByRole("article", { name: "Page 1", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.locator(".nav-sidebar")).toBeVisible();
  await expect(page.getByTestId("nav-more")).toHaveCount(0);
  await expect(page.getByTestId("nav-qibla")).toBeVisible();
  await expect(page.getByTestId("nav-masbaha")).toBeVisible();
  await expect(page.getByTestId("nav-settings")).toBeVisible();
  await page.getByTestId("nav-settings").click();
  await expect(page).toHaveURL(/#\/settings$/);
  await expect(page).toHaveTitle("Settings - wa-zaker");
  if (testInfo.project.name.startsWith("desktop-")) {
    await page.goto("/#/qibla");
    await expect(page.getByRole("heading", { name: "Qibla", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Use the bearing on a larger screen" })).toBeVisible();
    await expect(page.getByText("Turn clockwise to 136°.")).toBeVisible();
  }
});

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser Qibla shortcuts follow phone/tablet layouts in ${language}`, async ({ page }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language } }));
    }, language);
    await page.goto("/#/home");

    for (const width of [834, 899, 900, 1199, 1200, 1440, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      const qibla = page.getByTestId("home-qibla-control");
      await expect(page.getByTestId("home-tool-qibla")).toHaveCount(0);
      if (width < 900) {
        await expect(qibla).toBeVisible();
      } else {
        await expect(qibla).toHaveCount(0);
      }
      await expect(page.getByTestId("nav-masbaha")).toBeVisible();
      if (width >= 576) await expect(page.getByTestId("nav-qibla")).toBeVisible();
      else await expect(page.getByTestId("nav-qibla")).toBeHidden();
      const masbaha = page.getByTestId("home-tool-masbaha");
      await expect(masbaha).toBeVisible();
      if (width >= 900) {
        const bounds = await masbaha.evaluate((element) => ({
          card: element.getBoundingClientRect().width,
          row: element.parentElement!.getBoundingClientRect().width,
        }));
        expect(Math.abs(bounds.card - bounds.row)).toBeLessThanOrEqual(1);
      }
      if (language === "ar" && (width === 834 || width === 1440)) {
        await masbaha.scrollIntoViewIfNeeded();
        await page.screenshot({ path: `output/playwright/qibla-shortcuts-${width}.png` });
      }
    }
  });
}

test("Qibla keeps the static bearing and explains Android sensor denial", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "DeviceOrientationEvent", {
      configurable: true,
      value: class extends Event {
        static async requestPermission() {
          return "denied";
        }
      },
    });
  });
  await enterAsEnglishGuest(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/qibla");

  await page.getByRole("button", { name: "Allow compass access" }).click();
  await expect(page.getByText("Sensor access blocked")).toBeVisible();
  await page.getByRole("button", { name: "Details", exact: true }).click();
  await expect(page.getByText(/Settings → Site settings → Motion sensors/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Enable live compass" })).toHaveCount(0);
  await expect(page.getByText("Static view — does not track your phone")).toBeVisible();
  await expect(page.getByTestId("qibla-arrow")).toHaveAttribute("transform", /^rotate\(136\./);
});

test("hash routes restore lazy collections, reject invalid positions, and preserve PWA shortcuts", async ({ page }) => {
  await enterAsEnglishGuest(page);

  await page.goto("/#/azkar/comprehensive-duas");
  await expect(page.getByRole("heading", { name: "Comprehensive Duas", exact: true })).toBeVisible();
  await expect(page).toHaveURL(/#\/azkar\/comprehensive-duas$/);

  await page.goto("/#/azkar/morning/9999");
  await expect(page).toHaveURL(/#\/azkar\/morning$/);
  await expect(page.getByRole("heading", { name: "Morning Azkar", exact: true })).toBeVisible();

  await page.goto("/?category=evening");
  await expect(page.getByRole("heading", { name: "Evening Azkar", exact: true })).toBeVisible();
  await expect(page).toHaveURL(/#\/azkar\/evening$/);
});

test("secondary app state is deep-linkable and browser Back restores Settings root", async ({ page }) => {
  await enterAsEnglishGuest(page);
  await page.setViewportSize({ width: 390, height: 844 });

  await page.getByTestId("nav-settings").click();
  await page.getByTestId("settings-sub-audio").click();
  await expect(page).toHaveURL(/#\/settings\/audio$/);
  await expect(page.getByRole("heading", { name: "Audio & recitations", exact: true })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/#\/settings$/);
  await expect(page.getByTestId("settings-sub-audio")).toBeVisible();

  await page.goto("/#/progress/month");
  const dates = page.getByTestId("progress-filters-toggle");
  await expect(dates).toHaveAttribute("data-progress-value", "month");
  await dates.click();
  await expect(
    page.getByRole("group", { name: "Date range", exact: true }).getByRole("button", { name: "Month", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(dates).toBeFocused();

  await page.goto("/#/azkar/saved");
  await expect(page.getByText("Nothing saved yet", { exact: true })).toBeVisible();
});

test("saved zikr is visible from the first-class Saved library tab", async ({ page }) => {
  await enterAsEnglishGuest(page);

  // Enter a fixed collection directly: the Home CTA intentionally changes to
  // Comprehensive Duas during the last third of the night.
  await page.getByRole("link", { name: "Azkar", exact: true }).click();
  await page.getByTestId("category-card-morning").click();
  await expect(page.getByTestId("reader-screen")).toBeVisible();

  // Save lives in the reader's overflow menu on every tier: the header carries
  // at most two actions, Benefit and the menu.
  await page.getByRole("button", { name: "Reader options", exact: true }).click();
  await clickReaderOption(page, "Save zikr");
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page.getByRole("link", { name: "Azkar", exact: true }).click();
  await page.getByTestId("library-section-saved").click();

  await expect(page).toHaveURL(/#\/azkar\/saved$/);

  await expect(page.getByRole("heading", { name: "Saved remembrance", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Azkar:/ }).first()).toBeVisible();
});

test("Continue Azkar resumes at the first incomplete zikr", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2024-01-01T12:00:00Z"));
  await page.addInitScript(() => {
    window.localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    window.localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: {
          language: "en",
          themeMode: "midnight",
          progressDayStartHour: 4,
          routineModes: { morning: "core", evening: "core", before_sleep: "core" },
        },
        profile: { displayName: "Guest", lastPhoneNumber: "", isGuest: true },
        completed: {
          morning: ["m-hm-77m", "m-hm-78m", "m-hm-75"],
          evening: ["e-hm-77e", "e-hm-78e", "e-hm-75"],
          before_sleep: ["s-hm-100", "s-hm-101", "s-hm-99-ikhlas"],
        },
        sessions: [],
        dailyCompletions: [],
        savedZikrIds: [],
      }),
    );
  });

  await page.goto("/");
  await expect(page.getByTestId("home-primary-cta")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId("home-primary-cta")).toContainText("Continue");
  await page.getByTestId("home-primary-cta").click();

  await expect(page.getByTestId("reader-screen")).toHaveAttribute("data-zikr-index", "3");
});

test("collection keeps canonical order and reset stays inside the app canvas", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2024-01-01T12:00:00Z"));
  await page.addInitScript(() => {
    window.localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    window.localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: {
          language: "en",
          themeMode: "midnight",
          progressDayStartHour: 4,
          routineModes: { morning: "complete", evening: "core", before_sleep: "core" },
        },
        profile: { displayName: "Guest", lastPhoneNumber: "", isGuest: true },
        completed: {
          morning: ["m-hm-77m", "m-hm-78m", "m-hm-75"],
          evening: [],
          before_sleep: [],
        },
        sessions: [],
        dailyCompletions: [],
        savedZikrIds: [],
      }),
    );
  });

  await page.goto("/");
  await expect(page.getByTestId("home-primary-cta")).toBeVisible({ timeout: 15_000 });
  await page.getByTestId("home-primary-cta").click();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page.getByRole("link", { name: "Azkar", exact: true }).click();
  await page.getByTestId("category-card-morning").click();

  await expect(page.getByTestId("reader-screen")).toBeVisible();
  await page.goto("./#/azkar/morning");
  await expect(page.getByTestId("category-overview")).toBeVisible();
  await expect(page.getByText("Collection introduction", { exact: true })).toBeVisible();
  await expect(
    page.getByText(
      "All praise is due to Allah alone, and prayers and peace be upon the one after whom there is no Prophet.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Begin", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Qur’anic protection", exact: true })).toBeVisible();
  await expect(page.locator('[data-ritual-group="three_quls"]')).toHaveCount(1);
  await expect(page.getByTestId("routine-mode-filter")).toHaveAccessibleName("Routine length: Complete");

  await page.getByRole("button", { name: "Reset this collection", exact: true }).click();

  const shellBox = await page.locator(".app-shell").boundingBox();
  const dialogBox = await page.getByRole("alertdialog").boundingBox();
  expect(shellBox).not.toBeNull();
  expect(dialogBox).not.toBeNull();
  expect(dialogBox!.x).toBeGreaterThanOrEqual(shellBox!.x);
  expect(dialogBox!.x + dialogBox!.width).toBeLessThanOrEqual(shellBox!.x + shellBox!.width);

  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.getByText("0 of 24", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reset this collection", exact: true })).toHaveCount(0);
});
