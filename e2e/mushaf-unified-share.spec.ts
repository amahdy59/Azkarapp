import { test, expect } from "@playwright/test";
import { studyText } from "../src/app/i18n/mushafStudy";
import { t } from "../src/app/i18n";
import { formatNumerals } from "../src/app/formatting";

for (const scenario of [
  { host: "wird", language: "ar", width: 1440, theme: "midnight", material: "solid" },
  { host: "surah", language: "en", width: 1440, theme: "light", material: "solid" },
  { host: "wird", language: "ar", width: 390, theme: "midnight", material: "glass" },
  { host: "surah", language: "en", width: 834, theme: "light", material: "glass" },
  { host: "wird", language: "en", width: 320, theme: "midnight", material: "solid" },
  { host: "wird", language: "ar", width: 320, theme: "light", material: "glass" },
] as const) {
  test(`unified share menu ${scenario.host}-${scenario.language}-${scenario.width} @cross-browser`, async ({
    page,
  }, info) => {
    const { language, width } = scenario;
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(({ language, theme, material }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: theme, mushafTheme: theme, appMaterial: material, reduceMotion: true },
          profile: { isGuest: true },
          mushafLayout: "single",
          khatmahPage: 293,
        }),
      );
    }, scenario);
    await page.goto(scenario.host === "wird" ? "/#/quran/293" : "/#/azkar/friday-kahf/1");
    if (scenario.host === "surah") await page.getByTestId("reader-mushaf-button").click();
    await page.evaluate(() => document.fonts.ready);
    const reader = page.locator(".mushaf-reader-viewer");
    const word = reader.locator('[data-mushaf-page] span[data-ayah-key]:not([role="button"])').nth(1);
    await expect(word).toBeVisible();
    const key = (await word.getAttribute("data-ayah-key"))!;
    if (width === 320) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const footer = reader
      .locator(".mushaf-desktop-footer, .mushaf-control-band--bottom")
      .filter({ visible: true })
      .first();
    const folio = footer.getByTestId(width >= 1024 ? "mushaf-desktop-page-jump" : "mushaf-furniture-page-btn").first();
    const before = await footer.boundingBox();
    const folioBefore = await folio.boundingBox();
    await word.click();
    const row = page.getByTestId("mushaf-ayah-selection");
    const trigger = row.getByRole("button", { name: studyText(language, "shareOptions"), exact: true });
    await expect(row.getByRole("button")).toHaveCount(1);
    const bounds = (await trigger.boundingBox())!;
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(await folio.boundingBox()).toEqual(folioBefore);
    expect(await footer.boundingBox()).toEqual(before);
    const footerGeometry = await footer.evaluate((node) => {
      const controls = [...node.querySelectorAll("button")]
        .filter((button) => {
          const { width, height } = button.getBoundingClientRect();
          return width > 1 && height > 1;
        })
        .map((button) => {
          const { left, right, top, bottom, width, height } = button.getBoundingClientRect();
          return { name: button.getAttribute("aria-label"), left, right, top, bottom, width, height };
        });
      return { controls, width: node.clientWidth, scrollWidth: node.scrollWidth };
    });
    expect(footerGeometry.scrollWidth, JSON.stringify(footerGeometry)).toBeLessThanOrEqual(footerGeometry.width + 1);
    for (const [index, box] of footerGeometry.controls.entries()) {
      expect(box.left, JSON.stringify(box)).toBeGreaterThanOrEqual(-1);
      expect(box.right, JSON.stringify(box)).toBeLessThanOrEqual(width + 1);
      expect(box.width, JSON.stringify(box)).toBeGreaterThanOrEqual(44);
      expect(box.height, JSON.stringify(box)).toBeGreaterThanOrEqual(44);
      for (const other of footerGeometry.controls.slice(index + 1)) {
        expect(
          box.right <= other.left + 1 ||
            other.right <= box.left + 1 ||
            box.bottom <= other.top + 1 ||
            other.bottom <= box.top + 1,
          JSON.stringify([box, other]),
        ).toBe(true);
      }
    }
    if (info.project.name === "desktop-chromium") {
      await page.screenshot({ path: info.outputPath("share-footer.png"), scale: "css" });
    }
    await trigger.click();
    const menu = page.getByRole("menu");
    await expect(menu).toHaveAttribute("data-dropdown-surface", "");
    const share = menu.getByRole("menuitem", {
      name: studyText(language, "shareAyah", { reference: formatNumerals(key, language) }),
      exact: true,
    });
    await expect(share).toBeVisible();
    await expect(menu.getByRole("menuitem", { name: t(language, "reader.copyAyah"), exact: true })).toBeVisible();
    await expect(menu.getByRole("menuitem", { name: studyText(language, "ayahDetails"), exact: true })).toBeVisible();
    expect(
      await menu.evaluate((node) => {
        const r = node.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {
          opaque: /^rgb\(/.test(getComputedStyle(node).backgroundColor),
          inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight,
          hit: !!hit && node.contains(hit),
        };
      }),
    ).toEqual({ opaque: true, inside: true, hit: true });
    expect(await footer.boundingBox()).toEqual(before);
    await page.screenshot({ path: info.outputPath("unified-share-menu.png"), scale: "css" });
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await page.keyboard.press("Enter");
    await share.click();
    const studio = page.getByTestId("ayah-share-studio");
    await expect(studio).toBeVisible();
    await studio.getByRole("button", { name: t(language, "common.close"), exact: true }).click();
    await expect(studio).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(reader.locator('[data-study-selected="true"]').first()).toHaveAttribute("data-ayah-key", key);
  });
}
