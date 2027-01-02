import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openMushafResource } from "./helpers/mushaf-options";
import { studyText } from "../src/app/i18n/mushafStudy";
import { t } from "../src/app/i18n";

const scenarios = [
  { host: "wird", language: "ar", theme: "dark", width: 1440, height: 900 },
  { host: "surah", language: "en", theme: "light", width: 1280, height: 720 },
  { host: "wird", language: "en", theme: "midnight", width: 1920, height: 1080 },
  { host: "surah", language: "ar", theme: "oled", width: 1024, height: 768 },
  { host: "wird", language: "en", theme: "light", width: 834, height: 1112 },
  { host: "surah", language: "ar", theme: "dark", width: 390, height: 844 },
  { host: "wird", language: "ar", theme: "midnight", width: 320, height: 812, enlarged: true },
  { host: "surah", language: "en", theme: "oled", width: 320, height: 812, enlarged: true },
] as const;

for (const scenario of scenarios) {
  test(`integrated study header ${scenario.host}-${scenario.language}-${scenario.width} @cross-browser`, async ({
    page,
  }, info) => {
    const { language } = scenario;
    await page.setViewportSize(scenario);
    await page.route("https://verses.quran.foundation/**", (route) => route.abort());
    await page.addInitScript(({ language, theme }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "dark", appMaterial: "glass", reduceMotion: true, mushafLayout: "single" },
          mushafTheme: theme,
          mushafLayout: "spread",
          khatmahPage: 1,
        }),
      );
    }, scenario);
    await page.goto(scenario.host === "wird" ? "/#/quran/1" : "/#/azkar/friday-kahf/1");
    if (scenario.host === "surah") await page.getByTestId("reader-mushaf-button").click();
    const reader = page.locator(".mushaf-reader-viewer");
    await expect(reader.locator("[data-mushaf-page]").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const top = reader.locator(".mushaf-desktop-top");
    const originalHeight = scenario.width >= 1024 ? (await top.boundingBox())!.height : 0;
    const panel = await openMushafResource(page, "translation");
    const header = page.getByTestId("mushaf-study-header");
    await expect(panel.locator("[data-translation-verse]").first()).toBeVisible();
    if ("enlarged" in scenario) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expect(header).toHaveCount(1);
    if (scenario.width >= 1280) {
      await expect(top.getByTestId("mushaf-study-header")).toHaveCount(1);
      await expect(panel.locator("header")).toHaveCount(0);
      await expect(panel).toHaveCSS("border-top-width", "0px");
      await expect(panel).toHaveCSS("border-radius", "0px");
      await expect(reader.locator("[data-mushaf-meaning]")).toHaveCSS("border-radius", "16px");
      await expect(reader.locator("[data-mushaf-meaning]")).toHaveCSS("border-top-width", "1px");
      await expect(panel).toHaveCSS("background-image", "none");
      expect(await panel.evaluate((node) => getComputedStyle(node).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
      await expect.poll(async () => (await top.boundingBox())!.height).toBe(originalHeight);
      const rule = await reader.locator(".mushaf-meaning-gutter").evaluate((node) => {
        const style = getComputedStyle(node, "::after");
        return { display: style.display, width: style.width, height: parseFloat(style.height) };
      });
      expect(rule.display).toBe("none");
      await expect
        .poll(() =>
          header.evaluate((node) => {
            const title = node.querySelector(".mushaf-study-capsule")!.getBoundingClientRect();
            const pane = document.querySelector('[data-testid="mushaf-study"]')!.getBoundingClientRect();
            return Math.abs((title.left + title.right - pane.left - pane.right) / 2);
          }),
        )
        .toBeLessThanOrEqual(1);
    } else {
      await expect(page.getByTestId("mushaf-study-sheet").getByTestId("mushaf-study-header")).toHaveCount(1);
      expect(
        await page.getByTestId("mushaf-study-sheet").evaluate((node) => getComputedStyle(node).backgroundColor),
      ).toMatch(/^rgb\(/);
    }
    for (const button of await header.locator("button, input").all()) {
      const box = (await button.boundingBox())!;
      // Firefox can serialize a 44px layout target as 43.9999847 in viewport
      // coordinates. Check the CSS layout size, then hit-test the real box.
      const target = await button.evaluate((node) => {
        if (!(node instanceof HTMLElement)) throw new Error("Study controls must use native HTML");
        return { width: node.offsetWidth, height: node.offsetHeight };
      });
      expect(target.width).toBeGreaterThanOrEqual(44);
      expect(target.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(scenario.width);
      expect(
        await button.evaluate((node) => {
          const b = node.getBoundingClientRect();
          const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
          return hit === node || node.contains(hit);
        }),
      ).toBe(true);
    }
    if ("enlarged" in scenario) {
      const label = header.locator(".mushaf-study-resource-label");
      await expect(label).toHaveCSS("text-overflow", "ellipsis");
      expect(await header.getByTestId("mushaf-study-resource").getAttribute("aria-label")).toContain(
        await label.innerText(),
      );
    }
    const options = header.getByRole("button", { name: studyText(language, "options"), exact: true });
    await options.click();
    const menu = page.getByRole("menu");
    await expect(menu).toHaveAttribute("data-dropdown-surface", "");
    await expect(menu).toHaveCSS("background-image", "none");
    await page.mouse.move(0, 0);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(options).toBeFocused();
    const tooltip = page.getByRole("tooltip");
    // Restoring menu-trigger focus must not cover the selected reading resource.
    await expect(tooltip).toBeHidden();
    // Explicit focus still exposes help and preserves its placement contract.
    await options.evaluate((node) => node.blur());
    await options.focus();
    await expect(tooltip).toBeVisible();
    expect((await tooltip.boundingBox())!.y).toBeGreaterThanOrEqual(
      (await header.boundingBox())!.y + (await header.boundingBox())!.height,
    );
    await page.mouse.move(0, 0);
    await options.evaluate((node) => (node as HTMLElement).blur());
    await expect(tooltip).toBeHidden();
    expect(
      (
        await new AxeBuilder({ page })
          .include('[data-testid="mushaf-study"]')
          .include('[data-testid="mushaf-study-header"]')
          .analyze()
      ).violations,
    ).toEqual([]);
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath("integrated-translation.png"), scale: "css" });
    const resource = header.getByTestId("mushaf-study-resource");
    await expect(header.locator(".mushaf-study-ayah-context button, .mushaf-study-ayah-context svg")).toHaveCount(0);
    await resource.click();
    await expect(
      page.getByRole("menuitemradio", { name: studyText(language, "openTranslation"), exact: true }),
    ).toHaveAttribute("aria-checked", "true");
    await expect(page.getByRole("menu")).toHaveAttribute("data-dropdown-surface", "");
    await expect(page.getByText("Saheeh International · English", { exact: true })).toBeVisible();
    expect((await new AxeBuilder({ page }).include('[role="menu"]').analyze()).violations).toEqual([]);
    await page.getByRole("menuitemradio", { name: studyText(language, "openTafsir"), exact: true }).click();
    await expect(panel.getByTestId("tafsir-text").first()).not.toBeEmpty();
    const end = panel.locator(".tafsir-end-matter");
    await expect(end.getByTestId("tafsir-source")).toHaveCount(1);
    await expect(end.getByTestId("tafsir-offline")).toHaveCount(1);
    expect(
      await end.evaluate((node) =>
        Boolean(
          node.closest(".tafsir-section")!.querySelector(".tafsir-nav-region")!.compareDocumentPosition(node) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ),
    ).toBe(true);
    await expect(end.getByTestId("tafsir-readiness")).not.toBeEmpty();
    await expect(panel.locator(".mushaf-study-context")).toHaveCount(0);
    expect(
      (
        await new AxeBuilder({ page })
          .include('[data-testid="mushaf-study"]')
          .include('[data-testid="mushaf-study-header"]')
          .analyze()
      ).violations,
    ).toEqual([]);
    if (scenario.width >= 1024) await expect.poll(async () => (await top.boundingBox())!.height).toBe(originalHeight);
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    });
    await page.mouse.move(0, scenario.height - 1);
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath("polished-tafsir.png"), scale: "css" });
    await options.click();
    await expect(
      page.getByRole("menuitemradio", { name: studyText(language, "openTranslation"), exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("menuitemcheckbox", { name: studyText(language, "linked"), exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("menu").getByText(studyText(language, "linkedHelp"), { exact: true })).toHaveCount(0);
    expect((await new AxeBuilder({ page }).include('[role="menu"]').analyze()).violations).toEqual([]);
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath("polished-options.png"), scale: "css" });
    await page.keyboard.press("Escape");
    await expect(options).toBeFocused();
    await header.getByRole("button", { name: t(language, "common.close"), exact: true }).click();
    await expect(panel).toHaveCount(0);
    await expect(header).toHaveCount(0);
    await expect(page.getByTestId("mushaf-study-trigger")).toBeFocused();
  });
}
