import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";

for (const scenario of [
  { owner: "wird", language: "ar", width: 1440, height: 900, initialPage: 42 },
  { owner: "surah", language: "en", width: 1440, height: 900, initialPage: 293 },
  { owner: "wird", language: "ar", width: 834, height: 1112, initialPage: 42 },
  { owner: "surah", language: "en", width: 834, height: 1112, initialPage: 293 },
  { owner: "wird", language: "en", width: 390, height: 844, initialPage: 42 },
] as const) {
  test(`zoom page arrows remain distinct from page scrolling ${scenario.owner}/${scenario.language}/${scenario.width} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize(scenario);
    await page.addInitScript((scenario) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: scenario.language, themeMode: "midnight", reduceMotion: true },
          profile: { isGuest: true },
          mushafTheme: "midnight",
          mushafLayout: "spread",
          khatmahPage: scenario.initialPage,
        }),
      );
    }, scenario);
    await page.goto(scenario.owner === "wird" ? `/#/quran/${scenario.initialPage}` : "/#/azkar/friday-kahf/1");
    if (scenario.owner === "surah") await page.getByTestId("reader-mushaf-button").click();
    const reader = page.locator(".mushaf-reader-viewer");
    await expect(reader.locator("[data-mushaf-column] > div")).toHaveCount(scenario.width >= 1024 ? 30 : 15);
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole("button", { name: t(scenario.language, "quranZoom.open"), exact: true }).click();
    const region = page.getByTestId("quran-enlarged-reading");
    const header = page.getByTestId("quran-zoom-header");
    const text = region.getByTestId("quran-enlarged-text");
    const source = page.getByTestId("quran-zoom-source-page");
    await expect(text).toHaveAttribute("data-layout-ready", "true");
    await expect(source).toHaveText(
      t(scenario.language, "mushaf.pageLabel", {
        page:
          scenario.language === "ar"
            ? String(scenario.initialPage).replace(/\d/g, (n) => "٠١٢٣٤٥٦٧٨٩"[Number(n)]!)
            : String(scenario.initialPage),
      }),
    );
    await expect(reader.locator("[data-mushaf-page]")).toHaveCount(1);
    await expect(reader.locator(".mushaf-control-band--bottom, .mushaf-desktop-bottom")).toHaveCount(0);
    await expect(region.locator("footer")).toHaveCount(0);
    await expect(header.locator(".quran-portion-navigation")).toHaveCount(0);
    const data = (await (await page.request.get(`/data/mushaf/${scenario.initialPage}.json`)).json()) as {
      k: string;
      w: [number, number, number, string, string][];
    }[];
    expect(
      await text
        .locator("[data-zoom-word]")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-zoom-word"))),
    ).toEqual(data.flatMap((verse) => verse.w.map((word) => `${verse.k}:${word[0]}`)));
    await region.press("End");
    await expect
      .poll(() => region.evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop))
      .toBeLessThanOrEqual(2);
    await expect(reader.locator("[data-mushaf-page]")).toHaveAttribute(
      "data-mushaf-page",
      String(scenario.initialPage),
    );
    const previousPage = page.getByTestId("mushaf-zoom-previous-page");
    const nextPage = page.getByTestId("mushaf-zoom-next-page");
    if (scenario.width >= 600) {
      expect((await nextPage.boundingBox())!.x).toBeLessThan((await previousPage.boundingBox())!.x);
    }
    for (const arrow of scenario.width >= 600 ? [previousPage, nextPage] : []) {
      const box = (await arrow.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(
        await arrow.evaluate((button) => {
          const b = button.getBoundingClientRect();
          return [...document.querySelectorAll('[data-testid="quran-enlarged-text"] [data-zoom-word]')].every(
            (word) => {
              const w = word.getBoundingClientRect();
              return b.right <= w.left || b.left >= w.right || b.bottom <= w.top || b.top >= w.bottom;
            },
          );
        }),
      ).toBe(true);
    }
    if (scenario.width >= 600) {
      await nextPage.focus();
      await expect(page.getByRole("tooltip")).toContainText("←");
      if (scenario.owner === "surah") await expect(previousPage).toBeDisabled();
      else {
        await previousPage.focus();
        await expect(page.getByRole("tooltip")).toContainText("→");
      }
    } else {
      await expect(nextPage).toBeHidden();
      await expect(previousPage).toBeHidden();
    }
    const scale = await header.locator("output").textContent();
    if (scenario.width >= 600) await nextPage.click();
    else await region.press("ArrowLeft");
    await expect(reader.locator("[data-mushaf-page]")).toHaveAttribute(
      "data-mushaf-page",
      String(scenario.initialPage + 1),
    );
    if (scenario.width >= 600) {
      await previousPage.focus();
      await expect(page.getByRole("tooltip")).toContainText("→");
    } else await region.focus();
    await expect(text).toHaveAttribute("data-layout-ready", "true");
    expect(await header.locator("output").textContent()).toBe(scale);
    await expect.poll(() => region.evaluate((node) => node.scrollTop)).toBe(0);
    // A page arrow retains focus; scrolling must still operate on the current source page.
    await page.keyboard.press("End");
    await expect
      .poll(() => region.evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop))
      .toBeLessThanOrEqual(2);
    await expect(reader.locator("[data-mushaf-page]")).toHaveAttribute(
      "data-mushaf-page",
      String(scenario.initialPage + 1),
    );
    await page.keyboard.press("Home");
    await expect.poll(() => region.evaluate((node) => node.scrollTop)).toBe(0);

    await region.focus();
    await page.keyboard.press("ArrowRight");
    await expect(reader.locator("[data-mushaf-page]")).toHaveAttribute(
      "data-mushaf-page",
      String(scenario.initialPage),
    );
    await expect(text).toHaveAttribute("data-layout-ready", "true");
    expect((await new AxeBuilder({ page }).include(".mushaf-reader-viewer").analyze()).violations).toEqual([]);
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath("zoomed-source-pages.png"), scale: "css" });
    await header.getByRole("button", { name: t(scenario.language, "quranZoom.pageView"), exact: true }).click();
    await expect(region).toHaveCount(0);
    await expect(reader.locator("[data-mushaf-column] > div")).toHaveCount(scenario.width >= 1024 ? 30 : 15);
    await page.getByRole("button", { name: t(scenario.language, "quranZoom.open"), exact: true }).click();
    await region.focus();
    await page.keyboard.press("Escape");
    await expect(region).toHaveCount(0);
    await expect(reader).toBeVisible();
  });
}

for (const owner of ["wird", "surah"] as const) {
  for (const language of ["ar", "en"] as const) {
    test(`quiet zoom presentation and complete source recovery ${owner}/${language} @cross-browser`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "midnight", reduceMotion: true },
            profile: { isGuest: true },
            mushafTheme: "midnight",
            mushafLayout: "single",
          }),
        );
      }, language);
      const initialPage = owner === "wird" ? 42 : 293;
      await page.goto(owner === "wird" ? "/#/quran/42" : "/#/azkar/friday-kahf/1");
      if (owner === "surah") await page.getByTestId("reader-mushaf-button").click();
      const reader = page.locator(".mushaf-reader-viewer");
      await expect(reader.locator("[data-mushaf-line]").first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.locator(".quran-zoom-trigger:visible").click();
      const header = page.getByTestId("quran-zoom-header"),
        region = page.getByTestId("quran-enlarged-reading"),
        text = page.getByTestId("quran-enlarged-text");
      await expect(text).toHaveAttribute("data-layout-ready", "true");
      const returnButton = header.getByRole("button", { name: t(language, "quranZoom.pageView"), exact: true });
      await expect(returnButton.locator(".mushaf-furniture-pill > span").first()).toBeVisible();
      expect((await header.boundingBox())!.height).toBeLessThanOrEqual(104);
      const checkGeometry = async () => {
        const viewport = region.locator(".quran-enlarged-viewport");
        const r = (await region.boundingBox())!,
          v = (await viewport.boundingBox())!;
        expect(v.width).toBeCloseTo(r.width - 32, 0);
        for (const button of await header.locator("button:visible").all()) {
          const box = (await button.boundingBox())!;
          // Firefox can report 44px as 43.999998 after transformed text layout.
          // Normalize numerical noise to CSS layout precision; keep the 44px minimum.
          expect(Math.round(box.width * 64) / 64).toBeGreaterThanOrEqual(44);
          expect(Math.round(box.height * 64) / 64).toBeGreaterThanOrEqual(44);
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
          expect(
            await button.evaluate((n) => {
              const b = n.getBoundingClientRect();
              return n.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
            }),
          ).toBe(true);
        }
        for (const arrow of [
          page.getByTestId("mushaf-zoom-previous-page"),
          page.getByTestId("mushaf-zoom-next-page"),
        ]) {
          await expect(arrow).toBeHidden();
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      };
      await checkGeometry();
      const words = await text
        .locator("[data-zoom-word]")
        .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-zoom-word")));
      for (let size = 150; size < 250; size += 25)
        await header.getByRole("button", { name: t(language, "quranZoom.larger"), exact: true }).click();
      await expect(text).toHaveAttribute("data-layout-ready", "true");
      expect(
        await text
          .locator("[data-zoom-word]")
          .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-zoom-word"))),
      ).toEqual(words);
      await expect(header.getByRole("button", { name: t(language, "quranZoom.larger"), exact: true })).toBeDisabled();
      await checkGeometry();
      await page.screenshot({ path: info.outputPath(`zoom-${owner}-${language}-250.png`) });
      await region.focus();
      await page.keyboard.press("End");
      await expect
        .poll(() => region.evaluate((n) => n.scrollHeight - n.clientHeight - n.scrollTop))
        .toBeLessThanOrEqual(2);
      await page.keyboard.press("Home");
      await expect.poll(() => region.evaluate((n) => n.scrollTop)).toBe(0);
      await region.press("ArrowLeft");
      await expect(reader.locator("[data-mushaf-page]")).toHaveAttribute("data-mushaf-page", String(initialPage + 1));
      await expect(text).toHaveAttribute("data-layout-ready", "true");
      await expect(header.locator("output")).toContainText(language === "ar" ? "٢٥٠" : "250");
      await page.setViewportSize({ width: 320, height: 812 });
      await page.addStyleTag({ content: "html {font-size:200% !important}" });
      await checkGeometry();
      expect((await header.boundingBox())!.height).toBeLessThan(194);
      await page.screenshot({ path: info.outputPath(`zoom-${owner}-${language}-320-text200.png`) });
      expect((await new AxeBuilder({ page }).include(".quran-zoom-header").analyze()).violations).toEqual([]);
      const beforeMenu = await region.boundingBox();
      const tools = page.getByTestId("mushaf-zoom-tools");
      await tools.click();
      const menu = page.getByTestId("mushaf-zoom-tools-panel");
      await expect(menu).toHaveAttribute("data-dropdown-surface", "");
      const menuBox = (await menu.boundingBox())!;
      expect(menuBox.x).toBeGreaterThanOrEqual(0);
      expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(321);
      expect(await region.boundingBox()).toEqual(beforeMenu);
      await page.keyboard.press("Escape");
      await expect(menu).not.toBeVisible();
      await expect(tools).toBeFocused();
      await expect(region).toBeVisible();
      await page.emulateMedia({ forcedColors: "active" });
      await returnButton.blur();
      await page.keyboard.press("Tab");
      await returnButton.focus();
      await expect(returnButton).toBeFocused();
      await expect(returnButton).toHaveCSS("outline-style", "solid");
      await page.emulateMedia({ forcedColors: "none" });
      await returnButton.click();
      await expect(region).toHaveCount(0);
      await expect(page.locator(".quran-zoom-trigger:visible")).toBeFocused();
      await expect(reader.locator("[data-mushaf-page]")).toHaveAttribute("data-mushaf-page", String(initialPage + 1));
    });
  }
}
