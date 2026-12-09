import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync, readFileSync } from "node:fs";
import { startOutageOrigin } from "./helpers/outage-origin";

const evidence = "docs/agent/evidence/worship-part2-images-2026-12-03";
const manifest = JSON.parse(
  readFileSync("src/app/learning/readerArtworkPart2.json", "utf8"),
) as typeof import("../src/app/learning/readerArtworkPart2.json");
const curriculum = JSON.parse(
  readFileSync("src/app/learning/worshipCurriculum.runtime.json", "utf8"),
) as typeof import("../src/app/learning/worshipCurriculum.runtime.json");
const images = manifest.images as Record<string, (typeof manifest.images)["ring-water"]>;

async function enter(page: Page, language: string, theme: string, origin = "", material = "glass") {
  await page.addInitScript(
    ({ language, theme, material }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language, themeMode: theme, appMaterial: material, reduceMotion: true } }),
      );
    },
    { language, theme, material },
  );
  return page.goto(`${origin}/#/learn/guides/wudu/lesson-W-D`, { waitUntil: "domcontentloaded" });
}

async function decodedImage(page: Page, id: string, language: "ar" | "en") {
  const image = page.getByTestId("worship-artwork");
  await expect(image).toHaveAttribute("alt", images[id]!.alt[language]);
  await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1376);
  await image.evaluate((el: HTMLImageElement) => el.decode());
  return image;
}

for (const config of [
  { language: "en" as const, width: 390, scale: "100%", theme: "midnight", material: "glass" },
  { language: "ar" as const, width: 320, scale: "200%", theme: "light", material: "solid" },
]) {
  test(`@cross-browser part 2 ${config.language} exact lesson placements remain concise and reflow`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: config.width, height: 900 });
    await enter(page, config.language, config.theme, "", config.material);
    await expect(page.locator(".worship-curriculum")).toHaveAttribute("data-lesson", "W-D");
    await expect(page.locator("html")).toHaveClass(new RegExp(`theme-${config.theme}`));
    await expect(page.locator("html")).toHaveAttribute("data-app-material-resolved", config.material);
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = scale;
    }, config.scale);
    const next = page.getByRole("button", {
      name: config.language === "ar" ? "الخطوة التالية" : "Next step",
      exact: true,
    });
    for (const [lessonId, placements] of Object.entries(manifest.lessons)) {
      const lesson = curriculum.lessons.find((entry) => entry.id === lessonId)!;
      await page.goto(`/#/learn/guides/${lesson.guide}/lesson-${lessonId}`);
      await expect(page.locator(".worship-curriculum")).toHaveAttribute("data-lesson", lessonId);
      let step = 0;
      for (const [instruction, ids] of Object.entries(placements)) {
        while (step < Number(instruction)) {
          await next.click();
          step++;
        }
        await expect(page.locator(".curriculum-instruction")).toContainText(lesson.steps[step]!.text[config.language]);
        const choices = page.locator(".worship-view-choices");
        if (ids.length === 1) await expect(choices).toHaveCount(0);
        else await expect(choices.getByRole("button")).toHaveCount(ids.length);
        for (const id of ids.filter((id) => Boolean(images[id]))) {
          if (ids.length > 1) {
            const button = choices.getByRole("button").nth(ids.indexOf(id));
            await button.focus();
            await page.keyboard.press("Enter");
            await expect(button).toBeFocused();
            await expect(button).toHaveAttribute("aria-pressed", "true");
            if (config.scale === "100%")
              expect(
                await button.evaluate((el) => {
                  const range = document.createRange();
                  range.selectNodeContents(el);
                  return range.getClientRects().length;
                }),
              ).toBe(1);
          }
          const image = await decodedImage(page, id, config.language);
          expect(await image.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
          await expect(page.getByTestId("worship-artwork")).toHaveCount(1);
          await expect(page.locator(".worship-image-caption")).toContainText(images[id]!.detail[config.language]);
          if (
            info.project.name === "desktop-chromium" &&
            ["ghusl-hair-roots", "barrier-removal", "ring-water", "assisted-washing"].includes(id)
          ) {
            await image.scrollIntoViewIfNeeded();
            mkdirSync(evidence, { recursive: true });
            await page.screenshot({ path: `${evidence}/${id}-${config.language}-${config.width}.png` });
          }
        }
        expect(await page.locator(".curriculum-screen").evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(
          true,
        );
        const undersized = await page
          .locator(".worship-scene button:visible")
          .evaluateAll((nodes) =>
            nodes
              .filter((el) => el.getBoundingClientRect().width < 43.9 || el.getBoundingClientRect().height < 43.9)
              .map((el) => el.textContent),
          );
        expect(undersized).toEqual([]);
        await expect(
          page.getByRole("button", {
            name: /Full image|Look at the detail|Show all views|View [0-9]|الصورة كاملة|شاهد التفصيل|اعرض كل الصور/,
          }),
        ).toHaveCount(0);
      }
    }
    const axe = await new AxeBuilder({ page })
      .include(".worship-curriculum")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
  });
}

test("@cross-browser ghusl images and saved instruction reopen with the origin stopped", async ({
  page: initialPage,
  context,
  baseURL,
}) => {
  let page = initialPage;
  const origin = await startOutageOrigin(baseURL!, { localScriptsOnly: true });
  try {
    await enter(page, "en", "light", origin.url);
    const next = page.getByRole("button", { name: "Next step", exact: true });
    await next.click();
    await decodedImage(page, "ghusl-hair-roots", "en");
    await next.click();
    await decodedImage(page, "ghusl-private-setting", "en");
    await page.evaluate(async () => navigator.serviceWorker.ready);
    await page.reload();
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    await decodedImage(page, "ghusl-private-setting", "en");
    await page.close();
    await origin.stop();
    await expect(fetch(origin.url)).rejects.toThrow();
    page = await context.newPage();
    const reopened = await enter(page, "en", "light", origin.url);
    expect(reopened?.fromServiceWorker()).toBe(true);
    await expect(page.getByRole("heading", { name: /Step 3 of 4/ })).toBeVisible();
    await decodedImage(page, "ghusl-private-setting", "en");
    await page.getByRole("button", { name: "Previous", exact: true }).click();
    await decodedImage(page, "ghusl-hair-roots", "en");
  } finally {
    await origin.stop();
  }
});
