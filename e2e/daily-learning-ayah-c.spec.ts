import { expect, test } from "@playwright/test";

for (const variant of [
  { language: "ar", width: 320, height: 900 },
  { language: "ar", width: 390, height: 844 },
  { language: "en", width: 768, height: 1024 },
  { language: "en", width: 1280, height: 900 },
] as const) {
  test(`@cross-browser learning keeps quiz and hides retired ayah/story entries ${variant.language} ${variant.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(variant);
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language } }));
    }, variant.language);
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.goto("/#/learn");
    const learning = page.getByTestId("daily-learning");
    await expect(learning).toBeVisible();
    await expect(
      learning.getByRole("button", { name: variant.language === "ar" ? "قراءة آية اليوم" : "Read today’s ayah" }),
    ).toHaveCount(0);
    await expect(
      learning.getByRole("button", {
        name: variant.language === "ar" ? "قراءة قصة هذا الأسبوع" : "Read this week’s story",
      }),
    ).toHaveCount(0);
    await page.goto("/#/home");
    await expect(page.getByTestId("home-quran-word-quiz")).toBeVisible();
    for (const testId of ["daily-learning", "home-quran-word-quiz"]) {
      const card = page.getByTestId(testId);
      await expect
        .poll(() =>
          card.evaluate((element) => {
            const parent = element.parentElement;
            if (!parent) return false;
            const cardBox = element.getBoundingClientRect();
            const parentBox = parent.getBoundingClientRect();
            return Math.abs(cardBox.width - parentBox.width) <= 1;
          }),
        )
        .toBe(true);
    }
    await expect(
      page
        .getByTestId("daily-learning")
        .getByRole("button", { name: variant.language === "ar" ? "قراءة آية اليوم" : "Read today’s ayah" }),
    ).toHaveCount(0);
    await expect(
      page
        .getByTestId("daily-learning")
        .getByRole("button", { name: variant.language === "ar" ? "قراءة قصة هذا الأسبوع" : "Read this week’s story" }),
    ).toHaveCount(0);
  });
}
