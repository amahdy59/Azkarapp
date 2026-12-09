import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readerOptionsText } from "../src/app/i18n/mushafReaderOptions";
import { openMushafOptions, openMushafResource } from "./helpers/mushaf-options";
import { t } from "../src/app/i18n";
import { readingPlanText } from "../src/app/i18n/mushafReadingPlan";

for (const scenario of [
  { language: "ar", width: 1440, height: 900, theme: "dark", material: "solid", read: 2, scale: 1 },
  { language: "en", width: 1440, height: 900, theme: "light", material: "glass", read: 0, scale: 1 },
  { language: "ar", width: 390, height: 844, theme: "midnight", material: "solid", read: 2, scale: 1 },
  { language: "en", width: 834, height: 1112, theme: "light", material: "solid", read: 4, scale: 1 },
  { language: "en", width: 900, height: 600, theme: "midnight", material: "solid", read: 2, scale: 1 },
  { language: "en", width: 320, height: 812, theme: "light", material: "glass", read: 2, scale: 2 },
  { language: "ar", width: 320, height: 812, theme: "dark", material: "solid", read: 2, scale: 2 },
] as const) {
  test(`compact daily progress ${scenario.language}-${scenario.width}-${scenario.scale} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize(scenario);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript((scenario) => {
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: scenario.language,
            themeMode: scenario.theme,
            appMaterial: scenario.material,
            reduceMotion: false,
          },
          profile: { isGuest: true },
          mushafTheme: scenario.theme,
          mushafLayout: "single",
          khatmahPage: 42,
          quranWirdPlan: { kind: "daily", dailyPages: 4 },
          wirdHistory: { [today]: [42, 43, 44, 45].slice(0, scenario.read) },
          wirdCompletionAnnouncedDayKey: today,
        }),
      );
    }, scenario);
    await page.goto("/#/quran/42");
    const reader = page.locator(".mushaf-reader-viewer");
    await expect(reader.locator("[data-mushaf-line]").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    if (scenario.width >= 1024) {
      await expect(reader.getByTestId("mushaf-tools-dock")).toHaveAttribute("aria-pressed", "true");
      const symmetry = await reader.evaluate((el) => {
        const top = el.querySelector(".mushaf-desktop-top")!;
        const bottom = el.querySelector(".mushaf-desktop-bottom")!;
        const rail = el.querySelector('[data-mushaf-chrome="rail"]')!;
        const a = top.getBoundingClientRect();
        const b = bottom.getBoundingClientRect();
        const c = rail.getBoundingClientRect();
        return {
          left: Math.abs(a.left - b.left),
          right: Math.abs(a.right - b.right),
          topGap: c.top - a.bottom,
          bottomGap: b.top - c.bottom,
          surfaces: [top, bottom, rail].map((node) => getComputedStyle(node).backgroundColor),
        };
      });
      expect(symmetry.left).toBeLessThanOrEqual(1);
      expect(symmetry.right).toBeLessThanOrEqual(1);
      expect(symmetry.topGap).toBeGreaterThanOrEqual(12);
      expect(symmetry.bottomGap).toBeGreaterThanOrEqual(12);
      expect(new Set(symmetry.surfaces).size).toBe(1);
    }
    if (scenario.scale === 2) await page.addStyleTag({ content: "html { font-size:200% !important; }" });
    const progress = reader.getByTestId("mushaf-daily-progress");
    const bar = progress.getByRole("progressbar", { name: readerOptionsText(scenario.language, "dailyProgress") });
    await expect(bar).toHaveAttribute("aria-valuenow", String(scenario.read));
    await expect(bar).toHaveAttribute("aria-valuemax", "4");
    await expect(bar).toHaveAttribute("dir", scenario.language === "ar" ? "rtl" : "ltr");
    await expect(bar).toHaveCSS("height", "3px");
    await expect(reader.getByRole("progressbar")).toHaveCount(1);
    const measure = () =>
      progress.evaluate((el) => {
        const header = el.closest('[data-mushaf-chrome="rail"], .mushaf-control-band--top')!;
        const rect = header.getBoundingClientRect();
        const track = el.querySelector('[role="progressbar"]')!.getBoundingClientRect();
        const label = el.querySelector(".mushaf-daily-progress-summary")!.getBoundingClientRect();
        const controls = Array.from(header.querySelectorAll("button"))
          .map((node) => node.getBoundingClientRect())
          .filter((box) => box.right > label.left && box.left < label.right);
        const source = document.querySelector("[data-mushaf-page] .mushaf-page-frame")?.getBoundingClientRect();
        return {
          headerHeight: rect.height,
          edge: Math.abs(track.bottom - rect.bottom),
          left: track.left - rect.left,
          right: rect.right - track.right,
          labelLeft: label.left,
          labelRight: label.right,
          gap: controls.length ? label.top - Math.max(...controls.map((box) => box.bottom)) : 100,
          trackLeft: track.left,
          trackRight: track.right,
          sourceLeft: source?.left,
          sourceRight: source?.right,
          desktop: header.getAttribute("data-mushaf-chrome") === "rail",
          contained:
            label.top >= rect.top &&
            label.bottom <= rect.bottom &&
            track.top >= rect.top &&
            track.bottom <= rect.bottom,
          separate:
            label.right <= track.left - 8 ||
            track.right <= label.left - 8 ||
            label.bottom <= track.top - 2 ||
            track.bottom <= label.top - 2,
          targetHeight: el.querySelector("button")!.getBoundingClientRect().height,
          compactGroup: Boolean(el.closest('[data-testid="mushaf-control-top-center"]')),
          trackBelowCount: track.top >= label.bottom,
        };
      });
    const geometry = await measure();
    if (geometry.desktop) {
      await expect(progress.locator(".mushaf-daily-progress-ring")).toBeVisible();
      const position = await progress.evaluate((node) => {
        const rail = node.closest('[data-mushaf-chrome="rail"]')!;
        const r = rail.getBoundingClientRect(),
          p = node.querySelector("button")!.getBoundingClientRect();
        const zoom = rail.querySelector(".mushaf-rail-enlarge")!.getBoundingClientRect();
        return {
          inside: p.left >= r.left && p.right <= r.right && p.bottom <= r.bottom,
          afterTools: p.top >= zoom.bottom,
          height: p.height,
        };
      });
      expect(position.inside).toBe(true);
      expect(position.afterTools).toBe(true);
      expect(position.height).toBeGreaterThanOrEqual(44);
      expect(geometry.labelRight).toBeLessThanOrEqual(scenario.width);
      expect(geometry.labelLeft).toBeGreaterThanOrEqual(0);
    } else {
      expect(geometry.contained).toBe(true);
      expect(geometry.compactGroup).toBe(true);
      expect(geometry.trackBelowCount).toBe(true);
      expect(Math.abs(geometry.left - 16)).toBeLessThanOrEqual(1);
      expect(Math.abs(geometry.right - 16)).toBeLessThanOrEqual(1);
      expect(geometry.targetHeight).toBeGreaterThanOrEqual(44);
      if (scenario.scale === 1) expect(geometry.headerHeight).toBeLessThanOrEqual(80);
    }
    expect(geometry.labelLeft).toBeGreaterThanOrEqual(0);
    expect(geometry.labelRight).toBeLessThanOrEqual(scenario.width);
    const frame = reader.locator(geometry.desktop ? '[data-mushaf-chrome="rail"]' : ".mushaf-control-band--top");
    expect(await frame.evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius))).toBeGreaterThanOrEqual(
      12,
    );
    if (info.project.name === "desktop-chromium")
      await page.screenshot({
        path: `docs/agent/evidence/mushaf-toolbar-finish-2026-12-09/${scenario.language}-${scenario.width}-${scenario.scale}.png`,
      });
    const planAction = progress.getByRole("button");
    await planAction.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("mushaf-plan-dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(planAction).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const fill = bar.locator('[data-slot="progress-fill"]');
    expect(await fill.evaluate((el) => getComputedStyle(el).transitionDuration)).not.toBe("0s");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => fill.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
    await page.evaluate(() => document.documentElement.classList.add("reduce-motion"));
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect.poll(() => fill.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
    if (scenario.read === 4) await expect(progress.locator(".mushaf-daily-progress-summary svg")).toBeVisible();
    const source = await reader.locator("[data-mushaf-page]").first().getAttribute("data-mushaf-page");
    await planAction.blur();
    await page.keyboard.press("ArrowLeft");
    await expect(reader.locator("[data-mushaf-page]").first()).not.toHaveAttribute("data-mushaf-page", source!);
    await expect(bar).toHaveAttribute("aria-valuenow", String(scenario.read || 1));
    expect((await new AxeBuilder({ page }).include(".mushaf-reader-viewer").analyze()).violations).toEqual([]);
  });
}

test("free reading has no daily header track @cross-browser", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en" }, profile: { isGuest: true }, quranWirdPlan: { kind: "free" } }),
    );
  });
  await page.goto("/#/quran/42");
  await expect(page.locator("[data-mushaf-line]").first()).toBeVisible();
  await expect(page.getByTestId("mushaf-daily-progress")).toHaveCount(0);
});

test("toolbar progress stays integrated beside Translation and Tafsir @cross-browser", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", themeMode: "dark", appMaterial: "glass", reduceMotion: true },
        profile: { isGuest: true },
        mushafTheme: "oled",
        mushafLayout: "spread",
        quranWirdPlan: { kind: "daily", dailyPages: 4 },
        wirdHistory: { [today]: [1, 2] },
      }),
    );
  });
  await page.goto("/#/quran/1");
  const reader = page.locator(".mushaf-reader-viewer");
  await expect(reader.locator("[data-mushaf-page]").first()).toBeVisible();
  const header = reader.getByTestId("mushaf-desktop-header");
  const initialHeight = (await header.boundingBox())!.height;
  const panel = await openMushafResource(page, "translation");
  await expect(panel.locator("[data-translation-verse]").first()).toBeVisible();
  const sourceFrame = reader.locator(".mushaf-paper [data-mushaf-page]").first();
  const studyFrame = reader.locator(".mushaf-paper [data-mushaf-meaning]:has(.mushaf-study)");
  await expect(sourceFrame).toHaveCSS("border-top-style", "solid");
  await expect(studyFrame).toHaveCSS("border-top-style", "solid");
  const sourceBox = (await sourceFrame.boundingBox())!;
  const studyBox = (await studyFrame.boundingBox())!;
  expect(Math.abs(sourceBox.y - studyBox.y)).toBeLessThanOrEqual(2);
  expect(Math.abs(sourceBox.height - studyBox.height)).toBeLessThanOrEqual(2);
  await expect.poll(async () => (await header.boundingBox())!.height).toBe(initialHeight);
  await expect(header.getByRole("progressbar")).toHaveCount(0);
  await expect(reader.locator(".mushaf-rail-progress").getByRole("progressbar")).toHaveCount(1);
  if (info.project.name === "desktop-chromium")
    await page.screenshot({ path: "docs/agent/evidence/mushaf-toolbar-finish-2026-12-09/study-ar-desktop.png" });
  await openMushafResource(page, "tafsir");
  await expect.poll(async () => (await header.boundingBox())!.height).toBe(initialHeight);
  await expect(reader.locator(".mushaf-rail-progress").getByRole("progressbar")).toHaveCount(1);
  if (info.project.name === "desktop-chromium")
    await page.screenshot({ path: "docs/agent/evidence/mushaf-toolbar-finish-2026-12-09/tafsir-ar-desktop.png" });
  await page.emulateMedia({ forcedColors: "active" });
  const highlight = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "Highlight";
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  await expect(reader.locator(".mushaf-rail-progress .mushaf-daily-progress-ring")).toHaveCSS("color", highlight);
  const label = reader.locator(".mushaf-rail-progress .mushaf-daily-progress-summary");
  expect(
    await label.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return box.left >= 0 && box.right <= innerWidth;
    }),
  ).toBe(true);
});

test("midnight study layout keeps matched frames and grouped tools @cross-browser", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", themeMode: "midnight", appMaterial: "solid", reduceMotion: true },
        profile: { isGuest: true },
        mushafTheme: "midnight",
        mushafLayout: "spread",
        khatmahPage: 3,
        quranWirdPlan: { kind: "daily", dailyPages: 4 },
      }),
    );
  });
  await page.goto("/#/quran/3");
  const reader = page.locator(".mushaf-reader-viewer");
  await expect(reader.locator("[data-mushaf-page]").first()).toBeVisible();
  await expect(reader.locator('.mushaf-rail-band[data-band="reading"] [data-tool="study"]')).toBeVisible();
  if (info.project.name === "desktop-chromium")
    await page.screenshot({
      path: "docs/agent/evidence/mushaf-toolbar-finish-2026-12-09/midnight-reading-page-3.png",
    });
  const panel = await openMushafResource(page, "tafsir");
  await expect(panel).toBeVisible();
  await expect(reader.locator(".mushaf-desktop-top .mushaf-study-header")).toHaveCSS("box-shadow", "none");
  const source = (await reader.locator(".mushaf-paper [data-mushaf-page]").first().boundingBox())!;
  const study = (await reader.locator(".mushaf-paper [data-mushaf-meaning]:has(.mushaf-study)").boundingBox())!;
  expect(Math.abs(source.y - study.y)).toBeLessThanOrEqual(2);
  expect(Math.abs(source.height - study.height)).toBeLessThanOrEqual(2);
  await expect(reader.locator('.mushaf-rail-band[data-band="reading"] [data-tool="page-bookmark"]')).toBeVisible();
  await expect(reader.locator('.mushaf-rail-band[data-band="reading"] [data-tool="study"]')).toBeVisible();
  await expect(reader.locator('.mushaf-rail-band[data-band="study"]')).toHaveCount(0);
  await expect(reader.locator(".mushaf-rail-settings button")).toBeVisible();
  if (info.project.name === "desktop-chromium")
    await page.screenshot({ path: "docs/agent/evidence/mushaf-toolbar-finish-2026-12-09/midnight-study-page-3.png" });
});

for (const scenario of [
  { language: "ar", width: 390, height: 844, theme: "midnight" },
  { language: "en", width: 834, height: 1112, theme: "light" },
  { language: "ar", width: 1440, height: 900, theme: "oled" },
  { language: "en", width: 320, height: 812, theme: "midnight" },
] as const) {
  test(`plan dialog adapts to ${scenario.language} ${scenario.width} ${scenario.theme} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize(scenario);
    await page.clock.setFixedTime(new Date("2026-12-09T12:00:00+02:00"));
    await page.addInitScript((scenario) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (localStorage.getItem("azkarapp.state.v1")) return;
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: scenario.language, themeMode: "midnight" },
          profile: { isGuest: true },
          mushafTheme: scenario.theme,
          mushafLayout: "single",
          quranWirdPlan: { kind: "daily", dailyPages: 4 },
          wirdHistory: { "2026-12-09": Array.from({ length: 62 }, (_, i) => i + 1) },
          wirdCompletionAnnouncedDayKey: "2026-12-09",
        }),
      );
    }, scenario);
    await page.goto("/#/quran/42");
    const progress = page.getByTestId("mushaf-daily-progress");
    const action = progress.getByRole("button", { name: new RegExp(readerOptionsText(scenario.language, "openPlan")) });
    await expect(action).toBeVisible();
    const target = (await action.boundingBox())!;
    expect(target.height).toBeGreaterThanOrEqual(44);
    expect(target.width).toBeGreaterThanOrEqual(44);
    await action.click();
    const dialog = page.getByTestId("mushaf-plan-dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveClass(new RegExp(`theme-${scenario.theme}`));
    const box = (await dialog.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(scenario.width + 1);
    await expect(dialog.getByTestId("mushaf-plan-overview")).toBeVisible();
    await expect(
      dialog.getByRole("progressbar", { name: readingPlanText(scenario.language, "today"), exact: true }),
    ).toHaveAttribute(
      "aria-valuetext",
      readingPlanText(scenario.language, "total", {
        read: scenario.language === "ar" ? "٦٢" : "62",
        total: scenario.language === "ar" ? "٤" : "4",
      }),
    );
    await expect(dialog.getByRole("listitem")).toHaveCount(7);
    const resume = dialog.getByRole("button", { name: readingPlanText(scenario.language, "resume"), exact: true });
    await expect(resume).toBeVisible();
    const resumeBounds = (await resume.boundingBox())!;
    expect(resumeBounds.y + resumeBounds.height).toBeLessThanOrEqual(scenario.height);
    expect(
      await resume.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
      }),
    ).toBe(true);
    if (scenario.width === 320) {
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      const body = dialog.locator(".mushaf-plan-body");
      expect(await body.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      await expect(resume).toBeVisible();
      if (info.project.name === "desktop-chromium")
        await page.screenshot({ path: "output/playwright/mushaf-progress-en-320-200.png" });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "";
      });
    }
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: `output/playwright/mushaf-progress-${scenario.language}-${scenario.width}.png` });
    await dialog.getByRole("button", { name: readingPlanText(scenario.language, "edit"), exact: true }).click();
    await expect(dialog.getByTestId("wird-plan-summary")).toBeVisible();
    await expect(dialog.locator('button[type="submit"]').last()).toBeVisible();
    await expect(dialog.getByRole("radio")).toHaveCount(4);
    await expect(dialog.getByRole("combobox")).toHaveCount(0);
    await expect(dialog).not.toContainText(readerOptionsText(scenario.language, "recordedPages"));
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!));
    const before = await state();
    const free = dialog.getByRole("radio", { name: t(scenario.language, "mushaf.planFreeReading"), exact: true });
    await free.click();
    await expect(free).toBeChecked();
    expect((await state()).quranWirdPlan.kind).toBe("daily");
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(action).toBeFocused();
    await action.click();
    await dialog.getByRole("button", { name: readingPlanText(scenario.language, "edit"), exact: true }).click();
    await free.click();
    if (scenario.width === 320) await page.addStyleTag({ content: "html { font-size:200% !important; }" });
    for (const radio of await dialog.getByRole("radio").all()) {
      await radio.scrollIntoViewIfNeeded();
      const bounds = (await radio.boundingBox())!;
      expect(bounds.width).toBeGreaterThanOrEqual(44);
      expect(bounds.height).toBeGreaterThanOrEqual(44);
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(scenario.width + 1);
      expect(
        await radio.evaluate((node) => {
          const rect = node.getBoundingClientRect();
          return node.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
        }),
      ).toBe(true);
    }
    expect((await new AxeBuilder({ page }).include('[data-testid="mushaf-plan-dialog"]').analyze()).violations).toEqual(
      [],
    );
    await dialog
      .getByRole("button", { name: t(scenario.language, "mushaf.planFreeReading"), exact: true })
      .scrollIntoViewIfNeeded();
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: `output/playwright/reading-plan-${scenario.language}-${scenario.width}.png` });
    await dialog.getByRole("button", { name: t(scenario.language, "mushaf.planFreeReading"), exact: true }).click();
    await expect(dialog.getByTestId("mushaf-plan-overview")).toBeVisible();
    await expect.poll(async () => (await state()).quranWirdPlan.kind).toBe("free");
    await dialog.getByRole("button", { name: readingPlanText(scenario.language, "resume"), exact: true }).click();
    await expect(dialog).not.toBeVisible();
    expect((await state()).wirdHistory).toEqual(before.wirdHistory);
    await expect(progress).toHaveCount(0);
    const options = await openMushafOptions(page);
    await options.getByRole("button", { name: t(scenario.language, "mushaf.readingPlanLabel"), exact: true }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(t(scenario.language, "mushaf.freeReadingActive"), { exact: true })).toBeVisible();
    await expect(dialog.getByText(readerOptionsText(scenario.language, "addPage"), { exact: true })).toHaveCount(0);
    await dialog.getByRole("button", { name: readingPlanText(scenario.language, "edit"), exact: true }).click();
    await dialog.getByRole("radio", { name: t(scenario.language, "mushaf.planPagesPerDay"), exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    expect((await state()).quranWirdPlan.kind).toBe("free");
    await page.reload();
    await expect(page.locator(".mushaf-reader-viewer")).toBeVisible();
    expect((await state()).quranWirdPlan.kind).toBe("free");
    expect((await state()).wirdHistory).toEqual(before.wirdHistory);
  });
}
