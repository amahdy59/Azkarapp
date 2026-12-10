import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
const content = JSON.parse(readFileSync("src/app/learning/worshipContent.json", "utf8")) as {
  clips: { id: string; spokenText: string }[];
};

async function enter(
  page: Page,
  hash: string,
  language = "en",
  themeMode = "light",
  appMaterial = "solid",
  accessibility: { highContrast?: boolean; reduceTransparency?: boolean } = {},
) {
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(
    ({ language, themeMode, appMaterial, accessibility }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({ settings: { language, themeMode, appMaterial, reduceMotion: true, ...accessibility } }),
        );
    },
    { language, themeMode, appMaterial, accessibility },
  );
  await page.goto(`/${hash}`);
  await expect(page.locator(".worship-curriculum")).toBeVisible();
}

test("@cross-browser complete course navigation, self-paced practice and saved continuation retain independent records", async ({
  page,
}) => {
  await enter(page, "#/learn/guides/wudu/lesson-W-00");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wudu, step by step");
  await page.getByRole("button", { name: "Next step", exact: true }).click();
  await expect(page.getByRole("heading", { name: /Step 2 of 5/ })).toBeFocused();
  const stepPicker = page.locator(".worship-step-picker-trigger");
  const steps = page.getByTestId("worship-step-picker").getByRole("listitem");
  if (await stepPicker.isVisible()) {
    await stepPicker.click();
    await expect(steps.first().getByRole("button")).toHaveAttribute("data-state", "visited");
    await page.keyboard.press("Escape");
  } else
    await expect(page.getByRole("button", { name: /^Instruction 1 of 5:/ })).toHaveAttribute("data-state", "visited");
  await page.locator(".curriculum-about > summary").click();
  await page.getByRole("button", { name: "Save this lesson", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: /Step 2 of 5/ })).toBeVisible();
  await page.locator(".curriculum-about > summary").click();
  await expect(page.getByRole("button", { name: "Remove saved lesson" })).toBeVisible();
  await expect(page.locator(".curriculum-practice-disclosure")).toHaveCount(0);
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Next step", exact: true }).click();
  await expect(page.locator(".curriculum-practice-disclosure")).not.toHaveAttribute("open");
  if (await stepPicker.isVisible()) {
    await stepPicker.click();
    await expect(steps.nth(4).getByRole("button")).toHaveAttribute("aria-current", "step");
    await page.keyboard.press("Escape");
  } else
    await expect(page.getByRole("button", { name: /^Instruction 5 of 5:/ })).toHaveAttribute("aria-current", "step");
  await expect(page.getByRole("button", { name: "Complete lesson", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Next lesson:/ })).toBeVisible();
  await page.locator(".curriculum-practice-disclosure > summary").click();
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
  await expect(page.locator(".curriculum-practice-disclosure")).toHaveCount(0);
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Next step", exact: true }).click();
  await page.locator(".curriculum-practice-disclosure > summary").click();
  await expect(page.getByRole("button", { name: "Show the explanation" })).toHaveAttribute("aria-expanded", "false");
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1") ?? "{}"));
  expect(state["guide-wudu"].position.unitId).toBe("lesson-W-E");
  expect(state["guide-wudu"].completed).toBeUndefined();
  await page.getByRole("button", { name: "Back to Learn", exact: true }).click();
  await page
    .locator(".worship-guide-card")
    .filter({ has: page.getByRole("heading", { name: "Ablution", exact: true }) })
    .getByRole("button", { name: "Continue Ablution", exact: true })
    .click();
  await expect(page).toHaveURL(/lesson-W-E$/);
});

test("@cross-browser enlarged course accessibility fallbacks retain readable content and source focus recovery", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await enter(page, "#/learn/guides/wudu/lessons", "en", "midnight", "glass", {
    highContrast: true,
    reduceTransparency: true,
  });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await expect(page.locator(".curriculum-course-mark")).toBeHidden();
  expect(
    await page.getByRole("heading", { level: 1 }).evaluate((el) => el.getBoundingClientRect().width),
  ).toBeGreaterThan(200);
  await page.getByRole("button", { name: "Start learning", exact: true }).click();
  const source = page.getByRole("button", { name: "Sources and teaching detail" });
  await source.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(axe.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(source).toBeFocused();
  await page.emulateMedia({ forcedColors: "active" });
  await page.getByRole("button", { name: "All lessons", exact: true }).click();
  await page.getByRole("button", { name: "Saved lessons", exact: true }).click();
  const selected = page.getByRole("button", { name: "Saved lessons", exact: true });
  await expect(selected).toHaveAttribute("aria-pressed", "true");
  expect(await selected.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("solid");
  await page.getByRole("button", { name: "Show all lessons", exact: true }).click();
  await expect(page.getByRole("searchbox")).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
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
      await page.screenshot({
        path: info.outputPath(`${config.language}-${config.width}-${config.theme}.png`),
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
    await page
      .locator(".worship-guide-card")
      .filter({ has: page.getByRole("heading", { name: "Prayer", exact: true }) })
      .getByRole("button", { name: "Start Prayer", exact: true })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("A complete two-rakah prayer");
    await page.getByRole("button", { name: "Next step", exact: true }).click();
    const fatihah = page.locator('[data-recitation="quran-1"]');
    await expect(fatihah.locator("summary")).toHaveCount(0);
    await expect(fatihah.locator('[lang="ar"]')).toHaveText(
      content.clips.find((clip) => clip.id === "quran-1")!.spokenText,
    );
    await page.reload();
    await expect(page.getByRole("heading", { name: /Step 2 of 8/ })).toBeVisible();
    await page.getByRole("button", { name: "All lessons", exact: true }).click();
    await expect(page.locator(".curriculum-index > li")).toHaveCount(27);
    await page.goto("/#/learn/guides/wudu/lessons");
    await expect(page.locator(".curriculum-index > li")).toHaveCount(10);
  } finally {
    await context.setOffline(false);
  }
});

for (const config of [
  { language: "en", width: 390, scale: "100%", theme: "midnight", material: "glass", guide: "prayer" },
  { language: "ar", width: 320, scale: "200%", theme: "light", material: "solid", guide: "wudu" },
  { language: "ar", width: 768, scale: "100%", theme: "dark", material: "solid", guide: "prayer" },
  { language: "en", width: 1440, scale: "100%", theme: "light", material: "solid", guide: "wudu" },
])
  test(`@cross-browser course index ${config.language} ${config.width} ${config.scale} scrolls, groups and recovers search`, async ({
    page,
    browserName,
    isMobile,
  }, info) => {
    await page.setViewportSize({ width: config.width, height: 844 });
    await enter(page, `#/learn/guides/${config.guide}/lessons`, config.language, config.theme, config.material);
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = scale;
    }, config.scale);
    const pane = page.locator(".curriculum-screen");
    const start = page.getByRole("button", {
      name: config.language === "ar" ? "ابدأ التعلّم" : "Start learning",
      exact: true,
    });
    await expect(start).toBeVisible();
    await expect(page.locator(".curriculum-group:not([open])").first()).toBeVisible();
    expect(await pane.evaluate((el) => getComputedStyle(el).overflowY)).toBe("auto");
    expect(await pane.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    expect(await pane.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await pane.focus();
    await page.keyboard.press("End");
    await expect.poll(() => pane.evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
    await page
      .getByRole("button", {
        name: config.language === "ar" ? "الدليل الأساسي خطوة بخطوة" : "Basic Arabic step-by-step guide",
      })
      .scrollIntoViewIfNeeded();
    await pane.focus();
    await page.keyboard.press("Home");
    await expect.poll(() => pane.evaluate((el) => el.scrollTop)).toBe(0);
    await pane.hover();
    // Mobile WebKit has no Playwright wheel input; retain native keyboard
    // scrolling here and actual touch swipes in the Chromium gesture test.
    if (browserName === "webkit" && isMobile) await page.keyboard.press("PageDown");
    else await page.mouse.wheel(0, 400);
    await expect.poll(() => pane.evaluate((el) => el.scrollTop)).toBeGreaterThan(50);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    const search = page.getByRole("searchbox");
    await search.fill(
      config.guide === "prayer"
        ? config.language === "ar"
          ? "الكسوف"
          : "eclipse"
        : config.language === "ar"
          ? "التيمم"
          : "tayammum",
    );
    await expect(page.locator(".curriculum-index > li")).toHaveCount(1);
    await expect(page.locator(".curriculum-index button")).toBeVisible();
    await search.fill("no-match-123");
    await expect(page.getByRole("status")).toContainText(config.language === "ar" ? "لا توجد" : "No matching");
    await page.getByRole("button", { name: config.language === "ar" ? "اعرض كل الدروس" : "Show all lessons" }).click();
    await expect(search).toBeFocused();
    await expect(search).toHaveValue("");
    const axe = await new AxeBuilder({ page })
      .include(".curriculum-screen")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
    const targets = await page
      .locator(".curriculum-screen :is(button, input, summary):visible")
      .evaluateAll((nodes) =>
        nodes
          .map((el) => ({ tag: el.tagName, w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height }))
          .filter((r) => r.w < 43.9 || r.h < 43.9),
      );
    expect(targets).toEqual([]);
    if (info.project.name === "desktop-chromium") {
      await pane.evaluate((el) => {
        el.scrollTop = 0;
      });

      await page.screenshot({
        path: info.outputPath(`index-${config.language}-${config.width}.png`),
      });
    }
  });

test("mobile touch scrolling reaches the course groups and the lesson footer", async ({ browser, browserName }) => {
  test.skip(
    browserName !== "chromium",
    "Chromium CDP supplies native touch events; the shared engine matrix verifies wheel and keyboard.",
  );
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage();
    await enter(page, "#/learn/guides/prayer/lessons");
    const touch = await context.newCDPSession(page);
    const swipe = async () => {
      await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 190, y: 700 }] });
      for (let y = 650; y >= 200; y -= 50) {
        await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 190, y }] });
        await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
      }
      await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await swipe();
    await expect.poll(() => page.locator(".curriculum-screen").evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
    await page.getByRole("button", { name: "Start learning", exact: true }).click();
    await swipe();
    await expect
      .poll(() => page.locator(".curriculum-screen [data-worship-scroll]").evaluate((el) => el.scrollTop))
      .toBeGreaterThan(100);
    for (let i = 0; i < 7; i++) await page.getByRole("button", { name: "Next step", exact: true }).click();
    const nextLesson = page.getByRole("button", { name: /^Next lesson:/ });
    await nextLesson.scrollIntoViewIfNeeded();
    await expect(nextLesson).toBeInViewport();
  } finally {
    await context.close();
  }
});
