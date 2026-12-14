import { t } from "../src/app/i18n";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { installStableLayoutAudio } from "./helpers/stable-layout-audio";

const scenarios = [
  { language: "ar", width: 390, height: 844, theme: "light", material: "solid", enlarged: false },
  { language: "en", width: 320, height: 800, theme: "midnight", material: "glass", enlarged: true },
  { language: "ar", width: 1440, height: 900, theme: "dark", material: "glass", enlarged: false },
  { language: "en", width: 768, height: 1024, theme: "light", material: "glass", enlarged: false, fallback: true },
] as const;
async function openListening(page: import("@playwright/test").Page, scenario: (typeof scenarios)[number]) {
  await page.setViewportSize(scenario);
  await installStableLayoutAudio(page);
  await page.addInitScript((scenario) => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (!localStorage.getItem("azkarapp.state.v1"))
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: scenario.language,
            themeMode: scenario.theme,
            appMaterial: scenario.material,
            reduceMotion: true,
            reduceTransparency: "fallback" in scenario && scenario.fallback,
          },
          profile: { isGuest: true },
        }),
      );
  }, scenario);
  await page.goto("/#/azkar/evening/1");
  await expect(page.locator("html")).toHaveClass(new RegExp(`theme-${scenario.theme}`));
  await page.getByTestId("reader-audio-dock-button").click();
  const ar = scenario.language === "ar";
  await page.getByTestId("reader-audio-expand").click();
  if (scenario.enlarged)
    await page.locator("html").evaluate((el) => {
      el.style.fontSize = "32px";
    });
  const queueTrigger = page.getByRole("button", { name: t(scenario.language, "audioPlayer.options"), exact: true });
  return { ar, queueTrigger };
}
for (const scenario of scenarios) {
  test(`listening controls and queue ${scenario.language}-${scenario.width} @cross-browser`, async ({
    page,
  }, testInfo) => {
    const { ar, queueTrigger } = await openListening(page, scenario);
    const paint = await page.locator(".audio-player-surface").evaluate((surface) => {
      const style = getComputedStyle(surface);
      return { image: style.backgroundImage, blur: style.backdropFilter, color: style.backgroundColor };
    });
    expect(paint.image).toBe("none");
    expect(paint.blur).toBe("none");
    expect(paint.color).not.toBe("rgba(0, 0, 0, 0)");
    expect(paint.color).not.toMatch(/rgba\([^)]*,\s*0\.\d+\)/);
    await page.screenshot({ path: testInfo.outputPath("plain-expanded-player.png") });
    await page.getByRole("button", { name: t(scenario.language, "audioPlayer.pause"), exact: true }).click();
    await expect(
      page.getByRole("button", { name: t(scenario.language, "audioPlayer.play"), exact: true }),
    ).toBeVisible();
    await queueTrigger.click();
    const toggle = page.getByRole("switch", { name: ar ? "تشغيل التالي تلقائيًا" : "Auto-play next", exact: true });
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    const continueLabel = toggle.locator(".font-semibold");
    await expect(continueLabel).toBeVisible();
    expect(await continueLabel.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);

    const expectContainedThumb = async () => {
      const geometry = await toggle.evaluate((track) => {
        const outer = track.getBoundingClientRect(),
          thumb = track.querySelector(".settings-toggle-track")!.getBoundingClientRect();
        return {
          fits:
            thumb.left >= outer.left &&
            thumb.right <= outer.right &&
            thumb.top >= outer.top &&
            thumb.bottom <= outer.bottom,
        };
      });
      expect(geometry.fits).toBe(true);
    };
    await expectContainedThumb();

    await toggle.scrollIntoViewIfNeeded();
    const hit = await toggle.evaluate((node) => {
      const bounds = node.getBoundingClientRect();
      return node.contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2));
    });
    expect(hit).toBe(true);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expectContainedThumb();
    const lockControl = page.getByRole("dialog").getByTestId("audio-lock-controls");
    await lockControl.scrollIntoViewIfNeeded();
    const bounds = await toggle.boundingBox();
    const lock = await lockControl.boundingBox();
    expect(bounds!.height).toBeGreaterThanOrEqual(44);
    expect(
      bounds!.x + bounds!.width <= lock!.x + 1 ||
        lock!.x + lock!.width <= bounds!.x + 1 ||
        bounds!.y + bounds!.height <= lock!.y + 1 ||
        lock!.y + lock!.height <= bounds!.y + 1,
      JSON.stringify({ toggle: bounds, lock }),
    ).toBe(true);
    await page.getByRole("tab", { name: t(scenario.language, "listening.queueShort"), exact: true }).click();
    const queue = page.getByTestId("audio-queue-sheet");
    const panel = page.getByRole("dialog", { name: t(scenario.language, "audioPlayer.options"), exact: true });
    await expect(panel).toHaveCSS("background-color", /^rgb\(/);
    await expect(panel).toHaveAttribute("data-dropdown-surface", "");
    // Popover.Anchor uses the full trigger, including its 44px hit target.
    const anchor = (await queueTrigger.boundingBox())!;
    const popup = (await panel.boundingBox())!;
    expect(popup.x).toBeGreaterThanOrEqual(7);
    expect(popup.x + popup.width).toBeLessThanOrEqual(scenario.width - 7);
    expect(popup.y).toBeGreaterThanOrEqual(7);
    expect(popup.y + popup.height).toBeLessThanOrEqual(scenario.height - 7);
    const side = await panel.getAttribute("data-side");
    expect(["top", "bottom"]).toContain(side);
    const gap = side === "top" ? anchor.y - popup.y - popup.height : popup.y - anchor.y - anchor.height;
    expect(gap).toBeGreaterThanOrEqual(7);
    expect(gap).toBeLessThanOrEqual(9);
    await page.screenshot({ path: testInfo.outputPath("queue-anchored.png"), scale: "css" });
    const current = queue.locator('[aria-current="true"]');
    const currentSize = (await current.boundingBox())!;
    const listSize = (await queue.boundingBox())!;
    expect(listSize.height).toBeGreaterThanOrEqual(44);
    if (currentSize.height <= listSize.height) await expect(current).toBeInViewport({ ratio: 1 });
    else {
      // A fully reflowed title may exceed the scrollport at 200% text.
      // Prove both its beginning and final current-track label are reachable.
      const titleStart = current.locator("span").nth(1);
      await titleStart.evaluate((node) => {
        const range = document.createRange();
        range.setStart(node.firstChild!, 0);
        range.setEnd(node.firstChild!, 1);
        const list = node.closest("ol")!;
        list.scrollTop += range.getBoundingClientRect().top - list.getBoundingClientRect().top;
      });
      expect(
        await titleStart.evaluate((node) => {
          const range = document.createRange();
          range.setStart(node.firstChild!, 0);
          range.setEnd(node.firstChild!, 1);
          const ink = range.getBoundingClientRect(),
            list = node.closest("ol")!.getBoundingClientRect();
          return ink.top >= list.top - 1 && ink.bottom <= list.bottom + 1;
        }),
      ).toBe(true);
      const marker = current.locator(".text-xs");
      await marker.scrollIntoViewIfNeeded();
      await expect(marker).toBeInViewport({ ratio: 1 });
    }
    const scan = await new AxeBuilder({ page })
      .include('[data-testid="audio-queue-sheet"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(scan.violations).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath("queue.png"), scale: "css" });
    await queue
      .getByRole("button")
      .filter({ hasText: ar ? /٢/ : /^2/ })
      .first()
      .click();
    await expect(queue).toBeHidden();
    await expect(queueTrigger).toBeFocused();
    await expect(
      page.getByRole("button", { name: t(scenario.language, "audioPlayer.play"), exact: true }),
    ).toBeVisible();
    await queueTrigger.click();
    await expect(queue).toBeVisible();
    await expect(queue.locator('[aria-current="true"]')).toContainText(ar ? "٢" : "2");
    await expect
      .poll(() => page.getByRole("dialog").evaluate((node) => node.contains(document.activeElement)))
      .toBe(true);
    await page.keyboard.press("Escape");
    await expect(queue).toBeHidden();
    await expect(queueTrigger).toBeFocused();
  });
  test(`sleep timer and saved listening position ${scenario.language}-${scenario.width} @cross-browser`, async ({
    page,
  }, testInfo) => {
    const { ar } = await openListening(page, scenario);
    await page.getByRole("button", { name: t(scenario.language, "audioPlayer.pause"), exact: true }).click();
    await page.getByRole("button", { name: ar ? "خيارات الصوت" : "Audio options", exact: true }).click();
    await page.getByRole("tab", { name: t(scenario.language, "audioPlayer.playbackTab"), exact: true }).click();
    const sleep = page
      .getByRole("tabpanel")
      .getByRole("combobox", { name: ar ? "مؤقت النوم" : "Sleep timer", exact: true });
    await sleep.click();
    await page.getByRole("option", { name: ar ? "بعد ١٥ دقيقة" : "After 15 minutes", exact: true }).click();
    await expect(sleep).toContainText(ar ? "يتوقف مؤقتًا عند" : "Pauses at");
    await page.keyboard.press("Escape");
    await page.screenshot({ path: testInfo.outputPath("footer.png"), scale: "css" });
    // A real controller checkpoint, from a manually moved media clock.
    const seek = page.getByRole("slider", { name: ar ? "تقديم أو تأخير الصوت" : "Seek audio" });
    await seek.focus();
    await page.keyboard.press("ArrowUp");
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await expect
      .poll(() =>
        page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.listening-bookmark.v1") ?? "null")?.seconds),
      )
      .toBeGreaterThan(0);
    const checkpoint = await page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.listening-bookmark.v1")!));
    await page.goto("/#/settings/audio");
    await page.reload();
    const resume = page.getByRole("button", {
      name: ar ? "استئناف آخر جلسة استماع" : "Resume last listening session",
      exact: true,
    });
    await expect(resume).toBeVisible();
    await resume.click();
    await expect(
      page.getByRole("status").filter({ hasText: ar ? "تمت استعادة" : "Listening position restored" }),
    ).toBeVisible();
    await expect
      .poll(() =>
        page
          .getByRole("slider", { name: ar ? "تقديم أو تأخير الصوت" : "Seek audio" })
          .inputValue()
          .then((value) => Number(value)),
      )
      .toBeCloseTo(checkpoint.seconds, 0);
    await expect(
      page.getByRole("button", { name: t(scenario.language, "audioPlayer.play"), exact: true }),
    ).toBeVisible();
  });
}
