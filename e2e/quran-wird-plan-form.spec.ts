import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";
import { chooseWirdOption } from "./helpers/wird";

for (const language of ["ar", "en"] as const) {
  test.describe(language, () => {
    test.beforeEach(async ({ page }) => {
      await page.clock.setFixedTime(new Date("2026-10-19T13:00:00+03:00"));
      await page.addInitScript((language) => {
        if (localStorage.getItem("azkarapp.onboarding-complete.v1")) return;
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, reduceMotion: true, themeMode: "midnight" },
            profile: { isGuest: true },
            quranReadingPosition: { page: 42, surahNumber: 2, ayahNumber: 256, juzNumber: 3 },
            quranWirdPlan: { kind: "daily", dailyPages: 4, startedDayKey: "2026-10-01" },
            wirdHistory: { "2026-10-18": [40, 41] },
          }),
        );
      }, language);
      await page.goto("/#/quran-wird");
      await expect(page.getByRole("button", { name: t(language, "mushaf.editPlan"), exact: true })).toBeVisible();
      await expect
        .poll(() =>
          page.evaluate(() =>
            Array.isArray(JSON.parse(localStorage.getItem("azkarapp.state.v1")!).completed?.after_prayer),
          ),
        )
        .toBe(true);
    });

    test(`daily Juz saves, reloads and resumes the assigned pages in ${language} @cross-browser`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.getByRole("button", { name: t(language, "mushaf.editPlan"), exact: true }).click();
      const form = page.getByRole("form", { name: t(language, "mushaf.readingPlanLabel") });
      await chooseWirdOption(page, language, "pace", "oneJuz");
      const summary = form.getByTestId("wird-plan-summary");
      await expect(summary).toContainText(
        language === "ar" ? "ورد اليوم · الصفحات ٤٢–٦١" : "Today’s section · pages 42–61",
      );
      if (info.project.name === "desktop-chromium")
        await page.screenshot({ path: info.outputPath(`daily-juz-${language}.png`) });
      await form.getByRole("button", { name: t(language, "mushaf.savePlan"), exact: true }).click();
      await expect
        .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).quranWirdPlan))
        .toMatchObject({
          dailyUnit: "juz",
          dailyUnits: 1,
          startPage: 42,
          dailyPages: 20,
        });
      await page.reload();
      await page.getByRole("button", { name: t(language, "mushaf.continueReading"), exact: true }).click();
      await expect(page.locator("[data-mushaf-page='42']")).toBeVisible();
      await expect(page.getByTestId("mushaf-daily-progress").getByRole("progressbar")).toHaveAttribute(
        "aria-valuemax",
        "20",
      );
    });

    test(`half a Juz is a one-tap preset and retains its saved assignment in ${language} @cross-browser`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const edit = page.getByRole("button", { name: t(language, "mushaf.editPlan"), exact: true });
      await edit.click();
      const form = page.getByRole("form", { name: t(language, "mushaf.readingPlanLabel") });
      await chooseWirdOption(page, language, "pace", "halfJuz");
      await expect(form.getByRole("spinbutton")).toHaveCount(0);
      await expect(form.getByTestId("wird-plan-summary")).toContainText(
        language === "ar" ? "الصفحات ٤٢–٥٠" : "pages 42–50",
      );
      if (info.project.name === "desktop-chromium")
        await page.screenshot({ path: info.outputPath(`half-juz-${language}.png`) });
      await form.getByRole("button", { name: t(language, "mushaf.savePlan"), exact: true }).click();
      await expect
        .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).quranWirdPlan))
        .toMatchObject({ dailyUnit: "hizb", dailyUnits: 1, startPage: 42, dailyPages: 9 });
      await page.reload();
      await edit.click();
      await expect(form.getByRole("combobox", { name: t(language, "mushaf.dailyPaceLabel") })).toHaveText(
        t(language, "mushaf.dailyPaceHalfJuz"),
      );
    });

    test(`compact wird plan fields reflow, expose choices and support keyboard in ${language} @cross-browser`, async ({
      page,
    }, testInfo) => {
      const edit = page.getByRole("button", { name: t(language, "mushaf.editPlan"), exact: true });
      await edit.click();
      const form = page.getByRole("form", { name: t(language, "mushaf.readingPlanLabel") });
      const plan = form.getByRole("combobox", { name: t(language, "mushaf.planType"), exact: true });
      await expect(plan).toBeFocused();
      await expect(form.getByRole("combobox")).toHaveCount(2);
      await expect(form.getByRole("spinbutton")).toHaveCount(0);
      for (const width of [320, 390, 834, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await form.scrollIntoViewIfNeeded();
        const box = (await form.boundingBox())!;
        const control = (await plan.boundingBox())!;
        expect(Math.abs(control.width - box.width)).toBeLessThanOrEqual(1);
        for (const picker of await form.getByRole("combobox").all()) {
          expect((await picker.boundingBox())!.height).toBeGreaterThanOrEqual(48);
        }
        expect(box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
        expect(await form.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
        if (testInfo.project.name === "desktop-chromium")
          await page.screenshot({ path: testInfo.outputPath(`wird-plan-${language}-${width}.png`) });
      }
      await plan.focus();
      await page.keyboard.press("Enter");
      const planOptions = page.getByRole("listbox");
      await expect(planOptions.getByRole("option")).toHaveCount(4);
      await expect(planOptions.getByRole("option", { name: t(language, "mushaf.planDailyAmount") })).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(planOptions.getByRole("option", { name: t(language, "mushaf.planRepeatChoice") })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(plan).toHaveAttribute("data-selected-value", "repeating");
      await expect(plan).toBeFocused();
      await expect(form.getByRole("spinbutton")).toHaveCount(0);
      await page.setViewportSize({ width: 320, height: 700 });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      const juz = form.getByRole("combobox", { name: new RegExp(`^${t(language, "mushaf.selectJuz")}`) });
      await juz.scrollIntoViewIfNeeded();
      if (testInfo.project.name === "desktop-chromium")
        await page.screenshot({ path: testInfo.outputPath(`wird-plan-${language}-200-repeat.png`) });
      const geometry = await form.evaluate((node) => ({
        width: node.clientWidth,
        scroll: node.scrollWidth,
        overflowing: [...node.querySelectorAll<HTMLElement>("*")]
          .filter((element) => element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1)
          .map((element) => ({
            tag: element.tagName,
            text: element.textContent?.slice(0, 60),
            className: element.className,
            width: element.clientWidth,
            scroll: element.scrollWidth,
          })),
      }));
      expect(geometry.scroll <= geometry.width + 1, JSON.stringify(geometry)).toBe(true);
      expect(await juz.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      await chooseWirdOption(page, language, "plan", "scheduled");
      await chooseWirdOption(page, language, "schedule", "custom");
      expect(await form.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      for (const control of await form.locator("button, input").all()) {
        const bounds = (await control.boundingBox())!;
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        const controlGeometry = await control.evaluate((node) => ({
          tag: node.tagName,
          id: node.id,
          width: node.clientWidth,
          scroll: node.scrollWidth,
        }));
        expect(controlGeometry.scroll <= controlGeometry.width + 1, JSON.stringify(controlGeometry)).toBe(true);
      }
      expect((await new AxeBuilder({ page }).include(".quran-wird-plan-form").analyze()).violations).toEqual([]);
      if (testInfo.project.name === "desktop-chromium")
        await page.screenshot({ path: testInfo.outputPath(`wird-plan-${language}-200-custom.png`) });
      await form.getByRole("button", { name: t(language, "mushaf.cancelPlan"), exact: true }).click();
      await expect(form).toHaveCount(0);
      await expect(edit).toBeFocused();
      await edit.click();
      await expect(plan).toHaveAttribute("data-selected-value", "daily");
    });

    test(`Mushaf navigation and Home open the saved page directly in ${language} @cross-browser`, async ({ page }) => {
      await page.goto("/#/home");
      const nav = page.getByTestId("nav-quran");
      await expect(nav).toHaveAttribute("href", "#/quran");
      await nav.click();
      await expect(page.locator('.mushaf-reader-viewer [data-mushaf-page="42"]').first()).toBeVisible();
      await expect(page.getByTestId("quran-wird-content")).toHaveCount(0);
      await page.goBack();
      await expect(page).toHaveURL(/#\/home$/);
      await page
        .getByTestId("wird-category-card")
        .filter({ hasText: t(language, "mushaf.wirdTitle") })
        .click();
      await expect(page.locator('.mushaf-reader-viewer [data-mushaf-page="42"]').first()).toBeVisible();
      await expect(page.getByTestId("quran-wird-content")).toHaveCount(0);
      await page.reload();
      await expect(page.locator('.mushaf-reader-viewer [data-mushaf-page="42"]').first()).toBeVisible();
    });

    test(`all six saved wird kinds survive the compact form and reload in ${language} @cross-browser`, async ({
      page,
    }) => {
      const before = await page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!));
      for (const kind of ["daily", "hijriMonth", "gregorianMonth", "custom", "repeating", "free"] as const) {
        await page.getByRole("button", { name: t(language, "mushaf.editPlan"), exact: true }).click();
        await chooseWirdOption(
          page,
          language,
          "plan",
          ["hijriMonth", "gregorianMonth", "custom"].includes(kind) ? "scheduled" : kind,
        );
        if (["hijriMonth", "gregorianMonth", "custom"].includes(kind))
          await chooseWirdOption(page, language, "schedule", kind);
        if (kind === "custom") {
          await page.getByLabel(t(language, "mushaf.fromPage"), { exact: true }).fill("10");
          await page.getByLabel(t(language, "mushaf.toPage"), { exact: true }).fill("100");
          await page.getByLabel(t(language, "mushaf.durationDays"), { exact: true }).fill("60");
        }
        if (kind === "repeating") {
          await chooseWirdOption(page, language, "section", "custom");
          await page.getByLabel(t(language, "mushaf.fromPage"), { exact: true }).fill("10");
          await page.getByLabel(t(language, "mushaf.toPage"), { exact: true }).fill("13");
        }
        const form = page.getByRole("form", { name: t(language, "mushaf.readingPlanLabel") });
        // Choosing fields never writes the active plan before submission.
        const oldKind = await page.evaluate(
          () => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).quranWirdPlan.kind,
        );
        if (kind === "custom") expect(oldKind).toBe("gregorianMonth");
        if (kind === "daily") {
          await chooseWirdOption(page, language, "pace", "custom");
          const pages = form.getByRole("spinbutton", { name: t(language, "mushaf.planPagesPerDay"), exact: true });
          await pages.fill("8");
          await pages.press("Enter");
        } else {
          await form
            .getByRole("button", {
              name: t(language, kind === "free" ? "mushaf.planFreeReading" : "mushaf.savePlan"),
              exact: true,
            })
            .click();
        }
        await expect
          .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).quranWirdPlan.kind))
          .toBe(kind);
        await page.reload();
        await expect(page.getByRole("button", { name: t(language, "mushaf.editPlan"), exact: true })).toBeVisible();
        const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!));
        expect(stored.quranWirdPlan.kind).toBe(kind);
        if (kind === "daily") expect(stored.quranWirdPlan.dailyPages).toBe(8);
        expect(stored.wirdHistory).toEqual(before.wirdHistory);
        expect(stored.quranReadingPosition).toEqual(before.quranReadingPosition);
        if (kind === "custom")
          expect(stored.quranWirdPlan).toMatchObject({
            startPage: 10,
            targetPage: 100,
            durationDays: 60,
            dailyPages: 2,
          });
        if (kind === "repeating")
          expect(stored.quranWirdPlan).toMatchObject({ repeatStartPage: 10, repeatEndPage: 13, dailyPages: 4 });
        if (kind === "free") expect(stored.quranWirdPlan.dailyPages).toBe(0);
      }
    });
  });
}
