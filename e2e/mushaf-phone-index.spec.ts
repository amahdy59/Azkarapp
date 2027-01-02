import AxeBuilder from "@axe-core/playwright";
import { t } from "../src/app/i18n";
import { readerOptionsText } from "../src/app/i18n/mushafReaderOptions";
import { expect, test } from "@playwright/test";

for (const { width, language, owner } of [
  { width: 390, language: "ar", owner: "wird" },
  { width: 320, language: "en", owner: "wird" },
  { width: 390, language: "ar", owner: "surah" },
] as const) {
  test(`phone Mushaf index and controls ${owner} ${language} ${width} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(
      ({ language }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: language === "ar" ? "midnight" : "light", reduceMotion: true },
            profile: { isGuest: true },
          }),
        );
      },
      { language },
    );
    await page.goto(owner === "wird" ? "/#/quran/42" : "/#/azkar/friday-kahf/1");
    if (owner === "surah") await page.getByTestId("reader-mushaf-button").click();
    const reader = page.locator(".mushaf-reader-viewer");
    const paper = reader.locator(".mushaf-paper");
    await expect(paper).toBeVisible();
    await expect(paper.locator("[data-mushaf-line]").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    if (width === 320)
      await page.locator("html").evaluate((node) => {
        node.style.fontSize = "200%";
      });
    const top = reader.locator(".mushaf-control-band--top");
    const bottom = reader.locator(".mushaf-control-band--bottom");
    const opener = top.getByTestId(owner === "wird" ? "mushaf-top-center-index" : "mushaf-furniture-surah-btn");
    const bookmark = top.getByTestId(owner === "wird" ? "mushaf-page-bookmark" : "mushaf-immersive-bookmark");
    const folio = bottom.getByTestId("mushaf-furniture-page-btn");
    const zoom = bottom.getByRole("button", { name: t(language, "quranZoom.open"), exact: true });
    const more = top.getByTestId(owner === "wird" ? "mushaf-more-actions" : "mushaf-immersive-more");
    const back = top.getByTestId(owner === "wird" ? "mushaf-top-left-back" : "mushaf-immersive-close");
    if (width === 390) {
      await expect(top).toHaveCSS("height", "60px");
      await expect(bottom).toHaveCSS("height", "60px");
      await expect(
        bottom.getByRole("switch", { name: t(language, "mushaf.difficultWordsInvite"), exact: true }),
      ).toBeVisible();
    }
    for (const control of await reader.locator(".mushaf-control-band button:visible").all()) {
      expect(
        await control.evaluate((node) => {
          const r = node.getBoundingClientRect();
          return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        }),
      ).toBe(true);
    }
    for (const control of [opener, bookmark, folio, zoom]) {
      const bounds = (await control.boundingBox())!;
      expect(Number(bounds.height.toFixed(3))).toBeGreaterThanOrEqual(44);
      expect(Number(bounds.width.toFixed(3))).toBeGreaterThanOrEqual(44);
    }
    const titleOffset = await top.getByTestId("mushaf-control-top-center").evaluate((node) => {
      const track = node.getBoundingClientRect();
      const children = [...node.querySelectorAll(".mushaf-title-control, .mushaf-mobile-daily-progress")]
        .map((child) => child.getBoundingClientRect())
        .filter((box) => box.width > 0);
      return Math.abs(
        (Math.min(...children.map((box) => box.left)) + Math.max(...children.map((box) => box.right))) / 2 -
          (track.left + track.right) / 2,
      );
    });
    expect(titleOffset).toBeLessThanOrEqual(1);
    const folioBounds = (await folio.boundingBox())!;
    expect(Math.abs(folioBounds.x + folioBounds.width / 2 - width / 2)).toBeLessThanOrEqual(1);
    const bookmarkBounds = (await bookmark.boundingBox())!;
    const openerBounds = (await opener.boundingBox())!;
    expect(bookmarkBounds.x + bookmarkBounds.width / 2).toBeLessThan(openerBounds.x + openerBounds.width / 2);
    if (width === 320) {
      // Enlarged text gives the location its full row; corner actions remain above.
      expect(bookmarkBounds.y + bookmarkBounds.height).toBeLessThanOrEqual(openerBounds.y + 1);
    } else expect(bookmarkBounds.x).toBeLessThan(openerBounds.x);
    expect((await zoom.boundingBox())!.x).toBeLessThan((await folio.boundingBox())!.x);
    await expect(zoom).toHaveAccessibleName(t(language, "quranZoom.open"));
    await page.screenshot({ path: info.outputPath("reading.png") });
    await bookmark.click();
    await expect(bookmark).toHaveAttribute(owner === "wird" ? "aria-checked" : "aria-pressed", "true");
    await page.screenshot({ path: info.outputPath("bookmarked.png") });
    await zoom.click();
    await expect(page.getByTestId("quran-enlarged-reading")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(zoom).toBeFocused();
    await more.click();
    await page.getByTestId("mushaf-focus-enter").click();
    const exit = bottom.getByTestId("mushaf-focus-exit");
    await expect(exit).toHaveText(readerOptionsText(language, "show"));
    await expect(exit).toBeFocused();
    await page.screenshot({ path: info.outputPath("focus.png") });
    await exit.click();
    await expect(more).toBeFocused();
    const help = page.getByRole("tooltip");
    await expect(help).toBeVisible();
    // Measure both edges in one frame before the transient tooltip closes.
    await expect
      .poll(() =>
        help.evaluate((tooltip) => {
          const band = document.querySelector(".mushaf-control-band--top")!;
          return tooltip.getBoundingClientRect().top - band.getBoundingClientRect().bottom;
        }),
      )
      .toBeGreaterThanOrEqual(7);
    await opener.click();
    const index = reader.getByTestId("mushaf-index-inline");
    await expect(index).toBeVisible();
    await expect(paper).toBeHidden();
    const panel = index.getByRole("tabpanel");
    const search = index.getByRole("searchbox");
    const topBounds = (await top.boundingBox())!;
    const bottomBounds = (await bottom.boundingBox())!;
    const bounds = (await index.boundingBox())!;
    expect(bounds.y).toBeCloseTo(topBounds.y + topBounds.height, 0);
    expect(bounds.y + bounds.height).toBeCloseTo(bottomBounds.y, 0);
    await page.screenshot({ path: info.outputPath("index.png") });
    const scrollport = width === 320 ? index : panel;
    if (width === 320) await expect(index).toHaveAttribute("data-index-recovery", "true");
    await scrollport.evaluate((node) => {
      node.scrollTop = 180;
    });
    expect(await scrollport.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    if (width === 320) await search.scrollIntoViewIfNeeded();
    await expect(search).toBeInViewport();
    expect(await top.boundingBox()).toEqual(topBounds);
    expect(await bottom.boundingBox()).toEqual(bottomBounds);
    expect((await new AxeBuilder({ page }).include(".mushaf-reader-viewer").analyze()).violations).toEqual([]);
    await search.fill(owner === "wird" ? "2" : "18");
    await expect(panel.locator(".mushaf-index-surah").first()).toBeVisible();
    await back.click();
    await expect(index).toHaveCount(0);
    await expect(opener).toBeFocused();
    await folio.click();
    await expect(index.getByRole("tab", { selected: true })).toHaveAttribute("id", /jump$/);
    await page.keyboard.press("Escape");
    await expect(index).toHaveCount(0);
    await expect(folio).toBeFocused();
  });
}
