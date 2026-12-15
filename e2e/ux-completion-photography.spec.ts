import { expect, test, type Locator } from "@playwright/test";
import { t } from "../src/app/i18n";

async function expectDecodedSource(image: Locator) {
  await expect
    .poll(() =>
      image.evaluate(async (node: HTMLImageElement) => {
        const source = node.currentSrc;
        try {
          await node.decode();
          return node.complete && node.naturalWidth > 0 && node.naturalHeight > 0 && node.currentSrc === source;
        } catch {
          return false;
        }
      }),
    )
    .toBe(true);
}

for (const language of ["ar", "en"] as const) {
  test(`category photo geometry at enlarged phone, tablet and desktop in ${language}`, async ({ page }, testInfo) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "light", categoryImages: true, reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
    }, language);
    for (const [width, scale] of [
      [320, 2],
      [834, 1],
      [1440, 1],
    ] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto("/#/azkar");
      await expect(page.getByTestId("category-card-morning")).toBeVisible();
      await page.locator("html").evaluate((element, scale) => {
        element.style.fontSize = `${scale * 100}%`;
      }, scale);
      const card = page.getByTestId("category-card-in_prayer");
      await card.scrollIntoViewIfNeeded();
      const img = card.locator("img");
      await expect
        .poll(() => img.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0))
        .toBe(true);
      const geometry = await card.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const copy = element.querySelector('[data-slot="category-copy"]')!;
        const text = copy.getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          width: window.innerWidth,
          textLeft: text.left - rect.left,
          textRight: rect.right - text.right,
          fits: copy.scrollWidth <= copy.clientWidth + 1,
        };
      });
      expect(geometry.left).toBeGreaterThanOrEqual(0);
      expect(geometry.right).toBeLessThanOrEqual(geometry.width + 1);
      expect(geometry.textLeft).toBeGreaterThanOrEqual(0);
      expect(geometry.textRight).toBeGreaterThanOrEqual(0);
      expect(geometry.fits).toBe(true);
      await page.screenshot({ path: testInfo.outputPath(`photo-${language}-${width}-${scale}.png`) });
    }
  });

  test(`@cross-browser category photos opt out before requests and follow theme in ${language}`, async ({
    page,
  }, testInfo) => {
    const requests: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/category-photography/")) requests.push(request.url());
    });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "light", categoryImages: false, reduceMotion: true },
            profile: { isGuest: true },
          }),
        );
    }, language);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/azkar");
    await expect(page.getByTestId("category-card-morning")).toBeVisible();
    expect(requests).toEqual([]);
    await expect(page.getByTestId("category-discovery-image")).toHaveCount(0);
    await page.goto("/#/settings/appearance");
    const toggle = page.getByRole("switch", { name: t(language, "settings.categoryImages"), exact: true });
    await toggle.click();
    await expect
      .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.categoryImages))
      .toBe(true);
    await page.goto("/#/azkar");
    const card = page.getByTestId("category-card-in_prayer");
    await card.scrollIntoViewIfNeeded();
    const img = card.locator("img");
    await expect(img).toBeVisible();
    await expect(img).toHaveAttribute("src", /in_prayer-light-/);
    await expect
      .poll(() => img.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0))
      .toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`photography-light-${language}.png`) });
    for (const mode of ["dark", "midnight"]) {
      await page.goto("/#/settings/appearance");
      await page.getByTestId(`theme-option-${mode}`).click();
      await expect
        .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.themeMode))
        .toBe(mode);
      await page.goto("/#/azkar");
      await card.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute("src", /in_prayer-dark-/);
      await expect
        .poll(() => img.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0))
        .toBe(true);
    }
    await page.screenshot({ path: testInfo.outputPath(`photography-dark-${language}.png`) });
    await page.goto("/#/settings/appearance");
    await page.getByRole("switch", { name: t(language, "settings.categoryImages"), exact: true }).click();
    await expect
      .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.categoryImages))
      .toBe(false);
    requests.length = 0;
    await page.goto("/#/azkar");
    await expect(page.getByTestId("category-card-morning")).toBeVisible();
    await expect(page.getByTestId("category-discovery-image")).toHaveCount(0);
    expect(requests).toEqual([]);
  });
}

for (const language of ["ar", "en"] as const) {
  for (const themeMode of ["light", "dark", "midnight"] as const) {
    for (const categoryImages of [false, true]) {
      test(`card layout matrix ${language} ${themeMode} images=${categoryImages}`, async ({ page }) => {
        await page.addInitScript(
          (settings) => {
            localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
            localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings, profile: { isGuest: true } }));
          },
          { language, themeMode, categoryImages, reduceMotion: true },
        );
        await page.goto("/#/azkar");
        const cards = page.locator('.library-category-grid [data-testid^="category-card-"]');
        await expect(cards).toHaveCount(19);
        for (const [width, columns] of [
          [390, 1],
          [834, 2],
          [1440, 3],
        ] as const) {
          await page.setViewportSize({ width, height: 900 });
          const grid = page.locator(".library-category-grid").first();
          await expect
            .poll(() => grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length))
            .toBe(columns);
          const issues = await cards.evaluateAll((elements) =>
            elements.flatMap((el) => {
              const box = el.getBoundingClientRect(),
                copy = el.querySelector<HTMLElement>('[data-slot="category-copy"]')!;
              const rect = copy.getBoundingClientRect();
              return box.width < 44 ||
                box.height < 44 ||
                copy.scrollWidth > copy.clientWidth + 1 ||
                rect.left < box.left - 1 ||
                rect.right > box.right + 1 ||
                rect.bottom > box.bottom + 1
                ? [el.textContent]
                : [];
            }),
          );
          expect(issues).toEqual([]);
          await expect(cards.first().locator("picture")).toHaveCount(categoryImages ? 1 : 0);
        }
      });
    }
  }
}

test("Arabic filtered group survives appearance changes and failed image requests", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (!localStorage.getItem("azkarapp.state.v1"))
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "ar", categoryImages: true, reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
  });
  await page.route("**/category-photography/**", (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 640 });
  await page.goto("/#/azkar");
  await page.getByTestId("library-filter-disclosure").locator(".responsive-filter-trigger").click();
  await page.getByRole("button", { name: t("ar", "library.groups.daily"), exact: true }).click();
  const card = page.getByTestId("category-card-waking_up");
  await card.evaluate((el) => el.scrollIntoView({ block: "start" }));
  await expect(card.locator('[data-slot="category-icon"]')).toBeVisible();
  await expect(card.locator("picture")).toHaveCount(0);
  const panel = page.getByTestId("library-content-scroll");
  const anchor = () =>
    panel.evaluate((el) =>
      Array.from(el.querySelectorAll(".category-tile"))
        .find((card) => card.getBoundingClientRect().bottom > el.getBoundingClientRect().top + 1)
        ?.getAttribute("data-testid"),
    );
  const previous = await anchor();
  await page.goto("/#/settings/appearance");
  await page.getByRole("switch", { name: t("ar", "settings.categoryImages"), exact: true }).click();
  await page.goto("/#/azkar");
  await expect(page.locator('.library-category-grid [data-testid^="category-card-"]')).toHaveCount(6);
  await expect.poll(anchor).toBe(previous);
  await card.click();
  await expect(page.locator("h1").filter({ hasText: "الاستيقاظ" })).toBeVisible();
});

test("desktop photo microinteractions respect pointer, focus and both reduced-motion preferences", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "en", categoryImages: true, homeWirdImages: true, themeMode: "dark" },
        profile: { isGuest: true },
      }),
    );
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#/azkar");
  const card = page.getByTestId("category-card-morning"),
    img = card.locator("img");
  await expect(card).toBeVisible();
  const width = (await card.boundingBox())!.width;
  expect((await card.boundingBox())!.height).toBeGreaterThanOrEqual(216);
  const scale = () => img.evaluate((el) => getComputedStyle(el).scale);
  await card.hover();
  await expect.poll(scale).toBe("1.035");
  await page.mouse.down();
  await expect.poll(scale).toBe("1.012");
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await page.keyboard.press("Tab");
  await card.focus();
  expect(
    await card.evaluate((el) => el.matches(":focus-visible") && parseFloat(getComputedStyle(el).outlineWidth) >= 2),
  ).toBe(true);
  await expect.poll(async () => (await card.boundingBox())!.width).toBe(width);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await card.hover();
  await expect.poll(scale).toBe("none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator("html").evaluate((el) => el.classList.add("reduce-motion"));
  await expect.poll(scale).toBe("none");
  const categories = ["morning", "evening", "before_sleep"];
  const sources = await Promise.all(
    categories.map((id) =>
      page
        .getByTestId("category-card-" + id)
        .locator("img")
        .getAttribute("src"),
    ),
  );
  await page.goto("/#/home");
  for (const [index, id] of categories.entries()) {
    await expect(page.locator('[data-testid="wird-category-card"][data-category="' + id + '"] img')).toHaveAttribute(
      "src",
      sources[index]!,
    );
  }
});

for (const language of ["ar", "en"] as const) {
  for (const mode of ["light", "dark", "midnight"] as const) {
    test(`@cross-browser walnut benefits imagery and failure recovery in ${language} ${mode}`, async ({
      page,
    }, testInfo) => {
      await page.addInitScript(
        ({ language, mode }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          if (!localStorage.getItem("azkarapp.state.v1"))
            localStorage.setItem(
              "azkarapp.state.v1",
              JSON.stringify({
                settings: { language, categoryImages: true, themeMode: mode, reduceMotion: true },
                profile: { isGuest: true },
              }),
            );
        },
        { language, mode },
      );
      for (const width of [390, 834, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/#/azkar");
        const card = page.getByTestId("library-benefits-tool");
        await card.scrollIntoViewIfNeeded();
        await expect(card.locator("img")).toHaveAttribute(
          "src",
          new RegExp("zikr_importance-" + (mode === "light" ? "light" : "dark") + "-dd32275458cb"),
        );
        await expectDecodedSource(card.locator("img"));
        await expect(card.locator("img")).toHaveAttribute("srcset", /1600w/);
        const rect = await card.boundingBox();
        expect(rect!.width).toBeGreaterThan(44);
        if (width === 1440) {
          expect(rect!.width).toBeLessThan(500);
          expect(rect!.height).toBeLessThan(300);
        }
        expect(rect!.x).toBeGreaterThanOrEqual(0);
        expect(rect!.x + rect!.width).toBeLessThanOrEqual(width + 1);
        await card.screenshot({ path: testInfo.outputPath(`walnut-card-${language}-${mode}-${width}.png`) });
        await card.click();
        const hero = page.getByTestId("zikr-importance-photo");
        await expect(hero).toBeVisible();
        await expect(hero).toHaveClass(/reader-photo-header/);
        await expect(hero.getByRole("heading", { name: t(language, "benefits.title"), level: 1 })).toBeVisible();
        await expectDecodedSource(hero.locator("img"));
        await page.screenshot({ path: testInfo.outputPath(`walnut-screen-${language}-${mode}-${width}.png`) });
      }
    });
  }
  test(`@cross-browser walnut benefits cold image failure and opt-out in ${language}`, async ({ page }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, categoryImages: true, themeMode: "light", reduceMotion: true },
            profile: { isGuest: true },
          }),
        );
    }, language);
    await page.route("**/categories/zikr_importance/**", (route) => route.abort());
    await page.goto("/#/azkar");
    const card = page.getByTestId("library-benefits-tool");
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator("picture")).toHaveCount(0);
    await expect(card.locator('[data-slot="category-icon"]')).toBeVisible();
    await card.click();
    const hero = page.getByTestId("zikr-importance-photo");
    await expect(hero).toBeVisible();
    await expect(hero).toHaveClass(/reader-photo-header/);
    await expect(hero.locator("picture")).toHaveCount(0);
    await expect(hero.getByRole("heading", { name: t(language, "benefits.title"), level: 1 })).toBeVisible();
    await page.goto("/#/settings/appearance");
    await page.getByRole("switch", { name: t(language, "settings.categoryImages"), exact: true }).click();
    await page.goto("/#/azkar");
    await page.getByTestId("library-benefits-tool").click();
    await expect(page.getByTestId("zikr-importance-photo")).toHaveCount(0);
  });
}
