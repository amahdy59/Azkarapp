import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";
import { prepareListeningPage } from "./helpers/quran-listening";

test.use({ serviceWorkers: "block" });

for (const scenario of [
  { width: 390, height: 844, language: "ar", theme: "light", material: "solid", scale: 1 },
  { width: 320, height: 844, language: "en", theme: "midnight", material: "glass", scale: 2 },
  { width: 834, height: 1112, language: "ar", theme: "dark", material: "solid", scale: 1 },
  { width: 1440, height: 900, language: "en", theme: "light", material: "glass", scale: 1 },
] as const) {
  test(`inline Quran tools and compact protected meaning ${scenario.width} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    await page.addInitScript((scenario) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: scenario.language,
            themeMode: scenario.theme,
            mushafTheme: scenario.theme,
            appMaterial: scenario.material,
            reduceMotion: true,
            mushafLayout: "single",
          },
          profile: { isGuest: true },
        }),
      );
    }, scenario);
    await page.goto("/#/quran/42");
    const paper = page.locator(".mushaf-paper");
    await expect(paper.locator('[data-mushaf-rendering="qcf-v2"]')).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const original = await paper.locator("[data-mushaf-line-content]").allTextContents();
    const normalFont = await paper
      .locator("[data-mushaf-line-content]")
      .first()
      .evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
    expect(original).toHaveLength(15);
    const zoom = page.getByRole("button", { name: t(scenario.language, "quranZoom.open"), exact: true });
    if (scenario.width === 390 || scenario.width === 320) {
      await expect(page.getByTestId("mushaf-corner-bottom-left").getByRole("button")).toHaveCount(2);
      await expect(page.getByTestId("mushaf-focus-toggle")).toHaveCount(0);
      const row = await page.locator(".mushaf-control-band--bottom").evaluate((node) => {
        const bounds = node.getBoundingClientRect();
        const css = getComputedStyle(node);
        const buttons = [...node.querySelectorAll("button")].map((button) => button.getBoundingClientRect());
        const contentHeight = bounds.height - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
        return {
          oneRow: Math.abs(contentHeight - Math.max(...buttons.map((box) => box.height))) <= 1,
          aligned: buttons.every(
            (box) => Math.abs(box.y + box.height / 2 - (buttons[0]!.y + buttons[0]!.height / 2)) <= 1,
          ),
        };
      });
      expect(row).toEqual({ oneRow: true, aligned: true });
    }
    await page.screenshot({ path: info.outputPath("normal-reading.png") });
    const enlarged = page.getByTestId("quran-enlarged-reading");
    await test.step("Check enlargement, scrolling and keyboard focus recovery", async () => {
      await zoom.click();
      await expect(enlarged.getByTestId("quran-enlarged-text")).toHaveAttribute("data-layout-ready", "true");
      await expect(enlarged).toBeFocused();
      await expect(paper.locator('[aria-hidden="true"][inert]')).toHaveCount(1);
      expect(
        await enlarged
          .getByTestId("quran-enlarged-text")
          .evaluate((node) => parseFloat(getComputedStyle(node).fontSize)),
      ).toBeGreaterThan(normalFont * 1.4);
      await page.screenshot({ path: info.outputPath("inline-enlargement.png") });
      await expect(enlarged.locator(".quran-portion-navigation")).toHaveCount(0);
      const initialWords = await enlarged.getByTestId("quran-enlarged-text").textContent();
      await page.keyboard.press("PageDown");
      await expect.poll(() => enlarged.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
      await expect(enlarged.getByTestId("quran-enlarged-text")).toHaveText(initialWords!);
      await expect(page).toHaveURL(/quran\/42$/);
      await page.keyboard.press("Escape");
      await expect(enlarged).toHaveCount(0);
      await expect(zoom).toBeFocused();
      expect(await paper.locator("[data-mushaf-line-content]").allTextContents()).toEqual(original);
    });
    await test.step("Check meaning surface geometry, accessibility and enlarged text", async () => {
      await page.getByTestId("mushaf-difficult-words-switch").click();
      const word = paper.locator('[role="button"][aria-pressed]').first();
      await expect(word).toBeVisible();
      await word.click();
      const gloss = page.getByTestId("quran-word-popover");
      await expect(gloss).toBeVisible();
      const geometry = await gloss.evaluate((node) => {
        const box = node.getBoundingClientRect();
        const css = getComputedStyle(node);
        const close = node.querySelector(".quran-word-popover-close")!.getBoundingClientRect();
        const hit = document.elementFromPoint(close.x + close.width / 2, close.y + close.height / 2);
        return {
          inside: box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight,
          opaque: /^(?:rgb|color)\([^/]+\)$/.test(css.backgroundColor) && Number(css.opacity) === 1,
          noOverflow: node.scrollWidth <= node.clientWidth + 1,
          height: box.height,
          closeHit: node.querySelector(".quran-word-popover-close")!.contains(hit),
          target: close.width >= 44 && close.height >= 44,
        };
      });
      expect(geometry).toMatchObject({ inside: true, opaque: true, noOverflow: true, closeHit: true, target: true });
      if (scenario.scale === 1) expect(geometry.height).toBeLessThanOrEqual(160);
      expect(
        (await new AxeBuilder({ page }).include('[data-testid="quran-word-popover"]').analyze()).violations,
      ).toEqual([]);
      await page.screenshot({ path: info.outputPath("compact-meaning.png") });
      await gloss.getByRole("button", { name: t(scenario.language, "reader.closeWordMeaning") }).click();
      await expect(word).toBeFocused();
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
      }, scenario.scale);
      await word.click();
      await expect(gloss).toBeVisible();
      expect(
        await gloss.evaluate((node) => {
          const box = node.getBoundingClientRect();
          return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight;
        }),
      ).toBe(true);
      if (scenario.scale > 1) {
        const rowClear = await page.locator(".mushaf-control-band--bottom").evaluate((node) => {
          const buttons = [...node.querySelectorAll("button")]
            .map((button) => button.getBoundingClientRect())
            .sort((a, b) => a.left - b.left);
          return {
            clear: buttons.every((box, index) => index === 0 || buttons[index - 1]!.right <= box.left + 1),
            boxes: buttons.map((box) => ({ left: box.left, right: box.right, width: box.width })),
          };
        });
        expect(rowClear.clear, JSON.stringify(rowClear.boxes)).toBe(true);
        await expect
          .poll(() =>
            gloss.evaluate((node) => {
              const close = node.querySelector(".quran-word-popover-close")!;
              const box = close.getBoundingClientRect();
              return (
                node.scrollWidth <= node.clientWidth + 1 &&
                close.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
              );
            }),
          )
          .toBe(true);
        await page.screenshot({ path: info.outputPath("compact-meaning-scaled.png") });
      }
      await page.keyboard.press("Escape");
      await expect(gloss).toHaveCount(0);
      await expect(page).toHaveURL(/quran\/42$/);
    });
  });
}

for (const scenario of [
  { width: 390, height: 844, language: "ar" },
  { width: 1440, height: 900, language: "en" },
] as const) {
  test(`expanded audio transport fits and options stay bounded and reachable ${scenario.width} @cross-browser`, async ({
    page,
  }, info) => {
    await prepareListeningPage(page, scenario.language, {}, scenario);
    await page.goto("/#/quran/1");
    const paper = page.locator(".mushaf-paper");
    await expect(paper.locator("[data-mushaf-page]").first()).toBeVisible();
    await paper.dispatchEvent("wheel", { deltaY: 1 });
    await page.goto("/#/quran/1");
    const normalLine = paper.locator('[data-mushaf-page="1"] [data-mushaf-line-content]').first();
    await expect(normalLine).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      // The page fitter applies the font measurement and then its containment correction on animation frames.
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    });
    const normalFont = await normalLine.evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
    const direct = page.getByTestId("mushaf-rail-listen");
    if (await direct.isVisible()) {
      await direct.click();
    } else {
      await page.getByTestId("mushaf-more-actions").click();
      await page.getByTestId("mushaf-quick-audio").click();
    }
    const player = page.getByRole("region", { name: t(scenario.language, "audioPlayer.region"), exact: true });
    await expect(player).toHaveAttribute("data-variant", "compact");
    const expand = player.getByTestId("reader-audio-expand");
    if (scenario.width === 390) {
      await expect
        .poll(() =>
          expand.evaluate((button) => {
            const box = button.getBoundingClientRect();
            return button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
          }),
        )
        .toBe(true);
    }
    await expand.click();
    await expect(player).toHaveAttribute("data-variant", "expanded");
    await expect(player.getByTestId("audio-options-sidebar")).toHaveCount(0);
    const reading = player.locator(".audio-expanded-reading");
    const audioLine = player.locator('[data-mushaf-page="1"] [data-mushaf-line-content]').first();
    await expect(audioLine).toBeVisible();
    await expect
      .poll(() => audioLine.evaluate((node) => parseFloat(getComputedStyle(node).fontSize)))
      .toBeGreaterThanOrEqual(normalFont * 0.95);
    const rootBounds = (await player.boundingBox())!;
    const readingBounds = (await reading.boundingBox())!;
    expect(
      Math.abs(readingBounds.x + readingBounds.width / 2 - (rootBounds.x + rootBounds.width / 2)),
    ).toBeLessThanOrEqual(1);
    await page.screenshot({ path: info.outputPath("expanded-audio.png") });
    const before = await reading.boundingBox();
    await player.getByRole("button", { name: t(scenario.language, "audioPlayer.options"), exact: true }).click();
    const options = page.getByRole("dialog", { name: t(scenario.language, "audioPlayer.options"), exact: true });
    await expect(options).toBeVisible();
    expect(await reading.boundingBox()).toEqual(before);
    const optionScroll = options.locator(".audio-options-scroll");
    await expect(optionScroll).toHaveCSS("overflow-y", "auto");
    const optionBounds = (await options.boundingBox())!;
    const scrollBounds = (await optionScroll.boundingBox())!;
    expect(scrollBounds.y).toBeGreaterThanOrEqual(optionBounds.y);
    expect(scrollBounds.y + scrollBounds.height).toBeLessThanOrEqual(optionBounds.y + optionBounds.height);
    expect(optionBounds.y).toBeGreaterThanOrEqual(0);
    expect(optionBounds.y + optionBounds.height).toBeLessThanOrEqual(scenario.height);
    expect(
      await player.locator(".audio-expanded-layout").evaluate((node) => node.scrollHeight - node.clientHeight),
    ).toBeLessThanOrEqual(1);
    for (const control of await options
      .getByRole("button")
      .or(options.getByRole("combobox"))
      .or(options.locator("summary"))
      .all()) {
      if (!(await control.isVisible())) continue;
      await control.scrollIntoViewIfNeeded();
      const box = await control.boundingBox();
      if (!box) continue;
      // Normalize transform rounding to 1/1000px while retaining the 44px floor.
      expect(Math.round(box.width * 1000) / 1000).toBeGreaterThanOrEqual(44);
      expect(Math.round(box.height * 1000) / 1000).toBeGreaterThanOrEqual(44);
      expect(box.y).toBeGreaterThanOrEqual(optionBounds.y);
      expect(box.y + box.height).toBeLessThanOrEqual(optionBounds.y + optionBounds.height);
    }
    await page.screenshot({ path: info.outputPath("expanded-audio-options.png") });
    expect((await new AxeBuilder({ page }).include(".floating-audio-player--expanded").analyze()).violations).toEqual(
      [],
    );
    const reciter = options.getByTestId("audio-reciter-select");
    await reciter.scrollIntoViewIfNeeded();
    await reciter.click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(reciter).toBeFocused();
    await expect(options).toBeVisible();
    await page.keyboard.press("Escape");
    await page.screenshot({ path: info.outputPath("expanded-audio.png") });
  });
}

test("opening recitation by keyboard hands focus to the compact player on a phone @cross-browser", async ({ page }) => {
  await prepareListeningPage(page, "ar");
  await page.goto("/#/quran/1");
  const listen = page.getByTestId("mushaf-rail-listen");
  await listen.focus();
  await expect(listen).toBeFocused();
  await listen.press("Enter");
  const expand = page.getByTestId("reader-audio-expand");
  await expect(expand).toBeFocused();
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await expand.press("Enter");
  await expect(page.getByRole("region", { name: t("ar", "audioPlayer.region"), exact: true })).toHaveAttribute(
    "data-variant",
    "expanded",
  );
});
