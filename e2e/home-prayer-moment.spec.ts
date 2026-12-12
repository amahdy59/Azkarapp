import { openPrayerDialog, closePrayerDialog } from "./helpers/home-overview";
import { expect, test, type Page } from "@playwright/test";

/**
 * Home carries the whole prayer card while a prayer is live, and only then.
 *
 * The point of the card is that recording a prayer happening right now costs
 * no navigation. The point of "only then" is that the `now` phase runs until
 * the next adhan — Fajr is `now` until Dhuhr — so a card keyed on the phase
 * alone would sit on Home all day.
 */
async function openHomeAt(
  page: Page,
  isoTime: string,
  language: "ar" | "en" = "en",
  calendarType: "hijri" | "gregorian" = "hijri",
  hijriDateOffset = 0,
  open = true,
) {
  // Append +03:00 to ensure the time evaluates correctly relative to Africa/Cairo (the playwright timezoneId).
  await page.clock.setFixedTime(new Date(`${isoTime}+03:00`));
  await page.addInitScript(
    ({ selectedLanguage, calendar, offset }) => {
      window.localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      window.localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: selectedLanguage,
            themeMode: "midnight",
            calendarType: calendar,
            hijriDateOffset: offset,
          },
          profile: { displayName: "Guest", lastPhoneNumber: "", isGuest: true },
          completed: { morning: [], evening: [], before_sleep: [] },
          sessions: [],
        }),
      );
    },
    { selectedLanguage: language, calendar: calendarType, offset: hijriDateOffset },
  );
  await page.goto("/");
  await expect(page.getByRole("navigation").first()).toBeVisible({ timeout: 15000 });
  if (open) await openPrayerDialog(page, "dhuhr");
}

for (const language of ["ar", "en"] as const) {
  for (const calendar of ["hijri", "gregorian"] as const) {
    test(`prayer record respects ${calendar} calendar in ${language} @cross-browser`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await openHomeAt(page, "2026-09-05T13:20:00", language, calendar, 1);
      const record = page.getByTestId("prayer-record-date");
      await expect(record).toHaveAttribute("datetime", "2026-09-05");
      // The header and checklist name the same civil day using one preference.
      const headerDate = await page.getByTestId("home-header-content").locator("time").innerText();
      await expect(record).toContainText(headerDate);
      const recordText = await record.innerText();
      expect(recordText).toContain(
        calendar === "hijri" ? (language === "ar" ? "هـ" : "AH") : language === "ar" ? "م" : "AD",
      );
      const label = recordText.replace(language === "ar" ? "تسجيل يوم " : "Record for ", "");
      await expect(page.getByTestId("home-header-content").locator("time")).toHaveText(label);
      await page.screenshot({ path: testInfo.outputPath(`${language}-${calendar}-date.png`), fullPage: true });
    });
  }
}

test("the prayer card is on Home inside the window, and gone outside it", async ({ page }) => {
  await openHomeAt(page, "2026-09-05T13:20:00");
  const card = page.getByTestId("home-prayer-moment");
  await expect(card).toBeVisible();
  await expect(card.locator(".prayer-tracking-body")).toHaveAttribute("data-prayer", "dhuhr");

  // Its parts are the prayer screen's, not a second copy of them.
  await expect(card.getByTestId("prayer-moment-status")).toHaveCount(0);
  await expect(card.getByTestId("prayer-action-location")).toBeVisible();

  const strip = page.getByTestId("home-prayer-strip");
  await expect(strip).toBeVisible();
  expect(
    await strip.evaluate((element) => {
      const contextElement = document.querySelector('[data-testid="home-prayer-moment"]');
      return Boolean(
        contextElement && element.compareDocumentPosition(contextElement) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    }),
  ).toBe(true);
  await expect(card).not.toHaveClass(/hero-glass/);
  await expect(card.locator(".hero-glass")).toHaveCount(0);
  await expect(card).toHaveAttribute("data-dropdown-surface", "");
});

test("recording the prayer as congregational works without leaving Home", async ({ page }) => {
  /* This pressed one of two places, mosque or home. Recording "at home"
     changed no outcome — the palm and the day's path both count congregation —
     so the question is now the one that matters, asked once. */
  await openHomeAt(page, "2026-09-05T13:20:00");
  const card = page.getByTestId("home-prayer-moment");
  const mosque = card.getByTestId("prayer-action-location").locator("input[type=checkbox]");
  await expect(mosque).not.toBeChecked();

  await mosque.check();

  await expect(mosque).toBeChecked();
  const adhkar = card.getByTestId("prayer-action-dhuhr-adhkar").locator('input[type="checkbox"]');
  await adhkar.check();
  await expect(mosque).toBeChecked();
  await expect(adhkar).toBeChecked();
  await adhkar.uncheck();
  await expect(mosque).toBeChecked();
  await expect(card.getByTestId("prayer-location-home")).toHaveCount(0);
  // Offered on the spot, and no longer only once something has been recorded:
  // reading the adhkar was never something to earn.
  await expect(card.getByTestId("prayer-open-adhkar")).toBeVisible();
  await expect(page).toHaveURL(/\/?$/);

  // A recorded prayer confirms in place, then yields Home to its routine.
  await page.clock.setFixedTime(new Date("2026-09-05T13:26:00+03:00"));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(card).toBeVisible();
  await closePrayerDialog(page);
  await expect(card).toHaveCount(0);
});

test("time alone never opens the prayer tracking dialog", async ({ page }) => {
  await openHomeAt(page, "2026-09-05T13:40:00", "en", "hijri", 0, false);
  await expect(page.getByTestId("home-prayer-moment")).toHaveCount(0);
  await expect(page.getByTestId("home-prayer-strip")).toBeVisible();
});

test("a quiet stretch between prayers keeps Home to the compact five", async ({ page }) => {
  // Late evening: Isha is hours past and Fajr is not close.
  await openHomeAt(page, "2026-09-05T22:30:00", "en", "hijri", 0, false);
  await expect(page.getByTestId("home-prayer-moment")).toHaveCount(0);
});

test("each Home prayer expands its shared properties in the connected detail panel", async ({ page }) => {
  await openHomeAt(page, "2026-09-05T13:20:00");
  // The contextual prayer starts open. It can still be dismissed, then opened
  // again explicitly from the stable five-prayer strip.
  await closePrayerDialog(page);
  await expect(page.getByTestId("home-prayer-moment")).toHaveCount(0);
  await page.getByRole("button", { name: /Open Dhuhr/i }).click();

  await expect(page).toHaveURL(/\/?$/);
  const expanded = page.getByTestId("home-prayer-moment");
  await expect(expanded.locator(".prayer-tracking-body")).toHaveAttribute("data-prayer", "dhuhr");
  await expect(expanded.getByTestId("prayer-moment-status")).toHaveCount(0);
  await expect(expanded.getByTestId("prayer-action-location")).toBeVisible();

  const selected = page.getByTestId("prayer-card-dhuhr");
  await expect(selected.locator("button")).toHaveAttribute("aria-haspopup", "dialog");
  await expect(selected).toHaveAttribute("data-selected", "true");
});

test("the selected prayer card reflects selection in RTL visual order", async ({ page }) => {
  await openHomeAt(page, "2026-09-05T13:20:00", "ar");
  const fajrCard = page.getByTestId("prayer-card-fajr");
  await openPrayerDialog(page, "fajr");
  await expect(fajrCard).toHaveAttribute("data-selected", "true");
  await expect(fajrCard.locator("button")).toHaveAttribute("aria-haspopup", "dialog");
});

/**
 * Every control on the card owns the point a reader aims at.
 *
 * The rawatib card's evidence trigger used to sit in its footer, which on a
 * card that short is the card's own centre — so `elementFromPoint` in the
 * middle of the card returned the button rather than the checkbox that covers
 * the surface, and clicking the middle of the card did not tick it. The
 * keyboard checklist caught it, but only at hours when a prayer happened to be
 * live: Home's content varies with the clock, so the suite's verdict varied
 * with the hour it ran. This holds the case at every hour.
 */
test("each control on the card owns its own centre", async ({ page }) => {
  await openHomeAt(page, "2026-09-05T13:20:00");
  const card = page.getByTestId("home-prayer-moment");
  await expect(card).toBeVisible();

  const obscured = await card.evaluate((root) => {
    const controls = [...root.querySelectorAll<HTMLElement>("input, button, [role='radio']")].filter(
      (element) => element.getClientRects().length > 0,
    );
    return controls
      .map((element) => {
        // elementFromPoint reads viewport coordinates, so a control still below
        // the fold would be reported obscured however correct it is.
        element.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
        const rect = element.getBoundingClientRect();
        const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        const owned = Boolean(top && (element.contains(top) || top.contains(element)));
        return owned ? null : `${element.tagName}#${element.id || element.dataset.testid || "?"}`;
      })
      .filter(Boolean);
  });

  expect(obscured).toEqual([]);
});

/**
 * The English app reads its narrations in English.
 *
 * Everything else was already English — the zikr translation, the benefit, the
 * grading, the reference — while the narration itself stayed Arabic, so an
 * English reader met an Arabic paragraph under an English heading in the one
 * place the app quotes its evidence.
 */
test("the virtue is in English for an English reader, and marked as English", async ({ page }) => {
  await openHomeAt(page, "2026-09-05T13:20:00");
  const virtue = page.getByTestId("home-prayer-moment").getByTestId("prayer-moment-virtue");
  await expect(virtue).toBeVisible();

  const narration = virtue.locator("p[lang]").last();
  await expect(narration).toHaveAttribute("lang", "en");
  await expect(narration).toHaveAttribute("dir", "ltr");
  await expect(narration).toContainText(/congregation|prayers|mosque|Paradise/i);
});

test("tracking uses rounded-square checkbox focus and mirrors in RTL", async ({ page }) => {
  await openHomeAt(page, "2026-09-05T13:20:00", "ar");
  const row = page.getByTestId("prayer-action-location");
  const input = row.locator("input[type=checkbox]");
  const indicator = row.locator(".tracking-check");
  const shape = await indicator.evaluate((element) => ({
    radius: parseFloat(getComputedStyle(element).borderTopLeftRadius),
    width: element.getBoundingClientRect().width,
  }));
  expect(shape.radius).toBeGreaterThan(0);
  expect(shape.radius).toBeLessThan(shape.width / 2);
  const copy = row.locator("div").first();

  await input.click();
  expect(await input.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("none");
  await input.click();
  await expect(indicator).not.toHaveAttribute("data-checked");
  // The unchecked glow fades through a box-shadow transition, so a fixed
  // sleep races it under load: CI has observed both the full glow and a
  // mid-fade transparent value at 250ms. Poll until no visible shadow
  // remains instead of asserting one instant.
  await expect
    .poll(
      () =>
        indicator.evaluate((element) => {
          const shadow = getComputedStyle(element).boxShadow;
          if (shadow === "" || shadow === "none") return true;
          const colors = shadow.match(/rgba?\([^)]*\)/g) ?? [];
          return (
            colors.length > 0 && colors.every((color) => color === "rgba(0, 0, 0, 0)" || /,\s*0(\.0+)?\)$/.test(color))
          );
        }),
      { timeout: 5000 },
    )
    .toBe(true);

  await page.keyboard.press("Tab");
  await input.focus();
  expect(await input.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("none");
  // Same transition race in the other direction: the focus ring may not have
  // painted on the very first frame after focus.
  await expect
    .poll(
      () =>
        indicator.evaluate((element) => {
          const shadow = getComputedStyle(element).boxShadow;
          if (shadow === "" || shadow === "none") return false;
          const colors = shadow.match(/rgba?\([^)]*\)/g) ?? [];
          return colors.some((color) => color !== "rgba(0, 0, 0, 0)" && !/,\s*0(\.0+)?\)$/.test(color));
        }),
      { timeout: 5000 },
    )
    .toBe(true);

  const indicatorBox = await indicator.boundingBox();
  const copyBox = await copy.boundingBox();
  expect(indicatorBox).not.toBeNull();
  expect(copyBox).not.toBeNull();
  expect(indicatorBox!.x).toBeGreaterThan(copyBox!.x + copyBox!.width);

  await expect(page.getByTestId("prayer-actions-more-info")).toHaveCount(0);
  expect(indicatorBox!.width).toBeCloseTo(20, 0);
  expect(indicatorBox!.height).toBeCloseTo(20, 0);

  const indicatorCenterX = indicatorBox!.x + indicatorBox!.width / 2;
  const actions = page.getByTestId("prayer-actions-card");
  const headingBox = await page.locator(".prayer-tracking-header").boundingBox();
  const groupBox = (await actions.locator(".prayer-actions-checklist").boundingBox())!;
  const listBox = await actions.locator(".prayer-actions-list").boundingBox();
  const dateBox = (await actions.locator(".prayer-actions-context").boundingBox())!;
  expect(headingBox).not.toBeNull();
  expect(listBox).not.toBeNull();
  expect(indicatorCenterX).toBeGreaterThan(listBox!.x);
  expect(indicatorCenterX).toBeLessThan(listBox!.x + listBox!.width);
  // Desktop actions and reading have independent columns and a real gutter.
  const evidenceBox = (await actions.getByTestId("prayer-moment-virtue").boundingBox())!;
  // Concept A aligns the heading with the inset's outside edge, while the
  // checklist and recording date share its padded content measure.
  expect(headingBox!.y + headingBox!.height).toBeLessThanOrEqual(groupBox.y);
  expect(headingBox!.width).toBeGreaterThan(groupBox.width);
  expect(listBox!.x).toBeGreaterThan(groupBox.x);
  expect(listBox!.x + listBox!.width).toBeLessThan(groupBox.x + groupBox.width);
  expect(dateBox.x).toBeCloseTo(listBox!.x, 0);
  expect(dateBox.width).toBeCloseTo(listBox!.width, 0);
  expect(evidenceBox.x + evidenceBox.width).toBeLessThan(listBox!.x);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByTestId("prayer-actions-more-info")).toHaveCount(0);
  // Crossing the compact breakpoint replaces the desktop dialog with a new drawer.
  const drawer = page.getByTestId("home-prayer-moment").and(page.locator(".overlay-sheet"));
  const phoneRow = drawer.getByTestId("prayer-action-location");
  await expect(phoneRow).toBeVisible();
  const gap = await phoneRow.evaluate((label) => {
    const indicator = label.querySelector(".tracking-check")!;
    const copy = label.querySelector("div")!;
    return indicator.getBoundingClientRect().left - copy.getBoundingClientRect().right;
  });
  expect(gap).toBeGreaterThan(0);
  expect(gap).toBeCloseTo(12, 0);
  await expect(drawer.getByTestId("modal-close-button")).toBeInViewport();
});
