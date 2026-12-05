import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Guards DEC-064 / F02, F03, F04 and closes the gap named in F32: these defects
 * are invisible to axe. When the Tailwind source scan stopped compiling the
 * primitives' utilities, the confirm dialog's roles, labels and contrast stayed
 * correct while it rendered at the shell's top-left at full width behind a
 * fully transparent scrim. Only geometry assertions catch that.
 */

async function openReturningGuest(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    window.localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "en", themeMode: "midnight", reduceMotion: true, hapticFeedback: false },
        profile: { displayName: "Guest", lastPhoneNumber: "", isGuest: true },
        completed: { morning: [], evening: [], before_sleep: [] },
        sessions: [],
      }),
    );
  });
  await page.goto("/");
  await expect(page.getByRole("navigation").first()).toBeVisible({ timeout: 10_000 });
}

/**
 * Colors reach `getComputedStyle` in whichever space the engine chose —
 * `rgba(0, 0, 0, 0.5)`, `rgb(0 0 0 / 50%)` or `oklab(0 0 0 / 0.5)`. Read the
 * alpha channel out of any of them; a value the browser omits means opaque.
 */
async function backgroundAlpha(locator: Locator): Promise<number> {
  const color = await locator.evaluate((element) => getComputedStyle(element).backgroundColor);
  if (color === "transparent" || color === "") return 0;

  const slashAlpha = /\/\s*([\d.]+)(%?)\s*\)/.exec(color);
  if (slashAlpha) {
    const value = Number.parseFloat(slashAlpha[1]!);
    return slashAlpha[2] === "%" ? value / 100 : value;
  }

  const legacyAlpha = /rgba\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*([\d.]+)\s*\)/.exec(color);
  return legacyAlpha ? Number.parseFloat(legacyAlpha[1]!) : 1;
}

test("the destructive-action confirm dialog is centred behind a dimming scrim", async ({ page }) => {
  await openReturningGuest(page);

  if (await page.getByTestId("nav-more").isVisible()) {
    await page.getByTestId("nav-more").click();
    await page.getByRole("button", { name: /^Settings/ }).click();
  } else {
    await page.getByTestId("nav-settings").click();
  }
  await page.getByRole("button", { name: /Account & data/ }).click();
  const eraseButton = page.getByRole("button", { name: "Erase local data", exact: true });
  await eraseButton.focus();
  await page.keyboard.press("Enter");

  const dialog = page.locator('[data-slot="alert-dialog-content"]');
  const overlay = page.locator('[data-slot="alert-dialog-overlay"]');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancel", exact: true })).toBeFocused();

  const dialogBox = await dialog.boundingBox();
  const shellBox = await page.locator(".app-shell").boundingBox();
  expect(dialogBox).not.toBeNull();
  expect(shellBox).not.toBeNull();
  if (!dialogBox || !shellBox) return;

  // Centred, not pinned to the portal container's top-left corner.
  const offsetX = dialogBox.x + dialogBox.width / 2 - (shellBox.x + shellBox.width / 2);
  const offsetY = dialogBox.y + dialogBox.height / 2 - (shellBox.y + shellBox.height / 2);
  expect(Math.abs(offsetX)).toBeLessThanOrEqual(2);
  expect(Math.abs(offsetY)).toBeLessThanOrEqual(2);

  // max-w-[calc(100%-2rem)] keeps a gutter rather than filling the shell edge to edge.
  expect(dialogBox.width).toBeLessThanOrEqual(shellBox.width - 32 + 1);

  // The scrim must actually dim; a transparent overlay reads as no scrim at all.
  expect(await backgroundAlpha(overlay)).toBeGreaterThan(0.1);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(eraseButton).toBeFocused();

  // Verify pointer dismissal also returns to the keyboard position.
  await eraseButton.click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(eraseButton).toBeFocused();
});

test("menus stay inside a 320px viewport and keep their item geometry", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await openReturningGuest(page);
  await page.goto("/#/friday/salawat");

  const trigger = page.getByRole("button", { name: "More options" });
  await expect(trigger).toBeVisible();
  await trigger.click();

  const menu = page.locator('[data-slot="dropdown-menu-content"]');
  await expect(menu).toBeVisible();

  const menuBox = await menu.boundingBox();
  expect(menuBox).not.toBeNull();
  if (!menuBox) return;

  const viewport = page.viewportSize();
  expect(viewport).not.toBeNull();
  if (!viewport) return;

  expect(menuBox.x).toBeGreaterThanOrEqual(0);
  expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(viewport.width);

  // min-w-[8rem] and the available-height clamp both come from the primitive.
  expect(menuBox.width).toBeGreaterThanOrEqual(128);
  const maxHeight = await menu.evaluate((element) => getComputedStyle(element).maxHeight);
  expect(maxHeight).not.toBe("none");

  // rounded-sm and the ps-8 indicator gutter are primitive-only utilities.
  const firstItem = menu.getByRole("menuitem").first();
  const itemStyle = await firstItem.evaluate((element) => {
    const style = getComputedStyle(element);
    return { radius: style.borderTopLeftRadius, paddingInlineStart: style.paddingInlineStart };
  });
  expect(Number.parseFloat(itemStyle.radius)).toBeGreaterThan(0);
  expect(Number.parseFloat(itemStyle.paddingInlineStart)).toBeGreaterThan(0);
});

test("radio menu items keep their logical-end indicator gutter in Arabic", async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 900 });
  await page.addInitScript(() => {
    window.localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    window.localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", themeMode: "midnight", reduceMotion: true, hapticFeedback: false },
        profile: { displayName: "Guest", lastPhoneNumber: "", isGuest: true },
        completed: { morning: [], evening: [], before_sleep: [] },
        sessions: [],
      }),
    );
  });
  await page.goto("/#/friday/salawat");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

  await page.getByTestId("counter-target-filter").click();
  const menu = page.locator('[data-slot="dropdown-menu-content"]');
  await expect(menu).toBeVisible();

  const item = menu.getByRole("menuitemradio").first();
  const geometry = await item.evaluate((element) => {
    const style = getComputedStyle(element);
    const indicator = element.querySelector(":scope > span:last-child");
    const itemRect = element.getBoundingClientRect();
    const indicatorRect = indicator?.getBoundingClientRect();
    return {
      paddingInlineEnd: Number.parseFloat(style.paddingInlineEnd),
      // In RTL the logical end edge is the left edge.
      indicatorInsetFromLogicalEnd: indicatorRect ? indicatorRect.left - itemRect.left : null,
    };
  });

  expect(geometry.paddingInlineEnd).toBeGreaterThanOrEqual(24);
  expect(geometry.indicatorInsetFromLogicalEnd).not.toBeNull();
  expect(geometry.indicatorInsetFromLogicalEnd ?? -1).toBeGreaterThanOrEqual(0);
  expect(geometry.indicatorInsetFromLogicalEnd ?? 999).toBeLessThanOrEqual(16);
});

/* ── Library section tabs: visible, bounded, and direction-aware ── */

async function openLibrarySectionTabs(page: Page, language: "ar" | "en") {
  await page.addInitScript((selected) => {
    window.localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    window.localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: selected, themeMode: "midnight", reduceMotion: true, hapticFeedback: false },
        profile: { displayName: "Guest", lastPhoneNumber: "", isGuest: true },
        completed: { morning: [], evening: [], before_sleep: [] },
        sessions: [],
      }),
    );
  }, language);
  await page.goto("/");
  await expect(page.getByRole("navigation").first()).toBeVisible({ timeout: 10_000 });
  await page.getByTestId("nav-azkar").click();
  const tablist = page.getByRole("tablist");
  await expect(tablist).toBeVisible();
  return {
    tablist,
    collections: page.getByTestId("library-section-collections"),
    saved: page.getByTestId("library-section-saved"),
  };
}

test("Library section tabs mirror keyboard movement in both reading directions", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  const ltr = await openLibrarySectionTabs(page, "en");
  await ltr.collections.focus();
  await page.keyboard.press("ArrowRight");
  await expect(ltr.saved).toHaveAttribute("aria-selected", "true");

  const rtl = await openLibrarySectionTabs(page, "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await rtl.collections.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(rtl.saved).toHaveAttribute("aria-selected", "true");
});

test("Library section tabs stay bounded and meet the 44px target floor", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const { tablist, collections, saved } = await openLibrarySectionTabs(page, "en");
  const listBounds = await tablist.boundingBox();
  expect(listBounds).not.toBeNull();

  for (const tab of [collections, saved]) {
    const bounds = await tab.boundingBox();
    expect(bounds).not.toBeNull();
    expect(await tab.evaluate((element) => (element as HTMLElement).offsetHeight)).toBeGreaterThanOrEqual(44);
    expect(bounds!.x).toBeGreaterThanOrEqual(listBounds!.x - 1);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(listBounds!.x + listBounds!.width + 1);
  }
});
