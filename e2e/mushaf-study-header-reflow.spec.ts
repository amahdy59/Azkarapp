import { expect, test } from "@playwright/test";
import { openMushafResource } from "./helpers/mushaf-options";

for (const scenario of [
  { width: 1440, height: 900, language: "ar", theme: "midnight" },
  { width: 1280, height: 800, language: "en", theme: "light" },
  { width: 1024, height: 768, language: "ar", theme: "dark" },
  { width: 834, height: 1112, language: "en", theme: "midnight" },
  { width: 834, height: 1112, language: "ar", theme: "midnight" },
  { width: 600, height: 960, language: "en", theme: "light" },
  { width: 390, height: 844, language: "ar", theme: "light" },
  { width: 320, height: 900, language: "ar", theme: "midnight", enlarged: true },
  { width: 320, height: 900, language: "en", theme: "dark", enlarged: true },
] as const) {
  test(`study header readable controls ${scenario.language}-${scenario.width} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize(scenario);
    await page.addInitScript(({ language, theme }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, reduceMotion: true, appMaterial: "glass" },
          mushafTheme: theme,
          mushafLayout: "spread",
          khatmahPage: 29,
        }),
      );
    }, scenario);
    await page.goto("/#/quran/29");
    await expect(page.locator("[data-mushaf-page]").first()).toBeVisible();
    if ("enlarged" in scenario) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    for (const mode of ["tafsir", "translation"] as const) {
      await openMushafResource(page, mode);
      const header = page.getByTestId("mushaf-study-header");
      const resource = header.getByTestId("mushaf-study-resource");
      await expect(resource).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await expect
        .poll(() =>
          header.evaluate((node) => {
            const label = node.querySelector(".mushaf-study-resource-label")!;
            const labelBox = label.getBoundingClientRect();
            const buttons = Array.from(node.querySelectorAll("button"));
            const boxes = buttons.map((button) => button.getBoundingClientRect());
            return {
              labelHasRoom: labelBox.width >= Math.min(label.scrollWidth, 44) - 1,
              headerFixed: node.getBoundingClientRect().height === 56,
              headerFits: node.scrollWidth <= node.clientWidth + 1,
              targets: buttons.every((button) => button.offsetWidth >= 44 && button.offsetHeight >= 44),
              noOverlap: boxes.every((box, index) =>
                boxes.every(
                  (other, otherIndex) =>
                    index === otherIndex ||
                    box.right <= other.left + 1 ||
                    box.left >= other.right - 1 ||
                    box.bottom <= other.top + 1 ||
                    box.top >= other.bottom - 1,
                ),
              ),
              hitTargets: buttons.every((button) => {
                const box = button.getBoundingClientRect();
                return button.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
              }),
            };
          }),
        )
        .toEqual({
          labelHasRoom: true,
          headerFixed: true,
          headerFits: true,
          targets: true,
          noOverlap: true,
          hitTargets: true,
        });
      const options = header.locator(".mushaf-study-more");
      if (scenario.width >= 600 && scenario.width < 1024) {
        const identity = await header.evaluate((node) => {
          const group = node.querySelector(".mushaf-study-capsule")!.getBoundingClientRect();
          const resource = node.querySelector(".mushaf-study-resource")!.getBoundingClientRect();
          const reference = node.querySelector(".mushaf-study-ayah-context")!.getBoundingClientRect();
          const header = node.getBoundingClientRect();
          return {
            centerOffset: Math.abs(group.x + group.width / 2 - header.x - header.width / 2),
            gap: Math.max(resource.left - reference.right, reference.left - resource.right),
            aligned: Math.abs(resource.y + resource.height / 2 - reference.y - reference.height / 2),
          };
        });
        expect(identity.centerOffset).toBeLessThanOrEqual(1);
        expect(identity.gap).toBeGreaterThanOrEqual(4);
        expect(identity.gap).toBeLessThanOrEqual(12);
        expect(identity.aligned).toBeLessThanOrEqual(1);
      }
      await expect(header.locator("button")).toHaveCount(3);
      await expect(options.locator("svg.lucide-sliders-horizontal")).toHaveCount(1);
      await options.click();
      await expect(page.getByRole("menu")).toHaveAttribute("data-dropdown-surface", "");
      await page.getByRole("menu").focus();
      await expect(
        page
          .getByRole("menu")
          .getByText(scenario.language === "ar" ? "خيارات الدراسة" : "Study options", { exact: true }),
      ).toHaveCount(0);
      if (scenario.width === 1440 && info.project.name === "desktop-chromium")
        await page.screenshot({ path: info.outputPath(`menu-${mode}.png`) });
      await page.keyboard.press("Escape");
      await expect(options).toBeFocused();
      await resource.click();
      await expect(page.getByRole("menu")).toHaveAttribute("data-dropdown-surface", "");
      await page.getByRole("menu").focus();
      await page.keyboard.press("Escape");
      await expect(resource).toBeFocused();
      await resource.blur();
      await page.mouse.move(0, scenario.height - 1);
      await expect(page.getByRole("tooltip")).toBeHidden();
      await page.screenshot({ path: info.outputPath(`header-${mode}.png`) });
      if (info.project.name === "desktop-chromium")
        await page.screenshot({
          path: `output/playwright/header-symmetry/study-${scenario.language}-${scenario.width}-${mode}.png`,
        });
      if (scenario.width >= 1024) {
        await expect(page.getByTestId("mushaf-desktop-header")).toHaveCSS("height", "56px");
        await expect(page.getByTestId("mushaf-desktop-footer")).toHaveCSS("height", "56px");
        await expect(page.locator(".mushaf-desktop-top")).toHaveCSS("height", "56px");
      }
    }
  });
}
