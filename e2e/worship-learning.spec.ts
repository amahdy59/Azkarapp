import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

const artwork = JSON.parse(readFileSync("src/app/learning/worshipArtwork.json", "utf8"));
const additions = JSON.parse(readFileSync("src/app/learning/readerArtworkAdditions.json", "utf8"));
const readerArtwork = JSON.parse(readFileSync("src/app/learning/readerArtwork.json", "utf8"));
const imageStages = { prayer: { p02: "owner-standing", p01: "owner-raised-hands" } };

async function enter(page: Page, hash = "#/learn", language = "en") {
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(
    ({ language }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language, appMaterial: "glass" } }));
    },
    { language },
  );
  await page.goto(`/${hash}`);
}

test("@cross-browser guide continuation, practice recovery and Back preserve book and worship records", async ({
  page,
}) => {
  await enter(page);
  const prayerCard = page
    .locator(".worship-guide-card")
    .filter({ has: page.getByRole("heading", { name: "Prayer", exact: true }) });
  await prayerCard.getByRole("button", { name: "Basic Arabic step-by-step guide", exact: true }).click();
  await expect(page).toHaveURL(/learn\/guides\/prayer\/p00/);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("heading", { name: "تكبيرة الإحرام", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "تكبيرة الإحرام", exact: true })).toBeFocused();
  const instructionFont = await page.locator(".worship-explanation").evaluate((el) => getComputedStyle(el).fontFamily);
  expect(
    await page
      .locator(".worship-sacred")
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily),
  ).toBe(instructionFont);
  expect(await page.locator(".worship-stage-title").evaluate((el) => getComputedStyle(el).fontFamily)).toBe(
    instructionFont,
  );
  expect(
    await page.locator(".worship-stage-title").evaluate((el) => el.getBoundingClientRect().top),
  ).toBeGreaterThanOrEqual(
    await page.locator(".worship-navigation").evaluate((el) => el.getBoundingClientRect().bottom),
  );
  expect(await page.evaluate(() => document.scrollingElement?.scrollTop ?? 0)).toBe(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "تكبيرة الإحرام", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Practice", exact: true }).click();
  await page.getByRole("button", { name: "Check the order" }).click();
  await expect(page.getByText(/Look at the step numbers/)).toBeVisible();
  await page.getByRole("button", { name: "All steps", exact: true }).click();
  await page.getByRole("button", { name: "6 الركوع", exact: true }).click();
  await expect(page).toHaveURL(/\/p05/);
  const learned = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1") || "{}"));
  expect(learned["guide-prayer"].position.unitId).toBe("p05");
  expect(learned["guide-prayer"].completed).toBeUndefined();
  await page.getByRole("button", { name: "Back to Learn", exact: true }).click();
  await expect(page).toHaveURL(/#\/learn$/);
  await expect(prayerCard.getByRole("button", { name: "Basic Arabic step-by-step guide", exact: true })).toBeVisible();
});

test("@cross-browser 320px enlarged Arabic, sources focus recovery and images remain accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 800 });
  await enter(page, "#/learn/guides/wudu/w06", "ar");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await expect(page.getByRole("heading", { name: "غسل اليد اليمنى إلى المرفق" })).toBeVisible();
  expect(await page.locator(".worship-explanation").evaluate((el) => getComputedStyle(el).fontFamily)).toBe(
    await page.locator(".worship-stage-title").evaluate((el) => getComputedStyle(el).fontFamily),
  );
  expect(
    await page.locator(".worship-instruction").evaluate((node) => {
      const components = getComputedStyle(node)
        .backgroundColor.match(/^rgba?\(([^)]+)\)$/)?.[1]
        ?.split(",");
      return components && (components.length === 3 || Number(components[3]) === 1);
    }),
  ).toBe(true);
  await expect
    .poll(() => page.getByTestId("worship-artwork").evaluate((node: HTMLImageElement) => node.naturalWidth))
    .toBe(1376);
  await expect(page.getByTestId("worship-artwork")).toHaveAttribute("alt", readerArtwork.images["right-arm"].alt.ar);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  expect(
    await page.locator(".worship-page").evaluate((node) => {
      const box = node.getBoundingClientRect();
      return box.left >= -1 && box.right <= innerWidth + 1;
    }),
  ).toBe(true);
  expect(
    await page.locator(".worship-audience").evaluate((node) => {
      const box = node.getBoundingClientRect();
      return box.left >= -1 && box.right <= innerWidth + 1;
    }),
  ).toBe(true);
  const sourceButton = page.getByRole("button", { name: "مصادر هذه الخطوة" });
  await sourceButton.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("link").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(sourceButton).toBeFocused();
  const axe = await new AxeBuilder({ page })
    .include(".worship-page")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
});

test("@cross-browser actual image decoding, concise image choices and reduced motion preserve the full image", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await enter(page, "#/learn/guides/prayer/p02");
  const image = page.getByTestId("worship-artwork");
  await expect(page.getByText("Audio is being prepared", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Listen/ })).toHaveCount(0);
  await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBe(1086);
  await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalHeight)).toBe(1448);
  await expect(page.getByRole("button", { name: /Full image|Look at the detail|Show all views/ })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Views for this instruction" }).getByRole("button")).toHaveCount(2);
  const view = page.getByRole("group", { name: "Views for this instruction" }).getByRole("combobox");
  await view.click();
  const choices = page.getByRole("listbox").getByRole("option");
  await expect(choices).toHaveCount(3);
  const chosenLabel = (await choices.first().textContent())!.trim();
  await choices.first().click();
  await expect(view).toContainText(chosenLabel);
  await expect.poll(() => image.evaluate((node) => getComputedStyle(node).transform)).toBe("none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => image.evaluate((node) => getComputedStyle(node).transitionDuration)).toBe("0s");
  await page.screenshot({
    path: "output/priority-teaching-review-2026-11-30/owner-standing-overview.png",
    fullPage: true,
  });
  await expect.poll(() => image.evaluate((node) => getComputedStyle(node).transform)).toBe("none");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("button", { name: /Full image|Look at the detail/ })).toHaveCount(0);
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("missing overview recovers without blocking the instruction or next step", async ({ page }) => {
  await page.route(/\/__learning-assets__\/[a-f0-9]{64}\.webp$/, (route) => route.abort());
  await enter(page, "#/learn/guides/prayer/p02");
  await expect(
    page.getByText("The illustration is unavailable. You can continue with the complete step text."),
  ).toBeVisible();
  await expect(page.locator(".worship-instruction")).toContainText("نضع اليد اليمنى على اليسرى");
  await expect(page.getByRole("button", { name: "Look at the detail" })).toHaveCount(0);
  await page.unroute(/\/__learning-assets__\/[a-f0-9]{64}\.webp$/);
  await page.getByRole("button", { name: "Reload illustration" }).click();
  await expect
    .poll(() => page.getByTestId("worship-artwork").evaluate((node: HTMLImageElement) => node.naturalWidth))
    .toBe(1086);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page).toHaveURL(/\/p03/);
});

test("both authorized overviews decode at their declared dimensions and retain their stage identity", async ({
  page,
}) => {
  await enter(page, "#/learn/guides/wudu/w00");
  const seen = new Set<string>();
  for (const guide of ["prayer"] as const) {
    for (const [stage, id] of Object.entries(imageStages[guide])) {
      if (seen.has(id)) continue;
      seen.add(id);
      await page.goto(`/#/learn/guides/${guide}/${stage}`);
      const image = page.getByTestId("worship-artwork");
      await expect
        .poll(() => image.evaluate((node: HTMLImageElement) => [node.naturalWidth, node.naturalHeight]))
        .toEqual([1086, 1448]);
      await expect(image).toHaveAttribute("src", new RegExp(artwork.images[id as keyof typeof artwork.images].sha256));
      await expect(page.getByRole("button", { name: /Full image|Look at the detail/ })).toHaveCount(0);
    }
  }
  expect(seen.size).toBe(2);
});

test("all unsupported stages retain complete text without rejected or substituted images", async ({ page }) => {
  await enter(page, "#/learn/guides/wudu/w00");
  const supported = new Set([
    ...Object.keys(readerArtwork.stages),
    ...Object.keys(additions.stages),
    "p01",
    "p02",
    "p03",
    "p04",
    "p10",
    "p16",
  ]);
  for (const [guide, prefix, count] of [
    ["wudu", "w", 14],
    ["prayer", "p", 19],
  ] as const) {
    for (let index = 0; index < count; index++) {
      const stage = prefix + String(index).padStart(2, "0");
      if (supported.has(stage)) continue;
      await page.goto("/#/learn/guides/" + guide + "/" + stage);
      await expect(page.locator(".worship-image-recovery").getByRole("status")).toContainText(
        "A suitable illustration is not available yet",
      );
      await expect(page.getByTestId("worship-artwork")).toHaveCount(0);
      await expect(page.locator(".worship-instruction")).toBeVisible();
      expect((await page.locator(".worship-instruction").innerText()).trim().length).toBeGreaterThan(30);
      await expect(page.getByRole("button", { name: "Reload illustration" })).toHaveCount(0);
    }
  }
});
