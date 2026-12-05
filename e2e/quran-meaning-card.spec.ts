import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

test.use({ serviceWorkers: "block" });

test.beforeEach(async ({ page }) => {
  // WebKit can miss a cache seeded on the preceding document. Keep the real
  // font response deterministic too, without changing the app's font loader.
  await page.route("https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p295.woff2", (route) =>
    route.fulfill({ contentType: "font/woff2", body: readFileSync("e2e/fixtures/fonts/p295.woff2") }),
  );
  // Seed the real offline cache before app startup. Cold-font fallback is
  // covered separately; this suite inspects the canonical page's meaning card.
  await page.route("**/__meaning-font-setup", (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Font cache setup</title>" }),
  );
  await page.goto("/__meaning-font-setup");
  await page.evaluate(
    async (bytes) => {
      const cache = await caches.open("azkar-qcf-fonts-v1");
      await cache.put(
        "/fonts/qcf-v2/2026-10-11/p42.woff2",
        new Response(new Uint8Array(bytes), { headers: { "Content-Type": "font/woff2" } }),
      );
    },
    [...readFileSync("public/fonts/qcf-v2/2026-10-11/p42.woff2")],
  );
  await page.evaluate(
    async (bytes) => {
      const cache = await caches.open("azkar-qcf-fonts-v1");
      await cache.put(
        "https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p295.woff2",
        new Response(new Uint8Array(bytes), { headers: { "Content-Type": "font/woff2" } }),
      );
    },
    [...readFileSync("e2e/fixtures/fonts/p295.woff2")],
  );
});

test("compact meaning preserves the pictured Kahf word's canonical tashkeel @cross-browser", async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        profile: { isGuest: true },
        settings: {
          language: "ar",
          themeMode: "light",
          mushafTheme: "light",
          mushafLayout: "single",
          reduceMotion: true,
        },
      }),
    );
  });
  await page.goto("/#/quran/295");
  await expect(page.locator('[data-mushaf-rendering="qcf-v2"]')).toBeVisible();
  await page.getByTestId("mushaf-difficult-words-switch").click();
  const canonical = "تَّقْرِضُهُمْ";
  const word = page.locator('.mushaf-paper [role="button"][aria-pressed]').filter({ hasText: canonical });
  await word.click();
  const card = page.getByTestId("quran-word-popover");
  await expect(card.locator(".quran-word-popover-word")).toHaveText(canonical);
  await expect(card.locator(".quran-word-popover-explanation")).toHaveText("تَتْرُكُهم وتتجاوَزُهم.");
  const box = (await card.boundingBox())!;
  expect(box.width).toBeLessThan(224);
  expect(box.height).toBeLessThanOrEqual(80);
  await page.screenshot({ path: info.outputPath("kahf-compact-meaning.png") });
  await page.keyboard.press("Escape");
  await expect(word).toBeFocused();
});

const scenarios = [
  { id: "phone-ar-light", width: 390, height: 844, language: "ar", theme: "light", material: "solid", scale: 1 },
  { id: "phone-en-glass", width: 390, height: 844, language: "en", theme: "midnight", material: "glass", scale: 1 },
  { id: "narrow-ar-200", width: 320, height: 844, language: "ar", theme: "light", material: "glass", scale: 2 },
  { id: "narrow-en-200", width: 320, height: 844, language: "en", theme: "dark", material: "solid", scale: 2 },
  { id: "tablet-ar-dark", width: 834, height: 1112, language: "ar", theme: "dark", material: "solid", scale: 1 },
  { id: "desktop-en-glass", width: 1440, height: 900, language: "en", theme: "light", material: "glass", scale: 1 },
  {
    id: "desktop-ar-midnight",
    width: 1440,
    height: 900,
    language: "ar",
    theme: "midnight",
    material: "solid",
    scale: 1,
  },
  { id: "contrast-recovery", width: 320, height: 844, language: "ar", theme: "midnight", material: "glass", scale: 2 },
] as const;

for (const scenario of scenarios) {
  const font = (
    {
      "phone-ar-light": "humanist",
      "phone-en-glass": "clear",
      "narrow-ar-200": "naskh",
      "narrow-en-200": "clear",
      "tablet-ar-dark": "clear",
      "desktop-en-glass": "naskh",
      "desktop-ar-midnight": "humanist",
      "contrast-recovery": "naskh",
    } as const
  )[scenario.id];
  const expectedFamily = { humanist: "IBM Plex Sans Arabic", clear: "Noto Sans Arabic Variable", naskh: "Amiri Quran" }[
    font
  ]!;
  test(`aligned Quran meaning card ${scenario.id} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    await page.addInitScript(
      (scenario) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            profile: { isGuest: true },
            settings: {
              language: scenario.language,
              themeMode: scenario.theme,
              mushafTheme: scenario.theme,
              appMaterial: scenario.material,
              mushafLayout: "single",
              reduceMotion: true,
              zikrFont: scenario.font,
              highContrast: scenario.id === "contrast-recovery",
              reduceTransparency: scenario.id === "contrast-recovery",
            },
          }),
        );
      },
      { ...scenario, font },
    );
    await page.goto("/#/quran/42");
    const paper = page.locator(".mushaf-paper");
    await expect(paper.locator('[data-mushaf-rendering="qcf-v2"]')).toBeVisible();
    await page.getByTestId("mushaf-difficult-words-switch").click();
    const word = paper.locator('[role="button"][aria-pressed]').first();
    await expect(word).toBeVisible();
    await page.evaluate(async (scale) => {
      document.documentElement.style.fontSize = `${scale * 100}%`;
      await document.fonts.ready;
    }, scenario.scale);
    const source = await paper.locator("[data-mushaf-line-content]").allTextContents();
    await word.click();
    const card = page.getByTestId("quran-word-popover");
    await expect(card).toBeVisible();
    await expect(card).toHaveCSS("opacity", "1");
    const geometry = await card.evaluate((node) => {
      const box = node.getBoundingClientRect();
      const close = node.querySelector<HTMLButtonElement>(".quran-word-popover-close")!;
      const closeBox = close.getBoundingClientRect();
      const word = node.querySelector<HTMLElement>(".quran-word-popover-word")!;
      const wordBox = word.getBoundingClientRect();
      const explanation = node.querySelector<HTMLElement>(".quran-word-popover-explanation")!;
      const explanationBox = explanation.getBoundingClientRect();
      const referenceBox = node.querySelector(".quran-word-popover-ayah")!.getBoundingClientRect();
      const hit = document.elementFromPoint(closeBox.x + closeBox.width / 2, closeBox.y + closeBox.height / 2);
      return {
        inside: box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight,
        noOverflow: node.scrollWidth <= node.clientWidth + 1,
        aligned: Math.abs(wordBox.right - explanationBox.right) <= 1,
        closeOnLeft: closeBox.right <= wordBox.left && closeBox.right <= referenceBox.left,
        closeHit: close.contains(hit),
        target: closeBox.width >= 44 && closeBox.height >= 44,
        font: getComputedStyle(explanation).fontFamily,
        wordFont: getComputedStyle(word).fontFamily,
        wordWeight: getComputedStyle(word).fontWeight,
        definitionWeight: getComputedStyle(explanation).fontWeight,
        gap: parseFloat(getComputedStyle(node.querySelector(".quran-word-popover-content")!).marginTop),
        rootSize: parseFloat(getComputedStyle(document.documentElement).fontSize),
        paddingStart: parseFloat(getComputedStyle(node).paddingInlineStart),
        paddingEnd: parseFloat(getComputedStyle(node).paddingInlineEnd),
        explanationSize: parseFloat(getComputedStyle(explanation).fontSize),
        wordSize: parseFloat(getComputedStyle(word).fontSize),
        wordLeading: parseFloat(getComputedStyle(word).lineHeight),
        explanationLeading: parseFloat(getComputedStyle(explanation).lineHeight),
        width: box.width,
        fullWidthBody:
          Math.abs(
            explanationBox.width -
              (node.clientWidth -
                parseFloat(getComputedStyle(node).paddingLeft) -
                parseFloat(getComputedStyle(node).paddingRight)),
          ) <= 1,
        opaque: /^(?:rgb|color)\([^/]+\)$/.test(getComputedStyle(node).backgroundColor),
      };
    });
    expect(geometry).toMatchObject({
      inside: true,
      noOverflow: true,
      aligned: true,
      closeOnLeft: true,
      closeHit: true,
      target: true,
      opaque: true,
      fullWidthBody: true,
      wordWeight: "700",
      definitionWeight: "400",
    });
    expect(geometry.font.split(",")[0]).toContain(expectedFamily);
    expect(geometry.gap).toBe(0);
    expect(geometry.paddingStart).toBeCloseTo(14 * scenario.scale, 1);
    expect(geometry.paddingEnd).toBeCloseTo(6 * scenario.scale, 1);
    expect(geometry.wordFont).toBe(geometry.font);
    await expect(card.locator(".quran-word-popover-ayah")).toHaveCSS("font-family", geometry.font);
    expect(geometry.explanationSize).toBeCloseTo(16 * scenario.scale, 1);
    expect(geometry.wordSize).toBeCloseTo(18 * scenario.scale, 1);
    expect(geometry.wordLeading).toBeCloseTo(18 * scenario.scale * 1.6, 1);
    expect(geometry.explanationLeading).toBeCloseTo(16 * scenario.scale * 1.5, 1);
    expect(geometry.width).toBeLessThanOrEqual(288 * scenario.scale + 1);
    expect((await new AxeBuilder({ page }).include('[data-testid="quran-word-popover"]').analyze()).violations).toEqual(
      [],
    );
    await page.screenshot({ path: info.outputPath(`${scenario.id}.png`) });
    await page.getByTestId("quran-word-popover-dismiss").click();
    await expect(word).toBeFocused();
    await expect(card).toHaveCount(0);
    await word.press("Enter");
    await expect(card).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(word).toBeFocused();
    expect(await paper.locator("[data-mushaf-line-content]").allTextContents()).toEqual(source);
  });
}

test("long meaning keeps Close stationary while its body scrolls @cross-browser", async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const chapter = JSON.parse(readFileSync("public/data/word-meanings/2.json", "utf8"));
  // Presentation stress fixture only; reviewed application content is untouched.
  for (const words of Object.values(chapter) as Record<string, string>[]) {
    for (const key of Object.keys(words)) words[key] = Array(24).fill(words[key]).join(" ");
  }
  await page.route("**/data/word-meanings/2.json", (route) => route.fulfill({ json: chapter }));
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        profile: { isGuest: true },
        settings: { language: "ar", themeMode: "light", reduceMotion: true, mushafLayout: "single" },
      }),
    );
  });
  await page.goto("/#/quran/42");
  await page.getByTestId("mushaf-difficult-words-switch").click();
  const word = page.locator('.mushaf-paper [role="button"][aria-pressed]').first();
  await expect(word).toBeVisible();
  await page.locator("html").evaluate((node) => {
    node.style.fontSize = "200%";
  });
  await word.click();
  const card = page.getByTestId("quran-word-popover");
  await expect(card).toBeVisible();
  const close = page.getByTestId("quran-word-popover-dismiss");
  const before = await close.boundingBox();
  const body = card.locator(".quran-word-popover-content");
  expect(await body.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
  await body.evaluate((node) => {
    node.scrollTop = node.scrollHeight;
  });
  await expect(card).toBeVisible();
  expect(await close.boundingBox()).toEqual(before);
  await page.screenshot({ path: info.outputPath("long-meaning-200.png") });
  await close.click();
  await expect(word).toBeFocused();
});

for (const language of ["ar", "en"] as const) {
  test(`meaning card follows the real Reading font picker ${language} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (localStorage.getItem("azkarapp.state.v1")) return;
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          profile: { isGuest: true },
          settings: { language, themeMode: "light", zikrFont: "humanist", reduceMotion: true, mushafLayout: "single" },
        }),
      );
    }, language);
    for (const [font, family] of [
      ["humanist", "IBM Plex Sans Arabic"],
      ["clear", "Noto Sans Arabic Variable"],
      ["naskh", "Amiri Quran"],
    ] as const) {
      await page.goto("/#/settings/reading");
      const choice = page.getByTestId(`reading-zikr-font-${font}`);
      await choice.click();
      await expect(choice).toHaveAttribute("data-state", "checked");
      await page.goto("/#/quran/42");
      const paper = page.locator(".mushaf-paper");
      await expect(paper.locator('[data-mushaf-rendering="qcf-v2"]')).toBeVisible();
      const toggle = page.getByTestId("mushaf-difficult-words-switch");
      if ((await toggle.getAttribute("aria-checked")) !== "true") await toggle.click();
      const word = paper.locator('[role="button"][aria-pressed]').first();
      await word.click();
      const card = page.getByTestId("quran-word-popover");
      await expect(card).toBeVisible();
      const families = await card
        .locator(".quran-word-popover-word, .quran-word-popover-ayah, .quran-word-popover-explanation")
        .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).fontFamily));
      expect(families).toHaveLength(3);
      for (const actual of families) {
        expect(actual).toBe(families[0]);
        expect(actual.split(",")[0]).toContain(family);
      }
      await page.screenshot({ path: info.outputPath(`font-${font}-${language}.png`) });
      await page.getByTestId("quran-word-popover-dismiss").click();
    }
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-zikr-font", "naskh");
    await expect(page.locator('.mushaf-paper [data-mushaf-rendering="qcf-v2"]')).toBeVisible();
  });
}
