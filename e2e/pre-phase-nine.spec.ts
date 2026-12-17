import { sharingStep, sharingCaption } from "./helpers/sharing";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import benefitsHadithReadings from "../src/app/content/benefitsHadithReadings.json" with { type: "json" };

test("onboarding offers a visible skip action for pointer and keyboard users", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("language-option-en").click();
  await page.getByTestId("confirm-language").click();

  const skip = page.getByTestId("onboarding-skip");
  await expect(skip).toBeVisible();
  await expect(skip).toHaveText("Skip onboarding");
  await skip.focus();
  await expect(skip).toBeFocused();
  await skip.click();
  await page.getByTestId("first-use-setup").getByTestId("modal-close-button").click();

  await expect(page.getByTestId("nav-home").first()).toBeVisible();
  await expect(page.locator('#main-content[data-view="home"]')).toBeVisible();
});

async function openReturningGuest(
  page: Page,
  savedZikrIds: string[] = [],
  completedComprehensiveDuas: string[] = [],
  language: "ar" | "en" = "en",
) {
  await page.clock.setFixedTime(new Date("2026-09-05T22:30:00+03:00"));
  await page.addInitScript(
    ({ saved, comprehensiveDuas, locale }) => {
      // The progress day starts at midnight (DEC: day boundary moved from 04:00
      // to 00:00), so the seeded completion has to carry *today's* key. The old
      // four-hour shift silently dated it to yesterday whenever the suite ran
      // between midnight and 4am, and the collection was then pruned as stale.
      const progressDate = new Date();
      const progressDayKey = [
        progressDate.getFullYear(),
        String(progressDate.getMonth() + 1).padStart(2, "0"),
        String(progressDate.getDate()).padStart(2, "0"),
      ].join("-");
      window.localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      window.localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: locale, themeMode: "midnight", reduceMotion: true, hapticFeedback: false },
          profile: { displayName: "Guest", isGuest: true },
          completed: {
            morning: [],
            evening: [],
            before_sleep: [],
            comprehensive_duas: comprehensiveDuas,
          },
          sessions: [],
          dailyCompletions:
            comprehensiveDuas.length > 0
              ? [
                  {
                    dayKey: progressDayKey,
                    category: "comprehensive_duas",
                    timeZone: "UTC",
                    completionLevel: "complete",
                  },
                ]
              : [],
          savedZikrIds: saved,
        }),
      );
    },
    { saved: savedZikrIds, comprehensiveDuas: completedComprehensiveDuas, locale: language },
  );

  await page.goto("/");
  await expect(page.getByTestId("home-utility-header")).toBeVisible({ timeout: 10_000 });
}

test("Home utility status stays on one line without horizontal overflow", async ({ page }) => {
  await openReturningGuest(page);

  for (const viewport of [
    { width: 320, height: 700 },
    { width: 390, height: 844 },
    { width: 643, height: 900 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(500);

    // Scroll the inner home region to top so the sticky header is at y ≈ 0
    await page.evaluate(() => {
      const scroller = document.querySelector<HTMLElement>('[role="region"][aria-label]');
      if (scroller) scroller.scrollTop = 0;
    });

    const geometry = await page.evaluate(() => {
      const bounds = (testId: string) =>
        document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)!.getBoundingClientRect().toJSON();

      return {
        header: bounds("home-utility-header"),
        hero: bounds("home-hero"),
        date: bounds("hijri-date"),
        routineSummary: bounds("home-header-routine-summary"),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    expect(geometry.header.y, `Home header top at ${viewport.width}px`).toBeLessThanOrEqual(25);
    expect(geometry.hero.y, `Home hero follows the unobscured header at ${viewport.width}px`).toBeGreaterThanOrEqual(
      geometry.header.height,
    );
    expect(
      geometry.routineSummary.height,
      `Today’s path indicators are visible from 600px at ${viewport.width}px`,
    ).toBe(viewport.width >= 600 ? geometry.routineSummary.height : 0);
    if (viewport.width >= 600) expect(geometry.routineSummary.height).toBeGreaterThan(0);
    expect(geometry.overflow, `horizontal overflow at ${viewport.width}px`).toBeLessThanOrEqual(0);
    await expect(page.getByTestId("today-garden-card").getByTestId("routine-garden-summary")).toHaveCount(0);

    await page.evaluate(() => {
      const scroller = document.querySelector<HTMLElement>('[role="region"][aria-label]');
      if (scroller) scroller.scrollTop = 12;
    });
    await expect(page.getByTestId("home-utility-header")).toHaveAttribute("data-scrolled", "true");
  }
});

test("Library Benefits entry shares complete evidence and attribution through the studio", async ({ page }) => {
  await openReturningGuest(page);
  await page.getByTestId("nav-azkar").click();
  await page.getByTestId("library-benefits-tool").click();

  await expect(page.locator('#main-content[data-view="benefits"]')).toBeVisible();
  await expect(page.getByTestId("benefits-list")).toBeVisible();
  const tabs = page.getByRole("tab");
  await expect(tabs).toHaveText(["Qur’an (7)", "Hadith (21)", "Salaf & scholars (5)"]);
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("Evening testimony of faith.", { exact: true })).toHaveCount(0);

  await page.getByRole("tab", { name: "Hadith (21)" }).click();
  await expect(page.getByText("Authentic hadith", { exact: true })).toHaveCount(0);
  await page.getByTestId("benefits-load-more").click();
  await expect(page.getByTestId("benefits-list").locator("article")).toHaveCount(21);
  await expect(page.locator("details")).toHaveCount(0);

  const fatimah = page
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name: "Tasbih Fatimah at bedtime: 33, 33, 34", exact: true }) });
  await expect(fatimah.locator("p")).toHaveText(benefitsHadithReadings["h-fatima"].en);
  await expect(
    page
      .getByRole("article")
      .filter({ has: page.getByRole("heading", { name: "Ayat al-Kursi at bedtime", exact: true }) })
      .locator("p"),
  ).toHaveText(benefitsHadithReadings["h-kursi"].en);
  await fatimah.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "output/playwright/benefits-full-hadith-en.png" });

  const evidence = page.getByTestId("benefits-list").locator("article").first();
  const body = await evidence.locator("p").first().innerText();
  const source = await evidence.getByRole("link").innerText();
  await evidence.getByRole("button", { name: /^Share .+ benefit$/ }).click();
  const studio = page.getByTestId("collection-share-modal");
  await expect(studio).toBeVisible();
  await sharingCaption(studio);
  const payload = await studio.getByRole("textbox").inputValue();
  expect(payload).toContain(body);
  expect(payload).toContain(source);
  expect(payload).toContain("\n");
  await sharingStep(studio, "share");
  const download = page.waitForEvent("download");
  await studio.getByRole("button", { name: "Save text", exact: true }).click();
  const saved = await download;
  expect(saved.suggestedFilename()).toBe("azkar.txt");
  expect(await readFile((await saved.path())!, "utf8")).toBe(payload);
});

test("complete Arabic hadith remains readable at 320px and shares its complete story @cross-browser", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await openReturningGuest(page, [], [], "ar");
  await page.goto("/#/benefits");
  await page.getByRole("tab").nth(1).click();
  await page.getByTestId("benefits-load-more").click();
  const fatimah = page
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name: "تسبيح فاطمة عند النوم: ٣٣، ٣٣، ٣٤", exact: true }) });
  await expect(fatimah.locator("p")).toHaveText(benefitsHadithReadings["h-fatima"].ar);
  await fatimah.scrollIntoViewIfNeeded();
  expect(await fatimah.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({ path: "output/playwright/benefits-full-hadith-ar-320.png" });
  await fatimah.getByRole("button").click();
  const studio = page.getByTestId("collection-share-modal");
  await expect(studio).toBeVisible();
  await sharingCaption(studio);
  expect(await studio.getByRole("textbox").inputValue()).toContain(benefitsHadithReadings["h-fatima"].ar);
});

test("the Library exposes the full Saved state", async ({ page }) => {
  await openReturningGuest(page, ["m-hm-77m"]);
  await page.getByTestId("nav-azkar").click();
  await page.getByTestId("library-section-saved").click();
  await expect(page.getByTestId("library-section-saved")).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("heading", { name: "Saved remembrance", exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: /Morning Azkar/ })
    .first()
    .click();
  await expect(page.getByTestId("reader-screen")).toBeVisible();
});

test("Library Benefits entry and section tabs stay inside the content boundary at every responsive tier", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "One Chromium context covers the full width matrix.");

  await openReturningGuest(page, ["m-hm-77m", "m-hm-78m", "m-hm-75"], [], "ar");
  await page.getByTestId("nav-azkar").click();

  for (const viewport of [
    { width: 320, height: 700 },
    { width: 390, height: 844 },
    { width: 600, height: 800 },
    { width: 768, height: 846 },
    { width: 899, height: 800 },
    { width: 900, height: 800 },
    { width: 1199, height: 800 },
    { width: 1200, height: 800 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(500);
    await expect(page.getByTestId("library-benefits-tool")).toBeVisible();
    const sectionElements = [
      page.getByTestId("library-section-collections"),
      page.getByTestId("library-section-saved"),
    ];
    for (const element of sectionElements) await expect(element).toBeVisible();

    const geometry = await page.evaluate(() => {
      const benefits = document.querySelector<HTMLElement>('[data-testid="library-benefits-tool"]')!;
      const sectionControls = [
        document.querySelector<HTMLElement>('[data-testid="library-section-collections"]')!,
        document.querySelector<HTMLElement>('[data-testid="library-section-saved"]')!,
      ];
      const region = benefits.closest<HTMLElement>(".app-screen-surface")!;
      const regionBounds = region.getBoundingClientRect();
      const elements = [benefits, ...sectionControls];

      return {
        regionOverflow: region.scrollWidth - region.clientWidth,
        offenders: [...region.querySelectorAll<HTMLElement>("*")]
          .filter((element) => !element.closest(".overflow-x-auto"))
          // Icon-only filters retain clipped assistive text; its descendants
          // do not paint or contribute to the content's scroll geometry.
          .filter((element) => !element.closest(".sr-only"))
          /* Decorative paint inside a frame that clips it. The prayer scene's
             halo is a 9rem circle centred on the moon, so on a 320px card it
             reaches past the edge and is cut off there — which is what a sky
             seen through a window does. It is aria-hidden and its container
             hides its overflow, so it cannot push the layout, scroll the page,
             or be read out. Content is still held to the boundary: this
             exempts only what is both hidden from assistive tech and clipped,
             in the same spirit as the horizontally scrolling rows above. */
          .filter((element) => !element.closest('[aria-hidden="true"].overflow-hidden'))
          .map((element) => {
            const bounds = element.getBoundingClientRect();
            return {
              tag: element.tagName,
              testId: element.dataset.testid ?? "",
              className: element.className.toString(),
              leftGap: bounds.left - regionBounds.left,
              rightGap: regionBounds.right - bounds.right,
            };
          })
          .filter((element) => element.leftGap < -1 || element.rightGap < -1),
        elements: elements.map((element) => {
          const bounds = element.getBoundingClientRect();
          return {
            leftGap: bounds.left - regionBounds.left,
            rightGap: regionBounds.right - bounds.right,
          };
        }),
      };
    });

    expect(geometry.offenders, `Home overflow elements at ${viewport.width}px`).toEqual([]);
    expect(geometry.regionOverflow, `Home content overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
    for (const [index, element] of geometry.elements.entries()) {
      expect(element.leftGap, `Home element ${index} left bound at ${viewport.width}px`).toBeGreaterThanOrEqual(-1);
      expect(element.rightGap, `Home element ${index} right bound at ${viewport.width}px`).toBeGreaterThanOrEqual(-1);
    }
  }
});

test("Friday mode omits the removed supporting copy and remains overflow-free", async ({ page }) => {
  await openReturningGuest(page);
  await page.goto("/?view=friday");
  await expect(page.getByTestId("friday-mode-screen")).toBeVisible();
  await expect(page.getByText("Set aside a quiet time for dua before sunset.", { exact: true })).toHaveCount(0);

  for (const viewport of [
    { width: 320, height: 700 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `Friday horizontal overflow at ${viewport.width}px`).toBeLessThanOrEqual(0);
  }
});

test("Friday dua reading starts daily independently and retains weekly activity", async ({ page }) => {
  const canonicalDuaIds = [
    ...Array.from({ length: 35 }, (_, index) => `friday-dua-${String(index + 1).padStart(2, "0")}`),
    ...Array.from({ length: 12 }, (_, index) => `comprehensive-dua-${index + 36}`),
  ];
  await openReturningGuest(page, [], canonicalDuaIds);
  await page.goto("/?view=friday");

  await page.getByRole("button", { name: /Seek the response hour after/ }).click();
  await expect(page.getByTestId("reader-screen")).toBeVisible();
  await page.getByRole("button", { name: "Reader options", exact: true }).click();
  await page.getByTestId("reader-view-all-azkar").click();
  await expect(page.getByTestId("category-overview")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Comprehensive Duas", exact: true })).toBeVisible();
  await expect(page.getByText("0 of 47", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Not completed — tap to check", exact: true }).first().click();
  await expect(page.getByText("1 of 47", { exact: true })).toBeVisible();

  const persisted = await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("azkarapp.state.v1") ?? "{}");
    const fridayKey = Object.keys(localStorage).find((key) => key.startsWith("azkarapp.friday-duas."));
    return {
      canonical: state.completed?.comprehensive_duas ?? [],
      weekly: fridayKey ? JSON.parse(localStorage.getItem(fridayKey) ?? "[]") : [],
      daily: JSON.parse(localStorage.getItem("azkarapp.friday-dua-reading.v1") ?? "{}").ids,
    };
  });
  expect(persisted.canonical).toHaveLength(47);
  expect(persisted.weekly).toEqual(["friday-dua-01"]);
  expect(persisted.daily).toEqual(["friday-dua-01"]);
});

test("before-sleep preparation reports progress and completion", async ({ page }) => {
  await openReturningGuest(page);
  await page.getByTestId("nav-azkar").click();
  await page.getByTestId("category-card-before_sleep").click();
  await expect(page.getByTestId("reader-screen")).toBeVisible();
  await page.getByRole("button", { name: "Reader options", exact: true }).click();
  await page.getByTestId("reader-view-all-azkar").click();
  await expect(page.getByTestId("category-overview")).toBeVisible();

  const progress = page.getByTestId("sleep-preparation-count");
  await expect(progress).toHaveText("0 / 3");

  await expect(page.getByRole("checkbox")).toHaveCount(3);
  for (const label of ["Perform wudu", "Dust the bed", "Lie on the right side"]) {
    await page.getByText(label, { exact: true }).click();
  }

  await expect(progress).toHaveText("3 / 3");
  await expect(page.getByTestId("sleep-preparation-complete")).toBeVisible();
});
