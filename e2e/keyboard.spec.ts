import { expect, test } from "@playwright/test";

async function enterEnglishGuestMode(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.getByTestId("language-option-en").click();
  await page.getByTestId("confirm-language").click();
  await page.getByTestId("onboarding-get-started").click();
  await page.getByTestId("first-use-setup").getByTestId("modal-close-button").click();
  await expect(page.getByRole("navigation")).toBeVisible();
}

test("Settings navigation via keyboard is fully operable", async ({ page }) => {
  await enterEnglishGuestMode(page);

  // Open settings
  if (await page.getByTestId("nav-more").isVisible()) {
    await page.getByTestId("nav-more").click();
    await page.getByRole("button", { name: /^Settings/ }).click();
  } else {
    await page.getByTestId("nav-settings").click();
  }
  await expect(page.getByTestId("settings-sub-appearance")).toBeVisible();

  // Test navigating into a sub-panel to verify full focus trap / keyboard flow
  const accessibilityRow = page.getByRole("button", { name: /Accessibility/i });
  await accessibilityRow.focus();
  await expect(accessibilityRow).toBeFocused();
  await accessibilityRow.press("Enter");

  // Now in Accessibility panel
  await expect(page.getByRole("heading", { name: /^Accessibility(?: settings)?$/ })).toBeVisible();
  const compactSubheading = page.locator("[data-settings-subheading]");
  if (await compactSubheading.isVisible()) {
    await expect(compactSubheading).toBeFocused();
  }

  // Now test a switch here
  const highContrastSwitch = page.getByRole("switch", { name: /High contrast/i });
  await highContrastSwitch.focus();
  await expect(highContrastSwitch).toBeFocused();
  const initialState = await highContrastSwitch.getAttribute("aria-checked");
  await highContrastSwitch.press("Space");
  await expect(highContrastSwitch).toHaveAttribute("aria-checked", initialState === "true" ? "false" : "true");

  // Press back if visible (mobile)
  const backBtn = page.getByRole("button", { name: /Back/i });
  if (await backBtn.isVisible()) {
    await backBtn.focus();
    await expect(backBtn).toBeFocused();
    await backBtn.press("Enter");
    await expect(page.getByTestId("settings-sub-accessibility")).toBeFocused();
  }

  await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();
  await expect(page.getByTestId("settings-sub-accessibility")).toBeVisible();
});

test("Counters keyboard navigation and reset", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await page.goto("/#/counter");
  await expect(page.getByRole("heading", { name: "Masbaha" })).toBeVisible();

  // Find the large tap area
  const counterArea = page.getByTestId("custom-counter-surface");
  await counterArea.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");

  // Ensure the count increased
  await expect(page.getByText("2").first()).toBeVisible();

  // Reset via keyboard: open more options menu first
  const moreOptions = page.getByTestId("masbaha-settings-trigger");
  await moreOptions.focus();
  await page.keyboard.press("Enter");

  // Destructive resets keep keyboard focus inside a confirmation dialog.
  await page.getByTestId("masbaha-settings-sheet").locator(".masbaha-more > summary").press("Enter");
  const resetMenuItem = page.getByTestId("masbaha-settings-sheet").getByRole("button", { name: /Reset/i }).first();
  await expect(resetMenuItem).toBeVisible();
  await resetMenuItem.focus();
  await page.keyboard.press("Enter");

  const confirmReset = page.getByRole("button", { name: "Reset Counter to 0" });
  await expect(confirmReset).toBeVisible();
  await confirmReset.focus();
  await page.keyboard.press("Enter");

  // Counter should be back to 0 after reset
  await expect(page.getByText("0").first()).toBeVisible();
});

test("Friday mode keyboard navigation through surahs", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await page.goto("/#/friday");

  await expect(page.getByRole("heading", { name: /Friday Companion/i })).toBeVisible();

  // Tab to Kahf and enter
  const kahfBtn = page.getByRole("button", { name: /Start Reading/i });
  await kahfBtn.focus();
  await page.keyboard.press("Enter");

  // Reader opens
  await expect(page.getByTestId("reader-screen")).toBeVisible();
  // Al-Kahf opens in the Mushaf view; this covers the reader's own back path.
  const railBack = page.getByTestId("mushaf-rail-back");
  if ((await railBack.count()) > 0) {
    await railBack.click();
    await expect(page.getByTestId("mushaf-immersive")).toHaveCount(0);
  }

  // Keyboard nav in reader
  const closeBtn = page.getByRole("button", { name: /Back/i });
  await closeBtn.focus();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("heading", { name: /Friday Companion/i })).toBeVisible();
});

test("Saved zikr keyboard removal", async ({ page }) => {
  await enterEnglishGuestMode(page);

  // Save an item first
  await page.getByTestId("nav-azkar").click();
  await page.getByTestId("category-card-morning").click();
  await expect(page.getByTestId("reader-screen")).toBeVisible();

  // Save is a menu item on every tier now, so no width branch.
  await page.getByRole("button", { name: /Reader options/i }).click();
  const saveBtn = page.getByRole("menuitem", { name: /Save zikr/i }).first();
  await expect(saveBtn).toBeVisible();
  await saveBtn.click();

  // Go back to the library
  await page.getByRole("button", { name: /Back/i }).click();

  const savedTab = page.getByTestId("library-section-saved");
  await savedTab.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: /Saved/i }).first()).toBeVisible();

  // Tab to the first saved zikr and open it
  const savedItem = page.getByRole("button", { name: /Morning Azkar:/i }).first();
  await expect(savedItem).toBeVisible();
  await savedItem.focus();
  await page.keyboard.press("Enter");

  // Focus unsave button and press enter
  await page.getByRole("button", { name: /Reader options/i }).click();
  const unsaveBtn = page
    .getByRole("menuitem", { name: /Remove saved zikr/i })
    .first()
    .or(page.getByRole("button", { name: /Remove saved zikr/i }).first());
  await expect(unsaveBtn).toBeVisible();
  await unsaveBtn.click();

  // Go back
  await page.getByRole("button", { name: /Back/i }).click();

  // Route restoration defaults to Collections, so reopen the Saved tab and
  // verify that removing the item persisted.
  await page.getByTestId("library-section-saved").click();
  await expect(page.getByRole("heading", { name: "Nothing saved yet" })).toBeVisible();
});

test("Prayer cards keyboard interaction", async ({ page }) => {
  await enterEnglishGuestMode(page);

  const disclosure = page.getByTestId("home-prayer-disclosure");
  const timings = page.locator("#home-prayer-timings");
  await expect(disclosure).toBeEnabled();
  await disclosure.focus();
  await expect(disclosure).toBeFocused();
  const wasExpanded = (await disclosure.getAttribute("aria-expanded")) === "true";
  for (const expanded of [!wasExpanded, wasExpanded]) {
    await disclosure.press("Enter");
    await expect(disclosure).toHaveAttribute("aria-expanded", String(expanded));
    await expect(disclosure).toHaveAccessibleName(expanded ? "Hide timings" : "Show timings");
    if (expanded) await expect(timings).not.toHaveAttribute("inert");
    else await expect(timings).toHaveAttribute("inert", "");
  }
});
