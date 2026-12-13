import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const language of ["ar", "en"] as const) {
  for (const variant of [
    { width: 390, height: 844, enlarged: false },
    { width: 320, height: 900, enlarged: true },
    { width: 768, height: 1024, enlarged: false },
    { width: 1440, height: 1000, enlarged: false },
  ]) {
    test(`@cross-browser continuous books and library reflow in ${language} ${variant.width}`, async ({
      page,
    }, testInfo) => {
      test.slow();
      await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language, themeMode: "navy" } }));
      }, language);
      await page.setViewportSize(variant);
      await page.goto("/#/learn");
      const library = page.locator(".learn-library");
      await expect(library).toBeVisible();
      await page.evaluate((enlarged) => {
        document.documentElement.style.fontSize = enlarged ? "200%" : "100%";
      }, variant.enlarged);
      await page.evaluate(() => document.fonts.ready);
      const cards = library.locator('[aria-labelledby="learn-books-title"] .learn-book-card');
      await expect(cards).toHaveCount(4);
      expect(
        await library.evaluate((element) => {
          const books = element.querySelector("#learn-books-title")!;
          const courses = element.querySelector("#worship-guides-title");
          return !courses || Boolean(books.compareDocumentPosition(courses) & Node.DOCUMENT_POSITION_FOLLOWING);
        }),
      ).toBe(true);
      await cards
        .first()
        .getByRole("button", { name: language === "ar" ? /^تفاصيل الكتاب:/ : /^Book details:/ })
        .click();
      const detailsDialog = page.getByRole("dialog");
      const files = detailsDialog.locator(".learn-book-downloads");
      await expect(files).toBeVisible();
      await expect(
        files.getByRole("button", { name: language === "ar" ? /^تنزيل PDF \(/ : /^Download PDF \(/ }),
      ).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(detailsDialog).toHaveCount(0);
      await library.focus();
      await page.keyboard.press("End");
      await expect.poll(() => library.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
      const last = library.locator("button").last();
      await last.focus();
      expect(
        await last.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          const viewport = element.closest(".learn-library")!.getBoundingClientRect();
          return bounds.top >= viewport.top - 1 && bounds.bottom <= viewport.bottom + 1;
        }),
      ).toBe(true);
      expect(await library.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
      await library.evaluate((element) => {
        element.scrollTop = 0;
      });
      await page.screenshot({ path: testInfo.outputPath(`library-${language}-${variant.width}.png`) });

      for (const book of ["al-mukhtar", "al-wird-an-nabawi", "dalil-al-mutamir", "dalil-al-mutamir-full"]) {
        const target = book === "al-mukhtar" ? 48 : book === "al-wird-an-nabawi" ? 75 : 8;
        await page.goto(`/#/learn/${book}/p-${target}${language === "en" ? "?lang=en" : ""}`);
        await page
          .getByRole("button", { name: language === "ar" ? "خيارات القراءة" : "Reading options", exact: true })
          .click();
        await page
          .getByRole("radio", { name: language === "ar" ? "تمرير متواصل" : "Continuous scrolling", exact: true })
          .check();
        await page.keyboard.press("Escape");
        const content = page.getByTestId("learning-content");
        await expect(content).toHaveAttribute("lang", language);
        await page.evaluate(() => document.fonts.ready);
        const region = page.getByTestId("learning-reading-scroll");
        await expect(content).toBeInViewport();
        expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
        const fragments = region.locator("[data-learning-unit]");
        const ids = await fragments.evaluateAll((elements) =>
          elements.map((element) => element.getAttribute("data-learning-unit")),
        );
        expect(ids.length).toBeGreaterThan(10);
        expect(new Set(ids).size).toBe(ids.length);
        const reference = content.locator(".learn-meta").first();
        if (await reference.count())
          expect(
            await reference.evaluate((element) => {
              const body = element.closest(".learn-prose")!;
              return parseFloat(getComputedStyle(element).fontSize) < parseFloat(getComputedStyle(body).fontSize);
            }),
          ).toBe(true);
        await page.screenshot({ path: testInfo.outputPath(`${book}-${language}-${variant.width}.png`) });
        // Reading through a former page boundary needs no page turn and updates the source identity.
        const next = region.locator(`[data-learning-unit="p-${target + 1}"]`);
        await next.evaluate((element) => element.scrollIntoView({ block: "start" }));
        await expect.poll(() => region.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
        await region.focus();
        await expect(region).toBeFocused();
        await page.keyboard.press("End");
        await expect
          .poll(() =>
            region.evaluate((element) => element.scrollTop + element.clientHeight >= element.scrollHeight - 2),
          )
          .toBe(true);
        const completion = region.locator(".learn-completion-card");
        const endnotes = region.locator(".learn-endnotes");
        if (await completion.count()) await expect(completion).toBeInViewport();
        if (!variant.enlarged) {
          if (await endnotes.count()) await expect(endnotes.locator("li").last()).toBeInViewport();
          else await expect(fragments.last()).toBeInViewport();
        }
      }
      const results = await new AxeBuilder({ page }).include(".learning-reader").analyze();
      expect(results.violations).toEqual([]);
    });
  }
}

test("@cross-browser on-demand index preserves reading geometry and endnotes return to the passage", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", themeMode: "light" } }));
  });
  await page.goto("/#/learn/al-mukhtar/p-48?lang=en");
  await page.getByRole("button", { name: "Reading options", exact: true }).click();
  await page.getByRole("radio", { name: "Continuous scrolling", exact: true }).check();
  await page.keyboard.press("Escape");
  await expect(page.locator(".learn-sidebar")).toHaveCount(0);
  const toggle = page.locator("footer .learn-contents-toggle");
  await expect(toggle).toBeVisible();
  await expect(page.locator("header .learn-contents-toggle")).toHaveCount(0);
  const region = page.getByTestId("learning-reading-scroll");
  const before = await region.evaluate((element) => element.scrollTop);
  const geometry = await region.boundingBox();
  await toggle.click();
  await expect(page.getByRole("dialog")).toHaveAttribute("data-dropdown-surface", "");
  expect(await region.evaluate((element) => element.scrollTop)).toBeCloseTo(before, 0);
  await page.screenshot({ path: testInfo.outputPath("reader-contents-overlay.png") });
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  const after = await region.boundingBox();
  expect(after!.width).toBeCloseTo(geometry!.width, 0);
  expect(after!.height).toBeCloseTo(geometry!.height, 0);
  await toggle.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  const fragment = page.locator('[data-learning-unit="p-48"]');
  await expect(fragment.locator("aside.learn-note")).toHaveCount(0);
  await expect(fragment).toContainText("Opening supplications");
  const completeStart = fragment
    .locator("section")
    .filter({ has: page.locator(".learn-metadata:not([hidden])", { hasText: /^Item 167$/ }) });
  await completeStart.scrollIntoViewIfNeeded();
  await region.evaluate((element) => {
    const label = [...element.querySelectorAll<HTMLElement>(".learn-metadata:not([hidden])")].find(
      (node) => node.textContent?.trim() === "Item 167",
    )!;
    const section = label.closest("section")!;
    element.scrollTop += section.getBoundingClientRect().top - element.getBoundingClientRect().top - 12;
  });
  await page.getByRole("button", { name: "Next section", exact: true }).click();
  await expect
    .poll(() =>
      region.evaluate((element) => {
        const label = [...element.querySelectorAll<HTMLElement>(".learn-metadata:not([hidden])")].find(
          (node) => node.textContent?.trim() === "Item 168",
        )!;
        return Math.abs(label.closest("section")!.getBoundingClientRect().top - element.getBoundingClientRect().top);
      }),
    )
    .toBeLessThan(20);
  await expect(
    page.locator('[data-learning-unit="p-49"] .learn-metadata').filter({ hasText: /^Item 167$/ }),
  ).toBeHidden();
  await region.evaluate((element) => {
    const fragment = element.querySelector('[data-learning-unit="p-48"]')!;
    element.scrollTop += fragment.getBoundingClientRect().top - element.getBoundingClientRect().top - 12;
  });
  const marker = fragment.locator(".learn-endnote-marker").first();
  await marker.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("reader-editorial-notes-removed.png") });
  await marker.click();
  await expect(page.locator(".learn-endnotes li:focus")).toBeVisible();
  const note = page.locator(".learn-endnotes li:focus");
  await expect(note).toContainText(/Restores|edited|corrected/i);
  await expect(note.getByRole("link")).toHaveCount(1);
  await page.screenshot({ path: testInfo.outputPath("reader-source-endnote.png") });
  await note.getByRole("button", { name: "Return to the passage" }).click();
  await expect(marker).toBeFocused();
  await expect(marker).toBeInViewport();
  expect((await new AxeBuilder({ page }).include(".learning-reader").analyze()).violations).toEqual([]);
});
