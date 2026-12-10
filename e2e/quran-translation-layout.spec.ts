import { openMushafResource } from "./helpers/mushaf-options";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";
import { studyText } from "../src/app/i18n/mushafStudy";

for (const language of ["ar", "en"] as const) {
  test.describe(`English page (${language})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.route("https://verses.quran.foundation/**", (route) => route.abort());
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "midnight", reduceMotion: true, mushafLayout: "single" },
            khatmahPage: 3,
            mushafLayout: "spread",
          }),
        );
      }, language);
      await page.goto("/#/quran/3");
      await expect(page.locator('[data-mushaf-page="3"]')).toBeVisible();
      await openMushafResource(page, "translation");
      await expect(page.getByTestId("mushaf-settings-sheet")).toBeHidden();
      await expect(page.locator(".quran-meaning-text p")).toHaveCount(11);
      const panel = page.getByTestId("mushaf-study");
      await expect(page.getByTestId("mushaf-study-header").locator("h2")).toHaveText(
        language === "ar" ? "الترجمة الإنجليزية" : "English translation",
      );
      await expect(page.getByTestId("mushaf-study-resource")).toHaveCount(1);
      await expect(panel.locator(".quran-meaning-header, .quran-meaning-metadata, .quran-meaning-footer")).toHaveCount(
        0,
      );
      const gap = await panel
        .locator(".quran-meaning-text p")
        .first()
        .evaluate((p) => parseFloat(getComputedStyle(p).marginBottom));
      expect(gap).toBe(8);
    });

    test("Independent geometry and keyboard reading @cross-browser", async ({ page }, info) => {
      const english = page.locator(".quran-meaning-text"),
        arabic = page.locator('[data-mushaf-page="3"]');
      const geometry = await english.evaluate((region) => {
        const paper = region.closest(".mushaf-paper")!;
        const arabic = paper.querySelector("[data-mushaf-page] .mushaf-page-frame")!.getBoundingClientRect();
        const panel = region.closest('[data-testid="mushaf-study"]')!.getBoundingClientRect();
        const starts = [...region.querySelectorAll(".quran-meaning-verse-text")].map(
          (n) => n.getBoundingClientRect().left,
        );
        return {
          beside: panel.right < arabic.left,
          width: panel.width,
          height: panel.height,
          arabicHeight: arabic.height,
          overflow: region.scrollHeight > region.clientHeight,
          parentOverflow: paper.scrollHeight - paper.clientHeight,
          alignment: Math.max(...starts) - Math.min(...starts),
          fontSize: parseFloat(getComputedStyle(region).fontSize),
        };
      });
      expect(geometry.beside).toBe(true);
      expect(geometry.width).toBeGreaterThan(440);
      expect(Math.abs(geometry.height - geometry.arabicHeight)).toBeLessThanOrEqual(1);
      expect(geometry.overflow).toBe(true);
      expect(geometry.parentOverflow).toBeLessThanOrEqual(1);
      expect(geometry.alignment).toBeLessThanOrEqual(1);
      expect(geometry.fontSize).toBeGreaterThanOrEqual(20);
      const before = await arabic.boundingBox();
      await english.focus();
      await page.keyboard.press("PageDown");
      await expect.poll(() => english.evaluate((n) => n.scrollTop)).toBeGreaterThan(0);
      await expect(english).toBeFocused();
      expect(await arabic.boundingBox()).toEqual(before);
      expect(await page.locator(".mushaf-paper").evaluate((n) => n.scrollTop)).toBe(0);
      await page.keyboard.press("End");
      await expect
        .poll(() => english.evaluate((n) => Math.abs(n.scrollHeight - n.clientHeight - n.scrollTop)))
        .toBeLessThanOrEqual(1);
      await expect(page).toHaveURL(/quran\/3$/);
      expect((await new AxeBuilder({ page }).include(".mushaf-paper").analyze()).violations).toEqual([]);
      await page.screenshot({ path: info.outputPath(`translation-${language}-desktop.png`), scale: "css" });
    });

    test("Translation header and footer share comfortable responsive insets @cross-browser", async ({ page }, info) => {
      // The approved composition removes the redundant attribution/page footer;
      // its guarantees now apply to the single title/source header and scrollport.
      for (const width of [320, 390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const scale of [1, 2]) {
          await page.evaluate((scale) => (document.documentElement.style.fontSize = `${16 * scale}px`), scale);
          const panel = page.getByTestId("mushaf-study");
          await expect(panel).toBeVisible();
          const measure = () =>
            panel.evaluate((node) => {
              const h = document.querySelector(".mushaf-study-header")!,
                text = node.querySelector(".quran-meaning-text")!;
              const bounds = node.getBoundingClientRect(),
                style = getComputedStyle(h),
                r = text.getBoundingClientRect();
              return {
                left: parseFloat(style.paddingLeft),
                right: parseFloat(style.paddingRight),
                borderTop: parseFloat(style.borderTopWidth),
                borderBottom: parseFloat(style.borderBottomWidth),
                outside: [...h.querySelectorAll("button, label")].flatMap((n) => {
                  const b = n.getBoundingClientRect();
                  return b.left >= bounds.left && b.right <= bounds.right + 1
                    ? []
                    : [
                        {
                          name: n.getAttribute("aria-label") ?? n.textContent,
                          left: b.left,
                          right: b.right,
                          panelLeft: bounds.left,
                          panelRight: bounds.right,
                        },
                      ];
                }),
                textContained: r.left >= bounds.left && r.right <= bounds.right + 1,
              };
            });
          await expect.poll(async () => (await measure()).outside, `${language}, ${width}px, ${scale}x`).toEqual([]);
          const spacing = await measure();
          expect(spacing.left).toBeGreaterThanOrEqual(12);
          expect(spacing.left).toBe(spacing.right);
          expect(spacing.borderTop).toBe(0);
          expect(spacing.borderBottom).toBe(0);
          expect(spacing.outside).toEqual([]);
          expect(spacing.textContained).toBe(true);
          await expect(panel.locator(".quran-meaning-footer")).toHaveCount(0);
          await page.screenshot({ path: info.outputPath(`insets-${language}-${width}-${scale}.png`), scale: "css" });
        }
        await page.evaluate(() => (document.documentElement.style.fontSize = ""));
      }
    });

    test("Three-digit ayah chips remain on one line at the beginning of each verse @cross-browser", async ({
      page,
    }) => {
      await page.getByTestId("mushaf-rail-next").click();
      await page.evaluate(() => (window.location.hash = "/quran/16"));
      const english = page.locator(".quran-meaning-text");
      await expect(english.locator('[data-translation-verse="2:102"]')).toBeVisible();
      await expect(english.locator("p")).toHaveCount(4);
      const geometry = await english.evaluate((region) =>
        [...region.querySelectorAll("p")].map((p) => {
          const marker = p.querySelector(".tafsir-page-reference")!,
            label = marker.querySelector("bdi")!,
            text = p.querySelector(".quran-meaning-verse-text")!;
          const range = document.createRange();
          range.selectNodeContents(label);
          return {
            lines: range.getClientRects().length,
            reference: label.textContent,
            position: getComputedStyle(marker).position,
            top: marker.getBoundingClientRect().top - p.getBoundingClientRect().top,
            before: marker.getBoundingClientRect().left <= text.getBoundingClientRect().left + 1,
            width: marker.getBoundingClientRect().width,
            height: marker.getBoundingClientRect().height,
          };
        }),
      );
      for (const verse of geometry) {
        expect(verse.lines).toBe(1);
        expect(verse.reference).toMatch(/^\d{3}$/);
        expect(verse.before).toBe(true);
        expect(verse.width).toBeGreaterThanOrEqual(43.99);
        expect(verse.height).toBeGreaterThanOrEqual(43.99);
      }
    });

    test("Compact enlarged text and short windows @cross-browser", async ({ page }, info) => {
      const english = page.locator(".quran-meaning-text");
      for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 844 });
        await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
        const panel = page.getByTestId("mushaf-study");
        await expect(panel).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
        expect(await english.evaluate((n) => n.scrollWidth - n.clientWidth)).toBe(0);
        expect(await english.evaluate((n) => n.clientHeight)).toBeGreaterThan(120);
        for (const button of await panel.locator(".mushaf-study-header button").all()) {
          const b = (await button.boundingBox())!;
          expect(b.width).toBeGreaterThanOrEqual(43.99);
          expect(b.height).toBeGreaterThanOrEqual(43.99);
          expect(b.x).toBeGreaterThanOrEqual(0);
          expect(b.x + b.width).toBeLessThanOrEqual(width);
        }
        await page.screenshot({ path: info.outputPath(`translation-${language}-${width}-200.png`), scale: "css" });
      }
      await page.evaluate(() => (document.documentElement.style.fontSize = ""));
      await page.setViewportSize({ width: 1440, height: 600 });
      await expect(english).toBeVisible();
      expect(await english.evaluate((n) => n.clientHeight)).toBeGreaterThan(120);
      await page.screenshot({ path: info.outputPath(`translation-${language}-short.png`), scale: "css" });
    });

    for (const compactWidth of [320, 390, 430]) {
      test(`Compact translation replaces controls and restores reading space ${compactWidth} @cross-browser`, async ({
        page,
      }, info) => {
        await page.setViewportSize({ width: 390, height: 844 });
        const english = page.locator(".quran-meaning-text"),
          panel = page.getByTestId("mushaf-study");
        await english.focus();
        await english.evaluate((n) => n.scrollTo({ top: 240, behavior: "instant" }));
        await expect.poll(() => english.evaluate((n) => n.scrollTop)).toBe(240);
        const options = page
          .getByTestId("mushaf-study-header")
          .getByRole("button", { name: studyText(language, "options"), exact: true });
        await options.click();
        await page.getByRole("menuitemcheckbox", { name: studyText(language, "linked"), exact: true }).click();
        expect(await english.evaluate((n) => n.scrollTop)).toBe(240);
        await options.click();
        await page.getByRole("menuitemcheckbox", { name: studyText(language, "linked"), exact: true }).click();
        expect(await english.evaluate((n) => n.scrollTop)).toBe(240);
        for (const scale of ["100%", "200%"]) {
          await page.setViewportSize({ width: compactWidth, height: 844 });
          await page.evaluate((scale) => (document.documentElement.style.fontSize = scale), scale);
          for (const control of await panel.locator(".mushaf-study-header button").all()) {
            const b = (await control.boundingBox())!;
            expect(b.width).toBeGreaterThanOrEqual(43.99);
            expect(b.height).toBeGreaterThanOrEqual(43.99);
            expect(b.x).toBeGreaterThanOrEqual(0);
            expect(b.x + b.width).toBeLessThanOrEqual(compactWidth);
          }
          const h = await panel.locator(".mushaf-study-header").boundingBox(),
            body = await english.boundingBox();
          expect(body!.y).toBeGreaterThanOrEqual(h!.y + h!.height - 1);
          expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
          await page.screenshot({
            path: info.outputPath(`compact-${language}-${compactWidth}-${scale}.png`),
            scale: "css",
          });
        }
        await page.evaluate(() => (document.documentElement.style.fontSize = ""));
        await page.setViewportSize({ width: 390, height: 844 });
        expect((await new AxeBuilder({ page }).include('[data-testid="mushaf-study"]').analyze()).violations).toEqual(
          [],
        );
        await panel.getByRole("button", { name: t(language, "common.close"), exact: true }).click();
        const canvas = page.locator('[data-mushaf-page="3"]');
        await expect(canvas).toBeVisible();
        await expect(canvas.locator("[data-mushaf-column] > div")).toHaveCount(15);
        await expect(page.getByTestId("mushaf-more-actions")).toBeFocused();
        await expect(page).toHaveURL(/quran\/3$/);
      });
    }
  });
}
