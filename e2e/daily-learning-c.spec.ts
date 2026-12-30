import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import pack from "../src/app/content/dailyLearning/hadithC.data.json" with { type: "json" };

for (const variant of [
  { language: "ar", width: 320, height: 900, enlarged: true, themeMode: "light", appMaterial: "solid" },
  { language: "ar", width: 390, height: 844, enlarged: false, themeMode: "midnight", appMaterial: "glass" },
  { language: "en", width: 768, height: 1024, enlarged: false, themeMode: "dark", appMaterial: "solid" },
  { language: "en", width: 1280, height: 900, enlarged: false, themeMode: "light", appMaterial: "glass" },
] as const) {
  test(`@cross-browser daily Hadith ${variant.language} ${variant.width} preserves offline text, sources and keyboard recovery`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize(variant);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install({ time: new Date(2026, 11, 27, 12) });
    await page.addInitScript((settings) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings }));
    }, variant);
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    const providerRequests: string[] = [];
    page.on("request", (request) => {
      if (/hadeethenc\.com|sunnah\.com/.test(request.url())) providerRequests.push(request.url());
    });
    await page.goto("/#/learn");
    await expect(page.locator("html")).toHaveClass(new RegExp(`\\btheme-${variant.themeMode}\\b`));
    const section = page.getByTestId("daily-learning");
    await expect(section).toBeVisible();
    if (variant.enlarged)
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
    await section.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("learn-index.png") });
    const open = section.getByRole("button", {
      name: variant.language === "ar" ? "قراءة حديث اليوم" : "Read today’s hadith",
    });
    await open.focus();
    await page.keyboard.press("Enter");
    const dialog = page.locator(".daily-hadith-page");
    await expect(page).toHaveURL(/#\/learn\/daily-hadith$/);
    const reading = dialog.getByTestId("daily-hadith-reading");
    await expect(reading).toBeVisible();
    if (variant.enlarged) {
      const titleSize = await reading
        .locator(".daily-reading-title")
        .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
      expect(titleSize).toBeGreaterThanOrEqual(32);
      const quotation = await reading.locator(".daily-reading-quotation").first().boundingBox();
      expect(quotation!.y).toBeLessThan(variant.height - 100);
    }
    await expect(
      reading.getByRole("region", { name: variant.language === "ar" ? "نص الحديث بالعربية" : "Arabic narration" }),
    ).toHaveText(pack.items[0]!.ar.hadeeth);
    if (variant.language === "en")
      await expect(reading.getByRole("region", { name: "English translation" })).toHaveText(pack.items[0]!.en.hadeeth);
    await expect(reading.locator(".daily-reading-emblem")).toHaveCount(0);
    await expect(reading.locator(".daily-reading-source-line")).toBeVisible();
    await expect(reading.locator(".daily-reading-mark,.daily-reading-meta")).toHaveCount(0);
    expect(
      await reading.locator(".daily-reading-insight").evaluate((node) => getComputedStyle(node).borderInlineStartWidth),
    ).toBe("0px");
    expect(
      await reading.locator(".daily-reading-insight").evaluate((node) => getComputedStyle(node, "::before").content),
    ).toBe("none");
    const close = dialog.getByRole("button", {
      name: variant.language === "ar" ? "رجوع" : "Back",
    });
    const closeBox = (await close.boundingBox())!;
    expect(closeBox.width).toBeGreaterThanOrEqual(44);
    expect(closeBox.height).toBeGreaterThanOrEqual(44);
    expect(closeBox.y).toBeGreaterThanOrEqual(0);
    expect(closeBox.y + closeBox.height).toBeLessThanOrEqual(variant.height);
    expect(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath("hadith-reading.png") });
    const source = reading.locator(".daily-hadith-sources > summary");
    await source.focus();
    await page.keyboard.press("Enter");
    const edition = reading.locator(".daily-edition-details");
    await expect(edition).not.toHaveAttribute("open");
    await expect(reading.locator(".daily-reference-rows > div")).toHaveCount(3);
    await expect(reading.locator("[data-grade-authority]")).toContainText(pack.items[0]![variant.language].grade);
    await edition.locator("summary").click();
    await expect(
      reading.getByText(variant.language === "ar" ? "الإصدار العربي · 1.9.0" : "Arabic edition · 1.9.0", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(reading.locator('a[href="https://sunnah.com/muslim:8a"]')).toBeVisible();
    const header = dialog.getByTestId("shared-screen-header");
    for (const fraction of [0, 0.5, 1]) {
      await dialog.evaluate((pane, position) => {
        pane.scrollTop = (pane.scrollHeight - pane.clientHeight) * position;
      }, fraction);
      expect(Math.abs((await header.boundingBox())!.y - (await dialog.boundingBox())!.y)).toBeLessThan(1);
      await expect(close).toBeInViewport({ ratio: 1 });
      expect(
        await close.evaluate((button) => {
          const box = button.getBoundingClientRect();
          return button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
        }),
      ).toBe(true);
    }
    const settings = header.getByRole("button", {
      name: variant.language === "ar" ? "خيارات القراءة" : "Reading options",
    });
    const narration = reading.locator('.daily-reading-quotation p[lang="ar"]');
    const before = await narration.evaluate((node) => parseFloat(getComputedStyle(node).lineHeight));
    await settings.click();
    const panel = page.getByRole("dialog");
    const relaxed = panel.locator('input[name="learn-line-spacing"]').last();
    await relaxed.check();
    await expect(relaxed).toBeChecked();
    expect(await narration.evaluate((node) => parseFloat(getComputedStyle(node).lineHeight))).toBeGreaterThan(before);
    await panel.locator('input[name="learn-reader-theme"]').nth(2).check();
    await expect(dialog).toHaveAttribute("data-reader-theme", "paper");
    await page.keyboard.press("Escape");
    await expect(settings).toBeFocused();
    await source.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("hadith-source.png") });
    await expect(
      reading.getByRole("button", { name: variant.language === "ar" ? "نسخ" : "Copy", exact: true }),
    ).toBeVisible();
    const share = reading.getByRole("button", { name: variant.language === "ar" ? "مشاركة" : "Share", exact: true });
    await expect(share).toBeVisible();
    if (variant.width === 1280 && testInfo.project.name === "desktop-chromium") {
      await share.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(page.getByTestId("sharing-preview")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(share).toBeFocused();
    }

    expect(
      (
        await new AxeBuilder({ page })
          .include(".daily-hadith-page")
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.goBack();
    await expect(dialog).not.toBeVisible();
    await expect(section).toBeVisible();
    await expect(
      section.getByRole("button", { name: variant.language === "ar" ? "قراءة آية اليوم" : "Read today’s ayah" }),
    ).toHaveCount(0);
    await expect(
      section.getByRole("button", {
        name: variant.language === "ar" ? "قراءة قصة هذا الأسبوع" : "Read this week’s story",
      }),
    ).toHaveCount(0);
    await open.focus();
    await page.context().setOffline(true);
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("daily-hadith-reading")).toBeVisible();
    expect(providerRequests).toEqual([]);
    await page.goBack();
    await page.context().setOffline(false);
    // Native sheet Back dismissal keeps the Learn route; no alternative router or completion state.
    await expect(page).toHaveURL(/#\/learn$/);
    const keys = await page.evaluate(() => Object.keys(localStorage));
    expect(keys.filter((key) => /daily[-.]?(?:hadith|learning)|achievement/i.test(key))).toEqual([]);
  });
}

test("Hadith stays on its opened item through midnight; the next opening uses the new day", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-27T23:59:00+02:00") });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en" } }));
  });
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.goto("/#/learn");
  const open = page.getByTestId("daily-learning").getByRole("button", { name: "Read today’s hadith" });
  await open.click();
  const reading = page.getByTestId("daily-hadith-reading");
  await expect(reading).toContainText(pack.items[0]!.en.hadeeth);
  await page.clock.fastForward(120_000);
  await expect(reading).toContainText(pack.items[0]!.en.hadeeth);
  await page.goBack();
  await open.click();
  await expect(page.getByTestId("daily-hadith-reading")).toContainText(pack.items[1]!.en.hadeeth);
});

test("installed app opens the deferred Hadith pack for the first time after going offline", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 27, 12) });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en" } }));
  });
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.goto("/#/home");
  await expect(page.getByTestId("home-hero")).toBeVisible();
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  // Wait for App hydration before navigating; an early hash goto can be replaced by its Home snapshot.
  await expect(page.getByTestId("home-hero")).toBeVisible();
  await page.context().setOffline(true);
  await page.getByRole("button", { name: "Explore books & guides", exact: true }).click();
  await page.getByTestId("daily-learning").getByRole("button", { name: "Read today’s hadith" }).click();
  await expect(page.getByTestId("daily-hadith-reading")).toContainText(pack.items[0]!.en.hadeeth);
  await page.goBack();
  await page.reload();
  await page.getByTestId("daily-learning").getByRole("button", { name: "Read today’s hadith" }).click();
  await expect(page.getByTestId("daily-hadith-reading")).toContainText(pack.items[0]!.ar.hadeeth);
});
