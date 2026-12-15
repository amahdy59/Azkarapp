import { openMushafOptions } from "./helpers/mushaf-options";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { installTajweedFixture } from "./helpers/tajweed-page-fixture";
import { tajweedPagesText } from "../src/app/i18n/tajweedPages";
import { t } from "../src/app/i18n";
import { formatNumerals } from "../src/app/formatting";
import { startOutageOrigin } from "./helpers/outage-origin";
test.use({ isMobile: false, hasTouch: false, deviceScaleFactor: 1 });
async function enter(
  page: Page,
  language: "ar" | "en" = "en",
  storage?: "denied" | "quota",
  origin = "",
  layout: "single" | "spread" = "single",
) {
  await page.setViewportSize({ width: layout === "spread" ? 1600 : 1440, height: layout === "spread" ? 800 : 950 });
  await page.addInitScript(
    ({ language, storage, layout }) => {
      if (storage === "denied")
        Object.defineProperty(window, "indexedDB", {
          get() {
            throw new DOMException("Denied", "SecurityError");
          },
        });
      if (storage === "quota") {
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (...args) {
          if (this.transaction.db.name === "azkar-tajweed-pages-v1")
            throw new DOMException("Quota", "QuotaExceededError");
          return put.apply(this, args);
        };
      }
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "light", appMaterial: "solid", reduceMotion: true },
            profile: { isGuest: true },
            mushafLayout: layout,
          }),
        );
    },
    { language, storage, layout },
  );
  await page.goto(`${origin}/#/quran/42`);
  await expect(page.locator(".mushaf-page-canvas").first()).toBeVisible();
}
async function options(page: Page, language: "ar" | "en" = "en") {
  await openMushafOptions(page, "tajweed");
  const panel = page.getByTestId("mushaf-tajweed-options");
  await expect(panel).toBeVisible();
  return { panel, toggle: panel.getByRole("switch", { name: tajweedPagesText(language).title }) };
}
for (const language of ["ar", "en"] as const)
  test(`optional signed colour page survives resource outage and removes separately ${language} @cross-browser`, async ({
    page,
  }, info) => {
    const control = await installTajweedFixture(page);
    await enter(page, language);
    expect(control.requests).toBe(0);
    let { panel, toggle } = await options(page, language);
    await toggle.click();
    await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText(language).saved);
    await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(1);
    await panel.locator("summary").click();
    await expect(panel.getByTestId("tajweed-source-word-groups")).toContainText(tajweedPagesText(language).groups[5]!);
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="mushaf-settings-sheet"]').analyze()).violations,
    ).toEqual([]);
    await page.screenshot({ path: info.outputPath(`tajweed-settings-${language}.png`) });
    control.offline = true;
    await page.reload();
    ({ panel, toggle } = await options(page, language));
    if ((await toggle.getAttribute("aria-checked")) !== "true") await toggle.click();
    await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText(language).saved);
    await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(1);
    await panel.locator("summary").click();
    await panel.getByRole("button", { name: tajweedPagesText(language).remove }).click();
    await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText(language).removed);
    await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(0);
    await expect(page.locator(".mushaf-page-canvas").first()).toBeVisible();
  });
for (const storage of ["denied", "quota"] as const)
  test(`storage ${storage} retains verified visit reading @cross-browser`, async ({ page }) => {
    await installTajweedFixture(page);
    await enter(page, "en", storage);
    const { panel, toggle } = await options(page);
    await toggle.click();
    await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").visit);
    await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(1);
  });
test("signed corrections replace saved pages and withdrawal prevents old-copy reuse @cross-browser", async ({
  page,
}) => {
  const control = await installTajweedFixture(page);
  await enter(page);
  const { panel, toggle } = await options(page);
  await toggle.click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").saved);
  control.version = 2;
  await toggle.click();
  await toggle.click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").saved);
  await panel.locator("summary").click();
  await expect(panel.getByRole("combobox")).toContainText("Corrected fixture word");
  control.withdrawn = true;
  await toggle.click();
  await toggle.click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").error);
  await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(0);
  control.offline = true;
  await panel.getByRole("button", { name: tajweedPagesText("en").retry }).click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").error);
});
test("narrow enlarged options recover and source font works across themes @cross-browser", async ({ page }, info) => {
  await installTajweedFixture(page);
  await enter(page);
  const { panel, toggle } = await options(page);
  await toggle.click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").saved);
  await openMushafOptions(page, "appearance");
  for (const theme of ["dark", "midnight", "light"] as const) {
    await page.getByTestId(`mushaf-theme-option-${theme}`).click();
    await expect(page.locator('[data-qcf-edition="v4-tajweed"] [data-mushaf-column]').first()).toHaveCSS(
      "font-palette",
      /--qcf-v4-42/,
    );
  }
  await openMushafOptions(page, "tajweed");
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").saved);
  await page.setViewportSize({ width: 320, height: 780 });
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  await expect(panel).toBeVisible();
  await toggle.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
  await page.screenshot({ path: info.outputPath("tajweed-options-320-200.png") });
  await page
    .getByTestId("mushaf-settings-sheet")
    .getByRole("button", { name: t("en", "common.close"), exact: true })
    .last()
    .click();
});
test("saved colour page reopens through the service worker with the app origin stopped @cross-browser", async ({
  page,
  baseURL,
}) => {
  const origin = await startOutageOrigin(baseURL!);
  try {
    const control = await installTajweedFixture(page);
    await enter(page, "en", undefined, origin.url);
    let ui = await options(page);
    await ui.toggle.click();
    await expect(ui.panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").saved);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    control.offline = true;
    await origin.stop();
    await expect(fetch(origin.url)).rejects.toThrow();
    const response = await page.reload({ waitUntil: "domcontentloaded" });
    expect(response?.fromServiceWorker()).toBe(true);
    ui = await options(page);
    if ((await ui.toggle.getAttribute("aria-checked")) !== "true") await ui.toggle.click();
    await expect(ui.panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").saved);
    await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(1);
  } finally {
    await origin.stop();
  }
});
for (const failure of ["corrupt", "forged"] as const)
  test(`rejects ${failure} source resources and recovers explicitly @cross-browser`, async ({ page }) => {
    const control = await installTajweedFixture(page);
    control[failure] = true;
    await enter(page);
    const { panel, toggle } = await options(page);
    await toggle.click();
    await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").error);
    await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(0);
    control[failure] = false;
    await panel.getByRole("button", { name: tajweedPagesText("en").retry }).click();
    await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").saved);
  });
test("system contrast keeps standard reading and requests no optional resource @cross-browser", async ({ page }) => {
  const control = await installTajweedFixture(page);
  await page.emulateMedia({ forcedColors: "active" });
  await enter(page);
  const { panel, toggle } = await options(page);
  await toggle.click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").system);
  expect(control.requests).toBe(0);
  await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(0);
  // Returning from system contrast must not load a renderer the reader turned off.
  await toggle.click();
  await page.emulateMedia({ forcedColors: "none" });
  expect(control.requests).toBe(0);
});

test("a different marker line keeps the standard page until matching colours return @cross-browser", async ({
  page,
}) => {
  const control = await installTajweedFixture(page);
  control.mismatch = true;
  await enter(page, "ar");
  const { panel, toggle } = await options(page, "ar");
  const canvas = page.locator(".mushaf-page-canvas").first();
  const before = await canvas.textContent();
  await toggle.click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("ar").mismatch);
  await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(0);
  expect(await canvas.textContent()).toEqual(before);
  await expect(toggle).toBeFocused();
  const priorRequests = control.requests;
  await panel.getByRole("button", { name: tajweedPagesText("ar").retry }).click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("ar").mismatch);
  // A retry checks the signed manifest without fetching the same incompatible page.
  expect(control.requests - priorRequests).toBe(1);
  await expect(toggle).toBeFocused();
  control.mismatch = false;
  await page.evaluate(() => window.dispatchEvent(new Event("azkar-tajweed-content")));
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("ar").saved);
  await expect(toggle).toBeFocused();
  await expect(page).toHaveURL(/quran\/42$/);
});

test("equal word codes with different font metrics keep Tajweed size and slot positions @cross-browser", async ({
  page,
}) => {
  const control = await installTajweedFixture(page);
  control.differentFont = true;
  await enter(page);
  const { panel, toggle } = await options(page);
  const canvas = page.locator(".mushaf-page-canvas").first();
  await expect(canvas).toHaveAttribute("data-mushaf-rendering", "qcf-v2");
  const layout = () =>
    canvas.evaluate((node) => ({
      fit: (node as HTMLElement).style.getPropertyValue("--mushaf-fit"),
      measure: (node as HTMLElement).style.getPropertyValue("--mushaf-measure"),
      slots: Array.from(node.querySelectorAll("[data-mushaf-line]"), (el) => el.getBoundingClientRect().toJSON()),
    }));
  const before = await layout();
  expect(before.slots.length).toBeGreaterThan(0);
  await toggle.click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").saved);
  await expect(toggle).toBeFocused();
  await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(1);
  const after = await layout();
  expect(after.fit).toBe(before.fit);
  expect(after.measure).toBe(before.measure);
  expect(after.slots).toEqual(before.slots);
});

test("a spread verifies one catalogue and falls back together when one marker moves @cross-browser", async ({
  page,
}) => {
  const control = await installTajweedFixture(page);
  await enter(page, "en", undefined, "", "spread");
  const canvas = page.locator(".mushaf-page-canvas");
  await expect(canvas).toHaveCount(2);
  const { panel, toggle } = await options(page);
  const geometry = () =>
    canvas
      .locator("[data-mushaf-line-content] > *")
      .evaluateAll((nodes) => nodes.map((node) => [node.textContent, node.getBoundingClientRect().toJSON()]));
  await expect(canvas.locator("[data-mushaf-line-content] > *")).toHaveCount(6);
  await expect(page.locator('[data-mushaf-rendering="qcf-v2"]')).toHaveCount(2);
  const baseline = await geometry();
  await toggle.click();
  const status = panel.getByTestId("tajweed-page-status");
  await expect(status).toHaveText(tajweedPagesText("en").saved);
  expect(control.manifests).toBe(1);
  await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(2);
  expect(await geometry()).toEqual(baseline);
  await toggle.click();
  control.mismatch = true;
  await toggle.click();
  await expect(status).toHaveText(tajweedPagesText("en").mismatch);
  await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(0);
  expect(await geometry()).toEqual(baseline);
});

test("switching off during a font download keeps the printed page and permits retry @cross-browser", async ({
  page,
}) => {
  await installTajweedFixture(page);
  await enter(page);
  const { panel, toggle } = await options(page);
  const font = "**/fonts/quran/hafs/v4/colrv1/woff2/p42.woff2";
  const blocked = page.waitForRequest(font);
  let resume!: () => void;
  const gate = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route(
    font,
    async (route) => {
      await gate;
      await route.fallback();
    },
    { times: 1 },
  );
  try {
    await toggle.click();
    await blocked;
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
  } finally {
    resume();
  }
  await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(0);
  await toggle.click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").saved);
  await expect(toggle).toBeFocused();
});

test("saved Tajweed page loads offline even when qcf-v2 font is unavailable @cross-browser", async ({ page }) => {
  const control = await installTajweedFixture(page);
  await enter(page);
  let { panel, toggle } = await options(page);
  await toggle.click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").saved);
  control.offline = true;
  await page.evaluate(async () => {
    await caches.delete("azkar-qcf-fonts-v1");
  });
  await page.reload();
  ({ panel, toggle } = await options(page));
  if ((await toggle.getAttribute("aria-checked")) !== "true") await toggle.click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("en").saved);
  await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(1);
});

for (const language of ["ar", "en"] as const) {
  test(`dedicated Tajweed tab, interactive Color Guide, click-to-learn popover, rule focus, and persistence (${language})`, async ({
    page,
  }, info) => {
    await installTajweedFixture(page);
    await enter(page, language);

    const { panel, toggle } = await options(page, language);
    await expect(panel.getByTestId("tajweed-advanced-options")).toHaveCount(0);
    await toggle.click();
    await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText(language).saved);
    await expect(panel.getByTestId("tajweed-advanced-options")).toBeVisible();

    // Verify highlighting styles do not alter V4 geometry or palette
    const canvas = page.locator('[data-qcf-edition="v4-tajweed"]').first();
    const initialSlots = await canvas
      .locator("[data-mushaf-line]")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
    for (const style of ["none", "letter", "word", "ayah", "word-ayah"] as const) {
      await panel.getByTestId(`tajweed-highlight-${style}`).click();
      await expect(canvas).toHaveAttribute("data-tajweed-highlight", style);
    }
    const afterSlots = await canvas
      .locator("[data-mushaf-line]")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
    expect(afterSlots).toEqual(initialSlots);

    // Open interactive Color Guide (desktop SidePanel)
    await panel.getByTestId("tajweed-open-guide-btn").click();
    const guide = page.getByTestId("mushaf-tajweed-guide");
    await expect(guide).toBeVisible();
    await expect(guide.getByTestId("tajweed-guide-rule-6")).toBeVisible();
    await expect(guide.getByTestId("tajweed-guide-rule-8")).toBeVisible();

    // Switch to "On this page" view — synthetic page 42 fixture has groups 6 and 3 only
    await guide.getByTestId("tajweed-guide-tab-page").click();
    await expect(guide.getByTestId("tajweed-guide-rule-6")).toBeVisible();
    await expect(guide.getByTestId("tajweed-guide-rule-3")).toBeVisible();
    await expect(guide.getByTestId("tajweed-guide-rule-8")).toHaveCount(0);

    // Expand rule details and verify verified Quranic example
    await guide.getByTestId("tajweed-guide-details-6").click();
    await expect(guide.getByTestId("tajweed-guide-rule-6")).toContainText(formatNumerals("2:3", language));

    // Focus rule 6 and verify focus state, occurrence stepper, and non-focused word muting
    await guide.getByTestId("tajweed-guide-focus-6").click();
    await expect(canvas).toHaveAttribute("data-tajweed-focused", "6");
    await expect(guide.getByTestId("tajweed-guide-occurrence-bar")).toBeVisible();
    await expect(canvas.locator('[data-tajweed-occurrence-active="true"]')).toHaveCount(1);
    const mutedWordFilter = await canvas
      .locator('[data-word-key="2:255:2"] span[aria-hidden="true"]')
      .evaluate((node) => (node as HTMLElement).style.filter);
    expect(mutedWordFilter).toContain("tajweed-mute");

    expect(
      (await new AxeBuilder({ page }).include('[data-testid="mushaf-tajweed-guide"]').analyze()).violations,
    ).toEqual([]);
    await page.screenshot({ path: info.outputPath(`tajweed-guide-${language}.png`) });
    await page.keyboard.press("Escape");
    await expect(guide).toHaveCount(0);

    // Click-to-learn word popover on colored word (does not override glyph colour; shows rule + highlight button)
    const firstWord = canvas.locator('[data-word-key="2:255:1"]');
    await firstWord.click();
    const popover = page.getByTestId("quran-word-popover");
    await expect(popover).toBeVisible();
    await expect(popover.getByTestId("tajweed-popover-body")).toBeVisible();
    await expect(popover.getByTestId("tajweed-popover-rule-0")).toBeVisible();
    expect((await new AxeBuilder({ page }).include('[data-testid="quran-word-popover"]').analyze()).violations).toEqual(
      [],
    );
    await page.screenshot({ path: info.outputPath(`tajweed-popover-${language}.png`) });
    await page.keyboard.press("Escape");
    await expect(popover).toHaveCount(0);
    await expect(firstWord).toBeFocused();

    // Persistence across reload (enabled + highlightStyle + focusedRules) and Reset action
    await page.reload();
    await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(1);
    const { panel: reloadedPanel } = await options(page, language);
    await expect(reloadedPanel.getByTestId("tajweed-highlight-word-ayah")).toHaveAttribute("aria-checked", "true");
    await reloadedPanel.getByTestId("tajweed-reset-btn").click();
    await expect(reloadedPanel.getByTestId("tajweed-highlight-word")).toHaveAttribute("aria-checked", "true");
  });
}

test("mobile Tajweed Color Guide renders compact bottom sheet without horizontal overflow", async ({ page }, info) => {
  await installTajweedFixture(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", themeMode: "midnight", appMaterial: "solid", reduceMotion: true },
        profile: { isGuest: true },
        mushafLayout: "single",
        mushafTajweed: {
          enabled: true,
          interactive: true,
          highlightStyle: "word-ayah",
          focusedRules: [],
          showRuleExplanations: true,
          followRecitation: true,
          explanationLanguage: "app",
        },
      }),
    );
  });
  await page.goto("/#/quran/42");
  await expect(page.locator('[data-qcf-edition="v4-tajweed"]')).toHaveCount(1);

  const { panel } = await options(page, "ar");
  await panel.getByTestId("tajweed-open-guide-btn").click();
  const guide = page.getByTestId("mushaf-tajweed-guide");
  await expect(guide).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
  await page.screenshot({ path: info.outputPath("tajweed-guide-mobile-ar.png") });
});

test("Word Meanings (المعاني) and Interactive Tajweed coexist in one unified popover without conflicts", async ({
  page,
}, info) => {
  await installTajweedFixture(page, { firstWordText: "سِنَةٌۭ" });
  await enter(page, "ar");
  const { panel, toggle } = await options(page, "ar");
  await toggle.click();
  await expect(panel.getByTestId("tajweed-page-status")).toHaveText(tajweedPagesText("ar").saved);
  await page.keyboard.press("Escape");

  // Enable Word Meanings (المعاني) from the Mushaf rail
  await page.getByTestId("mushaf-difficult-words-switch").click();
  const word = page.locator('[data-qcf-edition="v4-tajweed"] [data-word-key="2:255:1"]').first();
  await word.click();

  const popovers = page.getByTestId("quran-word-popover");
  await expect(popovers).toHaveCount(1);
  await expect(popovers.getByTestId("tajweed-popover-body")).toBeVisible();
  await popovers.getByTestId("word-popover-tab-meaning").click();
  await expect(popovers).toContainText("نعاس، وهو بداية النوم.");
  await page.screenshot({ path: info.outputPath("tajweed-meaning-coexistence-ar.png") });
});
