import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const variant of [
  { themeMode: "light", width: 320, height: 900, language: "ar", enlarged: true },
  { themeMode: "dark", width: 390, height: 844, language: "ar", enlarged: false },
  { themeMode: "navy", width: 1280, height: 900, language: "en", enlarged: false },
]) {
  test(`@cross-browser original reference repairs reflow in ${variant.themeMode}`, async ({ page }, testInfo) => {
    await page.setViewportSize(variant);
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript((settings) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { ...settings, appMaterial: "glass" } }));
    }, variant);
    for (const sample of [
      { book: "al-mukhtar", page: 1, expected: "الطبعة الثانية عشرة", absent: "مراجعة ومزيدة" },
      { book: "al-mukhtar", page: 64, expected: "والحمد لله الذي بنعمته تتم الصالحات", absent: "رواه الترمذي" },
      { book: "al-wird-an-nabawi", page: 54, expected: "إذا دخل الرجل بيته فذكر الله", absent: "ل مبيت" },
      { book: "al-wird-an-nabawi", page: 64, expected: "حي على الصلاة حي على الفلاح", absent: "على الصلة" },
      { book: "al-wird-an-nabawi", page: 48, expected: "فإنها لن تضره", absent: "رأى ف منامه" },
      { book: "al-wird-an-nabawi", page: 75, expected: "عن صلة بن زفر، عن حذيفة", absent: "متفق عليه أخرجه" },
      { book: "al-wird-an-nabawi", page: 100, expected: "يا غلام، سم الله، وكل بيمينك", absent: "يا غلم" },
      { book: "al-wird-an-nabawi", page: 113, expected: "عن أبي الضحى مسلم بن صبيح", absent: "الذين قال لهم الناس" },
    ]) {
      await page.goto(`/#/learn/${sample.book}/p-${sample.page}`);
      const content = page.getByTestId("learning-content");
      await expect(content).toHaveAttribute("lang", "ar");
      if (variant.enlarged) await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
      await page.evaluate(() => document.fonts.ready);
      const readingText = () =>
        content.evaluate((element) =>
          element
            .textContent!.normalize("NFC")
            .replace(/[\u064b-\u065f\u0670ـ]/g, "")
            .replace(/\s+/g, " "),
        );
      await expect.poll(readingText).toContain(sample.expected);
      const text = await readingText();
      expect(text).not.toContain(sample.absent);
      expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    }
    const results = await new AxeBuilder({ page }).include('[data-testid="learning-content"]').analyze();
    expect(results.violations).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`reference-${variant.themeMode}.png`), fullPage: true });
  });
}
