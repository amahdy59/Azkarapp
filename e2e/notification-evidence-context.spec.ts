import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import evidence from "../src/app/content/notificationEvidence.json" with { type: "json" };
import { NOTIFICATION_EVIDENCE_DESTINATIONS } from "../src/app/notificationEvidenceRoute";

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser notification source ${language} remains exact through navigation and offline use`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: language === "ar" ? 390 : 1280, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, reduceMotion: true, themeMode: "navy", appMaterial: "glass" } }),
      );
    }, language);
    await page.goto("/#/prayer/dhuhr?evidence=P2");
    const source = page.getByTestId("notification-evidence-context");
    const trigger = source.getByRole("link");
    await expect(trigger).toBeVisible();
    await trigger.click();
    const sheet = page.getByTestId("evidence-source-sheet");
    await expect(sheet.getByRole("blockquote")).toHaveText(
      language === "ar" ? evidence.P2.arabic : evidence.P2.english,
    );
    await expect(sheet).toContainText(language === "ar" ? evidence.P2.captionArabic : evidence.P2.captionEnglish);
    await expect(sheet.getByRole("link")).toHaveAttribute("href", "https://sunnah.com/tirmidhi:478");
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="evidence-source-sheet"]').analyze()).violations,
    ).toEqual([]);
    await page.screenshot({ path: info.outputPath(`notification-source-${language}.png`) });
    await page.keyboard.press("Escape");
    await expect(sheet).not.toBeVisible();
    await expect(trigger).toBeFocused();

    // The already loaded bundled evidence can be opened without a source request.
    await page.context().setOffline(true);
    await trigger.click();
    await expect(sheet.getByRole("blockquote")).toHaveText(
      language === "ar" ? evidence.P2.arabic : evidence.P2.english,
    );
    await page.keyboard.press("Escape");
    await page.context().setOffline(false);

    for (const [id, destinations] of Object.entries(NOTIFICATION_EVIDENCE_DESTINATIONS)) {
      await page.evaluate((hash) => {
        window.location.hash = hash;
      }, `${destinations[0]}?evidence=${id}`);
      const entry = evidence[id as keyof typeof evidence];
      await expect(trigger).toHaveAttribute("href", `https://sunnah.com/${entry.source}`);
      await trigger.click();
      await expect(sheet.getByRole("blockquote")).toHaveText(language === "ar" ? entry.arabic : entry.english);
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    }
    await page.evaluate(() => {
      window.location.hash = "#/home";
    });
    await expect(source).toHaveCount(0);
    expect(
      await page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1") ?? "{}").notificationEvidenceId),
    ).toBeUndefined();
  });
}
