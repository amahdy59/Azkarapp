import fs from "node:fs";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const source = JSON.parse(fs.readFileSync("docs/external-sources/book-source-corrections.json", "utf8")) as {
  changes: { book: string; page: number; comparisonBatch?: string; blocks: { text: string }[] }[];
};
const changes = JSON.parse(fs.readFileSync("src/app/learning/readingCorrections.json", "utf8")) as {
  changes: { resourceId: string; unitId: string; before: string; after: string }[];
};
const pages = source.changes
  .filter((change) => change.comparisonBatch === "wird-remaining-source-order")
  .sort((a, b) => a.page - b.page);
const plain = (value: string) =>
  value
    .normalize("NFC")
    // A source heading becomes the chapter banner, whose label omits its terminal colon.
    .replace(/[\u064b-\u065f\u0670ـ:：]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Bound each independent source comparison so WebKit's final axe scan does not
// inherit the elapsed work of ten complete page navigations on Windows.
const pagesPerCase = 5;
const sourceUnit = (page: number) => `[data-reading-mode="continuous"] [data-learning-unit="p-${page}"]`;
for (let start = 0; start < pages.length; start += pagesPerCase)
  for (const variant of [
    { width: 390, height: 844, language: "ar", themeMode: "light", enlarged: false },
    { width: 320, height: 900, language: "ar", themeMode: "dark", enlarged: true },
    { width: 1280, height: 900, language: "en", themeMode: "navy", enlarged: false },
  ]) {
    const selected = pages.slice(start, start + pagesPerCase);
    test(`@cross-browser remaining Wird source pages ${start + 1}-${start + selected.length} ${variant.width}-${variant.language}`, async ({
      page,
    }, testInfo) => {
      test.setTimeout(120_000);
      await page.setViewportSize(variant);
      await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
      await page.addInitScript((settings) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { ...settings, appMaterial: "glass" } }));
        localStorage.setItem("azkarapp.learning-reader-prefs.v1", JSON.stringify({ readingMode: "continuous" }));
      }, variant);
      for (const sample of selected) {
        await page.goto(`/#/learn/al-wird-an-nabawi/p-${sample.page}`, { waitUntil: "domcontentloaded" });
        const content = page.locator(sourceUnit(sample.page));
        await expect(content.and(page.getByTestId("learning-content"))).toHaveAttribute("lang", "ar");
        // The active marker can move to the next page when enlarged text reflows.
        // Keep the source, overflow and accessibility checks on the requested fragment.
        if (variant.enlarged) await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
        const expected = sample.blocks.map((block) => {
          const edit = changes.changes.find(
            (change) =>
              change.resourceId === "al-wird-an-nabawi" &&
              change.unitId === `p-${sample.page}` &&
              plain(change.before) === plain(block.text),
          );
          return plain(edit?.after ?? block.text);
        });
        // Read and normalize the same fragment once per observation.
        await expect
          .poll(async () => {
            const text = plain((await content.textContent()) ?? "");
            return expected.filter((paragraph) => !text.includes(paragraph));
          })
          .toEqual([]);
        expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
        await expect(content).not.toContainText(/[♣◙¶▲♠\ue000-\uf8ff\ufffd]/u);
      }
      await page.evaluate(() => document.fonts.ready);
      const results = await new AxeBuilder({ page }).include(sourceUnit(selected.at(-1)!.page)).analyze();
      expect(results.violations).toEqual([]);
      await page.locator(".learn-reading-scroll").evaluate((element) => (element.scrollTop = 0));
      await page.screenshot({
        path: testInfo.outputPath(`wird-remaining-${selected.at(-1)!.page}-${variant.width}.png`),
        fullPage: true,
      });
    });
  }

test("@cross-browser Wird primary corrections retain prayer conditions and source-note context", async ({ page }) => {
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "ar" } }));
  });
  await page.goto("/#/learn/al-wird-an-nabawi/p-50");
  const content = page.getByTestId("learning-content");
  await expect.poll(async () => plain((await content.textContent()) ?? "")).toContain("فإن توضأ وصلى قبلت صلاته");
  await page.getByRole("button", { name: "توضيح النص والمصدر", exact: true }).click();
  await expect(page.locator('[data-source-note="wird-night-awakening-complete-bukhari"] a')).toHaveAttribute(
    "href",
    "https://sunnah.com/bukhari:1154",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.goto("/#/learn/al-wird-an-nabawi/p-124");
  await expect.poll(async () => plain((await content.textContent()) ?? "")).toContain("ثم أرضني به");
  await expect.poll(async () => plain((await content.textContent()) ?? "")).toContain("ويسمي حاجته");
  await page.goto("/#/learn/al-wird-an-nabawi/p-83");
  await expect(content).toContainText("ليست نص رواية واحدة");
  await page.getByRole("button", { name: "توضيح النص والمصدر", exact: true }).click();
  const note = page.locator('[data-source-note="wird-between-prostrations-route-boundary"]');
  await expect(note).toContainText("الألباني");
  await expect(note).toContainText("دار السلام");
  await expect(note.getByRole("link")).toHaveCount(3);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "توضيح النص والمصدر", exact: true })).toBeFocused();
});
