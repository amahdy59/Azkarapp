import { REMINDERS_OFF } from "../src/app/test/reminderFixtures";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { DEFAULT_APP_STATE } from "../src/app/state";
import { t } from "../src/app/i18n";
import { readFileSync } from "node:fs";

const asrEvidence = JSON.parse(readFileSync("src/app/content/notificationEvidence.json", "utf8")).P3 as {
  arabic: string;
  english: string;
};

const profiles = [
  { width: 390, height: 844, language: "ar", themeMode: "midnight", appMaterial: "solid", large: false },
  { width: 320, height: 760, language: "en", themeMode: "midnight", appMaterial: "glass", large: true },
  { width: 820, height: 1024, language: "ar", themeMode: "midnight", appMaterial: "glass", large: false },
  { width: 1440, height: 1000, language: "en", themeMode: "light", appMaterial: "glass", large: false },
] as const;

for (const profile of profiles) {
  const { language, width, height, large, themeMode, appMaterial } = profile;
  test(`notification preview and permission disclosure at ${width}px in ${language}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    await page.clock.setFixedTime(new Date("2026-11-05T02:00:00Z"));
    const state = structuredClone(DEFAULT_APP_STATE);
    Object.assign(state.settings, {
      language,
      themeMode,
      appMaterial,
      reduceMotion: true,
      reduceTransparency: width === 1440,
    });
    state.settings.reminders = structuredClone(REMINDERS_OFF);
    state.settings.reminders.prayer = { enabled: true, leadMinutes: 15, prayers: ["asr"] };
    await page.addInitScript((snapshot) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify(snapshot));
      Object.defineProperty(window, "Notification", { configurable: true, value: { permission: "granted" } });
    }, state);
    await page.goto("/#/settings/notifications");
    const disclosure = page.getByTestId("notification-permission-details");
    const upcoming = page.getByTestId("notification-upcoming");
    await expect(disclosure).toBeVisible();
    if (large)
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
    await expect(disclosure).not.toHaveAttribute("open");
    await expect(upcoming).toContainText(language === "ar" ? "العصر بعد ١٥ دقيقة · " : "Asr in 15 minutes · ");
    await expect(upcoming).toContainText("Africa/Cairo");
    await expect(upcoming.locator("time").first()).toHaveAttribute("datetime", /^2026-11-05T/);
    expect(
      await disclosure.evaluate((node) =>
        Boolean(
          node.compareDocumentPosition(document.querySelector('[data-testid="reminder-readiness"]')!) &
          Node.DOCUMENT_POSITION_PRECEDING,
        ),
      ),
    ).toBe(true);
    const preview = upcoming.getByRole("link", { name: t(language, "notifications.preview") }).first();
    await expect(preview).toBeVisible();
    await page.screenshot({ path: info.outputPath("notification-settings.png") });

    await preview.focus();
    await page.keyboard.press("Enter");
    const sheet = page.getByRole("dialog").filter({ has: page.locator("blockquote") });
    await expect(sheet).toBeVisible();
    await expect(sheet.locator("blockquote")).toHaveAttribute("dir", language === "ar" ? "rtl" : "ltr");
    await expect(sheet.locator("blockquote")).toHaveText(language === "ar" ? asrEvidence.arabic : asrEvidence.english);
    await expect(sheet.getByRole("link", { name: t(language, "notifications.fullSource") })).toHaveAttribute(
      "href",
      /^https:\/\/sunnah\.com\/bukhari:(555|574)$/,
    );
    const bounds = (await sheet.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
    expect(bounds.y).toBeGreaterThanOrEqual(0);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(height + 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const background = await sheet.evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(background).not.toMatch(/transparent|rgba\(|\/\s*(?:0?\.\d+|0)\s*\)/);
    const close = sheet.getByRole("button", { name: t(language, "common.close") });
    expect(
      await close.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
        return element.contains(hit);
      }),
    ).toBe(true);
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="evidence-source-sheet"]').analyze()).violations,
    ).toEqual([]);
    await page.screenshot({ path: info.outputPath("notification-source.png") });
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);
    await expect(preview).toBeFocused();

    await upcoming.getByText(t(language, "notifications.upcoming"), { exact: true }).click();
    await expect(upcoming.getByRole("link", { name: t(language, "notifications.preview") })).toHaveCount(4);
    await disclosure.locator("summary").click();
    await expect(page.getByRole("button", { name: t(language, "notifications.testNotification") })).toBeVisible();
    if (width === 390) {
      const salawat = page.getByRole("switch", { name: t(language, "notifications.fridaySalawat"), exact: true });
      const fasting = page.getByRole("switch", { name: t(language, "notifications.fastingPreparation"), exact: true });
      const overnight = page.getByRole("switch", { name: t(language, "notifications.beforeFajrDua"), exact: true });
      for (const choice of [salawat, fasting, overnight]) await expect(choice).toHaveAttribute("aria-checked", "false");
      await salawat.click();
      await expect(salawat).toHaveAttribute("aria-checked", "true");
      await expect(page.getByText(t(language, "notifications.saved"))).toBeVisible();
      await expect
        .poll(async () =>
          page.evaluate(
            () =>
              JSON.parse(localStorage.getItem("azkarapp.state.v1") ?? "{}").settings?.reminders?.fridaySalawat?.enabled,
          ),
        )
        .toBe(true);
      await page.screenshot({ path: info.outputPath("notification-context-choices.png") });
      await page.getByRole("button", { name: t(language, "notifications.customize"), exact: true }).click();
      await page.getByRole("checkbox", { name: t(language, "notifications.asr"), exact: true }).uncheck();
      await expect(page.getByText(t(language, "notifications.choosePrayer"))).toBeVisible();
    }
  });
}

for (const language of ["ar", "en"] as const) {
  test(`all reminder selection and prayer customization reflow in ${language}`, async ({ page }, info) => {
    await page.addInitScript(
      ({ language, reminders }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        if (!localStorage.getItem("azkarapp.state.v1"))
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, themeMode: "midnight", reduceMotion: true, reminders },
              profile: { isGuest: true },
            }),
          );
        Object.defineProperty(window, "Notification", { configurable: true, value: { permission: "granted" } });
      },
      { language, reminders: REMINDERS_OFF },
    );
    await page.goto("/#/settings/notifications");
    await page.getByRole("button", { name: t(language, "notifications.selectAll"), exact: true }).click();
    const panel = page.locator(".notification-settings");
    await expect(panel.getByRole("switch", { checked: true })).toHaveCount(10);
    await page.reload();
    await expect(panel.getByRole("switch", { checked: true })).toHaveCount(10);
    for (const viewport of [
      { width: 390, height: 844, scale: 100 },
      { width: 320, height: 760, scale: 200 },
      { width: 820, height: 1024, scale: 100 },
      { width: 1440, height: 1000, scale: 100 },
    ]) {
      await page.setViewportSize(viewport);
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale}%`;
      }, viewport.scale);
      const customize = page.getByRole("button", { name: t(language, "notifications.customize"), exact: true });
      await customize.focus();
      await expect(customize).toBeFocused();
      await expect(customize).toBeInViewport();
      await page.screenshot({ path: info.outputPath(`overview-${viewport.width}-${viewport.scale}.png`) });
      await customize.press("Enter");
      const prayers = panel.locator(".notification-prayer-options");
      await expect(prayers.getByRole("checkbox", { checked: true })).toHaveCount(5);
      expect(await prayers.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      expect(await panel.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      await prayers.scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath(`customize-${viewport.width}-${viewport.scale}.png`) });
      await page.getByRole("button", { name: t(language, "notifications.closeCustomization"), exact: true }).click();
      const timeTrigger = panel.getByRole("button", { name: new RegExp(t(language, "notifications.morning")) });
      await timeTrigger.click();
      const picker = page.getByTestId("reminder-time-picker");
      await expect(picker).toBeVisible();
      const pickerBox = (await picker.boundingBox())!;
      expect(pickerBox.x).toBeGreaterThanOrEqual(0);
      expect(pickerBox.x + pickerBox.width).toBeLessThanOrEqual(viewport.width + 1);
      expect(await picker.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      await page.screenshot({ path: info.outputPath(`time-picker-${viewport.width}-${viewport.scale}.png`) });
      await picker.getByRole("combobox", { name: t(language, "notifications.timeMinute"), exact: true }).click();
      const minute = page.getByRole("option", { name: language === "ar" ? "٠٥" : "05", exact: true });
      await minute.scrollIntoViewIfNeeded();
      const optionBox = (await minute.boundingBox())!;
      expect(optionBox.height).toBeGreaterThanOrEqual(44);
      expect(optionBox.x).toBeGreaterThanOrEqual(0);
      expect(optionBox.x + optionBox.width).toBeLessThanOrEqual(viewport.width + 1);
      await page.screenshot({ path: info.outputPath(`time-options-${viewport.width}-${viewport.scale}.png`) });
      await minute.click();
      await picker.getByRole("button", { name: t(language, "notifications.timeConfirm"), exact: true }).click();
      await expect(picker).toHaveCount(0);
      await expect(timeTrigger).toBeFocused();
      await expect
        .poll(() =>
          page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.reminders.morning.time),
        )
        .toMatch(/:05$/);
    }
    expect((await new AxeBuilder({ page }).include(".notification-settings").analyze()).violations).toEqual([]);
    await page.getByRole("button", { name: t(language, "notifications.deselectAll"), exact: true }).click();
    await expect(panel.getByRole("switch", { checked: false })).toHaveCount(10);
    await page.reload();
    await expect(panel.getByRole("switch", { checked: false })).toHaveCount(10);
  });
}
