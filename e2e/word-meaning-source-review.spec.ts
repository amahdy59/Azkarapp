import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

test.use({ serviceWorkers: "block" });

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/__source-font-setup", (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Source review font cache</title>" }),
  );
  await page.goto("/__source-font-setup");
  for (const pageNumber of [36, 354, 488, 558, 598]) {
    await page.route(`https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${pageNumber}.woff2`, (route) =>
      route.fulfill({ contentType: "font/woff2", body: readFileSync(`e2e/fixtures/fonts/p${pageNumber}.woff2`) }),
    );
    await page.evaluate(
      async ({ pageNumber, bytes }) => {
        const cache = await caches.open("azkar-qcf-fonts-v1");
        await cache.put(
          `https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${pageNumber}.woff2`,
          new Response(new Uint8Array(bytes), { headers: { "Content-Type": "font/woff2" } }),
        );
      },
      { pageNumber, bytes: [...readFileSync(`e2e/fixtures/fonts/p${pageNumber}.woff2`)] },
    );
  }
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
});

for (const example of [
  {
    page: 488,
    verse: "42:48",
    word: "سَيِّئَةٌۢ",
    expected: "مُصِيبَةٌ تَسُوءُهُم في أجْسَادِهِم، أَوْ نُفُوسِهِم.",
    image: "corrected-long-vowel",
  },
  {
    page: 354,
    verse: "24:35",
    word: "كَمِشْكَوٰةٍۢ",
    expected: "المِشْكاةُ: الكَوَّة في الحائِطِ غيرُ النَّافِذَةِ.",
    image: "corrected-mishkah",
  },
  {
    page: 598,
    verse: "96:19",
    word: "كَلَّا",
    expected: "لَيس الأمرُ على ما يَظُنُّ. إنَّه لَن يَنالَكَ -أيُّها الرَّسُولُ- بِسُوءٍ.",
    image: "corrected-innahu",
  },
]) {
  test(`reviewed definition marks ${example.verse} @cross-browser`, async ({ page }, info) => {
    await page.goto(`/#/quran/${example.page}`);
    await expect(page.locator('[data-mushaf-rendering="qcf-v2"]')).toBeVisible();
    await page.getByTestId("mushaf-difficult-words-switch").click();
    const word = page
      .locator(`[data-ayah-key="${example.verse}"][role="button"][aria-pressed]`)
      .filter({ hasText: example.word });
    await word.click();
    const card = page.getByTestId("quran-word-popover");
    await expect(card.locator(".quran-word-popover-word")).toHaveText(example.word);
    await expect(card.locator(".quran-word-popover-explanation")).toHaveText(example.expected);
    await page.screenshot({
      path: `output/playwright/word-meaning-audit-2026-12-04/${info.project.name}/${example.image}.png`,
    });
    await page.keyboard.press("Escape");
    await expect(word).toBeFocused();
  });
}

for (const example of [
  { page: 36, verse: "2:230", word: "طَلَّقَهَا", expected: ["أي: الطَّلْقَةَ الثالثةَ.", "أي: الزوجُ الثاني."] },
  {
    page: 558,
    verse: "65:2",
    word: "بِمَعْرُوفٍ",
    expected: [
      "بحُسْنِ مُعاشَرَةٍ وإنْفاقٍ عَلَيهِنَّ.",
      "مَعَ إِعْطائِهنَّ حُقُوقَهُنَّ مِنْ غَيرِ مُضارَّةٍ بِهِنَّ.",
    ],
  },
]) {
  test(`repeated words retain their own source meaning ${example.verse} @cross-browser`, async ({ page }, info) => {
    await page.goto(`/#/quran/${example.page}`);
    await expect(page.locator('[data-mushaf-rendering="qcf-v2"]')).toBeVisible();
    await page.getByTestId("mushaf-difficult-words-switch").click();
    const words = page
      .locator(`[data-ayah-key="${example.verse}"][role="button"][aria-pressed]`)
      .filter({ hasText: example.word });
    await expect(words).toHaveCount(2);
    for (let index = 0; index < 2; index++) {
      await words.nth(index).click();
      const card = page.getByTestId("quran-word-popover");
      await expect(card.locator(".quran-word-popover-explanation")).toHaveText(example.expected[index]!);
      await page.screenshot({
        path: `output/playwright/word-meaning-audit-2026-12-04/${info.project.name}/${example.verse.replace(":", "-")}-occurrence-${index + 1}.png`,
      });
      await page.keyboard.press("Escape");
      await expect(words.nth(index)).toBeFocused();
    }
  });
}
