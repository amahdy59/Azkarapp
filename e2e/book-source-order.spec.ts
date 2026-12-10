import { test, expect } from "@playwright/test";

test("@cross-browser source corrections keep words, salutations and continuations in reading order", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { themeMode: "light", language: "ar" } }));
    localStorage.setItem("azkarapp.learning-reader-prefs.v1", JSON.stringify({ readingMode: "continuous" }));
  });
  for (const sample of [
    { page: 25, words: "ومرافقة نبينا محمد في أعلى جنة الخلد" },
    { page: 29, words: "اللهم كن لي جارا من شرهم، جل ثناؤك" },
    { page: 50, words: "ولك الحمد أنت الحق، ووعدك الحق" },
    { page: 51, words: "كان النبي ﷺ إذا قام من الليل" },
    { page: 52, words: "واستغفر عشرا، وقال: «اللهم اغفر لي، واهدني" },
    { page: 54, words: "سبحان ربي الأعلى" },
    { page: 56, words: "وعن شمالي نورا، وأمامي نورا، وخلفي نورا، وفوقي نورا، وتحتي نورا، واجعل لي" },
  ]) {
    await page.goto(`/#/learn/al-mukhtar/p-${sample.page}`);
    const content = page.getByTestId("learning-content");
    await expect(content).toHaveAttribute("lang", "ar");
    const text = await content.evaluate((element) =>
      element
        .textContent!.normalize("NFC")
        .replace(/[\u064b-\u065f\u0670ـ]/g, "")
        .replace(/\s+/g, " "),
    );
    expect(text).toContain(sample.words);
    if (sample.page === 56) {
      const first = content.locator(".learn-panel").first();
      await expect(first.locator(".learn-meta")).toHaveCount(1);
    }
    if ([29, 56].includes(sample.page)) {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: testInfo.outputPath(`source-order-${sample.page}.png`), fullPage: true });
    }
  }
});
