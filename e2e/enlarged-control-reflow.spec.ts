import { expect, test, type Locator } from "@playwright/test";
import { t } from "../src/app/i18n";

async function expectTextInside(owner: Locator, text: Locator) {
  const bounds = await owner.boundingBox();
  const ink = await text.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
  });
  expect(ink.left).toBeGreaterThanOrEqual(bounds!.x - 1);
  expect(ink.right).toBeLessThanOrEqual(bounds!.x + bounds!.width + 1);
  expect(ink.top).toBeGreaterThanOrEqual(bounds!.y - 1);
  expect(ink.bottom).toBeLessThanOrEqual(bounds!.y + bounds!.height + 1);
}

for (const language of ["ar", "en"] as const) {
  test(`enlarged counting controls, titles and Settings actions reflow in ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 320, height: 1000 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "light", reduceMotion: true, hapticFeedback: false },
          profile: { isGuest: true },
        }),
      );
    }, language);
    for (const reading of [
      { route: "/counter", counter: "custom-counter-surface" },
      { route: "/friday/salawat", counter: "salawat-counter" },
      { route: "/azkar/morning/1", counter: "counter-surface" },
    ]) {
      await page.goto(`/#${reading.route}`);
      const counter = page.getByTestId(reading.counter);
      await expect(counter).toBeVisible();
      await page.locator("html").evaluate((node) => {
        node.style.fontSize = "200%";
      });
      await page.evaluate(() => document.fonts.ready);
      if (reading.route !== "/azkar/morning/1") {
        const header = page.locator(
          reading.route === "/counter" ? ".masbaha-header" : ".reading-compact-header .shared-screen-header",
        );
        const title = header.locator("h1");
        await expect(title).toBeVisible();
        expect((await title.boundingBox())!.width).toBeGreaterThanOrEqual(100);
        await expectTextInside(header, title);
      }
      await counter.scrollIntoViewIfNeeded();
      await expectTextInside(
        counter,
        counter.locator(reading.route === "/counter" ? ".masbaha-ring-value" : ".adaptive-counter-content"),
      );
      if (reading.route === "/counter") {
        for (const nav of await page.getByTestId("masbaha-support-actions").getByRole("button").all()) {
          await nav.scrollIntoViewIfNeeded();
          const bounds = await nav.boundingBox();
          const owner = await page.getByTestId("reader-card").boundingBox();
          expect(bounds!.x).toBeGreaterThanOrEqual(owner!.x);
          expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(owner!.x + owner!.width);
          expect(bounds!.width).toBeGreaterThanOrEqual(44);
        }
        const settings = (await page.getByTestId("masbaha-settings-trigger").boundingBox())!;
        expect(settings.width).toBeGreaterThanOrEqual(44);
        expect(settings.height).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
      await page.screenshot({ path: info.outputPath(`${reading.counter}-200.png`) });
    }
    await page.goto("/#/azkar");
    const category = page.getByTestId("category-card-after_prayer");
    await category.scrollIntoViewIfNeeded();
    await expectTextInside(category, category.locator('[data-slot="category-copy"]'));
    const badge = await category.locator('[data-slot="category-icon"]').boundingBox();
    expect(badge!.width).toBe(44);
    expect((await category.boundingBox())!.height).toBeLessThanOrEqual(
      (await page.locator(".library-panel").boundingBox())!.height,
    );
    await page.screenshot({ path: info.outputPath("library-card-200.png") });
    await page.goto("/#/settings/account-data");
    const guest = page.getByRole("heading", { name: t(language, "accountData.guestTitle") });
    await expect(guest).toBeVisible();
    expect((await guest.boundingBox())!.width).toBeGreaterThan(140);
    await expectTextInside(guest, guest);
    await page.screenshot({ path: info.outputPath("guest-200.png") });
    const downloads = page.getByRole("button", { name: t(language, "dataSafety.downloads"), exact: true });
    await downloads.scrollIntoViewIfNeeded();
    await expectTextInside(downloads, downloads);
    const bounds = await downloads.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
    await page.screenshot({ path: info.outputPath("account-actions-200.png") });
    await page.goto("/#/prayer/dhuhr");
    const heading = page.locator("#prayer-actions-heading-dhuhr");
    await expect(heading).toBeVisible();
    expect((await heading.boundingBox())!.width).toBeGreaterThan(120);
    await page.screenshot({ path: info.outputPath("dhuhr-200.png") });
    await page.goto("/#/settings/notifications");
    const toggle = page.getByRole("switch").first();
    await toggle.scrollIntoViewIfNeeded();
    await page.keyboard.press("Tab");
    await toggle.focus();
    await expect
      .poll(() => toggle.evaluate((node) => getComputedStyle(node).boxShadow))
      .toMatch(/3px.*inset|inset.*3px/);
  });
}

for (const language of ["ar", "en"] as const) {
  test(`enlarged Reading choices and evidence tabs remain legible in ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.addInitScript((value) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: value, reduceMotion: true } }));
    }, language);
    const routes = [
      ["/settings/reading", '[data-testid^="reading-text-size-"]'],
      ["/benefits", '[role="tab"]'],
      ["/quran-wird/benefits", '[role="tab"]'],
    ];
    for (const [route, selector] of routes) {
      await page.goto(`/#${route}`);
      const controls = page.locator("#main-content").locator(selector!);
      await expect(controls.first()).toBeVisible();
      await page.locator("html").evaluate((node) => {
        node.style.fontSize = "200%";
      });
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      await page.evaluate(() => document.fonts.ready);
      for (const control of await controls.all()) {
        await expectTextInside(control, control);
        expect((await control.boundingBox())!.height).toBeLessThan(160);
      }
      await page.screenshot({ path: info.outputPath(`${route!.replaceAll("/", "-")}-${language}.png`) });
    }
  });
}

for (const language of ["ar", "en"] as const) {
  test(`large-text Qibla, Reading and location headings retain whole words in ${language}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language, reduceMotion: true } }));
    }, language);
    for (const [route, selector] of [
      ["qibla", "h1"],
      ["settings/reading", "[data-settings-subheading]"],
      ["settings/location", '[data-testid="prayer-location-name"]'],
    ]) {
      await page.goto(`/#/${route}`);
      const heading = page.locator(selector!).last();
      await expect(heading).toBeVisible();
      await page.locator("html").evaluate((node) => (node.style.fontSize = "200%"));
      await page.evaluate(() => document.fonts.ready);
      const brokenWords = await heading.evaluate((node) => {
        const text = node.firstChild!;
        return Array.from((text.textContent || "").matchAll(/\S+/gu))
          .filter((match) => {
            const range = document.createRange();
            range.setStart(text, match.index!);
            range.setEnd(text, match.index! + match[0].length);
            return range.getClientRects().length > 1;
          })
          .map((match) => match[0]);
      });
      expect(brokenWords).toEqual([]);
      await page.screenshot({ path: info.outputPath(`${route!.replace("/", "-")}-${language}.png`) });
    }
  });
}
