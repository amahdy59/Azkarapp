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
    expect((await nextPage.boundingBox())!.x).toBeLessThan((await previousPage.boundingBox())!.x);
    for (const arrow of [previousPage, nextPage]) {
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
    await nextPage.focus();
    await expect(page.getByRole("tooltip")).toContainText("←");
    if (scenario.owner === "surah") await expect(previousPage).toBeDisabled();
    else {
      await previousPage.focus();
      await expect(page.getByRole("tooltip")).toContainText("→");
    }
    const scale = await header.locator("output").textContent();
    await nextPage.click();
    await expect(reader.locator("[data-mushaf-page]")).toHaveAttribute(
      "data-mushaf-page",
      String(scenario.initialPage + 1),
    );
    await previousPage.focus();
    await expect(page.getByRole("tooltip")).toContainText("→");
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
