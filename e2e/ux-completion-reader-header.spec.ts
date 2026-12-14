import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { occasionText } from "../src/app/i18n/occasions";
import { CATEGORIES } from "../src/app/content/categories";

for (const language of ["ar", "en"] as const) {
  for (const themeMode of ["light", "dark", "midnight"] as const) {
    test(`compact photographic reader header ${language} ${themeMode}`, async ({ page }, testInfo) => {
      await page.addInitScript(
        (settings) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings, profile: { isGuest: true } }));
        },
        { language, themeMode, categoryImages: true, reduceMotion: true },
      );
      for (const [width, scale] of [
        [320, 2],
        [390, 1],
        [834, 1],
        [1440, 1],
      ] as const) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto("/#/azkar/home/1");
        await page.getByTestId("occasion-tracker").waitFor();
        await page.locator("html").evaluate((el, scale) => (el.style.fontSize = scale * 100 + "%"), scale);
        const header = page.locator(".reader-photo-header");
        const image = header.locator("img");
        await expect(image).toHaveAttribute("src", new RegExp("home-" + (themeMode === "light" ? "light" : "dark")));
        const geometry = await header.evaluate((el) => {
          const box = el.getBoundingClientRect(),
            title = el.querySelector("h1")!,
            r = title.getBoundingClientRect();
          const pic = el.querySelector("picture")!,
            before = box.height;
          (pic as HTMLElement).hidden = true;
          const after = el.getBoundingClientRect().height;
          (pic as HTMLElement).hidden = false;
          const trigger = el.querySelector('[data-testid="occasion-tracker"] button')!.getBoundingClientRect();
          return {
            height: box.height,
            same: Math.abs(before - after) < 1,
            fits: r.left >= box.left - 1 && r.right <= box.right + 1 && !(title.scrollWidth > title.clientWidth + 1),
            target: trigger.width >= 44 && trigger.height >= 44,
          };
        });
        expect(geometry.same).toBe(true);
        expect(geometry.fits).toBe(true);
        expect(geometry.target).toBe(true);
        expect(geometry.height).toBeLessThan(scale === 2 ? 300 : 160);
        const button = page.getByTestId("occasion-tracker").getByRole("button");
        await button.click();
        await expect(page.getByTestId("occasion-sheet")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(button).toBeFocused();
        await page.screenshot({ path: testInfo.outputPath(`reader-header-${language}-${themeMode}-${width}.png`) });
      }
    });
  }
  test(`@cross-browser occasion dialog keyboard and readability ${language}`, async ({ page }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "light", categoryImages: true, reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/azkar/home/1");
    const button = page.getByTestId("occasion-tracker").getByRole("button");
    await button.focus();
    await page.keyboard.press("Enter");
    const sheet = page.getByTestId("occasion-sheet");
    await expect(sheet).toBeVisible();
    await sheet.getByRole("checkbox").first().check();
    await sheet.getByRole("button", { name: occasionText(language, "start"), exact: true }).click();
    await expect(sheet.getByRole("button", { name: occasionText(language, "finish"), exact: true })).toBeDisabled();
    expect((await new AxeBuilder({ page }).include('[data-testid="occasion-sheet"]').analyze()).violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
  });
}
test("category headers share photo identity without a separate photo row", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "en", categoryImages: true, reduceMotion: true },
        profile: { isGuest: true },
      }),
    );
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const category of CATEGORIES.filter((c) => c.id !== "friday_kahf")) {
    await page.goto("/#/azkar/" + category.id.replaceAll("_", "-") + "/1");
    const header = page.locator(".reader-photo-header");
    await expect(header).toBeVisible();
    await expect(header.locator("img")).toHaveAttribute("src", new RegExp("/" + category.id + "/"));
    expect(await header.locator("picture").evaluate((el) => getComputedStyle(el).position)).toBe("absolute");
    expect((await header.boundingBox())!.height).toBeLessThan(180);
  }
});

test("header image opt-out and failed photography retain readable compact controls", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (!localStorage.getItem("azkarapp.state.v1"))
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "en", categoryImages: false, reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
  });
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/categories/home/")) requests.push(r.url());
  });
  await page.goto("/#/azkar/home/1");
  await expect(page.getByTestId("occasion-tracker")).toBeVisible();
  await expect(page.locator(".reader-photo-header picture")).toHaveCount(0);
  expect(requests).toEqual([]);
  await page.goto("/#/settings/appearance");
  const images = page.getByRole("switch", { name: /^Card images/ });
  await expect(images).not.toBeChecked();
  await images.click();
  await expect(images).toBeChecked();
  await page.route("**/categories/home/**", (route) => route.abort());
  await page.goto("/#/azkar/home/1");
  await expect(page.locator(".reader-photo-header picture")).toHaveCount(0);
  await expect(page.locator(".reader-photo-header h1")).toBeVisible();
  expect((await page.locator(".reader-photo-header").boundingBox())!.height).toBeLessThan(160);
});

for (const language of ["ar", "en"] as const) {
  test(`long category titles reflow at 320px and 200 percent in ${language}`, async ({ page }) => {
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, categoryImages: true, reduceMotion: true },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.setViewportSize({ width: 320, height: 1000 });
    for (const category of ["in-prayer", "social-community", "distress-anxiety", "illness-ruqyah", "restroom"]) {
      await page.goto("/#/azkar/" + category + "/1");
      await page.locator(".reader-photo-header").waitFor();
      await page.locator("html").evaluate((el) => (el.style.fontSize = "200%"));
      const bounds = await page.locator(".reader-photo-header").evaluate((el) => {
        const r = el.getBoundingClientRect(),
          title = el.querySelector("h1")!,
          t = title.getBoundingClientRect();
        return {
          fits: title.scrollWidth <= title.clientWidth + 1 && t.left >= r.left - 1 && t.right <= r.right + 1,
          height: r.height,
          right: r.right,
        };
      });
      expect(bounds.fits).toBe(true);
      expect(bounds.height).toBeLessThan(300);
      expect(bounds.right).toBeLessThanOrEqual(321);
    }
  });
}
