import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { tafsirText as tt } from "../src/app/i18n/tafsir";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { TAFSIR_RELEASE } from "../src/app/content/tafsirAnchor";

const archived = JSON.parse(
  gunzipSync(readFileSync(`docs/external-sources/tafsir-muyassar/${TAFSIR_RELEASE}/113.json.gz`)).toString(),
);
const expectedTafsir = archived.entries.find((entry: string[]) => entry[0] === "113:3")[2] as string;
async function seed(page: Page, settings: { language: "ar" | "en"; themeMode?: string; appMaterial?: string }) {
  await page.addInitScript((settings) => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings }));
  }, settings);
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
}
const meaning = { ar: "لَيلٍ شَدِيدِ الظُّلْمَةِ.", en: "A very dark night" };

for (const variant of [
  { language: "ar", width: 320, height: 900, enlarged: true, themeMode: "light", appMaterial: "solid" },
  { language: "ar", width: 390, height: 844, enlarged: false, themeMode: "midnight", appMaterial: "glass" },
  { language: "en", width: 768, height: 1024, enlarged: false, themeMode: "dark", appMaterial: "solid" },
  { language: "en", width: 1280, height: 900, enlarged: false, themeMode: "light", appMaterial: "glass" },
] as const) {
  test(`@cross-browser daily ayah ${variant.language} ${variant.width} conceals meaning and preserves offline study`, async ({
    page,
  }, info) => {
    await page.setViewportSize(variant);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install({ time: new Date(2026, 11, 27, 12) });
    await seed(page, variant);
    const resources: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("__tafsir-assets__") || /quranenc\.com|data\/tafsir/.test(request.url()))
        resources.push(request.url());
    });
    await page.goto("/#/learn");
    const section = page.getByTestId("daily-learning");
    await expect(section).toBeVisible();
    if (variant.enlarged)
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
    await section.scrollIntoViewIfNeeded();
    await expect(section).not.toContainText(meaning[variant.language]);
    await page.screenshot({ path: info.outputPath("learn-ayah-entry.png") });
    const open = section.getByRole("button", {
      name: variant.language === "ar" ? "قراءة آية اليوم" : "Read today’s ayah",
    });
    await open.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: variant.language === "ar" ? "آية ومعنى" : "Verse and meaning" });
    const reading = dialog.getByTestId("daily-ayah-reading");
    await expect(reading.getByTestId("daily-ayah-context")).toHaveText("وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ");
    await expect(reading.getByTestId("daily-ayah-meaning")).toHaveCount(0);
    expect(await reading.textContent()).not.toContain(meaning[variant.language]);
    expect(await reading.ariaSnapshot()).not.toContain(meaning[variant.language]);
    expect(resources).toEqual([]);
    await page.screenshot({ path: info.outputPath("ayah-concealed.png") });
    const before = await page.evaluate(() =>
      Object.fromEntries(
        Object.entries(localStorage).filter(([key]) => /word-quiz|word-review|learning|achievement/i.test(key)),
      ),
    );
    await reading
      .getByRole("button", { name: variant.language === "ar" ? "كشف المعنى للتعلّم" : "Reveal the meaning for study" })
      .focus();
    await page.keyboard.press("Enter");
    await expect(reading.getByTestId("daily-ayah-meaning")).toContainText(meaning[variant.language]);
    await expect(
      reading.getByRole("heading", { name: variant.language === "ar" ? "معنى الكلمة" : "Word meaning" }),
    ).toBeFocused();
    expect(resources).toEqual([]);
    expect(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    const close = dialog.getByRole("button", {
      name: variant.language === "ar" ? "العودة إلى التعلّم" : "Back to Learn",
    });
    const box = (await close.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(variant.height);
    await page.screenshot({ path: info.outputPath("ayah-revealed.png") });
    expect(
      (await new AxeBuilder({ page }).include('[role="dialog"]').withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze())
        .violations,
    ).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(open).toBeFocused();
    await page.context().setOffline(true);
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("daily-ayah-meaning")).toHaveCount(0);
    await page
      .getByRole("button", { name: variant.language === "ar" ? "كشف المعنى للتعلّم" : "Reveal the meaning for study" })
      .click();
    await expect(page.getByTestId("daily-ayah-meaning")).toContainText(meaning[variant.language]);
    await page.keyboard.press("Escape");
    expect(
      await page.evaluate(() =>
        Object.fromEntries(
          Object.entries(localStorage).filter(([key]) => /word-quiz|word-review|learning|achievement/i.test(key)),
        ),
      ),
    ).toEqual(before);
    expect(resources).toEqual([]);
  });
}

test("explicit optional Tafsir preserves exact source and saved offline readiness", async ({ page }, info) => {
  await page.clock.install({ time: new Date(2026, 11, 27, 12) });
  await seed(page, { language: "en", themeMode: "light", appMaterial: "solid" });
  await page.goto("/#/learn");
  const open = page.getByRole("button", { name: "Read today’s ayah" });
  await open.click();
  await page.getByRole("button", { name: "Reveal the meaning for study" }).click();
  await page.getByRole("button", { name: "Read the full Arabic Tafsir" }).click();
  const tafsir = page.getByTestId("ayah-tafsir");
  await expect(tafsir.getByTestId("tafsir-text")).toHaveText(expectedTafsir);
  await expect(tafsir.getByTestId("tafsir-text")).toHaveAttribute("lang", "ar");
  await tafsir.getByTestId("tafsir-source").locator("summary").click();
  await expect(tafsir.getByTestId("tafsir-source")).toContainText("QuranEnc.com");
  await expect(tafsir.getByTestId("tafsir-source")).toContainText("1.0.1");
  await tafsir.getByTestId("tafsir-offline").locator("summary").click();
  await tafsir.getByRole("button", { name: tt("en", "save"), exact: true }).click();
  await expect(tafsir).toContainText(tt("en", "saved"));
  await tafsir.getByTestId("tafsir-source").scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("ayah-tafsir-source-saved.png") });
  await page.keyboard.press("Escape");
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.reload();
  await expect(page.getByRole("button", { name: "Read today’s ayah" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await page.route("**/__tafsir-assets__/**", (route) => route.abort());
  await page.context().setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Read today’s ayah" }).click();
  await expect(page.getByTestId("daily-ayah-meaning")).toHaveCount(0);
  await page.getByRole("button", { name: "Reveal the meaning for study" }).click();
  await page.getByRole("button", { name: "Read the full Arabic Tafsir" }).click();
  await expect(page.getByTestId("tafsir-text")).toHaveText(expectedTafsir);
});

test("unsaved optional Tafsir recovers without exposing or losing the offline word study", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 27, 12) });
  await seed(page, { language: "en" });
  await page.route("**/__tafsir-assets__/**", (route) => route.abort());
  await page.goto("/#/learn");
  await page.getByRole("button", { name: "Read today’s ayah" }).click();
  await expect(page.getByTestId("daily-ayah-meaning")).toHaveCount(0);
  await page.getByRole("button", { name: "Reveal the meaning for study" }).click();
  await page.getByRole("button", { name: "Read the full Arabic Tafsir" }).click();
  await expect(page.getByText(tt("en", "unavailable"), { exact: true })).toBeVisible();
  await expect(page.getByTestId("daily-ayah-meaning")).toContainText(meaning.en);
  await page.getByRole("button", { name: "Close Tafsir" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Read the full Arabic Tafsir" })).toBeFocused();
});

test("midnight keeps the open ayah stable and the next opening concealed at the new occurrence", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 27, 23, 59) });
  await seed(page, { language: "en" });
  await page.goto("/#/learn");
  await page.getByRole("button", { name: "Read today’s ayah" }).click();
  await page.getByRole("button", { name: "Reveal the meaning for study" }).click();
  await page.clock.fastForward(120_000);
  await expect(page.getByTestId("daily-ayah-meaning")).toContainText(meaning.en);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Read today’s ayah" }).click();
  await expect(page.getByTestId("daily-ayah-meaning")).toHaveCount(0);
  await expect(page.getByTestId("daily-ayah-context")).toHaveText("وَٱلْجِبَالَ أَوْتَادًۭا");
});

test("first-use ayah study is installed offline while unsaved Tafsir stays optional", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 27, 12) });
  await seed(page, { language: "en" });
  await page.goto("/#/home");
  await expect(page.getByTestId("home-hero")).toBeVisible();
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await expect(page.getByTestId("home-hero")).toBeVisible();
  await page.context().setOffline(true);
  await page.getByRole("button", { name: "Explore books & guides", exact: true }).click();
  await page.getByRole("button", { name: "Read today’s ayah" }).click();
  await expect(page.getByTestId("daily-ayah-context")).toHaveText("وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ");
  await expect(page.getByTestId("daily-ayah-meaning")).toHaveCount(0);
  await page.getByRole("button", { name: "Reveal the meaning for study" }).click();
  await expect(page.getByTestId("daily-ayah-meaning")).toContainText(meaning.en);
  await page.keyboard.press("Escape");
  await page.reload();
  await page.getByRole("button", { name: "Read today’s ayah" }).click();
  await expect(page.getByTestId("daily-ayah-meaning")).toHaveCount(0);
  await page.getByRole("button", { name: "Reveal the meaning for study" }).click();
  await expect(page.getByTestId("daily-ayah-meaning")).toContainText(meaning.en);
});
