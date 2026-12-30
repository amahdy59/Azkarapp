import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { chooseProgressOption } from "./helpers/progress";

async function seed(page: Page, language: "ar" | "en", theme = "light", material = "solid") {
  await page.clock.setFixedTime(new Date("2026-10-20T12:00:00+03:00"));
  await page.addInitScript(
    ({ language, theme, material }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            themeMode: theme,
            appMaterial: material,
            calendarType: "gregorian",
            progressDayStartHour: 3,
            reduceMotion: true,
          },
          profile: { isGuest: true },
          dailyCompletions: ["2026-09-01", "2026-10-01", "2026-10-08", "2026-10-15"].map((dayKey) => ({
            dayKey,
            category: "morning",
            timeZone: "Africa/Cairo",
          })),
          prayerTracking: [],
          dailyHabits: [],
          wirdHistory: { "2026-10-01": [1, 2], "2026-10-15": [3] },
          quranWirdDailyGoals: { "2026-10-15": 4 },
        }),
      );
    },
    { language, theme, material },
  );
}

for (const language of ["ar", "en"] as const) {
  test(`Progress overview and selected dates reflow across themes in ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await seed(page, language, "midnight", "glass");
    await page.goto("/#/progress/month");
    const pattern = page.getByTestId("progress-heatmap");
    await expect(pattern.locator('[data-day="2026-10-15"]')).toHaveAttribute("data-kind", "recorded");
    await expect(pattern.locator('[data-day="2026-10-20"]')).toHaveAttribute("data-kind", "none");
    await expect(pattern.locator('[data-day="2026-10-21"]')).toBeDisabled();
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const enlarged of [false, true]) {
        await page.evaluate((enlarged) => {
          document.documentElement.style.fontSize = enlarged ? "200%" : "100%";
        }, enlarged);
        const date = page.getByTestId("garden-view-date");
        const filters = page.getByTestId("progress-filters-toggle");
        await expect(filters).toBeVisible();
        await expect(filters).toHaveAttribute("aria-expanded", "false");
        await expect(date).toBeVisible();
        expect(
          await date.evaluate(
            (node) =>
              node.scrollWidth <= node.clientWidth + 1 &&
              getComputedStyle(node).overflowX === "visible" &&
              node.getBoundingClientRect().height <= node.parentElement!.getBoundingClientRect().height,
          ),
        ).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
        // A reflowed month can be taller than the viewport. Reveal its title,
        // including after the responsive shell finishes replacing its scrollport.
        // Scroll only the page's owner: native scrollIntoView can also scroll
        // clipped outer shell ancestors during Firefox/WebKit shell replacement.
        const calendarTitle = pattern.getByRole("heading", { level: 2 });
        await expect(async () => {
          await calendarTitle.evaluate((node) => {
            const viewport = node.closest<HTMLElement>(".progress-screen")!;
            const controls = viewport.querySelector<HTMLElement>('[data-testid="progress-sticky-controls"]')!;
            viewport.scrollTop +=
              node.getBoundingClientRect().top - viewport.getBoundingClientRect().top - controls.clientHeight - 16;
          });
          // Font/layout reflow can finish after the scroll assignment. Prove
          // actual intersection and reveal again within the same 15s deadline.
          await expect(calendarTitle).toBeInViewport({ timeout: 250 });
        }).toPass({ timeout: 15_000 });
        await expect
          .poll(() => pattern.evaluate((node) => node.scrollWidth - node.clientWidth), {
            message: `Calendar overflow at ${language}/${width}/${enlarged ? "200" : "100"}%`,
          })
          .toBeLessThanOrEqual(1);
        await page.screenshot({
          path: info.outputPath(`progress-${language}-${width}-${enlarged ? "200" : "100"}.png`),
          scale: "css",
        });
      }
    }
  });
  test(`Progress exact chart buckets and rate comparison stay coherent in ${language} @cross-browser`, async ({
    page,
  }, info) => {
    const ar = language === "ar";
    await seed(page, language);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/progress/month");
    await page.getByTestId("progress-metric-routines").getByRole("button").click();
    const chart = page.getByTestId("progress-main-trend");
    await expect(page.getByTestId("progress-period-comparison")).toContainText(ar ? "نقطة مئوية" : "percentage points");
    await chart.getByText(ar ? "بيانات الرسم الدقيقة" : "Exact chart data", { exact: true }).click();
    const table = chart.getByRole("table");
    await expect(table.getByRole("rowheader")).toHaveCount(19);
    await expect(table.getByRole("row").nth(1)).toContainText(ar ? "٣" : "3");
    await expect(table.getByRole("row").nth(15)).toContainText(ar ? "١٥" : "15");
    await chooseProgressOption(
      page.getByRole("combobox", { name: ar ? "عرض اتجاه" : "Show trend for", exact: true }),
      "quranGoals",
    );
    await chart.getByText(ar ? "بيانات الرسم الدقيقة" : "Exact chart data", { exact: true }).click();
    await expect(chart.getByRole("table")).toContainText(ar ? "غير متاح" : "Unavailable");
    await expect(chart.getByTestId("recording-time-line")).toHaveCount(0);
    await page.screenshot({ path: info.outputPath(`progress-${language}-chart-data.png`), fullPage: true });
    expect(
      (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations,
    ).toEqual([]);
  });
}

for (const language of ["ar", "en"] as const) {
  test(`Progress reference visual review in ${language} @cross-browser`, async ({ page }, info) => {
    await seed(page, language, "light", "solid");
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto("/#/progress/month");
      await page.getByTestId("progress-tab-overview").click();
      await expect(page.getByTestId("progress-overview")).toBeVisible();
      await page.screenshot({ path: info.outputPath(`reference-${language}-${width}-overview.png`), fullPage: true });
      await page.getByTestId("progress-tab-trends").click();
      await chooseProgressOption(
        page.getByRole("combobox", { name: language === "ar" ? "عرض اتجاه" : "Show trend for", exact: true }),
        "routines",
      );
      const trend = page.getByTestId("progress-main-trend");
      await expect(trend.getByTestId("recording-time-line")).toBeVisible();
      await expect(trend.getByTestId("recording-time-point")).toHaveCount(19);
      await expect(trend.getByTestId("recording-time-column")).toHaveCount(0);
      await page.screenshot({ path: info.outputPath(`reference-${language}-${width}-trends.png`), fullPage: true });
      await expect(page.getByRole("tab")).toHaveCount(2);
      await expect(page.getByTestId("progress-tab-records")).toHaveCount(0);
    }
  });
}

import deck from "../src/app/content/quranWordQuiz.data.json" with { type: "json" };

function vocabularySeed(language: "ar" | "en") {
  const days = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"];
  const records = days.map((day) => {
    const offset = (Date.parse(day + "T00:00:00Z") - Date.UTC(2026, 11, 27)) / 86_400_000;
    const question = deck[((offset % deck.length) + deck.length) % deck.length]!;
    const wordId = JSON.stringify([
      question.verseKey,
      question.ayahText.split(" ").indexOf(question.word),
      question.sourceWord,
      question.options[0]?.ar,
      question.options[0]?.en,
    ]);
    const answeredAt = new Date(`${day}T12:00:00`).getTime();
    return {
      day,
      wordId,
      answer: JSON.stringify({
        verseKey: question.verseKey,
        choice: 0,
        answeredAt,
        reviewId: wordId,
      }),
      attempt: {
        wordId,
        occurrence: 1,
        day: day.slice(0, 8) + String(Number(day.slice(8)) + 1).padStart(2, "0"),
        answeredAt: answeredAt + 86_400_001,
        firstAnsweredAt: answeredAt,
        choice: 0,
        correct: true,
      },
    };
  });
  return { language, records };
}

for (const language of ["ar", "en"] as const) {
  for (const theme of ["light", "midnight", "glass"] as const) {
    test(`private vocabulary milestones in ${language} ${theme} @cross-browser`, async ({ page }, info) => {
      const fixture = vocabularySeed(language);
      await page.clock.setFixedTime(new Date("2026-12-28T13:00:00"));
      await page.addInitScript(
        ({ fixture, theme }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: {
                language: fixture.language,
                themeMode: theme === "glass" ? "midnight" : theme,
                appMaterial: theme === "glass" ? "glass" : "solid",
                reduceMotion: true,
              },
            }),
          );
          for (const record of fixture.records)
            localStorage.setItem("azkarapp.quran-word-quiz.v1:" + record.day, record.answer);
          localStorage.setItem(
            "azkarapp.quran-word-reviews.v1",
            JSON.stringify(fixture.records.map((record) => record.attempt)),
          );
        },
        { fixture, theme },
      );
      await page.goto("/#/progress/month");
      const milestones = page.getByTestId("quran-word-milestones");
      await expect(milestones).toBeVisible();
      await expect(milestones.getByRole("progressbar")).toHaveCount(2);
      for (const bar of await milestones.getByRole("progressbar").all())
        await expect(bar).toHaveAttribute("aria-valuenow", "5");
      await expect(milestones.getByRole("progressbar").first()).toHaveAttribute("aria-valuemax", "7");
      await expect(milestones.getByRole("progressbar").last()).toHaveAttribute("aria-valuemax", "10");
      for (const width of [390, 768, 1280, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate((width) => {
          document.documentElement.style.fontSize = width === 320 ? "200%" : "100%";
        }, width);
        await expect.poll(() => milestones.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
        if (width === 320) {
          // Capture scrollable enlarged content in visible pieces. A full element
          // screenshot taller than the scrollport would include clipped pixels.
          for (const id of ["practice", "recall"]) {
            const row = milestones.getByTestId(`vocabulary-${id}`).locator("summary");
            await row.evaluate((node) => {
              const viewport = node.closest<HTMLElement>(".progress-screen")!;
              const controls = viewport.querySelector<HTMLElement>('[data-testid="progress-sticky-controls"]')!;
              viewport.scrollTop +=
                node.getBoundingClientRect().top - viewport.getBoundingClientRect().top - controls.clientHeight - 8;
            });
            await row.screenshot({ path: info.outputPath(`vocabulary-${language}-${theme}-320-${id}.png`) });
          }
        } else {
          await milestones.screenshot({ path: info.outputPath(`vocabulary-${language}-${theme}-${width}.png`) });
        }
      }
      await page.setViewportSize({ width: 390, height: 900 });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "100%";
      });
      const practice = milestones.getByTestId("vocabulary-practice");
      await practice.locator("summary").focus();
      await page.keyboard.press("Enter");
      await expect(practice).toHaveAttribute("open", "");
      await expect(practice).toContainText(language === "en" ? "Personal best: 5" : "أفضل سلسلة: ٥");
      await expect(practice).toContainText(language === "en" ? "3, 5" : "٣، ٥");
      await expect(practice.getByRole("button")).toHaveCount(1);
      const violations = await new AxeBuilder({ page }).include('[data-testid="quran-word-milestones"]').analyze();
      expect(violations.violations).toEqual([]);
      await milestones.screenshot({ path: info.outputPath(`vocabulary-${language}-${theme}-details.png`) });
      await page.context().setOffline(true);
      await practice.getByRole("button").click();
      await expect(page).toHaveURL(/#\/home$/);
      await page.goto("/#/progress/month");
      await expect(milestones).toBeVisible();
      await milestones.getByTestId("vocabulary-recall").locator("summary").click();
      await milestones.getByTestId("vocabulary-recall").getByRole("button").click();
      await expect(page).toHaveURL(/#\/learn$/);
      await page.goto("/#/progress/month");
      await page.evaluate(() => {
        for (const key of Object.keys(localStorage)) {
          if (key.startsWith("azkarapp.quran-word-quiz.v1:") || key === "azkarapp.quran-word-reviews.v1")
            localStorage.removeItem(key);
        }
        window.dispatchEvent(new Event("azkar-private-data-cleared"));
      });
      await expect(milestones).toHaveCount(0);
    });
  }
}

for (const language of ["ar", "en"] as const) {
  test(`achievement preference and detail routes persist in ${language} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: 900, height: 1200 });
    await page.addInitScript(
      ({ language }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        if (localStorage.getItem("azkarapp.state.v1")) return;
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: {
              language,
              themeMode: "midnight",
              appMaterial: "solid",
              reduceMotion: true,
              calendarType: "gregorian",
              achievementRecognitionEnabled: true,
            },
            profile: { isGuest: true },
            wirdHistory: {
              "2026-12-26": Array.from({ length: 21 }, (_, index) => index + 1),
              "2026-12-27": [22, 23, 24],
            },
          }),
        );
      },
      { language },
    );
    await page.goto("/#/progress/week");
    const collection = page.getByTestId("achievement-collection");
    const preference = collection.getByRole("checkbox");
    await expect(preference).toBeChecked();
    await preference.uncheck();
    await expect
      .poll(() =>
        page.evaluate(
          () => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.achievementRecognitionEnabled,
        ),
      )
      .toBe(false);
    await page.reload();
    await expect(preference).not.toBeChecked();
    await collection.screenshot({ path: info.outputPath(`preferences-${language}.png`) });
    for (const family of ["reading", "juz"] as const) {
      const row = collection.getByTestId(`achievement-${family}`);
      await row.locator("summary").click();
      await row.getByRole("button", { name: language === "ar" ? "عرض التفاصيل" : "View details" }).click();
      await expect(page).toHaveURL(new RegExp(`#/progress/week/${family}$`));
      // A browser reload keeps the history entry; Firefox's automation reload can append one.
      await Promise.all([page.waitForEvent("domcontentloaded"), page.evaluate(() => window.location.reload())]);
      await expect(row).toHaveAttribute("open", "");
      await row.screenshot({ path: info.outputPath(`detail-${family}-route-${language}.png`) });
      await page.goBack();
      await expect(page).toHaveURL(/#\/progress\/week$/);
      await expect(row).not.toHaveAttribute("open", "");
    }
  });
}
