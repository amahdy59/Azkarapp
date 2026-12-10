import { expect, test } from "@playwright/test";
import { MUSHAF_FLOATING_RAIL_INSET, mushafRailSpace } from "../src/app/components/mushafRailMetrics";

for (const language of ["ar", "en"] as const) {
  for (const owner of ["quran", "surah"] as const) {
    for (const layout of ["single", "spread"] as const) {
      test(`physical Mushaf turns and floating space ${language}/${owner}/${layout} @cross-browser`, async ({
        page,
      }, info) => {
        await page.setViewportSize(layout === "spread" ? { width: 1440, height: 900 } : { width: 1024, height: 768 });
        await page.addInitScript(
          ({ language, layout }) => {
            localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
            localStorage.setItem(
              "azkarapp.state.v1",
              JSON.stringify({
                settings: {
                  language,
                  reduceMotion: true,
                  themeMode: "midnight",
                  appMaterial: "solid",
                  mushafLayout: layout,
                },
                profile: { isGuest: true },
                mushafLayout: layout,
              }),
            );
          },
          { language, layout },
        );
        await page.goto(owner === "quran" ? "/#/quran/42" : "/#/azkar/friday-kahf/1");
        if (owner === "surah") await page.getByTestId("reader-mushaf-button").click();
        const reader = page.locator(".mushaf-reader-viewer");
        const rail = reader.locator('[data-mushaf-chrome="rail"]');
        if ((await rail.getAttribute("data-rail-collapsed")) === "true")
          await reader.getByTestId("mushaf-tools-toggle").click();
        await reader.getByTestId("mushaf-tools-dock").click();
        const pages = reader.locator(".mushaf-paper [data-mushaf-page]");
        await expect(pages).toHaveCount(layout === "spread" ? 2 : 1);
        const numbers = async () =>
          pages.evaluateAll((nodes) =>
            nodes.map((node) => Number(node.getAttribute("data-mushaf-page"))).sort((a, b) => a - b),
          );
        const initial = await numbers();
        const aligned = async () =>
          reader.evaluate((node) => {
            const pages = [...node.querySelectorAll(".mushaf-paper [data-mushaf-page]")]
              .map((page) => page.getBoundingClientRect())
              .sort((a, b) => a.left - b.left);
            const center = (box: DOMRect) => (box.left + box.right) / 2;
            const header = node.querySelector(".mushaf-desktop-header")!;
            if (pages.length === 1)
              return Math.abs(
                center(header.querySelector(".mushaf-location-group")!.getBoundingClientRect()) - center(pages[0]!),
              );
            return Math.max(
              Math.abs(
                center(header.querySelector('[data-testid="mushaf-rail-index"]')!.getBoundingClientRect()) -
                  center(pages[1]!),
              ),
              Math.abs(
                center(header.querySelector('[data-testid="mushaf-desktop-juz"]')!.getBoundingClientRect()) -
                  center(pages[0]!),
              ),
            );
          });
        await expect.poll(aligned).toBeLessThanOrEqual(1);

        const previous = reader.getByTestId("mushaf-rail-previous");
        const next = reader.getByTestId("mushaf-rail-next");
        expect((await next.boundingBox())!.x).toBeLessThan((await previous.boundingBox())!.x);
        await expect.poll(aligned).toBeLessThanOrEqual(1);
        await next.click();
        await expect.poll(numbers).toEqual(initial.map((number) => number + (layout === "spread" ? 2 : 1)));
        await previous.click();
        await expect.poll(numbers).toEqual(initial);

        await expect(next).toHaveAttribute("aria-keyshortcuts", "ArrowLeft");
        await expect(previous).toHaveAttribute("aria-keyshortcuts", "ArrowRight");
        await next.focus();
        await page.keyboard.press("ArrowLeft");
        await expect.poll(numbers).toEqual(initial.map((number) => number + (layout === "spread" ? 2 : 1)));
        await page.keyboard.press("ArrowRight");
        await expect.poll(numbers).toEqual(initial);
        await page.keyboard.press("PageDown");
        await expect.poll(numbers).toEqual(initial.map((number) => number + (layout === "spread" ? 2 : 1)));
        await page.keyboard.press("PageUp");
        await expect.poll(numbers).toEqual(initial);
        // Modified browser commands and protected index widgets never turn pages.
        await page.keyboard.press("Control+ArrowLeft");
        await expect.poll(numbers).toEqual(initial);
        await reader.getByTestId("mushaf-rail-index").click();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await dialog.getByRole("searchbox").first().focus();
        await page.keyboard.press("ArrowLeft");
        await expect.poll(numbers).toEqual(initial);
        await page.keyboard.press("Escape");
        await expect(dialog).toHaveCount(0);

        const width = () =>
          reader.locator(".mushaf-paper").evaluate((node) => {
            const style = getComputedStyle(node);
            return {
              canvas: node.getBoundingClientRect().width,
              content: node.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
            };
          });
        const expanded = await width();
        const reserved = mushafRailSpace(layout === "single") + MUSHAF_FLOATING_RAIL_INSET * 2;
        expect(expanded.canvas).toBeCloseTo((await reader.boundingBox())!.width - reserved * 2, 0);
        const actionWidths = await reader
          .locator(".mushaf-rail-cell, .mushaf-rail-playback > button, .mushaf-rail-enlarge > button")
          .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().width));
        expect(Math.max(...actionWidths) - Math.min(...actionWidths)).toBeLessThanOrEqual(1);
        await reader.getByTestId("mushaf-tools-toggle").click();
        await expect.poll(async () => (await width()).canvas).toBeCloseTo(expanded.canvas, 0);
        await expect.poll(aligned).toBeLessThanOrEqual(1);
        await next.click();
        await expect.poll(numbers).toEqual(initial.map((number) => number + (layout === "spread" ? 2 : 1)));
        await previous.click();
        await expect.poll(numbers).toEqual(initial);
        await reader.getByTestId("mushaf-tools-toggle").click();
        await expect.poll(aligned).toBeLessThanOrEqual(1);
        await reader.getByTestId("mushaf-tools-dock").click();
        await expect.poll(async () => (await width()).canvas).toBeCloseTo(expanded.canvas, 0);
        await expect.poll(aligned).toBeLessThanOrEqual(1);
        await reader.getByTestId("mushaf-tools-dock").click();
        await expect.poll(async () => (await width()).canvas).toBeCloseTo(expanded.canvas, 0);
        await reader.locator(".mushaf-paper").focus();
        await page.keyboard.press("Home");
        await expect(previous).toBeDisabled();
        await page.keyboard.press("End");
        await expect(next).toBeDisabled();
        if (info.project.name === "desktop-chromium")
          await page.screenshot({ path: info.outputPath("floating-toolbar.png"), scale: "css" });
      });
    }
  }
}
