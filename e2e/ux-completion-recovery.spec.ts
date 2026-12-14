import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

// This suite injects origin chunk failures; installed-cache behavior is covered
// separately by offline-core and category-photo-replacements.
test.use({ serviceWorkers: "block" });

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser failed Library has a working escape without losing saved progress in ${language}`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "light", reduceMotion: true, appMaterial: "glass" },
            profile: { isGuest: true },
            savedZikrIds: ["m-hm-77m"],
            completed: { morning: ["m-hm-77m"] },
          }),
        );
    }, language);
    let blockedLibrary = false;
    // Resolve the exact local build before navigation. Intercept only the
    // library, so unrelated Home requests can finish normally during recovery.
    const base = new URL(testInfo.project.use.baseURL!);
    const build = process.env.E2E_PREBUILT_DIR ?? path.join("output", `browser-build-${base.port}`);
    const assets = path.join(build, "assets");
    const scripts = await Promise.all(
      (await readdir(assets))
        .filter((name) => name.endsWith(".js"))
        .map(async (name) => ({
          name,
          code: await readFile(path.join(assets, name), "utf8"),
        })),
    );
    const library = scripts.filter(({ code }) => code.includes("library-benefits-tool"));
    expect(library).toHaveLength(1);
    const libraryChunk = library[0];
    if (!libraryChunk) throw new Error("Library chunk missing from the test build");
    await page.route(`**/assets/${libraryChunk.name}`, async (route) => {
      blockedLibrary = true;
      await route.abort("failed");
    });
    await page.goto("/#/azkar");
    const error = page.getByRole("alert");
    await expect(error).toContainText(t(language, "common.contentLoadError"));
    expect(blockedLibrary).toBe(true);
    await page.locator("html").evaluate((element) => {
      element.style.fontSize = "200%";
    });
    await expect(error.getByRole("heading")).toBeFocused();
    const home = error.getByRole("button", { name: t(language, "common.home"), exact: true });
    await home.scrollIntoViewIfNeeded();
    const bounds = await home.boundingBox();
    expect(bounds!.width).toBeGreaterThanOrEqual(44);
    expect(bounds!.height).toBeGreaterThanOrEqual(44);
    await page.screenshot({ path: testInfo.outputPath(`library-recovery-${language}.png`) });
    await home.click();
    await expect(page).toHaveURL(/#\/home$/);
    await expect(page.getByTestId("situational-shortcuts")).toBeVisible();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!));
    expect(saved.savedZikrIds).toContain("m-hm-77m");
    expect(saved.completed.morning).toContain("m-hm-77m");
  });

  test(`@cross-browser Library headings and reference overlay preserve state and focus in ${language}`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode: "dark", reduceMotion: true, appMaterial: "solid" },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.goto("/#/azkar");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(t(language, "library.title"));
    await page.goto("/#/azkar/morning/1");
    const trigger = page.getByTestId("reader-benefit-dock-button");
    await trigger.click();
    const sheet = page.getByTestId("reference-sheet");
    await expect(sheet).toBeVisible();
    await expect(sheet.getByTestId("reference-source")).toBeVisible();
    const scan = await new AxeBuilder({ page }).include('[data-testid="reference-sheet"]').analyze();
    expect(scan.violations).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`reference-${language}.png`) });
    await page.keyboard.press("Escape");
    await expect(sheet).not.toBeVisible();
    await expect(trigger).toBeFocused();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!));
    expect(saved.completed.morning).toEqual([]);
  });
}
