import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ hasTouch: true, deviceScaleFactor: 1 });
for (const language of ["ar", "en"] as const) {
  test(`touch selected cues and page boundaries ${language} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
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
    await page.goto("/#/quran/1");
    const bookmark = page.getByTestId("mushaf-page-bookmark");
    const paint = () =>
      bookmark.locator(".mushaf-furniture-pill").evaluate((node) => getComputedStyle(node).backgroundColor);
    await expect(bookmark).toBeVisible();
    const before = await paint();
    await bookmark.tap();
    await expect(bookmark).toHaveAttribute("aria-checked", "true");
    await expect(bookmark.locator(".mushaf-selected-dot")).toBeVisible();
    await bookmark.tap();
    await expect(bookmark).toHaveAttribute("aria-checked", "false");
    await expect(bookmark.locator(".mushaf-selected-dot")).toHaveCount(0);
    await expect.poll(paint).toBe(before);
    expect(await bookmark.evaluate((node) => node.matches(":focus-visible"))).toBe(false);
    await page.screenshot({ path: info.outputPath(`touch-${language}.png`) });
    await page.setViewportSize({ width: 1440, height: 1000 });
    const previous = page.getByTestId("mushaf-rail-previous");
    await expect(previous).toBeDisabled();
    await page.goto("/#/quran/604");
    await expect(page.getByTestId("mushaf-rail-next")).toBeDisabled();
  });
}

// Phase 4B is paint-only. Compare the same mounted page with the host opt-in
// removed so a changed bar/target/source rectangle cannot hide in a screenshot.
for (const host of ["wird", "surah"] as const) {
  for (const language of ["ar", "en"] as const) {
    test(`quiet phone controls preserve geometry and recovery ${host}/${language} @cross-browser`, async ({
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
      await page.goto(host === "wird" ? "/#/quran/42" : "/#/azkar/friday-kahf/1");
      if (host === "surah") await page.getByTestId("reader-mushaf-button").click();
      const reader = page.locator('.mushaf-reader-viewer[data-phone-controls="true"]');
      await expect(reader.locator("[data-mushaf-line]").first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const scope = page.locator(".reader-quiet-mobile-controls");
      const geometry = () =>
        reader.evaluate((root) =>
          [...root.querySelectorAll(".mushaf-paper, .mushaf-control-band, .mushaf-control-band button")].map((node) => {
            const { x, y, width, height } = node.getBoundingClientRect();
            return { x, y, width, height };
          }),
        );
      await page.screenshot({ path: info.outputPath(`quiet-${host}-${language}-resting.png`) });
      const initial = await geometry();
      await scope.evaluate((node) => node.classList.remove("reader-quiet-mobile-controls"));
      expect(await geometry()).toEqual(initial);
      await page
        .locator(host === "wird" ? "[data-mushaf-reader]" : '[data-testid="reader-screen"]')
        .evaluate((node) => {
          // Khatmah's scope is on the screen container immediately above this root.
          const target = node.matches("[data-mushaf-reader]") ? node.parentElement! : node;
          target.classList.add("reader-quiet-mobile-controls");
        });
      expect(await geometry()).toEqual(initial);
      for (const button of await reader.locator(".mushaf-control-band button:visible").all()) {
        await expect(button).toHaveAccessibleName(/\S/);
        const box = (await button.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(
          await button.evaluate((node) => {
            const r = node.getBoundingClientRect();
            return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          }),
        ).toBe(true);
      }
      const icons = reader.locator(".mushaf-control-band .mushaf-furniture-pill > svg:not(.mushaf-control-chevron)");
      for (const icon of await icons.all()) {
        await expect(icon).toHaveCSS("width", "20px");
        await expect(icon).toHaveCSS("height", "20px");
        await expect(icon).toHaveCSS("stroke-width", "1.75px");
      }
      const bookmark = page.getByTestId(host === "wird" ? "mushaf-page-bookmark" : "mushaf-immersive-bookmark");
      const selectedAttribute = host === "wird" ? "aria-checked" : "aria-pressed";
      const face = bookmark.locator(".mushaf-furniture-pill");
      await expect(face).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await bookmark.tap();
      await expect(bookmark).toHaveAttribute(selectedAttribute, "true");
      await expect(bookmark.locator(".mushaf-selected-dot")).toBeVisible();
      await expect(face).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      expect(await geometry()).toEqual(initial);
      await page.screenshot({ path: info.outputPath(`quiet-${host}-${language}-selected.png`) });
      await bookmark.tap();
      await expect(bookmark).toHaveAttribute(selectedAttribute, "false");
      const paper = (await reader.locator(".mushaf-paper").boundingBox())!;
      await page.mouse.click(paper.x + paper.width / 2, paper.y + paper.height / 2);
      await expect(page.getByTestId("mushaf-focus-exit")).toHaveCount(0);
      const optionsTrigger = page.getByTestId(host === "wird" ? "mushaf-more-actions" : "mushaf-immersive-more");
      await optionsTrigger.click();
      const options = page.getByTestId("mushaf-settings-sheet");
      await expect(options).toBeVisible();
      await expect(options).toHaveAttribute("data-dropdown-surface", "");
      await page.keyboard.press("Escape");
      await expect(optionsTrigger).toBeFocused();
      // A centre tap can select an ayah and expose its existing Share action.
      // Compare Hide/Show against that same selection, rather than an unselected footer.
      const beforeHide = await geometry();
      await optionsTrigger.click();
      await page.getByTestId("mushaf-focus-enter").click();
      const restore = page.getByTestId("mushaf-focus-exit");
      await expect(restore).toBeVisible();
      await restore.tap();
      await expect(optionsTrigger).toBeVisible();
      expect(await geometry()).toEqual(beforeHide);
      await page.setViewportSize({ width: 320, height: 812 });
      await page.addStyleTag({ content: "html { font-size:200% !important }" });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath(`quiet-${host}-${language}-320-enlarged.png`) });
      for (const palette of ["light", "dark", "midnight", "oled"] as const) {
        await reader.evaluate((node, palette) => {
          node.classList.remove("theme-light", "theme-dark", "theme-midnight", "theme-oled");
          node.classList.add(`theme-${palette}`);
        }, palette);
        await expect(face).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
        await expect(bookmark).toBeVisible();
        for (const band of await reader.locator(".mushaf-control-band").all()) {
          const bounds = (await band.boundingBox())!;
          expect(bounds.x).toBeGreaterThanOrEqual(0);
          expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
        }
      }
      await page.evaluate(() => document.documentElement.classList.add("reduce-transparency"));
      await expect(face).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await page.evaluate(() => document.documentElement.classList.add("high-contrast"));
      await expect(face).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await page.evaluate(() => document.documentElement.classList.remove("high-contrast"));
      expect((await new AxeBuilder({ page }).include(".mushaf-control-band").analyze()).violations).toEqual([]);
      await page.emulateMedia({ forcedColors: "active" });
      await page.keyboard.press("Tab");
      await bookmark.focus();
      await expect(bookmark).toBeFocused();
      await expect(bookmark).toHaveCSS("outline-style", "solid");
      await expect(face).not.toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
    });
  }
}
