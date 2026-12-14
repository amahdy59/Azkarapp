import { expect, test } from "@playwright/test";
import { occasionText } from "../src/app/i18n/occasions";
import { t } from "../src/app/i18n";

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser three occasions, a partial fourth and undo survive reload in ${language}`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, reduceMotion: true, themeMode: "light" },
            profile: { isGuest: true },
          }),
        );
    }, language);
    await page.goto("/#/azkar/home/1");
    const text = (key: Parameters<typeof occasionText>[1]) => occasionText(language, key);
    await page.getByTestId("occasion-tracker").getByRole("button").click();
    const sheet = page.getByTestId("occasion-sheet");
    await sheet.getByRole("checkbox").first().check();
    for (let i = 0; i < 3; i++) {
      await sheet.getByRole("button", { name: text("start"), exact: true }).click();
      await sheet.getByRole("button", { name: new RegExp(`^${text("count")}`) }).click();
      await sheet.getByRole("button", { name: text("finish"), exact: true }).click();
      await expect(sheet.getByRole("status")).toHaveText(text("done"));
    }
    await sheet.getByRole("checkbox").nth(1).check();
    await sheet.getByRole("button", { name: text("start"), exact: true }).click();
    await sheet
      .getByRole("button", { name: new RegExp(`^${text("count")}`) })
      .first()
      .click();
    await expect(sheet.getByRole("button", { name: text("finish"), exact: true })).toBeDisabled();
    await page.reload();
    await page.getByTestId("occasion-tracker").getByRole("button").click();
    await expect(sheet.getByRole("button", { name: text("finish"), exact: true })).toBeDisabled();
    await expect(sheet.getByRole("button", { name: new RegExp(`^${text("count")}`) })).toHaveCount(2);
    await sheet
      .getByRole("button", { name: text("undo"), exact: true })
      .first()
      .click();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            Object.values(JSON.parse(localStorage.getItem("azkarapp.state.v1")!).occasions.events).filter(
              (event) => !(event as { undone?: boolean }).undone,
            ).length,
        ),
      )
      .toBe(2);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!));
    expect(
      Object.values(saved.occasions.events).filter((event) => !(event as { undone?: boolean }).undone),
    ).toHaveLength(2);
    expect(saved.occasions.active.home.selected).toHaveLength(2);
    expect(saved.occasions.active.home.counts["home-hm-15"]).toBe(1);
    await page.screenshot({ path: testInfo.outputPath(`occasion-partial-${language}.png`) });
    await page.keyboard.press("Escape");
    await expect(sheet).not.toBeVisible();
    await expect(page.getByTestId("occasion-tracker").getByRole("button")).toBeFocused();
    await page.goto("/#/progress");
    await expect(page.getByTestId("occasion-history")).toContainText(text("history"));
    await expect(page.getByTestId("occasion-history").locator("li")).toHaveCount(2);
  });

  test(`@cross-browser saved category image opt-out prevents requests in ${language}`, async ({ page }, testInfo) => {
    const requests: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/category-photography/")) requests.push(request.url());
    });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, reduceMotion: true, categoryImages: false },
            profile: { isGuest: true },
          }),
        );
    }, language);
    await page.goto("/#/azkar");
    await expect(page.getByTestId("category-card-morning")).toBeVisible();
    await expect(page.getByTestId("category-discovery-image")).toHaveCount(0);
    expect(requests).toEqual([]);
    await page.goto("/#/settings/appearance");
    const toggle = page.getByRole("switch", { name: t(language, "settings.categoryImages"), exact: true });
    await toggle.click();
    await expect(toggle).toBeChecked();
    await page.goto("/#/azkar");
    await expect(page.getByTestId("category-discovery-image").first()).toBeVisible();
    await expect.poll(() => requests.length).toBeGreaterThan(0);
    await page.screenshot({ path: testInfo.outputPath(`category-images-${language}.png`) });
    await page.goto("/#/settings/appearance");
    await page.getByRole("switch", { name: t(language, "settings.categoryImages"), exact: true }).click();
    await expect(toggle).not.toBeChecked();
    requests.length = 0;
    await page.goto("/#/azkar");
    await expect(page.getByTestId("category-card-morning")).toBeVisible();
    await expect(page.getByTestId("category-discovery-image")).toHaveCount(0);
    expect(requests).toEqual([]);
  });
}
