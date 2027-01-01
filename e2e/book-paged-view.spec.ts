import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

for (const language of ["en", "ar"]) {
  for (const book of ["al-mukhtar", "al-wird-an-nabawi", "dalil-al-mutamir", "dalil-al-mutamir-full"]) {
    test(`@cross-browser ${book} ${language} defaults to pages and preserves explicit continuous choice`, async ({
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
        const layout = await number.evaluate((el) => ({
          badge: getComputedStyle(el).display,
          card: getComputedStyle(el.parentElement!).display,
        }));
        expect(layout.badge).toBe(layout.card === "grid" ? "flex" : "inline-flex");
      }
      if (info.project.name === "desktop-chromium") {
        mkdirSync("output/playwright/immersive-book-pages", { recursive: true });
        await page.screenshot({ path: `output/playwright/immersive-book-pages/${book}-${language}.png` });
      }
      const axe = await new AxeBuilder({ page }).include(".learning-reader").analyze();
      expect(axe.violations).toEqual([]);
    });
  }
}

test("@cross-browser source-numbered passages in both books are structured lists without orphan items", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "ar", themeMode: "midnight" } }));
  });
  for (const [book, sourcePage, count] of [
    ["al-mukhtar", 8, 10],
    ["dalil-al-mutamir", 8, 5],
    ["dalil-al-mutamir", 9, 5],
  ] as const) {
    await page.goto(`/#/learn/${book}/p-${sourcePage}`);
    const region = page.getByTestId("learning-reading-scroll");
    const list = region.locator("ol.learn-numbered-source-list").first();
    await expect(list).toBeVisible();
    await expect(list.getByRole("listitem")).toHaveCount(count);
    await expect(list.locator(".learn-number")).toHaveText(
      Array.from({ length: count }, (_, index) =>
        String(index + 1).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]!),
      ),
    );
    expect(
      await region
        .locator('[role="listitem"]')
        .evaluateAll((items) => items.filter((item) => !item.parentElement?.closest('[role="list"], ol, ul')).length),
    ).toBe(0);
    expect(await region.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath(`${book}-p-${sourcePage}-numbered-source-list.png`) });
  }
  await page.setViewportSize({ width: 320, height: 900 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  expect(
    await page.getByTestId("learning-reading-scroll").evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
  const axe = await new AxeBuilder({ page })
    .include(".learning-reader")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
  if (info.project.name === "desktop-chromium") {
    await page.locator("ol.learn-numbered-source-list").first().scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath("numbered-source-list-320-200pct.png") });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "";
    });
    await page.goto("/#/learn/al-mukhtar/p-8");
    await expect(page.locator("ol.learn-numbered-source-list")).toBeVisible();
    await page.screenshot({ path: info.outputPath("al-mukhtar-numbered-source-list-desktop.png") });
  }
});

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

test("@cross-browser shared book chrome keeps ordinary headings plain and opens the existing share studio", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
  for (const book of ["al-mukhtar", "al-wird-an-nabawi", "dalil-al-mutamir", "dalil-al-mutamir-full"]) {
    await page.goto(`/#/learn/${book}/p-${book === "dalil-al-mutamir" ? 8 : 16}?lang=en`);
    const reading = page.getByTestId("learning-content");
    await expect(reading).toBeVisible();
    await expect(page.locator(".learn-reading-context")).toHaveCount(0);
    for (const ornament of await reading.locator(".book-section-ornament").all()) await expect(ornament).toBeHidden();
    for (const heading of await reading.locator("h2[data-reading-target]").all())
      expect(await heading.evaluate((el) => getComputedStyle(el).outlineWidth)).toBe("0px");
    const share = reading.getByRole("button", { name: "Share", exact: true }).first();
    if (await share.count()) {
      await share.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(share).toBeFocused();
    }
  }
});

test("@cross-browser Learn keeps its compact title reachable when the library scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.addInitScript(() => localStorage.setItem("azkarapp.onboarding-complete.v1", "true"));
  await page.goto("/#/learn");
  const library = page.locator(".learn-library");
  const header = library.getByTestId("shared-screen-header");
  await expect(header).toBeVisible();
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  await library.evaluate((el) => {
    el.scrollTop = 500;
  });
  const shell = (await library.boundingBox())!;
  const bounds = (await header.boundingBox())!;
  expect(bounds.y).toBeGreaterThanOrEqual(shell.y - 1);
  expect(bounds.y).toBeLessThanOrEqual(shell.y + 1);
  expect(bounds.width).toBeLessThanOrEqual(320);
  await expect(header.getByRole("heading", { level: 1 })).toBeVisible();
});

test("@cross-browser learning cards share restrained resizable type and accessible fallbacks", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: {
          language: "ar",
          themeMode: "midnight",
          reduceMotion: true,
          highContrast: true,
          reduceTransparency: true,
        },
      }),
    );
  });
  for (const book of ["al-mukhtar", "al-wird-an-nabawi", "dalil-al-mutamir", "dalil-al-mutamir-full"]) {
    await page.goto(`/#/learn/${book}/p-${book === "dalil-al-mutamir" ? 8 : 16}`);
    const body = page.getByTestId("learning-content").locator(".learn-prose").first();
    await page.evaluate(() => (document.documentElement.style.fontSize = "100%"));
    await expect(body).toBeVisible();
    expect(await body.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(20);
    await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    expect(await body.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(40);
    expect(await body.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await expect(page.getByRole("button", { name: "الصفحة التالية", exact: true })).toBeVisible();
    await page.screenshot({ path: info.outputPath(`${book}-fallback.png`) });
    await page.emulateMedia({ forcedColors: "none" });
  }
  for (const guide of ["wudu", "prayer"]) {
    await page.goto(`/#/learn/guides/${guide}/lesson-${guide === "wudu" ? "W-00" : "P-00"}`);
    const text = page.locator(".curriculum-instruction-text").first();
    await page.evaluate(() => (document.documentElement.style.fontSize = "100%"));
    await expect(text).toBeVisible();
    expect(await text.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(18);
    await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    expect(await text.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(36);
    expect(await page.locator("[data-worship-scroll]").evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(
      true,
    );
  }
});

test("short numbered passages align their badge, source, and actions without reducing touch targets", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "ar" } }));
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#/learn/al-mukhtar/p-54?lang=ar");
  const card = page
    .getByTestId("learning-content")
    .locator(".learn-panel")
    .filter({ has: page.locator("[data-item-number]").getByText("١٨٦", { exact: true }) });
  const source = card.locator(".learn-passage-footer .learn-meta");
  await expect(source).toHaveText("[مسلم]");
  const text = card.locator(".learn-text").first();
  const number = card.locator(":scope > [data-item-number]");
  const actions = card.locator(".learn-passage-action");
  for (const [width, scale] of [
    [1440, "100%"],
    [768, "100%"],
    [390, "100%"],
    [320, "200%"],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate((value) => (document.documentElement.style.fontSize = value), scale);
    const badgeBox = (await number.boundingBox())!;
    const bodyBox = (await text.boundingBox())!;
    expect(badgeBox.y).toBeLessThan(bodyBox.y + bodyBox.height);
    expect(badgeBox.y + badgeBox.height).toBeGreaterThan(bodyBox.y);
    expect(await card.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    const firstAction = (await actions.first().boundingBox())!;
    if (width >= 768) {
      const sourceBox = (await source.boundingBox())!;
      expect(sourceBox.y).toBeLessThan(firstAction.y + firstAction.height);
      expect(sourceBox.y + sourceBox.height).toBeGreaterThan(firstAction.y);
    }
    for (const action of await actions.all()) {
      const target = (await action.boundingBox())!;
      expect(target.width).toBeGreaterThanOrEqual(44);
      expect(target.height).toBeGreaterThanOrEqual(44);
    }
  }
});
