import { openMushafOptions, setMushafReadingScale } from "./helpers/mushaf-options";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";

for (const scenario of [
  { language: "ar", width: 390, height: 844, scale: 1, theme: "dark", material: "solid", owner: "quran" },
  { language: "en", width: 320, height: 844, scale: 2, theme: "midnight", material: "glass", owner: "quran" },
  { language: "ar", width: 320, height: 844, scale: 2, theme: "midnight", material: "glass", owner: "surah" },
  { language: "ar", width: 834, height: 1112, scale: 1, theme: "light", material: "glass", owner: "surah" },
  { language: "en", width: 1440, height: 900, scale: 1, theme: "dark", material: "solid", owner: "surah" },
] as const) {
  async function openReader(page: import("@playwright/test").Page) {
    await page.setViewportSize(scenario);
    await page.addInitScript((scenario) => {
      if (localStorage.getItem("azkarapp.state.v1")) return;
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: scenario.language,
            themeMode: scenario.theme,
            mushafTheme: scenario.theme,
            appMaterial: scenario.material,
            reduceMotion: true,
            mushafLayout: "single",
          },
          profile: { isGuest: true },
          mushafTheme: scenario.theme,
          mushafLayout: "single",
        }),
      );
    }, scenario);
    await page.goto(scenario.owner === "quran" ? "/#/quran/42" : "/#/azkar/friday-kahf/1");
    if (scenario.owner === "surah") await page.getByTestId("reader-mushaf-button").click();
    const paper = page.locator(".mushaf-paper");
    await expect(paper.locator("[data-mushaf-line-content]").first()).toBeVisible();
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = `${100 * scale}%`;
    }, scenario.scale);
    const openSettings = async () => {
      await openMushafOptions(page, "appearance");
    };
    await openSettings();
    const sheet = page.getByTestId("mushaf-settings-sheet");
    return { paper, sheet, openSettings };
  }
  test(`reading colours and accessible geometry ${scenario.owner}/${scenario.width} @cross-browser`, async ({
    page,
  }, info) => {
    const { sheet } = await openReader(page);
    const advanced = sheet.getByTestId("mushaf-advanced-display");
    await expect(advanced).toHaveCount(0);
    await expect(sheet.getByRole("slider")).toHaveCount(0);
    const follow = sheet.getByRole("switch", { name: t(scenario.language, "mushaf.themeFollowApp"), exact: true });
    await follow.click();
    await expect(follow).toHaveAttribute("aria-checked", "true");
    const manual = sheet.getByTestId("mushaf-theme-option-light");
    if (scenario.width === 320 && scenario.scale === 2) {
      expect(
        await sheet
          .locator(".mushaf-color-options")
          .evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length),
      ).toBe(2);
    }
    await manual.click();
    await expect(follow).toHaveAttribute("aria-checked", "false");
    await expect(manual).toHaveAttribute("aria-checked", "true");
    await manual.press(scenario.language === "ar" ? "ArrowLeft" : "ArrowRight");
    await expect(sheet.getByTestId("mushaf-theme-option-dark")).toHaveAttribute("aria-checked", "true");
    const geometry = await sheet.evaluate((node) => {
      const box = node.getBoundingClientRect();
      const css = getComputedStyle(node);
      const options = [...node.querySelectorAll<HTMLElement>('[role="radio"]')];
      return {
        inside: box.left >= 0 && box.right <= innerWidth + 1 && box.top >= 0 && box.bottom <= innerHeight + 1,
        opaque: /^(?:rgb|color)\([^/]+\)$/.test(css.backgroundColor) && Number(css.opacity) === 1,
        overflow: node.scrollWidth - node.clientWidth,
        targets: options.every((option) => {
          const r = option.getBoundingClientRect();
          return r.width >= 44 && r.height >= 44;
        }),
        labels: options.every((option) => {
          const r = option.getBoundingClientRect();
          const label = option.lastElementChild!.getBoundingClientRect();
          return label.left >= r.left - 1 && label.right <= r.right + 1;
        }),
      };
    });
    expect(geometry).toEqual({ inside: true, opaque: true, overflow: 0, targets: true, labels: true });
    if (scenario.language === "en") {
      expect(
        await sheet.getByTestId("sheet-header-title").evaluate((node) => {
          const text = node.firstChild!;
          let offset = 0;
          return node.textContent!.split(" ").every((word) => {
            const range = document.createRange();
            range.setStart(text, offset);
            range.setEnd(text, offset + word.length);
            offset += word.length + 1;
            return range.getClientRects().length === 1;
          });
        }),
      ).toBe(true);
    }
    await page.screenshot({ path: info.outputPath(`settings-${scenario.owner}-${scenario.width}.png`) });
  });
  test(`chosen reading colour survives reload ${scenario.owner}/${scenario.width} @cross-browser`, async ({ page }) => {
    const { paper, sheet, openSettings } = await openReader(page);
    await sheet.getByTestId("mushaf-theme-option-dark").click();
    await expect(sheet.getByTestId("mushaf-theme-option-dark")).toHaveAttribute("aria-checked", "true");
    await page.reload();
    if (scenario.owner === "surah") await page.getByTestId("reader-mushaf-button").click();
    await expect(paper.locator("[data-mushaf-line-content]").first()).toBeVisible();
    await openSettings();
    await expect(page.getByTestId("mushaf-theme-option-dark")).toHaveAttribute("aria-checked", "true");
  });
  test(`Dedicated enlargement retains reading size ${scenario.owner}/${scenario.width} @cross-browser`, async ({
    page,
  }, info) => {
    const { paper, sheet } = await openReader(page);
    await expect(sheet.getByRole("slider")).toHaveCount(0);
    await page.screenshot({ path: info.outputPath(`options-${scenario.owner}-${scenario.width}.png`) });
    await page.keyboard.press("Escape");
    await setMushafReadingScale(page, 200);

    await expect(sheet).toBeHidden();
    await expect(page.getByTestId("quran-zoom-header")).toHaveText(/200|٢٠٠/);
    await expect(paper).toHaveAttribute("data-magnified", "false");
    const header = page.getByTestId("quran-zoom-header");
    await expect(header).toHaveCount(1);
    const headerGeometry = await header.evaluate((node) => {
      const controls = [...node.querySelectorAll<HTMLElement>("button")].map((button) =>
        button.getBoundingClientRect(),
      );
      const identity = node.querySelector<HTMLElement>(".quran-zoom-identity")!.getBoundingClientRect();
      const size = node.querySelector<HTMLElement>(".quran-header-size")!.getBoundingClientRect();
      return {
        controlsInsideViewport: controls.every((box) => box.left >= 0 && box.right <= innerWidth),
        controlsDoNotOverlap: identity.bottom <= size.top || size.right <= identity.left || identity.right <= size.left,
      };
    });
    expect(headerGeometry).toEqual({ controlsInsideViewport: true, controlsDoNotOverlap: true });
    for (const face of await header.locator(".mushaf-furniture-pill").all())
      await expect(face).toHaveCSS("border-radius", "14px");
    await page.screenshot({ path: info.outputPath(`zoom-${scenario.owner}-${scenario.width}.png`) });
    await header.getByRole("button", { name: t(scenario.language, "quranZoom.pageView"), exact: true }).click();
  });
  test(`reading settings accessibility ${scenario.owner}/${scenario.width} @cross-browser`, async ({ page }) => {
    await openReader(page);
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="mushaf-settings-sheet"]').analyze()).violations,
    ).toEqual([]);
  });
}
