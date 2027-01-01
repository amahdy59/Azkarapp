import AxeBuilder from "@axe-core/playwright";
import { writeFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";

async function openHome(page: Page, language: "ar" | "en", material: "glass" | "solid") {
  await fixtureReminderCatalogue(page);
  await page.clock.setFixedTime(new Date("2026-12-07T13:00:00+02:00"));
  await page.addInitScript(
    ({ language, material }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            themeMode: material === "glass" ? "midnight" : "light",
            homeMaterial: material,
            appMaterial: material,
            reduceMotion: true,
            location: {
              latitude: 30.0444,
              longitude: 31.2357,
              cityName: "القاهرة",
              countryCode: "EG",
              calculationMethod: 5,
              timeZone: "Africa/Cairo",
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
  await expect(page.getByTestId("home-prayer-header-row")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

for (const language of ["ar", "en"] as const) {
  for (const width of [390, 834, 1440, 600]) {
    test(`aligned location ${language} ${width}px @cross-browser`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 1000 });
      await openHome(page, language, language === "ar" ? "glass" : "solid");
      await expect(page.getByTestId("home-location")).toHaveCount(1);
      if (width >= 600) {
        await expect(page.locator(".home-location-label")).toHaveCount(0);
        if (language === "ar") {
          const surfaces = await page
            .locator(".home-prayer-interval, .home-location-change, .home-location-times")
            .evaluateAll((nodes) =>
              nodes.map((node) => {
                const style = getComputedStyle(node);
                return {
                  background: style.backgroundColor,
                  texture: style.backgroundImage,
                  border: style.borderColor,
                  shadow: style.boxShadow,
                };
              }),
            );
          expect(surfaces).toHaveLength(3);
          expect(surfaces[0]!.texture).toContain("paper-grain");
          expect(surfaces[1]).toEqual(surfaces[0]);
          expect(surfaces[2]).toEqual(surfaces[0]);
        }
        const controls = await page.locator(".home-location-row").evaluate((node) => {
          const change = node.querySelector(".home-location-change")!.getBoundingClientRect();
          const detect = node.querySelector(".home-location-times")!.getBoundingClientRect();
          return {
            gap: Math.max(change.left, detect.left) - Math.min(change.right, detect.right),
            detectWidth: detect.width,
            detectHeight: detect.height,
            heightDifference: Math.abs(detect.height - change.height),
            topDifference: Math.abs(detect.top - change.top),
            overflow: node.scrollWidth - node.clientWidth,
          };
        });
        expect(controls.gap).toBeGreaterThanOrEqual(7);
        expect(controls.detectWidth).toBeGreaterThanOrEqual(width >= 900 ? 72 : 58);
        expect(controls.detectHeight).toBeGreaterThanOrEqual(72);
        expect(controls.heightDifference).toBeLessThanOrEqual(1);
        expect(controls.topDifference).toBeLessThanOrEqual(1);
        expect(controls.overflow).toBeLessThanOrEqual(1);
        const iconSizes = await page
          .locator(".home-location-pin, .home-location-times > svg")
          .evaluateAll((icons) => icons.map((icon) => icon.getBoundingClientRect().width));
        expect(iconSizes).toEqual(width >= 900 ? [28, 24] : [24, 22]);
        const calendar = page.getByTestId("home-prayer-timetable-top-trigger");
        await expect(page.getByTestId("home-prayer-timetable-trigger")).toHaveCount(0);
        await calendar.focus();
        await calendar.press("Enter");
        await expect(page.getByTestId("prayer-timetable-sheet")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(calendar).toBeFocused();
      } else {
        await expect(page.locator(".home-location-label")).toBeHidden();
      }
      const layout = await page.evaluate(() => {
        const location = document.querySelector(".home-prayer-location")!.getBoundingClientRect();
        const status = document.querySelector('[data-testid="home-prayer-interval"]')!.getBoundingClientRect();
        const cards = document.querySelector('[data-testid="home-all-prayers-row"]')!.getBoundingClientRect();
        const timetable = (document.querySelector(".home-prayer-overview-v2[data-grouped] .home-prayer-grid") ??
          document.querySelector(".home-prayer-tile"))!.getBoundingClientRect();
        const context = document.querySelector('[data-testid="home-context-grid"]')!.getBoundingClientRect();
        const strip = document.querySelector('[data-testid="home-prayer-strip"]')!.getBoundingClientRect();
        const tiles = [...document.querySelectorAll(".home-prayer-tile")]
          .map((el) => el.getBoundingClientRect())
          .sort((a, b) => a.left - b.left);
        const group = document.querySelector('[data-testid="home-prayer-header-row"]')!.getBoundingClientRect();
        return {
          location: {
            x: location.x,
            top: location.top,
            bottom: location.bottom,
            width: location.width,
            height: location.height,
          },
          status: { x: status.x, top: status.top, bottom: status.bottom, width: status.width, height: status.height },
          cards: { x: cards.x, top: cards.top, bottom: cards.bottom, width: cards.width },
          group: { x: group.x, width: group.width },
          aboveGap: timetable.top - status.bottom,
          belowGap: context.top - strip.bottom,
          tileGaps: tiles.slice(1).map((tile, i) => tile.left - tiles[i]!.right),
          gap: Math.max(location.left, status.left) - Math.min(location.right, status.right),
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect(layout.overflow).toBeLessThanOrEqual(1);
      if (width >= 600) {
        expect(layout.aboveGap).toBeCloseTo(16, 0);
        expect(layout.belowGap).toBeCloseTo(16, 0);
        if (width >= 768) for (const gap of layout.tileGaps) expect(gap).toBeCloseTo(12, 0);
        expect(layout.location.top).toBeCloseTo(layout.status.top, 0);
        expect(layout.location.height).toBeCloseTo(layout.status.height, 0);
        expect(layout.gap).toBeCloseTo(12, 0);
        expect(layout.location.width).toBeLessThan(layout.status.width);
        expect(layout.location.bottom).toBeLessThanOrEqual(layout.cards.top);
        expect(layout.group.x).toBeCloseTo(layout.cards.x, 0);
        expect(layout.group.width).toBeCloseTo(layout.cards.width, 0);
        expect(language === "ar" ? layout.location.x < layout.status.x : layout.location.x > layout.status.x).toBe(
          true,
        );
      } else {
        expect(layout.location.top).toBeGreaterThanOrEqual(layout.status.top);
        expect(layout.location.bottom).toBeLessThanOrEqual(layout.status.bottom);
        await expect(page.getByTestId("home-prayer-interval")).toContainText(language === "ar" ? "القاهرة" : "Cairo");
        await expect(page.locator(".home-location-caption")).toHaveText(language === "ar" ? "القاهرة" : "Cairo");
      }
      await expect(page.locator(".home-prayer-location").getByRole("progressbar")).toHaveCount(0);
      await expect(page.getByTestId("home-prayer-interval").getByRole("progressbar")).toHaveCount(1);
      await expect(page.getByTestId("home-qibla-control")).toHaveCount(width < 900 ? 1 : 0);
      if (width === 834) {
        const compass = page.getByTestId("home-qibla-control");
        await expect(compass).toHaveAttribute("data-inline", "true");
        const glyph = compass.locator(".home-qibla-glyph > svg");
        await expect(glyph).toBeVisible();
        const state = await compass.getAttribute("data-qibla-state");
        if (state === "unavailable" || state === "permissionRequired" || state === "uncertain") {
          await expect(compass.getByTestId("home-qibla-kaaba-mark")).toBeVisible();
          await expect(compass.getByTestId("home-qibla-mini-needle")).toHaveCount(0);
        } else {
          await expect(compass.getByTestId("home-qibla-mini-dial")).toBeVisible();
        }
        await expect(compass.locator(".home-qibla-inline-status")).toHaveCount(0);
        await expect(compass.locator(".home-qibla-copy")).toHaveClass(/sr-only/);
        await expect(compass).toHaveAccessibleName(/Qibla|القبلة/);
        const dialBox = await compass.locator(".home-qibla-glyph > svg").boundingBox();
        expect(dialBox?.width).toBe(48);
        await compass.focus();
        await expect(page.getByRole("tooltip")).toBeVisible();
        await compass.press("Escape");
      }
      if (width === 390) {
        expect(Math.round(layout.belowGap * 64) / 64).toBeGreaterThanOrEqual(12);
        const city = page.locator(".home-location-caption");
        expect(await city.evaluate((node) => parseFloat(getComputedStyle(node).fontSize))).toBeLessThanOrEqual(14);
      }
      const badges = await page.locator(".home-prayer-status-badge").evaluateAll((nodes) =>
        nodes.map((node) => {
          const badge = node.getBoundingClientRect();
          const card = node.closest(".home-prayer-tile")!.getBoundingClientRect();
          return {
            centerOffset: Math.abs(badge.left + badge.width / 2 - card.left - card.width / 2),
            straddlesTop: badge.top < card.top && badge.bottom > card.top,
            passive: node.getAttribute("aria-hidden") === "true" && getComputedStyle(node).pointerEvents === "none",
          };
        }),
      );
      await expect(page.locator('.home-prayer-status-badge[data-status="next"]')).toHaveCount(0);
      for (const badge of badges) {
        expect(badge.straddlesTop).toBe(true);
        expect(badge.passive).toBe(true);
        if (width >= 768) expect(badge.centerOffset).toBeLessThanOrEqual(1);
        else expect(badge.centerOffset).toBeGreaterThan(1);
      }
      const frame = page.locator(".home-prayer-summary-icon-frame");
      if (width <= 600) await expect(frame).toBeHidden();
      else {
        await expect(frame).toBeVisible();
        expect(
          await frame.evaluate((node) => {
            const frame = node.getBoundingClientRect();
            const icon = node.querySelector("svg")!.getBoundingClientRect();
            return Math.max(
              Math.abs(frame.width - frame.height),
              Math.abs(frame.x + frame.width / 2 - icon.x - icon.width / 2),
              Math.abs(frame.y + frame.height / 2 - icon.y - icon.height / 2),
            );
          }),
        ).toBeLessThanOrEqual(1);
      }
      await page.screenshot({
        path: `output/playwright/home-aligned-location/${info.project.name}-${language}-${width}.png`,
        scale: "css",
      });
      // Relative geometry records the unchanged timetable independently of header height.
      const timetableGeometry = await page.locator(".home-prayer-tile").evaluateAll((cards) =>
        cards.map((card) => {
          const bounds = card.getBoundingClientRect();
          const geometry = (node: Element) => {
            const rect = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            return {
              x: rect.x - bounds.x,
              y: rect.y - bounds.y,
              width: rect.width,
              height: rect.height,
              font: style.font,
              color: style.color,
            };
          };
          return {
            prayer: card.getAttribute("data-prayer"),
            width: bounds.width,
            height: bounds.height,
            text: card.querySelector("button")!.textContent,
            content: [...card.querySelectorAll("button, [data-prayer-icon], h3, [data-prayer-time]")].map(geometry),
          };
        }),
      );
      await writeFile(
        `output/playwright/home-aligned-location/${info.project.name}-${language}-${width}-cards.json`,
        JSON.stringify(timetableGeometry, null, 2),
      );
      await page.screenshot({
        path: `output/playwright/home-aligned-location/${info.project.name}-${language}-${width}-detail.png`,
        scale: "css",
        clip: {
          x: layout.group.x,
          y: layout.status.top - 8,
          width: layout.group.width,
          height: Math.max(layout.cards.bottom, layout.location.bottom) - layout.status.top + 8,
        },
      });
      expect(
        (await new AxeBuilder({ page }).include('[data-testid="home-prayer-header-row"]').analyze()).violations,
      ).toEqual([]);
      await page.getByTestId("home-prayer-disclosure").click();
      await expect(page.getByTestId("home-location")).toBeVisible();
      if (width >= 600) {
        await page.locator(".home-location-change").focus();
        await page.locator(".home-location-change").press("Enter");
        await expect(page).toHaveURL(/settings\/location/);
      }
    });
  }
  test(`aligned location enlarged text and breakpoint focus ${language} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: 834, height: 1100 });
    await openHome(page, language, "solid");
    const change = page.locator(".home-location-change");
    const summary = page.getByTestId("home-prayer-interval");
    await change.focus();
    await page.setViewportSize({ width: 390, height: 1000 });
    await expect(summary).toHaveAttribute("data-mobile-compact", "true");
    await expect(change).toBeFocused();
    await expect(page.getByTestId("home-location")).toHaveCount(1);
    await page.setViewportSize({ width: 834, height: 1100 });
    await expect(summary).not.toHaveAttribute("data-mobile-compact", "true");
    await expect(change).toBeFocused();
    await page.locator("html").evaluate((node) => {
      node.style.fontSize = "200%";
    });
    const geometry = await page.locator(".home-prayer-location").evaluate((node) => {
      const rect = node.getBoundingClientRect();
      const summary = document.querySelector('[data-testid="home-prayer-interval"]')!.getBoundingClientRect();
      return {
        stacked: rect.top >= summary.bottom,
        overflow: node.scrollWidth - node.clientWidth,
        targets: [...node.querySelectorAll("button")].map((el) => ({
          w: el.getBoundingClientRect().width,
          h: el.getBoundingClientRect().height,
        })),
      };
    });
    expect(geometry.stacked).toBe(true);
    expect(geometry.overflow).toBeLessThanOrEqual(1);
    for (const target of geometry.targets) {
      expect(target.w).toBeGreaterThanOrEqual(44);
      expect(target.h).toBeGreaterThanOrEqual(44);
    }
    await page.screenshot({
      path: `output/playwright/home-aligned-location/${info.project.name}-${language}-200pct.png`,
      scale: "css",
    });
    await page.setViewportSize({ width: 1440, height: 1100 });
    await expect(page.locator(".home-location-label")).toHaveCount(0);
    const desktop = await page.locator(".home-location-row").evaluate((node) => ({
      overflow: node.scrollWidth - node.clientWidth,
      textOverflow:
        node.querySelector(".home-location-text")!.scrollWidth - node.querySelector(".home-location-text")!.clientWidth,
      pageOverflow: document.documentElement.scrollWidth - innerWidth,
    }));
    expect(desktop.overflow).toBeLessThanOrEqual(1);
    expect(desktop.textOverflow).toBeLessThanOrEqual(1);
    expect(desktop.pageOverflow).toBeLessThanOrEqual(1);
    await page.screenshot({
      path: `output/playwright/home-aligned-location/${info.project.name}-${language}-desktop-200pct.png`,
      scale: "css",
    });
  });
}
