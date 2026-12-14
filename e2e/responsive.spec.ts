import { openProgress } from "./helpers/open-progress";
import { expect, test } from "@playwright/test";

test("the app shell fills the viewport at every tier", async ({ page }) => {
  await page.goto("/");

  const shell = page.locator(".app-shell");
  await expect(shell).toBeVisible();

  const viewport = page.viewportSize();
  const box = await shell.boundingBox();
  expect(viewport).not.toBeNull();
  expect(box).not.toBeNull();

  if (!viewport || !box) return;

  expect(box.width).toBeCloseTo(viewport.width, 0);
  expect(box.height).toBeCloseTo(viewport.height, 0);
  expect(box.x).toBeCloseTo(0, 0);
  expect(box.y).toBeCloseTo(0, 0);
  await expect(shell).toHaveCSS("border-radius", "0px");

  if (viewport.width <= 430) {
    const resizedHeight = Math.max(520, viewport.height - 120);
    await page.setViewportSize({ width: viewport.width, height: resizedHeight });
    await expect
      .poll(async () => {
        const resizedBox = await shell.boundingBox();
        return resizedBox ? { top: resizedBox.y, bottom: resizedBox.y + resizedBox.height } : null;
      })
      .toEqual({ top: 0, bottom: resizedHeight });
  }
});

test("the production shell does not render simulated device chrome", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("status", { name: "Loading Azkar" })).toHaveCount(0, { timeout: 5000 });
  await page.getByTestId("language-option-en").click();
  await page.getByTestId("confirm-language").click();
  await page.getByTestId("onboarding-get-started").click();
  await page.getByTestId("first-use-setup").getByTestId("modal-close-button").click();

  const shell = page.locator(".app-shell");
  const navigation = page.getByRole("navigation", { name: "Bottom Navigation" });
  await expect(navigation).toBeVisible();
  await expect(shell.getByText("9:41", { exact: true })).toHaveCount(0);
  await expect(navigation).toHaveCSS("height", "72px");
  await expect(shell).toHaveCSS("padding-bottom", "0px");
  const shellBounds = await shell.boundingBox();
  const navigationBounds = await navigation.boundingBox();
  expect(shellBounds).not.toBeNull();
  expect(navigationBounds).not.toBeNull();
  if (shellBounds && navigationBounds) {
    expect(navigationBounds.y + navigationBounds.height).toBeCloseTo(shellBounds.y + shellBounds.height, 0);
  }

  const simulatedHomeIndicators = await navigation.locator("span").evaluateAll(
    (spans) =>
      spans.filter((span) => {
        const bounds = span.getBoundingClientRect();
        return bounds.width >= 120 && bounds.width <= 150 && bounds.height > 0 && bounds.height <= 6;
      }).length,
  );
  expect(simulatedHomeIndicators).toBe(0);
});

test("@cross-browser typography assigns UI and zikr text to their approved families", async ({ page }) => {
  await page.goto("/");

  const families = await page.evaluate(async () => {
    const [uiFaces, zikrFaces] = await Promise.all([
      document.fonts.load('400 16px "Noto Sans Arabic Variable"', "واجهة عربية"),
      document.fonts.load('400 16px "IBM Plex Sans Arabic"', "سُبْحَانَ اللَّهِ"),
    ]);
    const fixture = document.createElement("div");
    fixture.innerHTML = `
      <span data-font="english">English interface</span>
      <span data-font="arabic">واجهة عربية</span>
      <span data-font="mixed-english" class="latin-ui" lang="en" dir="ltr">English inside Arabic UI</span>
      <span data-font="zikr" class="zikr-text" lang="ar" dir="rtl">سُبْحَانَ اللَّهِ</span>
      <input data-font="input" aria-label="Font test" />
    `;
    document.body.append(fixture);

    document.documentElement.lang = "en";
    const english = getComputedStyle(fixture.querySelector('[data-font="english"]')!).fontFamily;

    document.documentElement.lang = "ar";
    const arabic = getComputedStyle(fixture.querySelector('[data-font="arabic"]')!).fontFamily;
    const mixedEnglish = getComputedStyle(fixture.querySelector('[data-font="mixed-english"]')!).fontFamily;
    const zikr = getComputedStyle(fixture.querySelector('[data-font="zikr"]')!).fontFamily;
    document.documentElement.style.setProperty("--font-size", "14px");
    const inputSize = getComputedStyle(fixture.querySelector('[data-font="input"]')!).fontSize;

    fixture.remove();
    return {
      english,
      arabic,
      mixedEnglish,
      zikr,
      inputSize,
      uiFaces: uiFaces.length,
      zikrFaces: zikrFaces.length,
    };
  });

  expect(families.english).toContain("Noto Sans Arabic Variable");
  expect(families.arabic).toContain("Noto Sans Arabic Variable");
  expect(families.mixedEnglish).toContain("Noto Sans Arabic Variable");
  expect(families.zikr).toContain("IBM Plex Sans Arabic");
  expect(families.uiFaces).toBeGreaterThan(0);
  expect(families.zikrFaces).toBeGreaterThan(0);
  expect(families.inputSize).toBe("16px");
});

test("Arabic Home keeps group controls in the approved RTL order and loads the scheduled scene", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-09-05T22:30:00+03:00"));
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: {
          language: "ar",
          themeMode: "midnight",
          showTransliteration: false,
          showTranslation: false,
          textSize: "medium",
          highContrast: false,
          boldText: false,
          reduceMotion: true,
          hapticFeedback: false,
          forceRtl: false,
          voiceOver: false,
          audioQuality: "high",
          colorBlindSupport: "none",
        },
        profile: { displayName: "Guest", lastPhoneNumber: "", isGuest: true },
        completed: {
          morning: ["m-hm-97", "m-hm-77m", "m-hm-78m", "m-hm-89m", "m-hm-75", "m-hm-76a", "m-hm-76b", "m-hm-76c"],
          evening: [],
          before_sleep: [],
        },
        sessions: [],
      }),
    );
  });

  await page.goto("/");
  await expect(page.getByRole("status", { name: "Loading Azkar" })).toHaveCount(0, { timeout: 5000 });
  await page.getByTestId("language-option-ar").click();
  await page.getByTestId("confirm-language").click();
  await page.getByTestId("onboarding-get-started").click();
  await page.getByTestId("first-use-setup").getByTestId("modal-close-button").click();
  for (const testId of ["hijri-date"]) {
    const chip = page.getByTestId(testId);
    await expect(chip).toBeVisible();
    expect(await chip.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  }
  await page.getByTestId("nav-azkar").click();

  const card = page.getByTestId("category-card-morning");
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute("dir", "rtl");

  const iconBox = await card.locator('[data-slot="category-icon"]').boundingBox();
  const copyBox = await card.locator('[data-slot="category-copy"]').boundingBox();
  expect(iconBox).not.toBeNull();
  expect(copyBox).not.toBeNull();
  if (!iconBox || !copyBox) return;

  // In the new layout with dir="rtl" and flex layout:
  // Copy spans most of the middle, Icon is on the right.
  expect(iconBox.x).toBeGreaterThan(copyBox.x);

  const trackBox = await card.locator('[data-slot="progress-track"]').boundingBox();
  const fillBox = await card.locator('[data-slot="progress-fill"]').boundingBox();
  expect(trackBox).not.toBeNull();
  expect(fillBox).not.toBeNull();
  if (!trackBox || !fillBox) return;
  expect(Math.min(fillBox.x + fillBox.width, trackBox.x + trackBox.width)).toBeCloseTo(trackBox.x + trackBox.width, 0);
});

async function enterEnglishGuestMode(page: import("@playwright/test").Page) {
  await page.clock.setFixedTime(new Date("2026-09-05T22:30:00+03:00"));
  await page.goto("/");
  await page.getByTestId("language-option-en").click();
  await page.getByTestId("confirm-language").click();
  await page.getByTestId("onboarding-get-started").click();
  await page.getByTestId("first-use-setup").getByTestId("modal-close-button").click();
}

test("exactly one navigation variant renders at each breakpoint tier", async ({ page }) => {
  await enterEnglishGuestMode(page);

  const tiers = [
    { width: 320, height: 700, expected: "Bottom Navigation" },
    { width: 599, height: 800, expected: "Bottom Navigation" },
    { width: 600, height: 800, expected: "Bottom Navigation" },
    { width: 899, height: 800, expected: "Bottom Navigation" },
    { width: 900, height: 800, expected: "Main Navigation" },
    { width: 1199, height: 800, expected: "Main Navigation" },
    { width: 1200, height: 800, expected: "Main Navigation" },
  ];

  for (const { width, height, expected } of tiers) {
    await page.setViewportSize({ width, height });
    await expect(page.getByRole("navigation", { name: expected })).toBeVisible();
    await expect(page.getByRole("navigation")).toHaveCount(1);

    // No horizontal document overflow at any tier boundary.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
  }
});

test("navigation is still reachable on short landscape viewports", async ({ page }) => {
  await enterEnglishGuestMode(page);

  // 900px+ wide but under 500px tall previously fell into a dead zone: JS chose
  // the expanded tier and dropped the bottom nav, while the rail's CSS
  // min-height guard hid the rail. Result was no navigation at all.
  await page.setViewportSize({ width: 960, height: 420 });
  await expect(page.getByRole("navigation")).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Main Navigation" })).toBeVisible();
});

test("the 431-599px band is full-bleed like the rest of the compact tier", async ({ page }) => {
  await enterEnglishGuestMode(page);

  for (const width of [431, 500, 599]) {
    await page.setViewportSize({ width, height: 800 });
    const shell = page.locator(".app-shell");
    const box = await shell.boundingBox();
    expect(box, `shell width at ${width}px`).not.toBeNull();
    if (!box) continue;
    expect(box.width, `shell width at ${width}px`).toBeCloseTo(width, 0);
    await expect(shell).toHaveCSS("border-radius", "0px");
  }
});

test("app navigation is hidden during onboarding at desktop width", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  // Language picker is pre-onboarding; no app navigation should exist yet.
  await expect(page.getByTestId("language-option-en")).toBeVisible();
  await expect(page.getByRole("navigation")).toHaveCount(0);
});

test("desktop onboarding keeps related controls within the form measure and close together", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByTestId("language-option-en")).toBeVisible();

  const expectFormMeasure = async () => {
    const content = page.getByTestId("pre-app-content");
    const bounds = await content.boundingBox();
    expect(bounds).not.toBeNull();
    if (!bounds) return;
    expect(bounds.width).toBeLessThanOrEqual(640);
    expect(Math.abs(bounds.x + bounds.width / 2 - 720)).toBeLessThanOrEqual(1);
  };

  await expectFormMeasure();
  const lastLanguage = page.getByTestId("language-option-ar");
  const continueButton = page.getByTestId("confirm-language");
  const [languageBounds, continueBounds] = await Promise.all([
    lastLanguage.boundingBox(),
    continueButton.boundingBox(),
  ]);
  expect(languageBounds).not.toBeNull();
  expect(continueBounds).not.toBeNull();
  if (languageBounds && continueBounds) {
    const gap = continueBounds.y - (languageBounds.y + languageBounds.height);
    expect(gap).toBeGreaterThanOrEqual(12);
    expect(gap).toBeLessThanOrEqual(48);
  }

  await page.getByTestId("language-option-en").click();
  await continueButton.click();
  await expect(page.getByTestId("onboarding-get-started")).toBeVisible();
  await expectFormMeasure();

  const [featuresBounds, resourcesBounds, startBounds] = await Promise.all([
    page.getByTestId("onboarding-feature-list").boundingBox(),
    page.getByTestId("onboarding-offline-resources").boundingBox(),
    page.getByTestId("onboarding-get-started").boundingBox(),
  ]);
  expect(featuresBounds).not.toBeNull();
  expect(resourcesBounds).not.toBeNull();
  expect(startBounds).not.toBeNull();
  if (featuresBounds && resourcesBounds && startBounds) {
    // The reviewed offline disclosure is meaningful content between features
    // and the action. Both adjacent gaps retain the original spacing bounds.
    for (const [before, after] of [
      [featuresBounds, resourcesBounds],
      [resourcesBounds, startBounds],
    ] as const) {
      const gap = after.y - (before.y + before.height);
      expect(gap).toBeGreaterThanOrEqual(16);
      expect(gap).toBeLessThanOrEqual(32);
    }
  }

  await page.getByTestId("onboarding-get-started").click();
  await page.getByTestId("first-use-setup").getByTestId("modal-close-button").click();
  await expect(page.getByRole("navigation")).toBeVisible();
});

test("short desktop onboarding keeps Continue visible without a flexible-space gap", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 451 });
  await page.goto("/");
  await expect(page.getByTestId("language-option-en")).toBeVisible();

  const lastLanguage = page.getByTestId("language-option-ar");
  const continueButton = page.getByTestId("confirm-language");
  await expect(continueButton).toBeInViewport();
  const [languageBounds, continueBounds] = await Promise.all([
    lastLanguage.boundingBox(),
    continueButton.boundingBox(),
  ]);
  expect(languageBounds).not.toBeNull();
  expect(continueBounds).not.toBeNull();
  if (languageBounds && continueBounds) {
    expect(continueBounds.y - (languageBounds.y + languageBounds.height)).toBeLessThanOrEqual(48);
  }
});

test("zikr overview uses the form measure on desktop and remains fluid on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await enterEnglishGuestMode(page);
  await page.getByTestId("nav-azkar").click();
  await page.goto("./#/azkar/morning");
  const overview = page.getByTestId("category-overview");
  await expect(overview).toBeVisible();
  const [desktopBounds, mainBounds] = await Promise.all([
    overview.boundingBox(),
    page.locator("#main-content").boundingBox(),
  ]);
  expect(desktopBounds).not.toBeNull();
  expect(mainBounds).not.toBeNull();
  if (desktopBounds && mainBounds) {
    expect(desktopBounds.width).toBeLessThanOrEqual(640);
    expect(
      Math.abs(desktopBounds.x + desktopBounds.width / 2 - (mainBounds.x + mainBounds.width / 2)),
    ).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileBounds = await overview.boundingBox();
  expect(mobileBounds).not.toBeNull();
  if (mobileBounds) expect(mobileBounds.width).toBeCloseTo(390, 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test("the active nav item is marked with aria-current and a non-colour cue", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enterEnglishGuestMode(page);

  const home = page.getByTestId("nav-home");
  const azkar = page.getByTestId("nav-azkar");

  await expect(home).toHaveAttribute("aria-current", "page");
  await expect(azkar).not.toHaveAttribute("aria-current", "page");

  // Active state must not be conveyed by colour alone.
  const weights = async () => ({
    home: await home
      .locator("span")
      .last()
      .evaluate((el) => getComputedStyle(el).fontWeight),
    azkar: await azkar
      .locator("span")
      .last()
      .evaluate((el) => getComputedStyle(el).fontWeight),
  });
  const before = await weights();
  expect(Number(before.home)).toBeGreaterThan(Number(before.azkar));

  const activeCueBox = await home.locator("span").first().boundingBox();
  const activeIconBox = await home.locator("svg").boundingBox();
  expect(activeCueBox).not.toBeNull();
  expect(activeIconBox).not.toBeNull();
  if (activeCueBox && activeIconBox) {
    expect(activeCueBox.y + activeCueBox.height).toBeLessThanOrEqual(activeIconBox.y);
  }

  await azkar.click();
  await expect(azkar).toHaveAttribute("aria-current", "page");
  await expect(home).not.toHaveAttribute("aria-current", "page");
  const after = await weights();
  expect(Number(after.azkar)).toBeGreaterThan(Number(after.home));
});

test("there is exactly one main landmark and focus moves to it on navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enterEnglishGuestMode(page);

  // Wait for the lazy screen to actually mount first. Asserting straight after
  // guest mode passes vacuously: toHaveCount matches the shell's lone landmark
  // before the screen renders, so a screen-level <main> would slip through.
  await expect(page.getByTestId("home-primary-cta")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator("main")).toHaveCount(1);

  await page.getByTestId("nav-azkar").click();
  await expect(page.getByRole("heading", { name: "Azkar Library", exact: true })).toBeVisible();
  await expect(page.locator("main")).toHaveCount(1);

  await openProgress(page);
  await expect(page.getByRole("navigation", { name: "Bottom Navigation" })).toBeVisible();

  await expect(page.locator("#main-content")).toBeFocused();
});

test("the Library displays unified section tabs beside the heading across mobile and desktop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enterEnglishGuestMode(page);
  await page.getByTestId("nav-azkar").click();

  const heading = page.getByRole("heading", { name: "Azkar Library", exact: true });
  const collectionsTab = page.getByTestId("library-section-collections");
  const savedTab = page.getByTestId("library-section-saved");
  await expect(heading).toBeVisible();
  await expect(collectionsTab).toBeVisible();
  await expect(savedTab).toBeVisible();

  await page.getByTestId("library-filter-disclosure").locator(".responsive-filter-trigger").click();
  const allPill = page.getByRole("button", { name: "All", exact: true });
  await expect(allPill).toBeVisible();
  await expect(page.getByRole("button", { name: "Daily Azkar", exact: true })).toBeVisible();
  await page.getByTestId("library-filter-disclosure-sheet").getByTestId("modal-close-button").click();

  await savedTab.click();
  await expect(page.getByRole("heading", { name: "Nothing saved yet" })).toBeVisible();

  await collectionsTab.click();

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(collectionsTab).toBeVisible();
  await expect(savedTab).toBeVisible();
  await expect(page.getByRole("button", { name: "All", exact: true })).toBeVisible();

  const [headingBox, tablistBox] = await Promise.all([
    heading.boundingBox(),
    page.getByRole("tablist", { name: "Azkar Library" }).boundingBox(),
  ]);
  expect(headingBox).not.toBeNull();
  expect(tablistBox).not.toBeNull();
  if (headingBox && tablistBox) {
    expect(Math.abs(headingBox.y + headingBox.height / 2 - (tablistBox.y + tablistBox.height / 2))).toBeLessThan(16);
  }
});

for (const language of ["ar", "en"] as const) {
  test(`Library mobile pills align with the title in ${language} @cross-browser`, async ({ page }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "midnight", reduceMotion: true },
          savedZikrIds: ["m-hm-75"],
        }),
      );
    }, language);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/azkar");
    const heading = page.locator("h1");
    const tabs = page.locator('[role="tablist"]');
    const collections = page.getByTestId("library-section-collections");
    const saved = page.getByTestId("library-section-saved");
    await expect(saved).toHaveAccessibleName(/\(1\)|\(١\)/);

    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      for (const scale of ["100%", "200%"]) {
        await page.evaluate((scale) => {
          document.documentElement.style.fontSize = scale;
        }, scale);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        });
        await expect(collections.locator(".section-tab-label")).toBeHidden();
        await expect(saved.locator(".section-tab-label")).toBeHidden();
        const [headingBox, tabsBox, collectionsBox, savedBox] = await Promise.all([
          heading.boundingBox(),
          tabs.boundingBox(),
          collections.boundingBox(),
          saved.boundingBox(),
        ]);
        expect(headingBox).not.toBeNull();
        expect(tabsBox).not.toBeNull();
        expect(collectionsBox).not.toBeNull();
        expect(savedBox).not.toBeNull();
        if (!headingBox || !tabsBox || !collectionsBox || !savedBox) return;
        // Native scrollbar/font metrics can wrap the complete title before
        // the explicit narrow-container rule. Both layouts must stay aligned.
        const titleBesideTabs = Math.abs(headingBox.y + headingBox.height / 2 - tabsBox.y - tabsBox.height / 2) < 1;
        const titleAboveTabs = headingBox.y + headingBox.height <= tabsBox.y;
        expect(titleBesideTabs || titleAboveTabs, JSON.stringify({ width, scale, headingBox, tabsBox })).toBe(true);
        expect(collectionsBox.height).toBeGreaterThanOrEqual(44);
        expect(savedBox.width).toBeGreaterThanOrEqual(44);
        // The inset track surrounds its options with equal padding and border.
        const beforeInset = collectionsBox.y - tabsBox.y;
        const afterInset = tabsBox.y + tabsBox.height - collectionsBox.y - collectionsBox.height;
        expect(beforeInset).toBeGreaterThanOrEqual(4);
        expect(beforeInset).toBeCloseTo(afterInset, 0);
        expect(savedBox.width).toBeCloseTo(collectionsBox.width, 0);
        expect(savedBox.height).toBeCloseTo(collectionsBox.height, 0);
        for (const tab of [collections, saved]) {
          const buttonBox = (await tab.boundingBox())!;
          const iconBox = (await tab.locator("svg").boundingBox())!;
          expect(Math.abs(iconBox.x + iconBox.width / 2 - buttonBox.x - buttonBox.width / 2)).toBeLessThan(1);
          expect(Math.abs(iconBox.y + iconBox.height / 2 - buttonBox.y - buttonBox.height / 2)).toBeLessThan(1);
        }
        expect(tabsBox.width).toBeLessThanOrEqual(scale === "100%" ? 110 : 200);
        const filtersBox = await page.getByTestId("library-filter-disclosure").boundingBox();
        expect(Math.abs(filtersBox!.y + filtersBox!.height / 2 - tabsBox.y - tabsBox.height / 2)).toBeLessThanOrEqual(
          1,
        );
        expect(filtersBox!.height).toBeCloseTo(tabsBox.height, 0);
        expect(filtersBox!.x + filtersBox!.width <= tabsBox.x || tabsBox.x + tabsBox.width <= filtersBox!.x).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    }

    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `output/playwright/library-mobile-pills-${language}.png` });
    await collections.focus();
    await page.keyboard.press(language === "ar" ? "ArrowLeft" : "ArrowRight");
    await expect(saved).toBeFocused();
    await expect(saved).toHaveAttribute("aria-selected", "true");
    await collections.click();
    await expect(collections).toHaveAttribute("aria-selected", "true");

    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(collections.locator(".section-tab-label")).toBeVisible();
    await expect(saved.locator(".section-tab-label")).toBeVisible();
    await expect(tabs).toHaveCSS("padding", "4px");

    // Nested inline-flex labels used to add baseline/descent space around the
    // group. Measure the actual icon and text boxes, not just the tab container.
    for (const width of [640, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const scale of ["100%", "200%"]) {
        await page.evaluate(async (scale) => {
          document.documentElement.style.fontSize = scale;
          await document.fonts.ready;
          await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        }, scale);
        for (const tab of [collections, saved]) {
          // Read in one layout frame: responsive shell updates can otherwise
          // move the button between separate WebKit protocol round trips.
          const { buttonBox, groupBox, iconBox, textBox } = await tab.evaluate((button) => ({
            buttonBox: button.getBoundingClientRect().toJSON(),
            groupBox: button.querySelector(":scope > span > span")!.getBoundingClientRect().toJSON(),
            iconBox: button.querySelector("svg")!.getBoundingClientRect().toJSON(),
            textBox: button.querySelector(".section-tab-label")!.getBoundingClientRect().toJSON(),
          }));
          const centreY = buttonBox.y + buttonBox.height / 2;
          expect(Math.abs(groupBox.y + groupBox.height / 2 - centreY)).toBeLessThan(1);
          expect(Math.abs(iconBox.y + iconBox.height / 2 - centreY)).toBeLessThan(1);
          expect(Math.abs(textBox.y + textBox.height / 2 - centreY)).toBeLessThan(1);
          expect(
            Math.abs(groupBox.x + groupBox.width / 2 - buttonBox.x - buttonBox.width / 2),
            JSON.stringify({ width, scale, buttonBox, groupBox, iconBox, textBox }),
          ).toBeLessThan(1);
          expect(groupBox.x).toBeGreaterThanOrEqual(buttonBox.x);
          expect(groupBox.x + groupBox.width).toBeLessThanOrEqual(buttonBox.x + buttonBox.width);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
    });
    await page.screenshot({ path: `output/playwright/library-desktop-alignment-${language}.png` });
  });
}

test("Progress toolbar stays opaque after scrolling without changing Home", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await enterEnglishGuestMode(page);

  const homeHeader = page.getByTestId("home-utility-header");
  await expect(homeHeader).toBeVisible();
  await expect(page.getByTestId("shared-screen-header")).toHaveCount(0);

  await openProgress(page);
  const header = page.getByTestId("progress-sticky-controls");
  await expect(header).toBeVisible();
  await expect(header).not.toHaveAttribute("data-scrolled");
  await expect(header.getByRole("combobox", { name: "Date range", exact: true, includeHidden: true })).toBeHidden();
  await page.getByTestId("progress-filters-toggle").click();

  await page.locator(".app-screen-surface").evaluate((surface) => {
    surface.scrollTop = 120;
    surface.dispatchEvent(new Event("scroll"));
  });
  await expect(header).toHaveAttribute("data-scrolled", "true");
  const dateFilters = page.getByTestId("progress-filter-sheet").getByRole("group", { name: "Date range", exact: true });
  await expect(dateFilters).toBeVisible();
  await expect(dateFilters.locator("[data-progress-preset]")).toHaveCount(6);
  await expect(dateFilters.getByRole("button", { pressed: true })).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("progress-filters-toggle")).toBeFocused();
  await expect(header.getByRole("tablist")).toBeVisible();
  const background = await header.evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(background).not.toBe("transparent");
  expect(background).not.toMatch(/rgba\([^)]*,\s*(?:0|0?\.\d+)\s*\)/);
  await expect(header).toHaveCSS(
    "background-color",
    await page.locator(".app-screen-surface").evaluate((surface) => getComputedStyle(surface).backgroundColor),
  );

  const [surfaceBox, headerBox] = await Promise.all([
    page.locator(".app-screen-surface").boundingBox(),
    header.boundingBox(),
  ]);
  expect(surfaceBox).not.toBeNull();
  expect(headerBox).not.toBeNull();
  if (surfaceBox && headerBox) {
    expect(Math.abs(headerBox.y - surfaceBox.y)).toBeLessThanOrEqual(1);
  }
});

for (const language of ["ar", "en"] as const) {
  test(`ordinary headers cover the scrollport in ${language} across themes @cross-browser`, async ({
    page,
  }, testInfo) => {
    const width = page.viewportSize()!.width;
    const height = width < 600 ? 600 : 420;
    await page.setViewportSize({ width, height });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, themeMode: "light", reduceMotion: true } }),
      );
    }, language);

    for (const theme of ["light", "midnight", "dark"]) {
      // The shared header's theme is route-independent: check every route in
      // light mode and every theme on one representative scroll owner.
      for (const route of theme === "light" ? ["quran-wird", "qibla", "friday"] : ["quran-wird"]) {
        // Ordinary phone Qibla deliberately fits without scrolling. Exercise
        // its genuine short-window recovery for the scrolling-header contract.
        await page.setViewportSize({ width, height: route === "qibla" ? 320 : height });
        await page.goto(`/#/${route}`);
        const header = page.getByTestId("shared-screen-header");
        await expect(header).toBeVisible();
        await page.evaluate((theme) => {
          const root = document.documentElement;
          root.classList.remove("theme-light", "theme-midnight", "theme-dark", "dark", "light-mode");
          root.classList.add(`theme-${theme}`);
          if (theme !== "light") root.classList.add("dark");
        }, theme);
        const surface = page.locator(".app-screen-surface");
        await surface.evaluate((element) => {
          const owner =
            element.scrollHeight > element.clientHeight
              ? element
              : Array.from(element.querySelectorAll<HTMLElement>("div")).find(
                  (child) => getComputedStyle(child).overflowY === "auto" && child.scrollHeight > child.clientHeight,
                );
          if (!owner) throw new Error("Expected scrollable screen content");
          owner.scrollTop = 160;
        });
        await expect(header).toHaveAttribute("data-scrolled", "true");
        await expect(header).toHaveCSS(
          "background-color",
          await surface.evaluate((element) => getComputedStyle(element).backgroundColor),
        );
        await expect(header).toHaveCSS("backdrop-filter", "none");
        const top = await surface.evaluate((element) => element.getBoundingClientRect().top);
        await expect.poll(async () => (await header.boundingBox())?.y).toBeCloseTo(top, 0);
        if (theme === "light" && route === "quran-wird") {
          await page.screenshot({ path: testInfo.outputPath(`wird-scrolled-${language}.png`) });
        }
      }
    }
  });
}

test("status banners get a full-width area above the nav, not an implicit row", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await enterEnglishGuestMode(page);

  // The wrapper always renders, so its geometry can be checked without going
  // offline — which would trip lazyWithRetry's chunk-failure reload.
  const status = page.locator(".app-status");
  await expect(status).toHaveCount(1);

  const { area, rect, railRect } = await page.evaluate(() => {
    const el = document.querySelector(".app-status")!;
    const rail = document.querySelector("nav")!;
    return {
      area: getComputedStyle(el).gridArea,
      rect: el.getBoundingClientRect().toJSON(),
      railRect: rail.getBoundingClientRect().toJSON(),
    };
  });

  // As an unplaced grid child this landed in an implicit row inside the rail
  // column. It must occupy the named status area, spanning the shell's width
  // above the navigation.
  expect(area).toContain("status");
  expect(rect.width).toBeGreaterThan(900);
  expect(rect.top).toBeLessThanOrEqual(railRect.top);
});
