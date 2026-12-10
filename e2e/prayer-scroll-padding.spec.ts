import { expect, test } from "@playwright/test";

for (const language of ["ar", "en"] as const) {
  test(`prayer card padding at enlarged text ${language} @cross-browser`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.clock.setFixedTime(new Date("2026-10-18T08:00:00+03:00"));
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            themeMode: "midnight",
            homeMaterial: "glass",
            appMaterial: "glass",
            reduceMotion: true,
          },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.goto("/#/home");
    await page.getByTestId("home-sticky-prayers").waitFor();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    await page.evaluate(() => document.fonts.ready);
    const sticky = page.getByTestId("home-sticky-prayers");
    const scroll = sticky.locator("..");
    const assertFit = async () => {
      await expect
        .poll(() =>
          sticky.evaluate(() => {
            const cards = [...document.querySelectorAll('[data-density="summary"]')];
            return cards.every((card) => {
              const box = card.getBoundingClientRect();
              return [...card.querySelectorAll("h3, [data-prayer-timing] p, [data-prayer-compact-countdown]")].every(
                (child) => {
                  const b = child.getBoundingClientRect();
                  return (
                    b.left >= box.left + 1 && b.right <= box.right - 1 && child.scrollWidth <= child.clientWidth + 1
                  );
                },
              );
            });
          }),
        )
        .toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    };
    await assertFit();
    await scroll.evaluate((node) => (node.scrollTop = 180));
    await expect(page.getByTestId("home-prayer-disclosure")).toHaveAttribute("aria-expanded", "true");
    await assertFit();
    const compact = page.getByTestId("home-prayer-interval");
    await expect(compact).toBeInViewport();
    const action = compact.getByTestId("home-prayer-disclosure");
    await expect(action).toBeVisible();
    const actionBox = (await action.boundingBox())!;
    const summaryBox = (await compact.boundingBox())!;
    expect(actionBox.height).toBeGreaterThanOrEqual(44);
    expect(summaryBox.y + summaryBox.height - actionBox.y - actionBox.height).toBeGreaterThanOrEqual(6);
    expect(actionBox.x).toBeGreaterThanOrEqual(summaryBox.x + 1);
    expect(actionBox.x + actionBox.width).toBeLessThanOrEqual(summaryBox.x + summaryBox.width - 1);
    expect(
      await action.evaluate((node) => {
        const box = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
      }),
    ).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`padding-enlarged-${language}.png`), scale: "css" });
  });
}
