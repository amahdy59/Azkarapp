import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const samples = [
  { page: 19, expected: "وإليك النشور، وإذا أمسى فليقل" },
  { page: 20, expected: "مختلفة في لفظتي «النشور» و «المصير»" },
  { page: 21, expected: "ومن قالها من الليل وهو موقن بها" },
  { page: 22, expected: "ثلاثا أعتق الله ثلاثة أرباعه" },
  { page: 23, expected: "دون جملة المساء" },
  { page: 24, expected: "وأعوذ بعظمتك أن أغتال من تحتي" },
  { page: 25, expected: "وأن أقترف على نفسي سوءا أو أجره إلى مسلم" },
  { page: 26, expected: "وهو السميع العليم ثلاث مرات" },
  { page: 27, expected: "ما يمنعك أن تسمعي ما أوصيك به" },
  { page: 28, expected: "أربع كلمات، ثلاث مرات" },
  { page: 29, expected: "سبحان الله رضا نفسه" },
  { page: 30, expected: "أما لو قلت، حين أمسيت" },
  { page: 31, expected: "إلا أحد عمل أكثر من ذلك" },
  { page: 4, expected: "إن الحمد لله نحمده ونستعينه ونستغفره" },
  { page: 5, expected: "وينشرح الصدر، ويطمئن القلب، وتقر العين" },
  { page: 6, expected: "وفي الباب عن أبي أيوب" },
  { page: 7, expected: "لما شفع لأخيه أن يكون نبيا" },
  { page: 8, expected: "ولقد أثنى الله على الذاكرين ووعدهم بالأجر العظيم" },
  { page: 9, expected: "وأهل الإيمان واليقين والصدق لا يلهيهم" },
  { page: 10, expected: "شيء عن ذكر الله تعالى" },
  { page: 11, expected: "وذكر الله حال المؤمن عند الذكر" },
  { page: 12, expected: "وبعد صلاة الجمعة" },
  { page: 13, expected: "وبعد قضاء المناسك في الحج" },
  { page: 14, expected: "فقال معاذ بن" },
  { page: 15, expected: "جبل: ما شيء أنجى من عذاب الله" },
  { page: 16, expected: "علي بن عبد الرحمن بن عبد الله العويشز" },
  { page: 35, expected: "بحفظ زكاة رمضان" },
  { page: 38, expected: "من خير من عمر من رسول الله" },
  { page: 39, expected: "فهو خير لكما من خادم" },
  { page: 40, expected: "وكان يروي ذلك عن أبي هريرة" },
  { page: 41, expected: "والنواة فيخرج منها نخلة" },
  { page: 42, expected: "الشيطان وشركه قال: قلها" },
  { page: 43, expected: "وليس فيهما ثلاث مرات" },
  { page: 44, expected: "قلت: ورسولك، قال: «لا، ونبيك الذي أرسلت»" },
  { page: 45, expected: "ورد علي روحي، وأذن لي بذكره" },
  { page: 46, expected: "فما أباليها" },
];

for (const group of ["introduction", "morning-opening", "morning-continuation", "sleep"] as const)
  for (const variant of [
    { themeMode: "light", width: 320, height: 900, language: "ar", enlarged: true },
    { themeMode: "dark", width: 390, height: 844, language: "ar", enlarged: false },
    { themeMode: "navy", width: 1280, height: 900, language: "en", enlarged: false },
  ]) {
    test(`@cross-browser Wird ${group} source flow ${variant.themeMode}`, async ({ page }, testInfo) => {
      await page.setViewportSize(variant);
      await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
      await page.addInitScript((settings) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { ...settings, appMaterial: "glass" } }));
        localStorage.setItem("azkarapp.learning-reader-prefs.v1", JSON.stringify({ readingMode: "continuous" }));
      }, variant);
      for (const sample of samples.filter((sample) => {
        if (group === "introduction") return sample.page <= 16;
        if (group === "morning-opening") return sample.page >= 19 && sample.page <= 24;
        if (group === "morning-continuation") return sample.page >= 25 && sample.page <= 31;
        return sample.page >= 35;
      })) {
        await page.goto(`/#/learn/al-wird-an-nabawi/p-${sample.page}`);
        const content = page.locator(`[data-testid="learning-content"][data-learning-unit="p-${sample.page}"]`);
        await expect(content).toHaveAttribute("lang", "ar");
        if (variant.enlarged) await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
        await page.evaluate(() => document.fonts.ready);
        const wording = await content.evaluate((element) =>
          element
            .textContent!.normalize("NFC")
            .replace(/[\u064b-\u065f\u0670ـ]/g, "")
            .replace(/\s+/g, " "),
        );
        expect(wording).toContain(sample.expected);
        expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
        if ([8, 12, 19, 23, 29, 31, 35, 39, 41, 43].includes(sample.page)) {
          const results = await new AxeBuilder({ page })
            .include(`[data-testid="learning-content"][data-learning-unit="p-${sample.page}"]`)
            .analyze();
          expect(results.violations).toEqual([]);
          await page.locator(".learn-reading-scroll").evaluate((element) => (element.scrollTop = 0));
          await page.screenshot({
            path: testInfo.outputPath(`wird-source-${variant.themeMode}-${sample.page}.png`),
            fullPage: true,
          });
        }
      }
    });
  }
