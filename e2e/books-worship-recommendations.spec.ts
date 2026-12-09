import { test, expect, type Page, type TestInfo } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

const manuscript = JSON.parse(readFileSync("docs/learning/curriculum/manuscript-2026-12-02.json", "utf8"));
async function capture(page: Page, info: TestInfo, name: string) {
  if (info.project.name !== "desktop-chromium") return;
  await page.screenshot({ path: info.outputPath(`${name}.png`) });
}

test.beforeEach(async ({ page }) => {
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (!localStorage.getItem("azkarapp.state.v1"))
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language: "en", themeMode: "light", appMaterial: "solid", reduceMotion: true } }),
      );
  });
});

test("@cross-browser guides are immediately discoverable while the book catalogue keeps its order", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/learn");
  const destinations = page.getByRole("navigation", { name: "Explore Learn" });
  await expect(destinations).toBeVisible();
  const bounds = (await destinations.boundingBox())!;
  expect(bounds.y + bounds.height).toBeLessThan(350);
  await capture(page, info, "learn-immediate-guides");
  await destinations.getByRole("button", { name: "Ablution", exact: true }).click();
  await expect(page).toHaveURL(/guides\/wudu\/lessons$/);
  await expect(page.getByRole("button", { name: "Start learning", exact: true })).toBeVisible();
  await page.goto("/#/learn");
  await destinations.getByRole("button", { name: "Prayer", exact: true }).click();
  await expect(page).toHaveURL(/guides\/prayer\/lessons$/);
});

test("@cross-browser recitation aids follow the taught action and the interim source keeps its qualification", async ({
  page,
}, info) => {
  await page.goto("/#/learn/guides/prayer/lesson-P-L");
  const cards = page.locator("[data-recitation]");
  const expected = [
    ["quran-1", "quran-112"],
    [
      "say-in-prayer-ruku-tasbih",
      "say-in-prayer-rising-praise",
      "say-in-prayer-sujud-tasbih",
      "say-in-prayer-between-prostrations-brief",
    ],
    ["say-in-prayer-tashahhud", "say-in-prayer-ibrahimiyyah", "say-in-prayer-before-salam-refuge"],
    ["interim-abudawud-832"],
  ];
  for (let index = 0; index < expected.length; index++) {
    await expect(cards).toHaveCount(expected[index]!.length);
    expect(await cards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-recitation")))).toEqual(
      expected[index],
    );
    if (index < expected.length - 1) await page.getByRole("button", { name: "Next step", exact: true }).click();
  }
  const interim = cards.first();
  await expect(interim).toContainText("not a permanent substitute");
  await expect(interim).toContainText("Hasan — al-Albani");
  await expect(interim.getByRole("button", { name: /Listen/ })).toHaveCount(0);
  await capture(page, info, "qualified-interim-recitation");
  await page.goto("/#/learn/guides/prayer/lesson-A-07");
  await page.getByRole("button", { name: "Next step", exact: true }).click();
  await expect(page.locator('[data-recitation="interim-abudawud-832"]')).toBeVisible();
});

test("@cross-browser enlarged Arabic instructions retain every character, usable width and full title recovery", async ({
  page,
}, info) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "ar", themeMode: "midnight", appMaterial: "glass", reduceMotion: true } }),
    ),
  );
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/#/learn/guides/wudu/lesson-W-00");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  const text = page.locator(".curriculum-instruction-text");
  await expect(text.locator("li")).toHaveCount(3);
  expect(await text.textContent()).toBe(
    manuscript.lessons.find((lesson: { id: string }) => lesson.id === "W-00").steps[0].text.ar,
  );
  expect((await text.boundingBox())!.width).toBeGreaterThan(224);
  expect(await text.evaluate((node) => parseFloat(getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(32);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await capture(page, info, "arabic-enlarged-action-groups");
  await page.getByRole("button", { name: "الخطوة التالية", exact: true }).click();
  expect(await text.textContent()).toBe(
    manuscript.lessons.find((lesson: { id: string }) => lesson.id === "W-00").steps[1].text.ar,
  );
  expect(await text.locator("li").first().textContent()).toBe("أتمضمض وأستنشق وأستنثر برفق،");
  expect(await text.locator("li").nth(1).textContent()).toBe(" ثم أغسل وجهي كله.");
  const about = page.locator("#curriculum-about");
  await about.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(about.locator("summary")).toBeFocused();
  await expect(about.locator(".font-semibold").first()).toHaveText("الوضوء خطوة خطوة");
  expect((await new AxeBuilder({ page }).include(".curriculum-screen").analyze()).violations).toEqual([]);
  await capture(page, info, "arabic-enlarged-about");
});

test("@cross-browser paged source reading keeps connected supplications whole across pages", async ({ page }, info) => {
  await page.goto("/#/learn/al-mukhtar/p-16?lang=en");
  const sheet = page.locator(".learn-paged-book");
  await expect(sheet).toBeVisible();
  await expect(sheet.locator("[data-source-units]")).toHaveAttribute("data-source-units", "p-16,p-17");
  await expect(page.locator(".learn-page-continuation")).toHaveCount(0);
  await expect(sheet).toContainText("O Allah, Lord of Jibril, Mika’il and Israfil");
  await expect(sheet).toContainText("You guide whom You will to a straight path.");
  await capture(page, info, "book-unsplit-supplication");
});

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser ${language} enlarged book footer keeps four separate reachable actions`, async ({ page }) => {
    await page.addInitScript(
      (language) =>
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({ settings: { language, themeMode: "light", appMaterial: "glass", reduceMotion: true } }),
        ),
      language,
    );
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(`/#/learn/dalil-al-mutamir-full/p-7?lang=${language}`);
    await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", language);
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = "200%";
      await document.fonts.ready;
    });
    const actions = page.locator(".learn-reader-footer").getByRole("button");
    expect(await actions.count()).toBeGreaterThanOrEqual(4);
    for (const action of await actions.all()) {
      await expect(action).toBeInViewport();
      const geometry = await action.evaluate((node) => {
        const box = node.getBoundingClientRect();
        return {
          width: box.width,
          height: box.height,
          hit: node.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)),
        };
      });
      expect(geometry.width).toBeGreaterThanOrEqual(44);
      expect(geometry.height).toBeGreaterThanOrEqual(44);
      expect(geometry.hit).toBe(true);
    }
    expect((await new AxeBuilder({ page }).include(".learn-reader-footer").analyze()).violations).toEqual([]);
  });
}
