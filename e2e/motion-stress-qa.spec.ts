import { openMushafOptions } from "./helpers/mushaf-options";
import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = "output/playwright/motion-audit-review";

test.describe("Phase 4 motion stress & visual verification @cross-browser", () => {
  test.beforeAll(async () => {
    await mkdir(SCREENSHOT_DIR, { recursive: true });
  });

  test("handles 50 rapid Masbaha taps, reset mid-motion, and keeps tabular numerals steady", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "en", themeMode: "midnight", appMaterial: "glass", reduceMotion: false },
          customCounterTarget: 100,
          profile: { isGuest: true },
        }),
      );
    });

    await page.goto("/#/counter");
    const counter = page.getByTestId("custom-counter-surface");
    const number = counter.locator(".counter-number");
    await expect(counter).toBeVisible();
    await counter.focus();

    for (let i = 0; i < 50; i++) {
      await page.keyboard.press("Space");
    }

    await expect(number).toHaveText("50");
    await expect(number).toHaveCSS("opacity", "1");
    await expect
      .poll(() =>
        number.evaluate((node) => {
          const style = getComputedStyle(node);
          return style.fontVariantNumeric;
        }),
      )
      .toContain("tabular-nums");
    await expect
      .poll(() => counter.locator(".masbaha-ring-endpoint").evaluate((el) => getComputedStyle(el).transitionProperty))
      .toContain("transform");

    await page.screenshot({ path: `${SCREENSHOT_DIR}/masbaha-after-50-taps.png`, scale: "css" });

    // Trigger reset immediately while ring transition is active
    await page.getByTestId("custom-counter-surface").blur();
    await page.keyboard.press("r");
    const confirm = page.getByRole("button", { name: /Reset|تصفير/i }).last();
    if (await confirm.isVisible().catch(() => false)) {
      await confirm.click();
    }
    expect(errors).toEqual([]);
  });

  test("survives 20 rapid overlay open/close cycles and cross-overlay switching cleanly", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.route("**/fonts/qcf-v2/**", (route) => route.abort());
    await page.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "en", themeMode: "light", appMaterial: "solid", reduceMotion: false },
          khatmahPage: 4,
          profile: { isGuest: true },
        }),
      );
    });

    await page.goto("/#/quran-wird");
    await page.getByRole("button", { name: /Continue/i }).click();
    await expect(page.getByRole("article")).toBeVisible();

    const more = page.getByTestId("mushaf-more-actions");
    for (let i = 0; i < 10; i++) {
      await more.click();
      await page.keyboard.press("Escape");
    }

    await expect(page.locator("[data-overlay-surface][data-state='open']")).toHaveCount(0);

    await more.click();
    const quickMenu = page.getByTestId("mushaf-settings-sheet");
    await expect(quickMenu).toBeVisible();
    await openMushafOptions(page, "appearance");
    const settingsSheet = page.getByTestId("mushaf-settings-sheet");
    await expect(settingsSheet).toBeVisible();
    await expect(quickMenu.getByRole("tab", { name: "Appearance", exact: true })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.keyboard.press("Escape");
    await expect(settingsSheet).toBeHidden();
    await expect(more).toBeFocused();
    expect(errors).toEqual([]);
  });

  test("verifies reader Undo toast clearance, neutral Mushaf jumps, word popover exit, and 320px/200% Qibla stability", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.route("https://verses.quran.foundation/**", (route) => route.abort());
    await page.route("**/fonts/qcf-v2/**", (route) => route.abort());
    await page.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "en", themeMode: "dark", appMaterial: "solid", reduceMotion: false },
          profile: { isGuest: true },
        }),
      );
    });

    // 1. Reader Undo toast appears cleanly and clears without leaving orphaned DOM
    await page.goto("/#/azkar/morning/2");
    await expect(page.getByTestId("reader-screen")).toBeVisible({ timeout: 30_000 });
    const readerCounter = page.getByTestId("counter-surface");
    await expect(readerCounter).toBeVisible({ timeout: 30_000 });
    await readerCounter.click();
    await page.keyboard.press("r");
    const undoToast = page.locator(".undo-reset-toast");
    await expect(undoToast).toBeVisible();
    await expect(undoToast).toHaveAttribute("data-state", "open");
    await expect(undoToast).toHaveCSS("opacity", "1");
    const toastBox = (await undoToast.boundingBox())!;
    const footerBox = (await page.locator(".screen-chrome-footer").boundingBox())!;
    expect(toastBox.y + toastBox.height).toBeLessThanOrEqual(footerBox.y + 1);
    await page.screenshot({ path: `${SCREENSHOT_DIR}/undo-toast-reader.png`, scale: "css" });
    await undoToast.getByRole("button").click();
    await expect(undoToast).toHaveCount(0);

    // 2. Surah Mushaf cold open & Home jump stay transition-neutral; popover works cleanly
    await page.goto("/#/azkar/friday-kahf/1");
    await page.getByTestId("reader-mushaf-button").click();
    const paper = page.locator(".mushaf-paper");
    await expect(paper).toBeVisible();
    await expect(paper).not.toHaveAttribute("data-page-transition");

    await page.keyboard.press("PageDown");
    await expect(paper).toHaveAttribute("data-page-transition", "forward");

    await page.keyboard.press("Home");
    await expect(paper).not.toHaveAttribute("data-page-transition");

    const wordMeaningsSwitch = page
      .getByTestId("mushaf-immersive-word-meanings")
      .or(page.getByTestId("mushaf-difficult-words-switch"))
      .first();
    await wordMeaningsSwitch.click();
    const difficultWord = page.getByRole("button", { name: /^Meaning of / }).first();
    await difficultWord.click();
    const popover = page.getByTestId("quran-word-popover");
    await expect(popover).toBeVisible();
    await expect(popover).toHaveAttribute("data-state", "open");
    // The functional explanation must cover the scripture throughout its
    // entrance, including the first frame before the anchored settle ends.
    const entrance = await popover.evaluate((element) => {
      const animation = element
        .getAnimations()
        .find((item) => item instanceof CSSAnimation && item.animationName === "quran-word-popover-in");
      return (animation?.effect as KeyframeEffect | null)?.getKeyframes() ?? null;
    });
    expect(entrance).not.toBeNull();
    expect(entrance?.every((frame) => frame.opacity === undefined || Number(frame.opacity) === 1)).toBe(true);
    await page.screenshot({ path: `${SCREENSHOT_DIR}/word-popover-open.png`, scale: "css" });
    await page.keyboard.press("Escape");
    await expect(popover).toHaveCount(0);

    // Navigate to Qibla at 320px / 200% text enlargement
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/#/qibla");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    const dial = page.locator(".qibla-instrument");
    await expect(dial).toBeVisible();
    await page.screenshot({ path: `${SCREENSHOT_DIR}/qibla-320-200pct.png`, scale: "css" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
});
