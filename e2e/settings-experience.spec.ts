import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function enterEnglishGuestMode(page: Page) {
  await page.goto("/");
  await page.getByTestId("language-option-en").click();
  await page.getByTestId("confirm-language").click();
  await page.getByTestId("onboarding-get-started").click();
  await page.getByTestId("first-use-setup").getByTestId("modal-close-button").click();
  // Tier-agnostic: the shell mounts BottomNav, NavRail or NavSidebar by width.
  await expect(page.getByRole("navigation")).toBeVisible();
}

async function openSettings(page: Page) {
  if (await page.getByTestId("nav-more").isVisible()) {
    await page.getByTestId("nav-more").click();
    await page.getByRole("button", { name: /^Settings/ }).click();
  } else {
    await page.getByTestId("nav-settings").click();
  }
  await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();
}

async function expectNoWcagViolations(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
}

test("all product themes apply atomically and remain accessible", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await openSettings(page);

  await page.getByTestId("settings-sub-appearance").click();
  const themePicker = page.getByRole("radiogroup", { name: "Choose a color theme" });
  await expect(themePicker).toBeVisible();
  await expect(themePicker.getByRole("radio")).toHaveCount(3);
  await expect(page.getByRole("button", { name: /Appearance (Midnight|Light mode|Dark mode)/ })).toHaveCount(0);

  const expectations = [
    { mode: "midnight", background: "#0a1228", scheme: "dark" },
    { mode: "light", background: "#f2f0eb", scheme: "light" },
    { mode: "dark", background: "#0d0d0d", scheme: "dark" },
  ] as const;

  for (const { mode, background, scheme } of expectations) {
    await page.getByTestId(`theme-option-${mode}`).click();
    await expect(page.locator("html")).toHaveClass(new RegExp(`theme-${mode}`));
    const themeState = await page.evaluate(() => ({
      productThemeClasses: [...document.documentElement.classList].filter((name) => name.startsWith("theme-")),
      background: getComputedStyle(document.documentElement).getPropertyValue("--background").trim(),
      scheme: getComputedStyle(document.documentElement).colorScheme,
    }));
    expect(themeState).toEqual({ productThemeClasses: [`theme-${mode}`], background, scheme });
    await expectNoWcagViolations(page);
  }
});

test("high contrast explains why a selected theme is visually overridden", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Accessibility", exact: true }).click();
  await page.getByRole("switch", { name: "High contrast mode" }).click();
  const backBtn3 = page.getByRole("button", { name: "Back", exact: true });
  if (await backBtn3.isVisible()) {
    await backBtn3.click();
  }

  await page.getByTestId("settings-sub-appearance").click();
  await expect(page.getByRole("heading", { name: "High contrast is overriding theme colors" })).toBeVisible();
  await page.getByRole("button", { name: "Turn off high contrast" }).click();
  await expect(page.getByRole("heading", { name: "High contrast is overriding theme colors" })).toHaveCount(0);
});

test("Reading owns typography and Accessibility links to it", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await openSettings(page);
  await page.getByTestId("settings-sub-accessibility").click();
  await expect(page.getByRole("radiogroup", { name: "Text size" })).toHaveCount(0);
  await page.getByRole("button", { name: "Text size, fonts & reading options" }).click();
  await expect(page).toHaveURL(/#\/settings\/reading$/);
  const picker = page.getByRole("radiogroup", { name: "Text size" });
  await expect(picker.getByRole("radio")).toHaveCount(3);
  await page.getByTestId("reading-text-size-large").click();
  await expect(page.getByTestId("reading-text-size-large")).toBeChecked();
  await page.reload();
  await expect(page.getByTestId("reading-text-size-large")).toBeChecked();
});

test("language changes in place from the Settings selector", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await openSettings(page);

  await page.getByTestId("settings-sub-appearance").click();
  const settingsUrl = page.url();
  const historyLength = await page.evaluate(() => window.history.length);

  const englishButton = page.getByTestId("settings-language-en");
  const arabicButton = page.getByTestId("settings-language-ar");

  await expect(englishButton).toBeVisible();
  await expect(englishButton).toHaveAttribute("aria-checked", "true");
  await expect(arabicButton).toBeVisible();
  await arabicButton.click();

  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(arabicButton).toBeVisible();
  await expect(arabicButton).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("heading", { name: "المظهر واللغة", exact: true })).toBeVisible();
  expect(page.url()).toBe(settingsUrl);
  expect(await page.evaluate(() => window.history.length)).toBe(historyLength);
});

test("segmented controls expose radio-group semantics and arrow-key focus movement", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await openSettings(page);

  await page.getByTestId("settings-sub-appearance").click();
  const group = page.getByRole("radiogroup", { name: "Language" });
  const englishButton = page.getByTestId("settings-language-en");
  const arabicButton = page.getByTestId("settings-language-ar");

  // Radio-group semantics, not role="group" + aria-pressed toggle buttons.
  await expect(group).toBeVisible();
  await expect(englishButton).toHaveAttribute("role", "radio");
  await expect(englishButton).toHaveAttribute("aria-checked", "true");
  await expect(arabicButton).toHaveAttribute("aria-checked", "false");

  // Roving tabindex: only the checked option is tabbable, so the whole group
  // is a single tab stop rather than one stop per option.
  await expect(englishButton).toHaveClass(/text-primary-foreground/);
  await expect(arabicButton).toHaveClass(/text-muted-foreground/);

  await englishButton.focus();
  await expect(englishButton).toHaveAttribute("tabindex", "0");
  await expect(arabicButton).toHaveAttribute("tabindex", "-1");

  // Owner-approved ordinary radio navigation commits focus and selection together.
  await page.keyboard.press("ArrowRight");
  await expect(arabicButton).toHaveAttribute("tabindex", "0");
  await expect(englishButton).toHaveAttribute("tabindex", "-1");
  await expect(arabicButton).toHaveAttribute("aria-checked", "true");
  await expect(englishButton).toHaveAttribute("aria-checked", "false");

  await page.keyboard.press("Space");
  await expect(arabicButton).toHaveAttribute("aria-checked", "true");
  await expect(arabicButton).toHaveClass(/text-primary-foreground/);
  await expect(englishButton).toHaveClass(/text-muted-foreground/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
});

test("forced RTL updates settings controls and their keyboard direction", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await openSettings(page);

  await page.getByTestId("settings-sub-appearance").click();
  const themePicker = page.getByRole("radiogroup", { name: "Choose a color theme" });
  await expect(themePicker).toHaveAttribute("dir", "ltr");

  await page.getByRole("button", { name: "Accessibility", exact: true }).click();
  const colorPicker = page.getByRole("radiogroup", { name: "Color-blind support" });
  await expect(colorPicker).toHaveAttribute("dir", "ltr");

  await page.getByRole("switch", { name: "Right-to-left layout" }).click();
  await expect(colorPicker).toHaveAttribute("dir", "rtl");

  const backBtn2 = page.getByRole("button", { name: "Back", exact: true });
  if (await backBtn2.isVisible()) {
    await backBtn2.click();
  }
  await page.getByTestId("settings-sub-appearance").click();
  await expect(themePicker).toHaveAttribute("dir", "rtl");
});

test("launch-critical settings screens are discoverable and accessible", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await openSettings(page);

  await page.getByTestId("settings-sub-prayer").click();
  await page.getByTestId("settings-sub-location").click();
  await expect(page).toHaveURL(/#\/settings\/location$/);
  await expect(page.getByRole("heading", { name: "Prayer times & location", exact: true })).toBeVisible();
  const moreLocationSettings = page.getByTestId("prayer-more-settings");
  await expect(moreLocationSettings).not.toHaveAttribute("open");
  await moreLocationSettings.locator("summary").click();
  const timeZone = page.getByRole("combobox", { name: "Time zone", exact: true });
  await expect(timeZone).toContainText(/Cairo.*Egypt/);
  await expect(timeZone).toContainText(/UTC\+0[23]:00/);
  await expect(page.getByTestId("daylight-saving-status")).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.location.timeZone))
    .toBe("Africa/Cairo");
  const locationBack = page.getByRole("button", { name: "Back", exact: true });
  if (await locationBack.isVisible()) await locationBack.click();
  else await page.getByTestId("settings-sub-prayer").click();
  await page.getByTestId("settings-sub-notifications").click();
  const prayerReminder = page.getByRole("switch", { name: "Prayer-time reminders" });
  await expect(prayerReminder).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "Customize", exact: true }).click();
  await expect(page.locator("#prayer-reminder-lead")).toBeVisible();
  await expect(page.locator("#prayer-reminder-lead")).toBeEnabled();
  await prayerReminder.click();
  await expect(prayerReminder).toHaveAttribute("aria-checked", "false");
  await expect(page.locator("#prayer-reminder-lead")).toBeDisabled();
  await expectNoWcagViolations(page);
  const backBtn1 = page.getByRole("button", { name: "Back", exact: true });
  if (await backBtn1.isVisible()) {
    await backBtn1.click();
  }

  const destinations = [
    { row: "Content sources & corrections", heading: "Content sources & corrections" },
    { row: "Account & data Activate account", heading: "Account & data" },
    { row: "Help & FAQ", heading: "Help & FAQ" },
    { row: "Privacy & terms", heading: "Privacy & terms" },
  ];

  for (const destination of destinations) {
    await page.getByRole("button", { name: destination.row }).click();
    await expect(page.locator("[data-settings-subheading]").filter({ hasText: destination.heading })).toBeVisible();
    await expectNoWcagViolations(page);
    const backBtn = page.getByRole("button", { name: "Back", exact: true });
    if (await backBtn.isVisible()) {
      await backBtn.click();
    }
  }
});

test("prayer reminder lead time is configurable and persisted after opt-in", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await page.evaluate(() => {
    const key = "azkarapp.state.v1";
    const state = JSON.parse(window.localStorage.getItem(key) ?? "{}") as Record<string, unknown> & {
      settings?: Record<string, unknown> & { reminders?: Record<string, unknown> };
    };
    state.settings = {
      ...state.settings,
      reminders: {
        ...state.settings?.reminders,
        prayer: { enabled: true, leadMinutes: 15 },
      },
    };
    window.localStorage.setItem(key, JSON.stringify(state));
  });
  await page.reload();
  await page.getByRole("navigation").first().waitFor();
  await openSettings(page);
  await page.getByTestId("settings-sub-prayer").click();
  await page.getByTestId("settings-sub-notifications").click();

  const reminderSwitch = page.getByRole("switch", { name: "Prayer-time reminders" });
  await expect(reminderSwitch).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "Customize", exact: true }).click();
  const lead = page.locator("#prayer-reminder-lead");
  await lead.click();
  await page.getByRole("option", { name: "10 minutes before prayer" }).click();
  await expect(lead).toHaveText("10 minutes before prayer");

  await page.reload();
  await page.getByRole("navigation").first().waitFor();
  await openSettings(page);
  await page.getByTestId("settings-sub-prayer").click();
  await page.getByTestId("settings-sub-notifications").click();
  await expect(page.getByRole("switch", { name: "Prayer-time reminders" })).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "Customize", exact: true }).click();
  await expect(page.locator("#prayer-reminder-lead")).toBeVisible();
  await expect(page.locator("#prayer-reminder-lead")).toHaveText("10 minutes before prayer");
  await expectNoWcagViolations(page);
});

test("malformed legacy preferences recover without a blank screen", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: {
          language: "en",
          themeMode: "sepia",
          textSize: "huge",
          reminders: { morning: null, evening: { enabled: true, time: "99:99" } },
        },
        profile: null,
        completed: null,
        sessions: [null, { id: "broken" }],
      }),
    );
  });

  await page.goto("/");
  await expect(page.getByRole("status", { name: "Loading Azkar" })).toHaveCount(0, { timeout: 10_000 });
  await expect(page.getByRole("heading", { name: "Choose Your Language" })).toBeVisible();
  await expect(page.locator("html")).toHaveClass(/theme-midnight/);
  await expect(page.locator("body")).not.toBeEmpty();
});

test("onboarding is shown once and returning users resume at Home", async ({ page }) => {
  await enterEnglishGuestMode(page);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Azkar", exact: true })).toBeVisible({ timeout: 5000 });
  await expect(page.getByRole("heading", { name: "Choose Your Language" })).toHaveCount(0);
  await expect(page.getByRole("navigation")).toBeVisible();
});
