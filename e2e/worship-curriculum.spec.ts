import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync, readFileSync } from "node:fs";
const content = JSON.parse(readFileSync("src/app/learning/worshipContent.json", "utf8")) as {
  clips: { id: string; spokenText: string }[];
};

const evidence = "docs/agent/evidence/worship-curriculum-2026-12-02";
async function enter(page: Page, hash: string, language = "en", themeMode = "light", appMaterial = "solid") {
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(
    ({ language, themeMode, appMaterial }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({ settings: { language, themeMode, appMaterial, reduceMotion: true } }),
        );
    },
    { language, themeMode, appMaterial },
  );
  await page.goto(`/${hash}`);
  await expect(page.locator(".worship-curriculum")).toBeVisible();
}

test("@cross-browser complete course navigation, self-paced practice and saved continuation retain independent records", async ({
  page,
}) => {
  await enter(page, "#/learn/guides/wudu/lesson-W-00");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wudu, step by step");
  await page.getByRole("button", { name: "Next instruction", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Instruction 2 of 5" })).toBeFocused();
  await page.getByRole("button", { name: "Save this lesson", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Instruction 2 of 5" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove saved lesson" })).toBeVisible();
  const answer = page.locator("#curriculum-practice-answer");
  await expect(answer).toBeHidden();
  await page.getByRole("button", { name: "Show the explanation" }).click();
  await expect(answer).toContainText("hand, forearm and elbow");
  await page.getByRole("button", { name: "Try the question again" }).click();
  await expect(answer).toBeHidden();
  await page.getByRole("button", { name: "All lessons", exact: true }).click();
  await page.getByRole("button", { name: "Saved lessons", exact: true }).click();
  await expect(page.locator(".curriculum-index > li")).toHaveCount(1);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByRole("searchbox").fill("tayammum");
  await page.locator(".curriculum-index button").click();
  await expect(page).toHaveURL(/lesson-W-E$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Tayammum");
  await expect(page.getByRole("button", { name: "Show the explanation" })).toHaveAttribute("aria-expanded", "false");
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1") ?? "{}"));
  expect(state["guide-wudu"].position.unitId).toBe("lesson-W-E");
  expect(state["guide-wudu"].completed).toBeUndefined();
  await page.getByRole("button", { name: "Learn", exact: true }).click();
  await page.getByRole("button", { name: "Complete course · Ablution" }).click();
  await expect(page).toHaveURL(/lesson-W-E$/);
});

for (const config of [
  { language: "ar", theme: "light", material: "solid", width: 320, scale: "200%", stage: "wudu/lesson-W-B" },
  { language: "en", theme: "midnight", material: "glass", width: 390, scale: "100%", stage: "prayer/lesson-P-C" },
  { language: "ar", theme: "dark", material: "solid", width: 768, scale: "100%", stage: "prayer/lesson-P-H" },
  { language: "en", theme: "light", material: "solid", width: 1440, scale: "100%", stage: "prayer/lesson-P-00" },
])
  test(`@cross-browser ${config.language} ${config.width} ${config.scale} ${config.theme} lesson, map and protected sources reflow`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: config.width, height: 900 });
    await enter(page, `#/learn/guides/${config.stage}`, config.language, config.theme, config.material);
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = scale;
    }, config.scale);
    const source = page.getByRole("button", {
      name: config.language === "ar" ? "المصادر وتفصيل التعليم" : "Sources and teaching detail",
    });
    await source.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link").first()).toHaveAttribute("href", /^https:\/\//);
    expect(
      await dialog.evaluate((node) => {
        const r = node.getBoundingClientRect();
        return r.left >= -1 && r.right <= innerWidth + 1;
      }),
    ).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(source).toBeFocused();
    await page.getByText(config.language === "ar" ? "خريطة الدرس" : "Lesson map", { exact: true }).click();
    await expect(page.locator(".curriculum-map")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    const axe = await new AxeBuilder({ page })
      .include(".worship-curriculum")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
    if (info.project.name === "desktop-chromium") {
      mkdirSync(evidence, { recursive: true });
      await page.screenshot({
        path: `${evidence}/${config.language}-${config.width}-${config.theme}.png`,
        fullPage: true,
      });
    }
  });

test("first offline course visit after installation includes every lesson and unchanged Arabic recitation", async ({
  page,
  context,
}) => {
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (!localStorage.getItem("azkarapp.state.v1"))
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en" } }));
  });
  await page.goto("/#/learn");
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  try {
    await page.getByRole("button", { name: "Complete course · Prayer" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("A complete two-rakah prayer");
    await page.getByRole("button", { name: "Next instruction", exact: true }).click();
    const fatihah = page.locator('[data-recitation="quran-1"]');
    await fatihah.locator("summary").click();
    await expect(fatihah.locator('[lang="ar"]')).toHaveText(
      content.clips.find((clip) => clip.id === "quran-1")!.spokenText,
    );
    await page.reload();
    await expect(page.getByRole("heading", { name: "Instruction 2 of 8" })).toBeVisible();
    await page.getByRole("button", { name: "All lessons", exact: true }).click();
    await expect(page.locator(".curriculum-index > li")).toHaveCount(27);
    await page.goto("/#/learn/guides/wudu/lessons");
    await expect(page.locator(".curriculum-index > li")).toHaveCount(10);
  } finally {
    await context.setOffline(false);
  }
});
