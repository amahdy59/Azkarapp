import { test, expect } from "@playwright/test";
import nawawi from "../src/app/learning/nawawi.review.json" with { type: "json" };

for (const language of ["ar", "en"] as const) {
  test(`Forty Hadith index and reading position in ${language}`, async ({ page }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, themeMode: "light", reduceMotion: true }, profile: { isGuest: true } }),
      );
    }, language);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/#/learn", { waitUntil: "domcontentloaded" });
    const shortcut = page.locator('button[aria-controls="learn-hadith"]');
    await shortcut.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#learn-hadith")).toBeFocused();
    await expect(page.locator("#learn-hadith")).toBeInViewport();
    const title = language === "ar" ? "الأربعون النووية" : "Forty Hadith of an-Nawawi";
    await page.getByRole("button", { name: title, exact: true }).click();
    await expect(page).toHaveURL(/#\/learn\/nawawi$/);
    const index = page.getByRole("list").filter({ has: page.getByRole("button") });
    await expect(index.getByRole("button")).toHaveCount(42);
    await page.getByRole("searchbox").fill(language === "ar" ? "١٦" : "anger");
    await expect(index.getByRole("button")).toHaveCount(1);
    const anchors = () =>
      page.locator(".nawawi-return, .nawawi-lesson-title b").evaluateAll(
        (nodes, direction) =>
          nodes.map((node) => {
            const box = node.getBoundingClientRect();
            return [box.top, direction === "ar" ? box.right : box.left];
          }),
        language,
      );
    await page.evaluate(() => document.fonts.ready);
    const directoryAnchors = await anchors();
    await index.getByRole("button").click();
    await expect(page.getByRole("button", { name: language === "ar" ? "المزيد" : "More", exact: true })).toBeVisible();
    expect(await anchors()).toEqual(directoryAnchors);
    const player = page.getByRole("region", { name: language === "ar" ? "استمع إلى الحديث" : "Listen to this hadith" });
    await expect(player.getByRole("slider")).toBeHidden();
    await page.locator(".nawawi-inline-listen").first().click();
    await expect(player.getByRole("slider")).toBeVisible();
    const repeat = player.getByRole("button", { name: language === "ar" ? "تكرار" : "Repeat" });
    await repeat.click();
    await expect(repeat).toHaveAttribute("aria-pressed", "true");
    await page.locator(".nawawi-category-language").getByRole("radio", { name: "العربية", exact: true }).check();
    await expect(page.locator("article p[lang=ar]")).toContainText("هُرَيْرَةَ");
    await page.locator(".nawawi-category-language").getByRole("radio", { name: "English", exact: true }).check();
    await expect(page.locator("#nawawi-text-en")).toContainText("angry");
    await expect(page.locator(".nawawi-citation")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    const bookmark = page.getByRole("button", { name: language === "ar" ? "علامة مرجعية" : "Bookmark", exact: true });
    await page.locator(".nawawi-settings button").click();
    await bookmark.click();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    const controls = player.getByRole("button", {
      name: language === "ar" ? "أدوات الاستماع" : "Listening controls",
      exact: true,
    });
    await controls.click();
    await expect(page.getByRole("dialog").getByRole("switch")).toHaveCount(2);
    await page.keyboard.press("Escape");
    await expect(controls).toBeFocused();
    await expect(player.getByRole("slider")).toBeVisible();
    const tabs = page.getByRole("tab");
    await expect(tabs).toHaveCount(4);
    await tabs.first().focus();
    await page.keyboard.press(language === "ar" ? "ArrowLeft" : "ArrowRight");
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await page.locator(".nawawi-category-language").getByRole("radio", { name: "English", exact: true }).check();
    await expect(page.locator(".nawawi-term dt")).toHaveText(["Counsel me"]);
    await expect(page.getByText("Give me advice.", { exact: true })).toBeVisible();
    await tabs.nth(2).click();
    await expect(page.getByRole("tabpanel").getByRole("link")).toHaveCount(0);
    await page.locator(".nawawi-category-language").getByRole("radio", { name: "العربية", exact: true }).check();
    await expect(page.locator(".nawawi-summary[lang=ar]:not(.nawawi-benefits) p:first-of-type")).toContainText("الغضب");
    await page.locator(".nawawi-category-language").getByRole("radio", { name: "English", exact: true }).check();
    await expect(page.locator(".nawawi-summary[lang=en]:not(.nawawi-benefits) p:first-of-type")).toContainText("anger");
    await tabs.nth(3).click();
    await expect(page.getByRole("tabpanel").getByRole("link")).toHaveCount(language === "ar" ? 4 : 3);
    await expect(page.getByRole("link", { name: "Sunnah.com" })).toHaveAttribute(
      "href",
      "https://sunnah.com/nawawi40/16",
    );
    const sourceUrl = new URL((await page.getByRole("tabpanel").getByRole("link").last().getAttribute("href"))!);
    expect(sourceUrl.protocol).toBe("https:");
    expect(sourceUrl.hostname).toBe(language === "ar" ? "www.youtube.com" : "hadithcommentary.com");
    if (language === "ar") expect(sourceUrl.pathname).toBe("/watch");
    await tabs.first().click();
    const indexTrigger = page.locator(".nawawi-index-trigger button");
    await indexTrigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("searchbox")).toBeFocused();
    await expect(dialog.locator("[aria-current=page]")).toContainText(language === "ar" ? "١٦" : "16");
    await page.keyboard.press("Escape");
    await expect(indexTrigger).toBeFocused();
    await page.locator(".nawawi-settings button").click();
    const options = page.getByRole("dialog").getByRole("combobox");
    await options.last().click();
    await page.getByRole("option").last().click();
    await page.keyboard.press("Escape");
    await page.locator(".nawawi-category-language").getByRole("radio", { name: "العربية", exact: true }).check();
    const enlarged = await page.locator("#nawawi-text-ar").evaluate((el) => getComputedStyle(el).fontSize);
    await page.reload();
    const resume = page.getByRole("button", { name: language === "ar" ? /متابعة الحديث/ : /Continue with Hadith/ });
    await page.getByRole("button", { name: language === "ar" ? "الأحاديث المحفوظة" : "Bookmarked hadiths" }).click();
    await expect(index.getByRole("button")).toHaveCount(1);
    await resume.click();
    await page.locator(".nawawi-settings button").click();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.locator(".nawawi-category-language").getByRole("radio", { name: "العربية", exact: true }).check();
    await expect(page.locator("#nawawi-text-ar")).toHaveCSS("font-size", enlarged);
    await page.keyboard.press("Escape");
    await page.locator(".nawawi-category-language").getByRole("radio", { name: "English", exact: true }).check();
    await expect(page.locator("#nawawi-text-en")).toContainText("angry");
  });
}

test("reopens the long reading offline after installation", async ({ page, context }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en", reduceMotion: true }, profile: { isGuest: true } }),
    );
  });
  await page.goto("/#/learn/nawawi", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Questions That Teach Religion/ }).click();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Continue with Hadith 2" }).click();
  await expect(page.locator("#nawawi-text-en")).toBeVisible();
  await expect(page.locator("#nawawi-text-en")).toContainText("He was Jibril");
});

for (const language of ["ar", "en"] as const) {
  test(`hadith menus fit narrow and wide screens in ${language}`, async ({ page }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, themeMode: "light", reduceMotion: true }, profile: { isGuest: true } }),
      );
    }, language);
    await page.goto("/#/learn/nawawi", { waitUntil: "domcontentloaded" });
    await page.locator(".nawawi-index-row").nth(15).click();
    for (const [width, material] of [
      [320, "glass"],
      [390, "solid"],
      [768, "glass"],
      [1280, "solid"],
    ] as const) {
      await page.setViewportSize({ width, height: 850 });
      await page.evaluate(
        ({ material, width }) => {
          document.documentElement.dataset.appMaterialResolved = material;
          document.documentElement.style.fontSize = width === 320 ? "200%" : "";
        },
        { material, width },
      );
      if (!(await page.locator(".nawawi-player").isVisible()))
        await page.locator(".nawawi-inline-listen").first().click();
      const disclosure = page.locator(".nawawi-player-disclosure");
      if ((await disclosure.isVisible()) && (await disclosure.getAttribute("aria-expanded")) === "false")
        await disclosure.click();
      const openers = page.locator(".nawawi-player button[aria-haspopup=dialog]");
      await expect(openers).toHaveCount(2);
      for (const opener of await openers.all()) {
        await opener.click();
        const picker = page.getByRole("dialog").getByRole("combobox");
        await picker.focus();
        await page.keyboard.press("Enter");
        const menu = page.getByRole("listbox");
        await expect(menu).toBeVisible();
        expect(
          await menu.evaluate((el) => {
            const r = el.getBoundingClientRect(),
              style = getComputedStyle(el);
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return (
              el.hasAttribute("data-dropdown-surface") &&
              r.left >= 0 &&
              r.right <= innerWidth + 1 &&
              r.top >= 0 &&
              r.bottom <= innerHeight + 1 &&
              !!hit &&
              el.contains(hit) &&
              !["transparent", "rgba(0, 0, 0, 0)"].includes(style.backgroundColor)
            );
          }),
        ).toBe(true);
        await page.keyboard.press("Escape");
        await expect(picker).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(opener).toBeFocused();
      }
    }
  });
}

test("the search field stays in place and the in-reader index navigates by keyboard", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en", reduceMotion: true }, profile: { isGuest: true } }),
    );
  });
  await page.goto("/#/learn/nawawi", { waitUntil: "domcontentloaded" });
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const query = page.getByRole("searchbox");
    const before = await query.boundingBox();
    const list = page.locator(".nawawi-results");
    await list.evaluate((el) => (el.scrollTop = el.scrollHeight));
    expect(await list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    expect(await query.boundingBox()).toEqual(before);
    const icon = await page.locator(".nawawi-search-field svg").boundingBox();
    expect(icon!.x).toBeGreaterThanOrEqual(before!.x);
    expect(icon!.x + icon!.width).toBeLessThanOrEqual(before!.x + before!.width);
  }
  await page.getByRole("searchbox").fill("١");
  await page.locator(".nawawi-index-row").first().click();
  await page.locator(".nawawi-index-trigger button").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("searchbox").fill("٤٢");
  await expect(dialog.locator(".nawawi-index-row")).toHaveCount(1);
  await dialog.locator(".nawawi-index-row").focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 }).filter({ has: page.locator("[lang=ar]") })).toBeFocused();
});

for (const [language, width] of [
  ["ar", 390],
  ["en", 1280],
] as const) {
  test("lesson header stays fixed during reading in " + language, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "midnight", reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.goto("/#/learn/nawawi", { waitUntil: "domcontentloaded" });
    await page.locator(".nawawi-index-row").nth(1).click();
    const header = page.locator(".nawawi-reading-head"),
      scroll = page.locator(".nawawi-content-scroll");
    const original = await header.boundingBox();
    await scroll.evaluate((el) => (el.scrollTop = 650));
    expect(await scroll.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    const rect = await header.boundingBox();
    expect(rect!.y).toBe(original!.y);
    expect(rect!.height).toBe(original!.height);
    await expect(header.locator(".nawawi-lesson-title [lang=" + language + "]")).toBeVisible();
    await page.screenshot({ path: "output/nawawi-alignment/compact-" + language + ".png" });
    await header.locator(".nawawi-index-trigger button").click();
    await expect(page.getByRole("dialog").getByRole("searchbox")).toBeFocused();
    await page.keyboard.press("Escape");
    await scroll.evaluate((el) => (el.scrollTop = 0));
    await expect(header).toHaveAttribute("data-compact", "false");
  });
}
test("visible reading language switch and padded dock fit a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en", reduceMotion: true }, profile: { isGuest: true } }),
    );
  });
  await page.goto("/#/learn/nawawi", { waitUntil: "domcontentloaded" });
  await page.locator(".nawawi-index-row").first().click();
  const choices = page.locator(".nawawi-category-language");
  await choices.getByRole("radio", { name: "English", exact: true }).check();
  await expect(page.locator("#nawawi-text-ar")).toHaveCount(0);
  await expect(page.locator("#nawawi-text-en")).toBeVisible();
  await choices.getByRole("radio", { name: "العربية", exact: true }).check();
  await expect(page.locator("#nawawi-text-en")).toHaveCount(0);
  await expect(page.locator("#nawawi-text-ar")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".nawawi-inline-listen").first().click();
  const dock = page.locator(".nawawi-dock"),
    before = await dock.boundingBox();
  await page.locator(".nawawi-scroll").evaluate((el) => (el.scrollTop = 500));
  expect(await dock.boundingBox()).toEqual(before);
  expect(await page.locator(".nawawi-frame").evaluate((el) => getComputedStyle(el).overflowY)).toBe("hidden");
  expect(await dock.evaluate((el) => parseFloat(getComputedStyle(el).paddingTop))).toBeGreaterThanOrEqual(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  for (const element of await page
    .locator("#nawawi-text-ar, #nawawi-text-en, .nawawi-settings button, .nawawi-share, .nawawi-index-trigger button")
    .all()) {
    const bounds = await element.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
  }
});
test("each reader shares the selected text and source on tablet and desktop", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en", reduceMotion: true }, profile: { isGuest: true } }),
    );
    Object.defineProperty(navigator, "share", { value: undefined });
  });
  await page.goto("/#/learn/nawawi", { waitUntil: "domcontentloaded" });
  await page.locator(".nawawi-index-row").nth(7).click();
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    await expect(page.locator("article progress")).toHaveCount(0);
    await page.locator(".nawawi-category-language").getByRole("radio", { name: "English", exact: true }).check();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Share", exact: true }).click();
    const studio = page.getByTestId("collection-share-modal");
    const preview = studio.getByTestId("sharing-preview").getByRole("img");
    await expect(preview).toBeVisible({ timeout: 30000 });
    await expect(preview).toHaveAttribute("width", "1080");
    await studio.getByText("Read the text on this card", { exact: true }).click();
    const readable = studio.locator(".sharing-disclosure").filter({ hasText: "Read the text on this card" });
    await expect(readable).toContainText("nawawi40/8");
    await expect(readable).toContainText("Messenger");
    if (width === 390) {
      await studio.getByRole("button", { name: "Customize look & content" }).click();
      await expect(studio.getByTestId("share-format-select")).toBeVisible();
      await studio.getByRole("button", { name: "Back to preview" }).last().click();
      const download = page.waitForEvent("download");
      await studio.getByTestId("sharing-actions").getByRole("button", { name: "Save", exact: true }).click();
      expect((await download).suggestedFilename()).toMatch(/\.png$/);
    }
    await page.keyboard.press("Escape");
    await expect(page.locator(".nawawi-share")).toBeFocused();
  }
});

test("long lesson keeps section choices, passage tools and sharing usable at large text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en", reduceMotion: true }, profile: { isGuest: true } }),
    );
    Object.defineProperty(navigator, "share", { value: undefined });
  });
  await page.goto("/#/learn/nawawi", { waitUntil: "domcontentloaded" });
  await page.locator(".nawawi-index-row").nth(7).click();
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  const tabs = page.getByRole("tab");
  await expect(tabs).toHaveCount(4);
  const first = await tabs.first().boundingBox(),
    third = await tabs.nth(2).boundingBox();
  expect(third!.y).toBeCloseTo(first!.y, 0);
  await tabs.nth(1).click();
  await expect(page.locator(".nawawi-category-language").getByRole("radio")).toHaveCount(2);
  await tabs.first().click();
  await page.locator(".nawawi-category-language").getByRole("radio", { name: "العربية", exact: true }).check();
  await page.locator("#nawawi-text-ar").scrollIntoViewIfNeeded();
  await expect(page.locator("#nawawi-text-ar")).toBeInViewport();
  await page.locator(".nawawi-scroll").evaluate((e) => (e.scrollTop = 0));
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: "Share", exact: true }).click();
  await expect(page.getByTestId("collection-share-modal")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "More", exact: true })).toBeFocused();
  const dock = page.locator(".nawawi-dock"),
    toggle = dock.locator(".nawawi-player-disclosure");
  await page.locator(".nawawi-inline-listen").first().click();
  await toggle.click();
  const idle = await dock.boundingBox();
  await toggle.click();
  await expect(dock.getByRole("slider")).toBeVisible();
  expect((await dock.boundingBox())!.height).toBeGreaterThan(idle!.height);
  await toggle.click();
  await expect(toggle).toBeFocused();
  const columns = () =>
    page
      .locator(".nawawi-passage-grid")
      .evaluate((grid) => new Set(Array.from(grid.children, (section) => section.getBoundingClientRect().x)).size);
  await page.evaluate(() => (document.documentElement.style.fontSize = ""));
  await page.setViewportSize({ width: 768, height: 900 });
  expect(await columns()).toBe(1);
  await page.setViewportSize({ width: 1280, height: 900 });
  expect(await columns()).toBe(1);
  await page.locator(".nawawi-settings button").click();
  await page.getByRole("dialog").getByRole("combobox").last().click();
  await page.getByRole("option").last().click();
  await page.keyboard.press("Escape");
  expect(await columns()).toBe(1);
});

for (const language of ["ar", "en"] as const) {
  test("lesson navigation is separated, aligned and reachable in " + language, async ({ page }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, reduceMotion: true }, profile: { isGuest: true } }),
      );
    }, language);
    await page.goto("/#/learn/nawawi", { waitUntil: "domcontentloaded" });
    await page.locator(".nawawi-index-row").nth(1).click();
    await page.getByRole("tab").nth(2).click();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate((width) => (document.documentElement.style.fontSize = width === 320 ? "200%" : ""), width);
      const navigation = page.locator(".nawawi-lesson-navigation");
      await navigation.scrollIntoViewIfNeeded();
      const geometry = await navigation.evaluate((element) => {
        const nav = element.getBoundingClientRect();
        const content = element.previousElementSibling!.getBoundingClientRect();
        const buttons = [...element.querySelectorAll("button")].map((button) => {
          const box = button.getBoundingClientRect();
          return {
            x: box.x,
            right: box.right,
            y: box.y,
            width: box.width,
            height: box.height,
            hit: button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)),
          };
        });
        return { clearance: nav.top - content.bottom, buttons };
      });
      expect(geometry.clearance).toBeGreaterThanOrEqual(16);
      const [previous, next] = geometry.buttons;
      expect(previous!.y).toBe(next!.y);
      expect(previous!.width).toBeCloseTo(next!.width, 0);
      expect(previous!.height).toBe(next!.height);
      for (const button of geometry.buttons) {
        expect(button.height).toBeGreaterThanOrEqual(44);
        expect(button.x).toBeGreaterThanOrEqual(0);
        expect(button.right).toBeLessThanOrEqual(width);
        expect(button.hit).toBe(true);
      }
      await page.screenshot({ path: "output/nawawi-alignment/navigation-" + language + width + ".png" });
    }
    await page.locator(".nawawi-lesson-navigation button").last().click();
    await expect(page.locator(".nawawi-index-trigger button")).toHaveAccessibleName(/3|٣/);
  });
}

for (const language of ["ar", "en"] as const) {
  test("index return and enlarged section navigation " + language + " @cross-browser", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, reduceMotion: true }, profile: { isGuest: true } }),
      );
    }, language);
    await page.goto("/#/learn/nawawi", { waitUntil: "domcontentloaded" });
    const search = page.getByRole("searchbox");
    await search.fill(language === "ar" ? "١٧" : "17");
    const row = page.locator(".nawawi-index-row");
    await expect(row).toHaveCount(1);
    await row.click();
    await expect(page.locator(".nawawi-hadith-selector")).toContainText(language === "ar" ? "١٧" : "17");
    await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    const tabs = page.getByRole("tab");
    await tabs.first().focus();
    for (let i = 1; i < 4; i++) {
      await page.keyboard.press(language === "ar" ? "ArrowLeft" : "ArrowRight");
      await expect(tabs.nth(i)).toBeFocused();
      await expect
        .poll(() =>
          tabs.nth(i).evaluate((element) => {
            const bounds = element.getBoundingClientRect(),
              list = element.parentElement!.getBoundingClientRect();
            return bounds.left >= list.left - 1 && bounds.right <= list.right + 1;
          }),
        )
        .toBe(true);
    }
    await page.locator(".nawawi-return").click();
    await expect(search).toHaveValue(language === "ar" ? "١٧" : "17");
    await expect(row).toHaveCount(1);
    await expect(row).toBeFocused();
  });
}

for (const language of ["ar", "en"] as const) {
  test("study panels and source links reflow with clear targets in " + language, async ({ page }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, reduceMotion: true }, profile: { isGuest: true } }),
      );
    }, language);
    await page.goto("/#/learn/nawawi", { waitUntil: "domcontentloaded" });
    await page.locator(".nawawi-index-row").nth(16).click();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate((width) => (document.documentElement.style.fontSize = width === 320 ? "200%" : ""), width);
      await page.getByRole("tab").nth(2).click();
      await expect(page.locator(".nawawi-explanations section")).toHaveCount(2);
      await page.getByRole("tab").nth(3).click();
      for (const link of await page.locator(".nawawi-links a").all()) {
        await link.scrollIntoViewIfNeeded();
        const geometry = await link.evaluate((element) => {
          const box = element.getBoundingClientRect();
          const label = element.querySelector(".nawawi-source-label")!.getBoundingClientRect();
          return {
            left: box.left,
            right: box.right,
            height: box.height,
            labelInside: label.left >= box.left && label.right <= box.right,
            icon: element.querySelectorAll("svg").length,
          };
        });
        expect(geometry.left).toBeGreaterThanOrEqual(0);
        expect(geometry.right).toBeLessThanOrEqual(width);
        expect(geometry.height).toBeGreaterThanOrEqual(44);
        expect(geometry.labelInside).toBe(true);
        expect(geometry.icon).toBe(1);
      }
      await page.getByRole("tab").nth(1).click();
      for (const row of await page.locator(".nawawi-term").all()) {
        const geometry = await row.evaluate((element) => {
          const box = element.getBoundingClientRect();
          return [...element.children].every((child) => {
            const rect = child.getBoundingClientRect();
            return rect.left >= box.left - 1 && rect.right <= box.right + 1;
          });
        });
        expect(geometry).toBe(true);
      }
    }
  });
}

test("reading content scrolls independently of header and player", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "ar", reduceMotion: true }, profile: { isGuest: true } }),
    );
  });
  await page.goto("/#/learn/nawawi", { waitUntil: "domcontentloaded" });
  await page.locator(".nawawi-index-row").nth(1).click();
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(viewport);
    const header = await page.locator(".nawawi-reading-head").boundingBox();
    const region = page.locator(".nawawi-content-scroll");
    await expect(region).toBeVisible();
    const box = await region.boundingBox();
    expect(box!.height).toBeGreaterThan(60);
    await region.evaluate((el) => {
      el.scrollTop = 400;
    });
    expect(await region.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    expect((await page.locator(".nawawi-reading-head").boundingBox())!.y).toBe(header!.y);
    expect(await page.locator(".nawawi-scroll").evaluate((el) => el.scrollTop)).toBe(0);
  }
});

test("inline glossary opens the matching definition and returns keyboard focus", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("azkarapp.onboarding-complete.v1", "true"));
  await page.goto("/#/learn/nawawi");
  await page.locator(".nawawi-index-row").first().click();
  for (const language of ["ar", "en"]) {
    await page
      .locator(".nawawi-category-language")
      .getByRole("radio", { name: language === "ar" ? "العربية" : "English", exact: true })
      .check();
    const term = page.locator("#nawawi-text-" + language + " .nawawi-glossary-word").first();
    await term.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog").locator("strong")).toHaveText((await term.textContent())!);
    const definition = page.getByRole("dialog");
    await expect(definition.locator("span")).not.toBeEmpty();
    const width = await definition.evaluate((el) => el.getBoundingClientRect().width);
    expect(width).toBeLessThanOrEqual(290);
    if (language === "ar") expect(width).toBeLessThan(250);
    await page.keyboard.press("Escape");
    await expect(term).toBeFocused();
  }
});

for (const language of ["ar", "en"] as const) {
  test("Card size controls increase and reset passage and explanation text in " + language, async ({ page }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language }, profile: { isGuest: true } }));
    }, language);
    await page.goto("/#/learn/nawawi");
    await page.locator(".nawawi-index-row").first().click();
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 840 });
      for (const [index, selector] of [
        [0, "#nawawi-text-ar"],
        [2, ".nawawi-explanation-text"],
      ] as const) {
        await page.getByRole("tab").nth(index).click();
        await page.locator(".nawawi-category-language").getByRole("radio", { name: "العربية", exact: true }).check();
        const trigger = page.locator(".nawawi-card-actions button[aria-haspopup]");
        await trigger.click();
        const zoom = page.locator(".nawawi-zoom-in");
        await expect(zoom).toBeInViewport({ ratio: 1 });
        const size = () =>
          page
            .locator(selector)
            .first()
            .evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
        const before = await size();
        await zoom.click();
        expect(await size()).toBeGreaterThan(before);
        const reset = page.locator(".nawawi-reset-size");
        await expect(reset).toBeInViewport({ ratio: 1 });
        await reset.click();
        expect(await size()).toBe(before);
        await expect(reset).toBeDisabled();
        await page.keyboard.press("Escape");
        await expect(trigger).toBeFocused();
      }
    }
  });
}

test("320px reader keeps bilingual title words and tab labels intact", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => localStorage.setItem("azkarapp.onboarding-complete.v1", "true"));
  await page.goto("/#/learn/nawawi");
  await page.locator(".nawawi-index-row").first().click();
  for (let attempt = 0; attempt < 2; attempt++) {
    const labels = page.locator(".nawawi-title-lines > *, .nawawi-tab span");
    const broken = await labels.evaluateAll((elements) =>
      elements.flatMap((el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const result: string[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          for (const match of (node.textContent || "").matchAll(/\S+/gu)) {
            const range = document.createRange();
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            if (new Set(Array.from(range.getClientRects(), (r) => r.top)).size > 1) result.push(match[0]);
          }
        }
        return result;
      }),
    );
    expect(broken).toEqual([]);
    if (!attempt) {
      await page.locator(".nawawi-card-actions button[aria-haspopup]").click();
      await page.locator(".nawawi-zoom-in").click();
      await page.keyboard.press("Escape");
    }
  }
  await page.screenshot({ path: "output/nawawi-alignment/reader-header-320.png" });
});

test("benefits and category languages are independent", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en" }, profile: { isGuest: true } }),
    );
  });
  await page.goto("/#/learn/nawawi");
  await page.locator(".nawawi-index-row").first().click();
  await page.getByRole("tab").nth(2).click();
  await expect(page.locator(".nawawi-benefits")).toHaveCount(1);
  await expect(page.locator(".nawawi-benefit-list li").first()).not.toBeEmpty();
  await page.locator(".nawawi-category-language").getByRole("radio", { name: "English", exact: true }).check();
  await expect(page.locator(".nawawi-summary:not(.nawawi-benefits)")).toHaveCount(1);
  await expect(page.locator(".nawawi-summary:not(.nawawi-benefits)")).toHaveAttribute("lang", "en");
  await expect(page.locator(".nawawi-benefits")).toHaveCount(1);
  await page.locator(".nawawi-benefits-controls").getByRole("radio", { name: "العربية", exact: true }).check();
  await expect(page.locator(".nawawi-benefits")).toHaveCount(1);
  await expect(page.locator(".nawawi-benefits")).toHaveAttribute("lang", "ar");
  await page.getByRole("tab").nth(1).click();
  await expect(page.locator(".nawawi-lexicon section")).toHaveCount(1);
});

test("card controls stay inside their surface and copy the active language", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          (window as unknown as { copiedText: string }).copiedText = text;
        },
      },
    });
  });
  await page.goto("/#/learn/nawawi");
  await page.locator(".nawawi-index-row").first().click();
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate((width) => (document.documentElement.style.fontSize = width === 320 ? "200%" : ""), width);
    for (const index of [0, 1, 2]) {
      await page.getByRole("tab").nth(index).click();
      const card = page.locator(
        index === 0
          ? ".nawawi-passages"
          : index === 1
            ? ".nawawi-lexicon section"
            : ".nawawi-summary:not(.nawawi-benefits)",
      );
      const header = card.locator(".nawawi-category-language");
      for (const lang of ["ar", "en"]) {
        await header.getByRole("radio", { name: lang === "ar" ? "العربية" : "English", exact: true }).check();
        expect(
          await header.evaluate((el) => {
            const card = el.parentElement!.getBoundingClientRect();
            return Array.from(el.querySelectorAll("button,label")).every((node) => {
              const b = node.getBoundingClientRect();
              return b.left >= card.left - 1 && b.right <= card.right + 1 && b.height >= 44;
            });
          }),
        ).toBe(true);
      }
    }
  }
  await page.getByRole("tab").first().click();
  const card = page.locator(".nawawi-passages");
  await card.getByRole("radio", { name: "English", exact: true }).check();
  await card.getByRole("button", { name: /Copy text|نسخ النص/ }).click();
  expect(await page.evaluate(() => (window as unknown as { copiedText: string }).copiedText)).toContain(
    "On the authority",
  );
});
test("Hadith player exposes both forms at every screen width and retains playback when opening options @cross-browser", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en", reduceMotion: true }, profile: { isGuest: true } }),
    );
  });
  const lesson = nawawi.lessons.find((entry) => entry.id === "hadith-01");
  if (!lesson) throw new Error("Missing catalogue entry for Hadith 1");
  await page.route(nawawi.base + lesson.audio.en.path, (route) =>
    route.fulfill({ path: "e2e/fixtures/audio/nawawi-hadith-01-en.mp3", contentType: "audio/mpeg" }),
  );
  await page.goto("/#/learn/nawawi");
  await page.locator(".nawawi-index-row").first().click();
  await page.getByRole("button", { name: "Listen · English recording", exact: true }).click();
  const dock = page.locator(".nawawi-dock");
  await dock.locator(".nawawi-player-disclosure").click();
  for (const width of [1440, 834, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(dock).toHaveAttribute("data-player-form", "collapsed");
    const disclosure = dock.locator(".nawawi-player-disclosure");
    await disclosure.click();
    await expect(dock).toHaveAttribute("data-player-form", "expanded");
    await expect(dock.getByRole("button", { name: "Pause", exact: true })).toBeEnabled();
    await expect(dock.getByRole("button", { name: "Cancel download", exact: true })).toHaveCount(0);
    await expect(dock.locator(".nawawi-close-player svg")).toHaveCount(1);
    const noOverlap = await dock.evaluate((node) => {
      const buttons = Array.from(node.querySelectorAll<HTMLElement>("button")).filter(
        (el) => el.getClientRects().length > 0,
      );
      const boxes = buttons.map((el) => el.getBoundingClientRect());
      for (let i = 0; i < boxes.length; i++) {
        if (boxes[i]!.width < 44 || boxes[i]!.height < 44) return false;
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i]!;
          const b = boxes[j]!;
          if (a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5) {
            return false;
          }
        }
      }
      return node.scrollWidth <= node.clientWidth + 1;
    });
    expect(noOverlap).toBe(true);
    const names = await dock
      .getByRole("button")
      .evaluateAll((nodes) =>
        nodes.filter((node) => node.getClientRects().length).map((node) => node.getAttribute("aria-label")),
      );
    const options = dock.getByRole("button", { name: "Listening controls", exact: true });
    await options.click();
    expect(
      await dock
        .getByRole("button")
        .evaluateAll((nodes) =>
          nodes.filter((node) => node.getClientRects().length).map((node) => node.getAttribute("aria-label")),
        ),
    ).toEqual(names);
    await page.keyboard.press("Escape");
    await expect(options).toBeFocused();
    await disclosure.click();
  }
});
