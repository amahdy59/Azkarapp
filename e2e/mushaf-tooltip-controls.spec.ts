import { expect, test } from "@playwright/test";

for (const language of ["ar", "en"] as const) {
  test(`header help leaves enlarged rail controls reachable in ${language} @cross-browser`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "dark", reduceMotion: true },
          profile: { isGuest: true },
          khatmahPage: 562,
          mushafLayout: "spread",
          mushafTheme: "dark",
          mushafToolbarSide: language === "ar" ? "right" : "left",
        }),
      );
    }, language);
    await page.goto("/#/quran/562");
    const reader = page.locator(".mushaf-reader-viewer");
    const rail = reader.locator('[data-mushaf-chrome="rail"]');
    const toggle = rail.getByTestId("mushaf-tools-toggle");
    if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
    await page.locator("html").evaluate((node) => {
      node.style.fontSize = "200%";
    });
    for (const trigger of [
      page.getByTestId("mushaf-fullscreen-toggle"),
      reader.getByRole("button", {
        name: language === "ar" ? "رجوع" : "Back",
        exact: true,
      }),
    ]) {
      await trigger.hover();
      const help = page.getByRole("tooltip");
      await expect(help).toBeVisible();
      await expect
        .poll(async () => {
          const box = await help.boundingBox();
          if (!box) {
            await trigger.hover();
            return true;
          }
          const controls = await rail.locator("button:visible").evaluateAll((nodes) =>
            nodes.map((node) => {
              const r = node.getBoundingClientRect();
              return { x: r.x, y: r.y, width: r.width, height: r.height };
            }),
          );
          return controls.some(
            (r) =>
              Math.min(r.x + r.width, box.x + box.width) - Math.max(r.x, box.x) > 1 &&
              Math.min(r.y + r.height, box.y + box.height) - Math.max(r.y, box.y) > 1,
          );
        })
        .toBe(false);
      await help.hover();
      await expect(help).toBeVisible();
      const expanded = await toggle.getAttribute("aria-expanded");
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", expanded === "true" ? "false" : "true");
      await page.mouse.move(0, 0);
    }
  });
}
