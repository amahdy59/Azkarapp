import fs from "node:fs";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { t } from "../src/app/i18n";
import type { LearningSourceNote } from "../src/app/learning/sourceNotes";
const corrections = JSON.parse(fs.readFileSync("src/app/learning/readingCorrections.json", "utf8")) as {
  changes: { resourceId: string; unitId: string; after: string }[];
};

const notes = JSON.parse(fs.readFileSync("src/app/learning/sourceNotes.json", "utf8")) as LearningSourceNote[];

const sourcePages = [
  ...new Map(
    notes.flatMap((note) => note.bindings).map((binding) => [`${binding.resourceId}:${binding.unitId}`, binding]),
  ).values(),
];
const sourcePagesPerTest = 4;
for (let start = 0; start < sourcePages.length; start += sourcePagesPerTest) {
  const selectedPages = sourcePages.slice(start, start + sourcePagesPerTest);
  test(`@cross-browser all sourced corrections on exact source pages ${start + 1}–${start + selectedPages.length}`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "ar" } }));
      localStorage.setItem("azkarapp.learning-reader-prefs.v1", JSON.stringify({ readingMode: "continuous" }));
    });
    for (const binding of selectedPages) {
      await page.goto(`/#/learn/${binding.resourceId}/${binding.unitId}`);
      await page.getByRole("button", { name: "توضيح النص والمصدر", exact: true }).click();
      for (const note of notes.filter((note) =>
        note.bindings.some((item) => item.resourceId === binding.resourceId && item.unitId === binding.unitId),
      )) {
        const rendered = page.locator(`[data-source-note="${note.id}"]`);
        await expect(rendered).toBeAttached();
        await expect(rendered.getByRole("link")).toHaveCount(note.references.length);
        for (const reference of note.references) {
          const link = rendered.getByRole("link", {
            name: `${reference.collection.ar} ${reference.number}`,
            exact: true,
          });
          await expect(link).toHaveAttribute("href", reference.url);
          await expect(link).toHaveAttribute("target", "_blank");
          await expect(link).toHaveAttribute("rel", "noopener noreferrer");
          await expect(link).toHaveAccessibleDescription(t("ar", "common.opensNewTab"));
        }
        if (note.reading) await expect(rendered.locator("blockquote")).toHaveText(note.reading);
        else await expect(rendered.locator("blockquote")).toHaveCount(0);
      }
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toBeHidden();
      for (const edit of corrections.changes.filter(
        (change) => change.resourceId === binding.resourceId && change.unitId === binding.unitId,
      ))
        await expect(page.getByTestId("learning-content")).toContainText(edit.after.trim());
    }
  });
}

test("@cross-browser sourced corrections preserve attribution and omit unsupported counts", async ({ page }) => {
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "ar" } }));
  });
  await page.goto("/#/learn/al-wird-an-nabawi/p-8");
  await expect(page.getByTestId("learning-content")).toBeVisible();
  await expect(page.locator(".learn-source-notes")).toHaveCount(0);
  await page.goto("/#/learn/al-wird-an-nabawi/p-113");
  await expect(page.getByTestId("learning-content")).toContainText("الْعَظِيمُ الْحَلِيمُ");
  await expect(page.getByTestId("learning-content")).not.toContainText("الْعَلِيمُ الْحَلِيمُ");
  await page.goto("/#/learn/al-mukhtar/p-36");
  await expect(page.getByTestId("learning-content")).toContainText("أثر أبي الدرداء");
  await page.goto("/#/learn/al-mukhtar/p-52");
  await expect(page.getByTestId("learning-content")).not.toContainText("أَدْنَى الْكَمَال");
  await page.goto("/#/learn/al-mukhtar/p-30");
  await expect(page.getByTestId("learning-content")).toContainText("أثر ابن عباس");
  await expect(page.getByTestId("learning-content")).toContainText("أثر ابن مسعود");
  await page.goto("/#/learn/al-mukhtar/p-56");
  await expect(page.getByTestId("learning-content")).toContainText("وَعَافِنِي وَاهْدِنِي وَارْزُقْنِي");
  await expect(page.getByTestId("learning-content")).not.toContainText("وَاجْبُرْنِي، وَارْفَعْنِي");
});

for (const variant of [
  { width: 390, height: 844, language: "ar", themeMode: "light", appMaterial: "solid", enlarged: false },
  { width: 320, height: 900, language: "ar", themeMode: "dark", appMaterial: "solid", enlarged: true },
  { width: 768, height: 1024, language: "ar", themeMode: "navy", appMaterial: "glass", enlarged: false },
  { width: 1280, height: 900, language: "en", themeMode: "light", appMaterial: "solid", enlarged: false },
])
  test(`@cross-browser cited source reading, reflow and offline ${variant.width}-${variant.language}`, async ({
    page,
    context,
  }, testInfo) => {
    const ar = variant.language === "ar";
    await page.setViewportSize(variant);
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript((settings) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings }));
    }, variant);
    await page.goto("/#/learn/al-wird-an-nabawi/p-114");
    const content = page.getByTestId("learning-content");
    await expect(content).toBeVisible();
    if (variant.enlarged)
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
    await page.evaluate(() => document.fonts.ready);
    const opener = page.getByRole("button", { name: ar ? "توضيح النص والمصدر" : "Text and source notes", exact: true });
    await expect(page.locator(".learn-source-notes")).toHaveCount(0);
    await opener.click();
    await expect(page.getByRole("dialog")).toHaveAttribute("data-dropdown-surface", "");
    const note = page.locator('[data-source-note="wird-distress-greatness"]');
    await note.getByRole("heading").scrollIntoViewIfNeeded();
    const source = note.getByRole("link");
    await source.focus();
    await expect(source).toBeFocused();
    await expect(source).toHaveAttribute("href", "https://sunnah.com/muslim:2730a");
    await expect(note.locator("blockquote")).toContainText("الْعَظِيمُ الْحَلِيمُ");
    await expect(page.getByRole("note", { name: ar ? "توضيح النص والمصدر" : "Text and source notes" })).toHaveAttribute(
      "dir",
      ar ? "rtl" : "ltr",
    );
    expect(
      await page.locator(".learning-reader").evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
    ).toBe(true);
    expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    const box = await source.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(43.9);
    expect(box!.width).toBeGreaterThanOrEqual(43.9);
    expect(await source.locator("bdi").evaluate((element) => element.getClientRects().length)).toBe(1);
    expect((await new AxeBuilder({ page }).include(".learn-source-notes").analyze()).violations).toEqual([]);
    const capture = testInfo.outputPath(`${testInfo.project.name}-${variant.width}-${variant.language}.png`);
    await page.screenshot({ path: capture, fullPage: true });
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
    if (testInfo.project.name !== "desktop-chromium") return;
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await expect(page.getByTestId("learning-content")).toBeVisible();
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    await context.setOffline(true);
    await page.reload();
    await opener.click();
    await expect(note).toBeAttached();
    await expect(note.locator("blockquote")).toContainText("الْعَظِيمُ الْحَلِيمُ");
    await expect(source).toHaveAttribute("href", "https://sunnah.com/muslim:2730a");
    await context.setOffline(false);
  });
