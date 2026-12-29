import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";
import { expect, test, type Page } from "@playwright/test";

async function assertPrayerMaterials(page: Page) {
  const surfaces = page.locator(
    ".home-prayer-overview-v2 .hero-glass.home-glass-surface, .home-prayer-utility-row .hero-glass.home-glass-surface, .home-prayer-interval.hero-glass",
  );
  const width = page.viewportSize()!.width;
  const morningSchedule = await page.getByTestId("home-morning-times").count();
  expect(morningSchedule).toBeLessThanOrEqual(1);
  await expect(surfaces).toHaveCount(
    (width < 768 ? 1 : 5) +
      (width >= 600 && width < 900 ? 1 : 0) +
      1 +
      morningSchedule +
      (width >= 900 ? 2 : width >= 600 ? 1 : 0),
  );
  for (const surface of await surfaces.all()) {
    await expect(surface).toHaveClass(/hero-glass/);
    if (await surface.evaluate((node) => node.classList.contains("home-prayer-location"))) {
      await expect(surface).toHaveCSS("background-color", width < 600 ? "rgba(0, 0, 0, 0)" : "rgba(15, 23, 42, 0.24)");
      await expect(surface).toHaveCSS("backdrop-filter", "none");
    } else {
      if (
        await surface.evaluate((node) =>
          node.matches('.home-prayer-tile[data-prayer-state="next"], .home-prayer-tile[data-selected]'),
        )
      )
        await expect(surface).toHaveCSS("background-color", /^color\(srgb .+ \/ 0\.12\)$/);
      else await expect(surface).toHaveCSS("background-color", "rgba(15, 23, 42, 0.24)");
      await expect(surface).toHaveCSS("backdrop-filter", "blur(22px) saturate(1.35)");
    }
  }
}

test.beforeEach(async ({ page }) => fixtureReminderCatalogue(page));
import AxeBuilder from "@axe-core/playwright";
import { getPrayerTimeline } from "../src/app/prayerTimeline";
import { DEFAULT_LOCATION } from "../src/app/content/prayerCalculation";

// Chromium's real host may request reduced transparency. Explicitly exercise
// both preference values instead of mistaking an opaque fallback for glass.
test.beforeEach(async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-transparency", value: "no-preference" }],
  });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", themeMode: "midnight", reduceMotion: true },
        profile: { isGuest: true },
      }),
    );
  });
});

test("next-prayer remaining time updates without live announcements or phone overflow", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-10-14T14:00:00+03:00") });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/#/home");
  const strip = page.getByTestId("home-prayer-strip");
  await expect(strip.locator('[data-density="summary"]')).toHaveCount(5);
  await expect(strip.getByRole("progressbar")).toHaveCount(0);
  const countdown = page.getByTestId("home-prayer-interval").locator("[data-prayer-countdown-line]");
  const first = await countdown.textContent();
  await page.clock.fastForward(60_000);
  await expect.poll(() => countdown.textContent()).not.toBe(first);
  expect(
    await countdown.evaluate((node) => Boolean(node.closest('[aria-live="polite"], [aria-live="assertive"]'))),
  ).toBe(false);
  await page.setViewportSize({ width: 320, height: 740 });
  await expect(strip.locator('[data-density="summary"]')).toHaveCount(5);
  expect(await strip.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
  const row = page.getByTestId("home-all-prayers-row");
  await row.evaluate((node) => {
    node.scrollLeft = 0;
  });
  const manualPosition = await row.evaluate((node) => node.scrollLeft);
  await page.clock.fastForward(60_000);
  expect(await row.evaluate((node) => node.scrollLeft)).toBe(manualPosition);
});

for (const width of [390, 1440]) {
  test(`prayer surface emphasis transfers calmly at ${width}px`, async ({ page }, testInfo) => {
    const boundary = getPrayerTimeline(new Date("2026-10-14T14:00:00+03:00"), DEFAULT_LOCATION).next.at;
    await page.clock.setFixedTime(new Date(boundary - 45 * 60_000));
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/#/home");
    const current = page.getByTestId("prayer-card-dhuhr");
    const next = page.getByTestId("prayer-card-asr");
    const elapsed = () =>
      page
        .getByTestId("home-prayer-status")
        .getByRole("progressbar")
        .evaluate((node) => Number(node.getAttribute("aria-valuenow")));
    await expect(current).toHaveAttribute("data-prayer-state", "current");
    const originalTextColors = await next
      .locator("h3, [data-prayer-time]")
      .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).color));
    let previousElapsed = -1;
    for (const minutes of [45, 15, 1]) {
      await page.clock.setFixedTime(new Date(boundary - minutes * 60_000));
      await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
      const fill = await elapsed();
      expect(fill).toBeGreaterThan(previousElapsed);
      expect(fill).toBeLessThan(100);
      previousElapsed = fill;
      // Near-adhan contextual opening remains independent of next-state color.
      const selected = page.locator('[data-density="summary"][data-selected]');
      expect(await selected.count()).toBeLessThanOrEqual(1);
      expect(
        await next
          .locator("h3, [data-prayer-time]")
          .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).color)),
      ).toEqual(originalTextColors);
      // Phones frost the shared rail once; wide tiles own their surfaces.
      await assertPrayerMaterials(page);
      for (const card of await page.locator('[data-density="summary"]').all()) {
        await expect(card).toHaveCSS("opacity", "1");
        await expect(card).toHaveCSS("filter", "none");
        await expect(card).toHaveCSS("backdrop-filter", width < 768 ? "none" : "blur(22px) saturate(1.35)");
      }
      const a11y = await new AxeBuilder({ page }).include('[data-testid="home-prayer-strip"]').analyze();
      expect(a11y.violations).toEqual([]);
      await page.screenshot({ path: testInfo.outputPath(`focus-${width}-${minutes}m.png`), scale: "css" });
    }
    await page.clock.setFixedTime(new Date(boundary));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(next).toHaveAttribute("data-prayer-state", "current");
    await expect.poll(elapsed).toBe(0);
    await expect(page.getByTestId("prayer-card-maghrib")).toHaveAttribute("data-prayer-state", "next");
    await expect(next.getByRole("progressbar")).toHaveCount(0);
    await expect(page.getByTestId("home-prayer-strip").getByRole("progressbar")).toHaveCount(0);
  });
}

for (const width of [390, 834, 1440]) {
  for (const [scene, date] of [
    ["morning", "2026-10-14T08:00:00+03:00"],
    ["evening", "2026-10-14T18:00:00+03:00"],
    ["sleep", "2026-10-14T23:00:00+03:00"],
    ["friday", "2026-10-16T13:30:00+03:00"],
    ["friday-morning", "2026-10-16T08:00:00+03:00"],
  ]) {
    test(`Home glass reveals ${scene} scenery at ${width}px`, async ({ page }, testInfo) => {
      await page.clock.setFixedTime(new Date(date!));
      await page.setViewportSize({ width, height: 1000 });
      await page.goto("/#/home");
      const sceneWindow = page.getByTestId("time-of-day-scene-window");
      const photo = sceneWindow.locator("img");
      await expect(photo).toHaveCSS("opacity", "1");
      await expect(photo).toHaveJSProperty("complete", true);
      await expect(photo).toHaveAttribute("src", new RegExp(`/${scene}/`));
      if (scene!.startsWith("friday")) {
        const noon = page.getByTestId("prayer-card-dhuhr");
        await expect(noon.getByRole("heading")).toHaveText("الجمعة");
        await expect(noon.getByRole("button")).toHaveAccessibleName("فتح صلاة الجمعة");
        if (scene === "friday-morning") {
          await expect(page.getByTestId("home-prayer-interval")).toContainText(/متبق/);
        }
      }
      const standard = page
        .getByTestId("prayer-tracker-cards")
        .locator('article[data-prayer-state="past"], article[data-prayer-state="upcoming"]')
        .first();
      await assertPrayerMaterials(page);
      const materialOwner = width < 768 ? page.getByTestId("home-all-prayers-row") : standard;
      await expect(materialOwner).toHaveCSS("backdrop-filter", "blur(22px) saturate(1.35)");
      await expect(standard).toHaveCSS("backdrop-filter", width < 768 ? "none" : "blur(22px) saturate(1.35)");
      const quietBorder = await materialOwner.evaluate((node) => getComputedStyle(node).borderTopColor);
      expect(quietBorder).not.toBe("rgba(0, 0, 0, 0)");
      await expect(standard).not.toHaveAttribute("data-selected");
      // Verify the whole Home material inventory, not just the prayer strip.
      const surfaces = page.locator(".home-photo-canvas .hero-glass.home-glass-surface");
      await expect(page.getByTestId("wird-category-card")).toHaveCount(4);
      for (const id of ["home-daily-evidence", "situational-shortcuts", "home-tool-masbaha"]) {
        await expect(page.getByTestId(id).first()).toHaveClass(/hero-glass/);
      }
      for (const surface of await surfaces.all()) {
        if (await surface.evaluate((node) => node.classList.contains("home-prayer-location"))) {
          await expect(surface).toHaveCSS("backdrop-filter", "none");
          continue;
        }
        if ((await surface.getAttribute("data-testid")) === "home-utility-header") {
          await expect(surface).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
          await expect(surface).toHaveCSS("background-image", "none");
          await expect(surface).toHaveCSS("backdrop-filter", "none");
          continue;
        }
        await expect(surface).toHaveCSS("backdrop-filter", "blur(22px) saturate(1.35)");
        const material = await surface.evaluate((node) => {
          const style = getComputedStyle(node);
          return { fill: style.backgroundColor, sheen: style.backgroundImage };
        });
        if (
          await surface.evaluate(
            (node) =>
              node.classList.contains("home-prayer-tile") &&
              (node.hasAttribute("data-selected") || node.getAttribute("data-prayer-state") === "next"),
          )
        ) {
          await expect(surface).toHaveCSS("background-color", /^color\(srgb .+ \/ 0\.12\)$/);
          continue;
        }
        expect(material.fill).toMatch(/^rgba\(/);
        const peak = Number(material.sheen.match(/rgba\([^)]*,\s*([\d.]+)\)/)?.[1]);
        expect(peak).toBeGreaterThanOrEqual(0.035);
        expect(peak).toBeLessThanOrEqual(0.07);
      }
      await expect(page.locator(".hero-glass .hero-glass")).toHaveCount(0);
      await expect(page.getByTestId("home-daily-evidence")).toHaveCSS("background-color", "rgba(15, 23, 42, 0.36)");
      const header = page.getByTestId("home-utility-header");
      await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(header).toHaveCSS("backdrop-filter", "none");
      await expect(header).toHaveCSS("border-top-width", "0px");
      await expect(header).toHaveCSS("border-bottom-width", "0px");
      await page.screenshot({ path: testInfo.outputPath(`${scene}-${width}.png`), scale: "css" });
      // Scroll-edge contrast changes without adding a second blurred layer.
      const region = page.locator('[role="region"]').filter({ has: header });
      await region.evaluate((node) => {
        node.scrollTop = 300;
      });
      await expect(header).toHaveAttribute("data-scrolled", "true");
      await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(header).toHaveCSS("backdrop-filter", "none");
      await expect(page.getByTestId("home-sticky-prayers")).toHaveCSS("backdrop-filter", "blur(32px) saturate(1.35)");
      await expect(header).toHaveCSS("border-bottom-width", "0px");
      if (scene === "evening" && (width === 390 || width === 1440)) {
        await page.screenshot({ path: testInfo.outputPath(`${scene}-${width}-scrolled.png`), scale: "css" });
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
      const axe = await new AxeBuilder({ page }).include("#main-content").analyze();
      expect(axe.violations).toEqual([]);
    });
  }
}

test("Home glass respects live system preference and high contrast without changing saved appearance", async ({
  page,
}) => {
  await page.goto("/#/home");
  const card = page.getByTestId("home-prayer-interval");
  await expect(card).toHaveCSS("background-color", "rgba(15, 23, 42, 0.24)");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
  });
  await expect(card).toHaveCSS("background-color", "rgb(2, 6, 23)");
  await expect(card).toHaveCSS("backdrop-filter", "none");
  await expect(card).toHaveCSS("box-shadow", "none");
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-transparency", value: "no-preference" }],
  });
  await expect(card).toHaveCSS("background-color", "rgba(15, 23, 42, 0.24)");
  await page.locator("html").evaluate((node) => node.classList.add("high-contrast"));
  await expect(card).toHaveCSS("background-color", "rgb(2, 6, 23)");
  await expect(card).toHaveCSS("backdrop-filter", "none");
  await expect(card).toHaveCSS("box-shadow", "none");
});

for (const width of [390, 1440]) {
  test(`every Home card family has glass at ${width}px`, async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-10-16T12:00:00+03:00"));
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/#/home");

    for (const testId of [
      "home-daily-evidence",
      "home-friday-card",
      "situational-shortcuts",
      ...(width < 900 ? ["home-qibla-control"] : []),
      "home-tool-masbaha",
    ]) {
      const card = page.getByTestId(testId).first();
      await expect(card).toBeAttached();
      expect(
        await card.evaluate(
          (node) =>
            node.matches(".hero-glass.home-glass-surface") ||
            Boolean(node.querySelector(".hero-glass.home-glass-surface")) ||
            Boolean(node.closest(".hero-glass.home-glass-surface")),
        ),
        `${testId} must use the shared Home material`,
      ).toBe(true);
    }
    await expect(page.getByTestId("wird-category-card")).toHaveCount(4);
    for (const card of await page.getByTestId("wird-category-card").all()) {
      await expect(card).toHaveClass(/hero-glass/);
      await expect(card).toHaveCSS("background-color", "rgba(15, 23, 42, 0.24)");
    }
    await assertPrayerMaterials(page);
    for (const prayer of await page.getByTestId("prayer-tracker-cards").locator("article").all()) {
      await expect(prayer).toHaveCSS("backdrop-filter", width < 768 ? "none" : "blur(22px) saturate(1.35)");
    }
    await page.getByTestId("prayer-card-fajr").locator("button").click();
    await expect(page.getByTestId("home-prayer-moment").locator(".hero-glass.home-glass-surface")).toHaveCount(0);
    await expect(page.getByTestId("home-prayer-moment")).toHaveAttribute("data-dropdown-surface", "");
  });
}

test("photo-enabled Wird tiles fill the card behind a readable gradient", async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", themeMode: "midnight", reduceMotion: true, homeWirdImages: true },
        profile: { isGuest: true },
      }),
    );
  });
  await page.goto("/#/home");
  await expect(page.getByTestId("wird-category-card")).toHaveCount(4);
  for (const card of await page.getByTestId("wird-category-card").all()) {
    await expect(card).toHaveAttribute("data-images", "true");
    await expect(card.locator(".home-wird-photo-image")).toHaveCount(1);
    await card.locator(".home-wird-photo-image").evaluate((node: HTMLImageElement) => node.decode());
    await expect(card.locator(".home-wird-caption")).toHaveCSS("backdrop-filter", "none");
    const geometry = await card.evaluate((node) => {
      const outer = node.getBoundingClientRect();
      const photo = node.querySelector("img")!.getBoundingClientRect();
      const caption = node.querySelector(".home-wird-caption")!.getBoundingClientRect();
      return { height: outer.height, photoHeight: photo.height, captionHeight: caption.height };
    });
    expect(Math.abs(geometry.height - geometry.photoHeight)).toBeLessThanOrEqual(2);
    expect(Math.abs(geometry.height - geometry.captionHeight)).toBeLessThanOrEqual(2);
    await expect(card.locator(".hero-glass .hero-glass")).toHaveCount(0);
  }
  await expect(page.getByTestId("thimar-progress-badge")).toContainText("٢٠");
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.getByTestId("today-garden-card").evaluate((node) => {
      (node as HTMLElement).style.scrollMarginTop = "80px";
      node.scrollIntoView({ block: "start" });
    });
    await page.screenshot({ path: testInfo.outputPath(`full-photo-wird-${width}.png`) });
  }
  expect((await new AxeBuilder({ page }).include('[data-testid="today-garden-card"]').analyze()).violations).toEqual(
    [],
  );
});

test("localized prayer accent edges preserve selection at phone and desktop widths", async ({ page }, testInfo) => {
  await page.clock.setFixedTime(new Date("2026-10-16T13:40:00+03:00"));
  await page.goto("/#/home");
  await page.getByTestId("prayer-card-dhuhr").locator("button").click();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 1000 });

    const selected = page.getByTestId("prayer-card-dhuhr");

    await expect(selected).toHaveAttribute("data-selected", "true");
    await expect(selected).toHaveCSS("outline-style", "none");
    expect(await selected.evaluate((node) => getComputedStyle(node).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
    const panel = page.getByTestId("home-prayer-moment");
    await expect(panel.locator(".prayer-tracking-body")).toHaveAttribute("data-prayer", "dhuhr");
    await expect(panel).toHaveAttribute("data-dropdown-surface", "");
    await expect(page.locator(".home-prayer-bridge")).toHaveCount(0);
    await page.screenshot({ path: testInfo.outputPath(`matching-edges-${width}.png`), scale: "css" });
  }
});

for (const themeMode of ["light", "dark", "midnight"]) {
  for (const language of ["ar", "en"]) {
    test(`all Home cards retain glass in ${themeMode}/${language} through responsive resizing`, async ({
      page,
    }, info) => {
      await page.clock.setFixedTime(new Date("2026-09-06T07:00:00+03:00"));
      await page.addInitScript(
        ({ themeMode, language }) => {
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: {
                themeMode,
                language,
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
        { themeMode, language },
      );
      await page.goto("/#/home");
      for (const width of [320, 390, 834, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await expect(page.getByTestId("home-morning-times")).toBeVisible();
        const surfaces = page.locator(".home-photo-canvas .hero-glass.home-glass-surface");
        // A breakpoint can replace the prayer summary while it is sampled.
        // Check every currently mounted surface in one DOM snapshot rather
        // than retaining nth-locators into a changing list.
        await expect
          .poll(() =>
            surfaces.evaluateAll((nodes) => {
              const styles = nodes
                .filter((node) => node.tagName !== "HEADER" && !node.classList.contains("home-prayer-location"))
                .map((node) => getComputedStyle(node));
              const headers = nodes.filter((node) => node.tagName === "HEADER").map((node) => getComputedStyle(node));
              return {
                completeInventory:
                  document.querySelectorAll('[data-testid="wird-category-card"].hero-glass.home-glass-surface')
                    .length === 4 &&
                  ["home-daily-evidence", "situational-shortcuts", "home-tool-masbaha"].every((id) =>
                    document.querySelector(`[data-testid="${id}"].hero-glass.home-glass-surface`),
                  ) &&
                  document.querySelectorAll(
                    ".home-prayer-interval.hero-glass, .home-prayer-overview-v2 .hero-glass.home-glass-surface, .home-prayer-utility-row .hero-glass.home-glass-surface",
                  ).length ===
                    (innerWidth < 768 ? 1 : 5) +
                      (innerWidth >= 600 && innerWidth < 900 ? 1 : 0) +
                      2 +
                      (innerWidth >= 900 ? 2 : innerWidth >= 600 ? 1 : 0),
                filters: [...new Set(styles.map((style) => style.backdropFilter))],
                nonTranslucent: nodes
                  .filter(
                    (node) =>
                      node.tagName !== "HEADER" &&
                      !node.classList.contains("home-prayer-location") &&
                      !/^(rgba\(|color\(srgb .+ \/ 0\.12\)$)/.test(getComputedStyle(node).backgroundColor),
                  )
                  .map((node) => ({
                    surface: node.getAttribute("data-testid") ?? node.className,
                    fill: getComputedStyle(node).backgroundColor,
                  })),
                restingHeader:
                  headers.length === 1 &&
                  headers.every(
                    (style) => style.backgroundColor === "rgba(0, 0, 0, 0)" && style.backdropFilter === "none",
                  ),
              };
            }),
          )
          .toEqual({
            completeInventory: true,
            filters: ["blur(22px) saturate(1.35)"],
            nonTranslucent: [],
            restingHeader: true,
          });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
        if (width === 390 || width === 1440) {
          await page.screenshot({
            path: `output/playwright/home-overview/${info.project.name}-${language}-${themeMode}-${width}-glass.png`,
            scale: "css",
          });
        }
      }
    });
  }
}
