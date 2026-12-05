import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (!localStorage.getItem("azkarapp.state.v1"))
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "en", themeMode: "light", reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
  });
});

test("@cross-browser an older tab cannot erase a completed zikr by changing appearance", async ({ page, context }) => {
  // Simulate a suspended tab whose storage notifications have not been delivered.
  await page.addInitScript(() => window.addEventListener("storage", (event) => event.stopImmediatePropagation(), true));
  await page.goto("/#/settings/appearance");
  await expect(page.getByTestId("theme-option-light")).toBeChecked();
  const reader = await context.newPage();
  await reader.goto("/#/azkar/morning/1");
  await reader.getByTestId("counter-surface").click();
  await expect
    .poll(() => reader.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).completed.morning))
    .toEqual(["m-hm-77m"]);
  await page.getByTestId("theme-option-dark").click();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const state = JSON.parse(localStorage.getItem("azkarapp.state.v1")!);
        return { completed: state.completed.morning, theme: state.settings.themeMode };
      }),
    )
    .toEqual({ completed: ["m-hm-77m"], theme: "dark" });
  await reader.reload();
  await expect(page.getByTestId("theme-option-dark")).toBeChecked();
  expect(await reader.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).completed.morning)).toEqual(
    ["m-hm-77m"],
  );
});

test("@cross-browser other tabs update their interface after a preference or progress change", async ({
  page,
  context,
}) => {
  await page.goto("/#/settings/appearance");
  const other = await context.newPage();
  await other.goto("/#/settings/appearance");
  await expect(other.getByTestId("theme-option-light")).toBeChecked();
  await page.getByTestId("theme-option-dark").click();
  await expect(other.getByTestId("theme-option-dark")).toBeChecked();
  await other.getByTestId("theme-option-midnight").click();
  await expect(page.getByTestId("theme-option-midnight")).toBeChecked();
});

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser theme choices contain enlarged ${language} labels and remain keyboard operable`, async ({
    page,
  }, testInfo) => {
    await page.addInitScript((language) => {
      const state = JSON.parse(localStorage.getItem("azkarapp.state.v1")!);
      state.settings.language = language;
      localStorage.setItem("azkarapp.state.v1", JSON.stringify(state));
    }, language);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/#/settings/appearance");
    const first = page.getByTestId("theme-option-midnight");
    await expect(first).toBeVisible();
    await page.locator("html").evaluate((element) => (element.style.fontSize = "200%"));
    await page.evaluate(() => document.fonts.ready);
    const heading = page.getByRole("heading", { name: language === "ar" ? "المظهر" : "Appearance", exact: true });
    const headingBounds = await heading.evaluate((element) => {
      const title = element.getBoundingClientRect();
      const row = element.parentElement!.getBoundingClientRect();
      return {
        left: title.left - row.left,
        right: row.right - title.right,
        fits: element.scrollWidth <= element.clientWidth + 1,
      };
    });
    expect(headingBounds.left).toBeGreaterThanOrEqual(-1);
    expect(headingBounds.right).toBeGreaterThanOrEqual(-1);
    expect(headingBounds.fits).toBe(true);
    const radios = page.locator('[data-testid^="theme-option-"]');
    for (const radio of await radios.all()) {
      const bounds = await radio.evaluate((element) => {
        const control = element.getBoundingClientRect();
        const label = element.querySelector("span")!.getBoundingClientRect();
        return {
          width: control.width,
          height: control.height,
          left: label.left - control.left,
          right: control.right - label.right,
          top: label.top - control.top,
          bottom: control.bottom - label.bottom,
        };
      });
      expect(bounds.width).toBeGreaterThanOrEqual(44);
      expect(bounds.height).toBeGreaterThanOrEqual(44);
      for (const edge of [bounds.left, bounds.right, bounds.top, bounds.bottom])
        expect(edge).toBeGreaterThanOrEqual(-1);
    }
    await first.focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByTestId("theme-option-light")).toBeFocused();
    await page.keyboard.press(" ");
    await expect(page.getByTestId("theme-option-light")).toBeChecked();
    await page.screenshot({ path: testInfo.outputPath(`theme-${language}-320-200.png`) });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.locator("html").evaluate((element) => (element.style.fontSize = "100%"));
    const boxes = await radios.evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().top),
    );
    expect(new Set(boxes).size).toBe(1);
  });
}
