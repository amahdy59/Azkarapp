import { expect, test, type Page } from "@playwright/test";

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

async function seedPrayerSettings(page: Page, language: "ar" | "en") {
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
}

for (const language of ["ar", "en"] as const) {
  test(`desktop uses one prayer row and retains the Classic phone default in ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await seedPrayerSettings(page, language);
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
  });

  test(`prayer strip choice survives reload in ${language} @cross-browser`, async ({ page }) => {
    await seedPrayerSettings(page, language);
    await page.setViewportSize({ width: 390, height: 844 });
    const strip = page.getByTestId("home-prayer-interval");
    await page.goto("/#/settings/appearance");
    await page.getByTestId("prayer-strip-refined").click();
    await page.goto("/#/home");
    await expect(strip).toHaveAttribute("data-prayer-strip-variant", "refined");
    await page.reload();
    await expect(strip).toHaveAttribute("data-prayer-strip-variant", "refined");
    await page.goto("/#/settings/appearance");
    await page.getByTestId("prayer-strip-classic").click();
    await page.goto("/#/home");
    await expect(strip).toHaveAttribute("data-prayer-strip-variant", "classic");
  });

  test(`prayer timetable order, card surfaces and visibility in ${language} @cross-browser`, async ({ page }) => {
    await seedPrayerSettings(page, language);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/home");
    const strip = page.getByTestId("home-prayer-interval");
    const prayerCards = page.getByTestId("home-all-prayers-row");
    await expect(prayerCards).toBeVisible();
    const timetableAbove = () =>
      prayerCards.evaluate((node) => {
        const summary = document.querySelector('[data-testid="home-prayer-interval"]')!;
        return Boolean(node.compareDocumentPosition(summary) & Node.DOCUMENT_POSITION_FOLLOWING);
      });
    expect(await timetableAbove()).toBe(false);
    await page.goto("/#/settings/appearance");
    const orderToggle = page.getByRole("switch", {
      name: language === "ar" ? "إظهار بطاقات الصلاة فوق العد التنازلي" : "Show prayer cards above the countdown",
    });
    await expect(orderToggle).not.toBeChecked();
    await orderToggle.click();
    await expect(orderToggle).toBeChecked();
    await page.goto("/#/home");
    await expect(prayerCards).toBeVisible();
    expect(await timetableAbove()).toBe(true);
    for (const width of [390, 670, 834, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(prayerCards).toHaveCSS("border-top-width", "0px");
      await expect(prayerCards).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(prayerCards.locator("article")).toHaveCount(5);
      await expect(prayerCards.locator("article").first()).toHaveCSS("border-top-width", "0px");
      await expect(prayerCards.locator('[data-prayer-state="next"]')).toHaveCSS("border-top-width", "0px");
      expect((await prayerCards.boundingBox())!.y).toBeLessThan((await strip.boundingBox())!.y);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect(prayerCards).toBeVisible();
    expect(await timetableAbove()).toBe(true);
    const disclosure = strip.getByTestId("home-prayer-disclosure");
    await disclosure.focus();
    await page.keyboard.press("Enter");
    await expect(disclosure).toHaveAttribute("aria-expanded", "false");
    await expect(disclosure).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(disclosure).toHaveAttribute("aria-expanded", "true");
    await page.goto("/#/settings/appearance");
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

test("glass timetable keeps an accent on the next prayer in compact and wide layouts @cross-browser", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-09-05T16:02:00+03:00"));
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", themeMode: "midnight", appMaterial: "glass", homeMaterial: "glass" },
        profile: { isGuest: true },
      }),
    );
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/home");
  const row = page.getByTestId("home-all-prayers-row");
  for (const width of [390, 834, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(row).toHaveCSS("border-top-width", "0px");
    const next = row.locator('[data-prayer-state="next"]');
    await expect(next).toHaveClass(/hero-glass/);
    await expect(next).toHaveCSS("border-top-width", "0px");
    await expect(row.locator('[data-prayer-state="upcoming"]').first()).toHaveCSS("border-top-width", "0px");
    const colors = await row.evaluate((node) => {
      const next = node.querySelector('[data-prayer-state="next"]')!;
      const ordinary = node.querySelector('[data-prayer-state="upcoming"]')!;
      return [getComputedStyle(next).backgroundColor, getComputedStyle(ordinary).backgroundColor];
    });
    expect(colors[0]).not.toBe(colors[1]);
  }
});

test("last-third countdown stays compact and only appears inside the two-hour window @cross-browser", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-10-14T00:00:00+03:00"));
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "ar", themeMode: "midnight" }, profile: { isGuest: true } }),
    );
  });
  await page.setViewportSize({ width: 834, height: 700 });
  await page.goto("/#/home");
  const summary = page.getByTestId("home-prayer-interval");
  await expect(summary).toHaveAttribute("data-supporting-moment", "true");
  await expect(summary.locator(".home-prayer-summary-name")).toHaveText("الثلث الأخير");
  await expect(summary.locator(".home-prayer-summary-icon-frame")).toHaveCSS("display", "none");
  expect(await summary.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
});
