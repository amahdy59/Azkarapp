import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

for (const language of ["en", "ar"]) {
  test(`@cross-browser books ${language} default to pages and preserve explicit continuous choice`, async ({
    page,
  }, info) => {
    const ar = language === "ar";
    await page.setViewportSize({ width: ar ? 320 : 390, height: 900 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, themeMode: "midnight", appMaterial: "solid" } }),
      );
    }, language);
    for (const book of ["al-mukhtar", "al-wird-an-nabawi", "dalil-al-mutamir", "dalil-al-mutamir-full"]) {
      const target = book === "dalil-al-mutamir" ? 8 : 16;
      await page.goto(`/#/learn/${book}/p-${target}?lang=${language}`);
      const region = page.getByTestId("learning-reading-scroll");
      await expect(region).toBeVisible();
      const paged = region.locator(".learn-paged-book");
      await expect(paged).toHaveCount(1);
      expect(
        await paged
          .locator("[data-source-units]")
          .evaluateAll((elements) =>
            elements.flatMap((element) => (element.getAttribute("data-source-units") || "").split(",")),
          ),
      ).toContain(`p-${target}`);
      const bookTitle = page.locator(".learn-reader-title h1");
      expect(await bookTitle.evaluate((heading) => heading.scrollWidth <= heading.clientWidth + 1)).toBe(true);
      const initialPage = await paged.getAttribute("data-reading-page");
      expect(Number(await paged.getAttribute("data-source-page-start"))).toBeGreaterThan(0);
      expect(Number(await paged.getAttribute("data-source-page-end"))).toBeGreaterThanOrEqual(
        Number(await paged.getAttribute("data-source-page-start")),
      );
      await expect(paged).toHaveAttribute("aria-label", (await paged.getAttribute("data-reading-context"))!);
      await expect(page.locator(".learn-resume-banner")).toHaveCount(0);
      const initialText = await paged.textContent();
      const initialIndex = Number(await page.getByRole("progressbar").getAttribute("aria-valuenow"));
      await expect(region.locator(".learn-page-boundary")).toHaveCount(
        await region.locator("[data-learning-unit]").count(),
      );
      const segmentCount = await paged.locator("[data-source-units]").count();
      if (segmentCount === 1) {
        await expect(paged.locator(".learn-page-boundary")).toBeHidden();
        await expect(page.locator(".learn-reader-position")).toBeVisible();
      } else {
        await expect(paged.locator(".learn-page-boundary").first()).toBeVisible();
      }
      await expect(page.locator(".learn-edition-badge")).toHaveCount(0);
      if (ar)
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "200%";
        });
      expect(await region.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      await page.getByRole("button", { name: ar ? "الصفحة التالية" : "Next page", exact: true }).click();
      await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(initialIndex + 1));
      await page.getByRole("button", { name: ar ? "الصفحة السابقة" : "Previous page", exact: true }).click();
      await expect(paged).toHaveAttribute("data-reading-page", initialPage!);
      await expect.poll(() => paged.textContent()).toBe(initialText);
      const options = page.getByRole("button", { name: ar ? "خيارات القراءة" : "Reading options", exact: true });
      await options.click();
      await page.getByRole("radio", { name: ar ? "تمرير متواصل" : "Continuous scrolling", exact: true }).check();
      await page.keyboard.press("Escape");
      await expect.poll(() => region.locator("[data-learning-unit]").count()).toBeGreaterThan(10);
      await expect(region.locator("[data-reading-context]").first()).toHaveAttribute("data-source-unit-title", /.+/u);
      await expect(region.locator(".learn-page-boundary").first()).toBeVisible();
      await page.reload();
      await expect.poll(() => region.locator("[data-learning-unit]").count()).toBeGreaterThan(10);
      await options.click();
      await page.getByRole("radio", { name: ar ? "صفحة بصفحة" : "Page by page", exact: true }).check();
      await page.keyboard.press("Escape");
      await expect(paged).toHaveCount(1);
      await expect(paged).toHaveAttribute("data-reading-page", initialPage!);
      await expect.poll(() => paged.textContent()).toBe(initialText);
      await page.reload();
      await expect(paged).toHaveCount(1);
      await expect(paged).toHaveAttribute("data-reading-page", initialPage!);
      await expect.poll(() => paged.textContent()).toBe(initialText);
      await expect(page.locator(".learn-resume-banner")).toBeVisible();
      if (book === "al-mukhtar") {
        const number = region
          .locator(".learn-panel > [data-item-number], .learn-prose > section > [data-item-number]:not([hidden])")
          .first();
        await expect(number).toBeVisible();
        expect(await number.evaluate((el) => getComputedStyle(el).cssFloat)).toBe("none");
        expect(await number.evaluate((el) => getComputedStyle(el).display)).toBe("inline-flex");
      }
      if (info.project.name === "desktop-chromium") {
        mkdirSync("output/playwright/immersive-book-pages", { recursive: true });
        await page.screenshot({ path: `output/playwright/immersive-book-pages/${book}-${language}.png` });
      }
    }
    const axe = await new AxeBuilder({ page }).include(".learning-reader").analyze();
    expect(axe.violations).toEqual([]);
  });
}

test("source-compared Al-Wird seams remain together and prose retains contextual actions only", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
  await page.goto("/#/learn/al-wird-an-nabawi/p-7?lang=ar");
  const content = page.getByTestId("learning-content");
  await expect(content).toBeVisible();
  const ids = (await content.getAttribute("data-reading-source-units"))!.split(",");
  expect(ids).toEqual(expect.arrayContaining(["p-6", "p-7"]));
  await expect(content.getByRole("heading", { name: "المقدمة", exact: true })).toBeVisible();
  await page.goto("/#/learn/al-mukhtar/p-5?lang=en");
  await expect(content.getByRole("heading", { name: "Introduction", exact: true })).toBeVisible();
  await expect(content.getByRole("button", { name: "Count", exact: true })).toHaveCount(0);
  await page.goto("/#/learn/al-wird-an-nabawi/p-34?lang=ar");
  const count = content.getByRole("button", { name: "Count", exact: true }).first();
  await expect(count).toBeVisible();
  await count.click();
  const counter = page.getByRole("dialog");
  const pad = counter.locator(".learn-counter-tap-pad");
  await pad.click();
  await expect(pad).toContainText("1 /");
  await page.keyboard.press("Escape");
  await expect(count).toBeFocused();
});
