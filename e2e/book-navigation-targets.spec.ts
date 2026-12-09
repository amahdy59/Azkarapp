import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const variant of [
  { language: "ar", width: 390, height: 844, enlarged: false, themeMode: "navy", appMaterial: "glass" },
  { language: "en", width: 1280, height: 900, enlarged: false, themeMode: "light", appMaterial: "solid" },
  { language: "ar", width: 320, height: 900, enlarged: true, themeMode: "light", appMaterial: "glass" },
  { language: "en", width: 320, height: 900, enlarged: true, themeMode: "navy", appMaterial: "glass" },
  { language: "en", width: 768, height: 1024, enlarged: false, themeMode: "dark", appMaterial: "glass" },
]) {
  test(`@cross-browser book passage navigation ${variant.language}-${variant.width}`, async ({ page }, testInfo) => {
    const ar = variant.language === "ar";
    await page.setViewportSize(variant);
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript((settings) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings }));
    }, variant);
    const openContents = async () => {
      await page.locator(".learn-contents-toggle").click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAttribute("data-dropdown-surface", "");
      return dialog;
    };
    const expectLocated = async (page: Page) => {
      const marked = page.locator("[data-reading-target]");
      await expect(marked).toHaveCount(1);
      await expect
        .poll(() =>
          marked.evaluate((element) => {
            const region = element.closest(".learn-reading-scroll")!.getBoundingClientRect();
            const box = element.getBoundingClientRect();
            return box.top >= region.top - 1 && box.top < region.bottom;
          }),
        )
        .toBe(true);
      expect(
        await page.locator(".learning-reader").evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
      ).toBe(true);
    };

    for (const book of ["al-mukhtar", "al-wird-an-nabawi"]) {
      const sourcePage = book === "al-mukhtar" ? 47 : 75;
      await page.goto(`/#/learn/${book}/p-${sourcePage}${ar ? "" : "?lang=en"}`);
      const content = page.getByTestId("learning-content");
      await expect(content).toHaveAttribute("lang", ar ? "ar" : "en");
      if (variant.enlarged) await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
      await page.evaluate(() => document.fonts.ready);
      if (book === "al-mukhtar") {
        const contents = await openContents();
        await contents.getByRole("link", { name: ar ? /دعاءُ الاستخارة/ : /seeking guidance in a decision/ }).click();
        await expectLocated(page);
        await expect(page.locator("[data-reading-target]")).toHaveText(
          ar ? "دعاء الاستخارة" : "The supplication for seeking Allah’s choice",
        );
        const reopened = await openContents();
        await expect(reopened.locator('a[aria-current="location"]')).toContainText(
          ar ? "الاستخارة" : "guidance in a decision",
        );
        if (await page.getByRole("dialog").isVisible()) await page.keyboard.press("Escape");
      }
      const selectedPage = Number(await page.getByRole("progressbar").getAttribute("aria-valuenow"));
      await page.locator(".learn-turn-previous").click();
      await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(selectedPage - 1));
      await page.locator(".learn-turn-next").click();
      await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(selectedPage));
      const original = await content.textContent();
      const phrase = await content.locator("p").evaluateAll((paragraphs) => {
        const paragraph = [...paragraphs].reverse().find((element) => (element.textContent || "").length > 55)!;
        return paragraph.textContent!.trim().split(/\s+/u).slice(0, 4).join(" ");
      });
      const contents = await openContents();
      await contents.getByRole("searchbox").fill(phrase);
      await contents
        .locator(
          `.learn-contents-list a[href*="/p-${sourcePage}"], .learn-contents-list a[href*="/p-${sourcePage + 1}"]`,
        )
        .first()
        .click();
      await expect(page.getByRole("dialog")).toBeHidden();
      await expect(page.locator('[data-state="closed"][role="dialog"]')).toHaveCount(0);
      await expectLocated(page);
      await expect.poll(() => content.textContent()).toBe(original);
      await expect(page.locator("[data-reading-target]")).toContainText(phrase);
      await page.screenshot({
        path: testInfo.outputPath(`${book}-${variant.width}-${variant.language}-located.png`),
        fullPage: true,
      });

      const index = await openContents();
      await index.getByText(ar ? "الانتقال إلى صفحة الأصل" : "Go to source page", { exact: true }).click();
      const number = index.getByRole("textbox", { name: ar ? "رقم صفحة الأصل" : "Source page number" });
      await number.fill("999");
      await number.press("Enter");
      await expect(number).toHaveAttribute("aria-invalid", "true");
      await expect(index.getByRole("alert")).toBeVisible();
      await number.fill(ar ? "١٨" : "18");
      await number.press("Enter");
      await expect(page).toHaveURL(/\/p-18(?:\?lang=en)?$/);
      await expect(content).toBeVisible();
      await expect(page.locator("[data-reading-target]")).toHaveCount(0);
      await expect
        .poll(() =>
          page.getByTestId("learning-reading-scroll").evaluate((scroll) => {
            const element =
              scroll.querySelector<HTMLElement>('[data-learning-unit="p-18"]') ||
              [...scroll.querySelectorAll<HTMLElement>("[data-source-units]")].find((node) =>
                (node.dataset.sourceUnits || "").split(",").includes("p-18"),
              );
            if (!element) return Number.POSITIVE_INFINITY;
            const viewport = scroll.getBoundingClientRect();
            const desired = scroll.scrollTop + element.getBoundingClientRect().top - viewport.top - 12;
            const clamped = Math.min(Math.max(0, desired), scroll.scrollHeight - scroll.clientHeight);
            return Math.abs(scroll.scrollTop - clamped);
          }),
        )
        .toBeLessThan(20);
      expect((await new AxeBuilder({ page }).include(".learning-reader").analyze()).violations).toEqual([]);
      await page.goto(`/#/learn/${book}/p-1${ar ? "" : "?lang=en"}`);
      await expect(content).toHaveAttribute("data-book-page", "cover");
      expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
      await page.screenshot({
        path: testInfo.outputPath(`${book}-${variant.width}-${variant.language}-cover.png`),
        fullPage: true,
      });
      if (!ar) {
        const notice = content.locator(".learn-note").first();
        expect(
          await notice.evaluate((element) => {
            const style = getComputedStyle(element);
            return element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
          }),
        ).toBeGreaterThan(180);
      }
    }
  });
}
