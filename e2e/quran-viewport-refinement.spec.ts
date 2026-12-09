import { openMushafOptions } from "./helpers/mushaf-options";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { t } from "../src/app/i18n";
import { listeningCases, openListeningPage } from "./helpers/quran-listening";
import { revealAudioReadingOptions } from "./helpers/audio-reading-options";

for (const language of ["ar", "en"] as const) {
  test(`tablet page arrows stay Next left and Previous right ${language} @cross-browser`, async ({ page }, info) => {
    await page.setViewportSize({ width: 834, height: 1112 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, reduceMotion: true },
          profile: { isGuest: true },
          mushafLayout: "single",
        }),
      );
    }, language);
    await page.goto("/#/quran/42");
    const previous = page.getByTestId("mushaf-tablet-previous");
    const next = page.getByTestId("mushaf-tablet-next");
    await expect(previous).toBeVisible();
    await expect(next).toBeVisible();
    await expect(previous.locator("svg path")).toHaveAttribute("d", "m9 18 6-6-6-6");
    await expect(next.locator("svg path")).toHaveAttribute("d", "m15 18-6-6 6-6");
    expect((await next.boundingBox())!.x).toBeLessThan((await previous.boundingBox())!.x);
    await next.click();
    await expect(page.locator('[data-mushaf-page="43"]')).toBeVisible();
    await previous.click();
    await expect(page.locator('[data-mushaf-page="42"]')).toBeVisible();
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath(`tablet-arrows-${language}.png`) });
  });

  test(`ordinary desktop Quran tools fit without nested scrolling ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            themeMode: "midnight",
            appMaterial: "glass",
            mushafLayout: "single",
            reduceMotion: true,
          },
          profile: { isGuest: true },
        }),
      );
    }, language);
    await page.goto("/#/quran/42");
    const rail = page.getByTestId("mushaf-tool-rail");
    await expect(rail).toBeVisible();
    expect(await rail.evaluate((node) => node.scrollHeight <= node.clientHeight + 1)).toBe(true);
    await page.getByTestId("mushaf-settings-trigger").click();
    const sheet = page.getByTestId("mushaf-settings-sheet");
    await expect(sheet).toBeVisible();
    const touch = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
    await expect(sheet.getByText(t(language, "mushaf.gestureGuide"), { exact: true })).toHaveCount(touch ? 1 : 0);
    await expect(sheet.getByText(t(language, "mushaf.keyboardTitle"), { exact: true })).toHaveCount(touch ? 0 : 1);
    expect(
      await sheet.locator(".mushaf-settings-body").evaluate((node) => node.scrollHeight <= node.clientHeight + 1),
    ).toBe(true);
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath(`desktop-${language}-settings.png`) });
    await page.keyboard.press("Escape");
    await page.getByTestId("mushaf-difficult-words-switch").click();
    await page.locator('.mushaf-paper [role="button"][aria-pressed]').first().click();
    const gloss = page.getByTestId("quran-word-popover");
    await expect(gloss).toBeVisible();
    await expect(gloss).toHaveAttribute("data-scrollable", "false");
    await expect(gloss.locator(".quran-word-popover-content")).toHaveCSS("overflow-y", "visible");
    if (info.project.name === "desktop-chromium") {
      await page.screenshot({ path: info.outputPath(`desktop-${language}-meaning.png`) });
      await gloss.screenshot({ path: info.outputPath(`meaning-detail-${language}.png`) });
    }
  });
}

for (const { width, language } of [
  { width: 390, language: "ar" },
  { width: 1440, language: "ar" },
  { width: 390, language: "en" },
  { width: 1440, language: "en" },
] as const) {
  test(`expanded Quran listening fits one page and one controller at ${width}/${language} @cross-browser`, async ({
    page,
  }, info) => {
    const player = await openListeningPage(
      page,
      listeningCases[0],
      language,
      { themeMode: "midnight", appMaterial: "glass" },
      { width, height: 900 },
    );
    await expect(player.locator(".audio-listening-page")).toBeVisible();
    await expect(player.locator(".audio-listening-page-navigation")).toHaveCount(0);
    await expect(player.locator(".mushaf-page-furniture--foot")).toHaveCount(0);
    const readingFit = await player.locator(".audio-expanded-text").evaluate((viewport) => {
      const paper = viewport.querySelector(".audio-listening-page")!.getBoundingClientRect();
      return {
        viewport: viewport.clientHeight,
        selector: viewport.querySelector(".audio-listening-view-selector")?.getBoundingClientRect().height ?? 0,
        paper: paper.height,
        slots: viewport.querySelectorAll("[data-mushaf-slot]").length,
      };
    });
    expect(readingFit.paper).toBeGreaterThanOrEqual(readingFit.viewport - readingFit.selector - 12);
    await expect(player.locator(".audio-expanded-transport > button")).toHaveCount(3);
    await expect(
      player.getByRole("button", { name: t(language, "audioPlayer.previousSurah"), exact: true }),
    ).toHaveCount(0);
    await expect(player.getByRole("button", { name: t(language, "audioPlayer.nextSurah"), exact: true })).toHaveCount(
      0,
    );
    const headerFit = await player.locator(".audio-expanded-header").evaluate((header) => {
      const bounds = header.getBoundingClientRect();
      const names = header.querySelector(".audio-expanded-identity")!.getBoundingClientRect();
      const stop = header.querySelector(".audio-header-stop")!.getBoundingClientRect();
      return { height: bounds.height, sameRow: Math.abs(names.top - stop.top) < 12 };
    });
    expect(headerFit.sameRow).toBe(true);
    expect(headerFit.height).toBeLessThanOrEqual(76);
    await expect
      .poll(
        () =>
          player.evaluate((node) => {
            const buttons = [...node.querySelectorAll(".audio-expanded-transport > button")]
              .map((button) => button.getBoundingClientRect())
              .sort((a, b) => a.x - b.x);
            const play = node.querySelector(".audio-primary-play")!.getBoundingClientRect();
            const bar = node.querySelector(".audio-seek-control")!.getBoundingClientRect();
            const middle = play.x + play.width / 2;
            return Math.max(
              Math.abs(middle - bar.x - bar.width / 2),
              Math.abs(play.left - buttons[0]!.right - (buttons[2]!.left - play.right)),
              Math.abs(buttons[0]!.width - buttons[2]!.width),
              Math.abs(buttons[0]!.height - buttons[2]!.height),
            );
          }),
        { message: "Play and seek track share a center; rewind/forward have equal size and spacing" },
      )
      .toBeLessThanOrEqual(1);

    if (language === "en") {
      const meaning = player.getByTestId("quran-page-translation");
      if (width === 390) {
        const quran = player.getByRole("radio", { name: "Arabic", exact: true });
        const translation = player.getByRole("radio", { name: "English", exact: true });
        await expect(quran).toBeChecked();
        await expect(meaning).toBeHidden();
        const playback = () =>
          page.evaluate(() => {
            const state = window as unknown as { __listeningAudio: HTMLAudioElement; __listeningAudioCount: number };
            return [state.__listeningAudio.currentTime, state.__listeningAudioCount];
          });
        const before = await playback();
        await quran.focus();
        await quran.press("ArrowRight");
        await expect(translation).toBeChecked();
        await expect(meaning).toBeVisible();
        await expect(player.locator(".audio-listening-arabic")).toBeHidden();
        expect(await playback()).toEqual(before);
        for (const selector of [".audio-expanded-layout", ".audio-expanded-text"])
          expect(
            await player.locator(selector).evaluate((node) => node.scrollHeight - node.clientHeight),
          ).toBeLessThanOrEqual(1);
        if (info.project.name === "desktop-chromium")
          await page.screenshot({ path: info.outputPath("phone-translation-selected.png") });
        await quran.click();
        await expect(quran).toBeChecked();
        await expect(meaning).toBeHidden();
        await expect(player.locator(".audio-listening-page")).toBeVisible();
      } else await expect(meaning).toHaveAttribute("open");
    }
    await page.evaluate(() => document.fonts.ready);
    await test.info().attach("player-geometry.json", {
      contentType: "application/json",
      body: JSON.stringify(
        await player.evaluate((node) =>
          [
            ...node.querySelectorAll(
              ".audio-expanded-layout, .audio-expanded-header, .audio-expanded-text, .audio-listening-page, .audio-paged-reading",
            ),
          ].map((el) => ({
            class: el.className,
            scroll: el.scrollHeight,
            client: el.clientHeight,
            height: el.getBoundingClientRect().height,
            children: [...el.children].map((child) => ({
              class: child.className,
              height: child.getBoundingClientRect().height,
            })),
          })),
        ),
      ),
    });

    for (const selector of [".audio-expanded-layout", ".audio-expanded-header", ".audio-expanded-text"]) {
      await expect
        .poll(() => player.locator(selector).evaluate((node) => node.scrollHeight - node.clientHeight), {
          message: selector,
        })
        .toBeLessThanOrEqual(1);
    }
    await expect(player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true })).toHaveCount(1);
    await expect(player.getByRole("button", { name: t(language, "audioPlayer.pause"), exact: true })).toHaveCount(1);
    expect(
      await page
        .locator("[data-audio-covered] button")
        .evaluateAll((nodes) => nodes.every((node) => Boolean(node.closest("[inert]")))),
    ).toBe(true);
    expect(
      await player.locator(".audio-seek-row").evaluate((node) => {
        const spans = [...node.children].filter((child) => child.tagName === "SPAN");
        const control = node.querySelector(".audio-seek-control")!.getBoundingClientRect();
        return (
          spans.length === 2 &&
          control.width >= 120 &&
          spans.every((child) => {
            const box = child.getBoundingClientRect();
            return (
              !child.classList.contains("sr-only") &&
              box.width > 0 &&
              box.height > 0 &&
              (box.right <= control.left + 1 || box.left >= control.right - 1 || box.top >= control.bottom - 8)
            );
          })
        );
      }),
    ).toBe(true);
    await expect(player.locator(".audio-seek-row .audio-listening-page-navigation")).toHaveCount(0);
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath(`player-${width}-${language}.png`) });
    await player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true }).click();
    await revealAudioReadingOptions(page);
    const picker = page.getByRole("combobox", { name: t(language, "quranListening.browsePage"), exact: true });
    await expect(picker).toBeVisible();
    const pageChoices = await picker.locator("option").count();
    expect(pageChoices).toBeGreaterThan(1);
    await picker.selectOption("1");
    await expect(picker).toHaveValue("1");
    await picker.selectOption("0");
    await page.keyboard.press("Escape");
    await expect(player).toHaveAttribute("data-variant", "expanded");
  });
}

test("mobile translation choice reflows at 320px and 200% text @cross-browser", async ({ page }, info) => {
  const player = await openListeningPage(
    page,
    listeningCases[0],
    "en",
    { themeMode: "midnight" },
    { width: 320, height: 844 },
  );
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  const translation = player.getByRole("radio", { name: "English", exact: true });
  await translation.click();
  await expect(translation).toBeChecked();
  await expect(player.getByRole("region", { name: "English translation", exact: true })).toBeVisible();
  for (const selector of [".audio-expanded-layout", ".audio-expanded-text"]) {
    const metrics = await player.locator(selector).evaluate((node) => ({
      class: node.className,
      height: node.clientHeight,
      scroll: node.scrollHeight,
      children: [...node.children].map((child) => ({
        class: child.className,
        height: child.getBoundingClientRect().height,
      })),
      canvas: node.querySelector(".audio-paged-reading")?.getBoundingClientRect().height,
      selectorHeight: node.querySelector(".audio-listening-view-selector")?.getBoundingClientRect().height,
      reserved: node.querySelector(".audio-paged-reading")?.getAttribute("style"),
    }));
    await expect
      .poll(() => player.locator(selector).evaluate((node) => node.scrollHeight - node.clientHeight), {
        message: JSON.stringify(metrics),
      })
      .toBeLessThanOrEqual(1);
  }
  for (const radio of await player.getByRole("radio").all()) {
    const metrics = await radio.evaluate((node) => ({
      width: node.clientWidth,
      height: node.clientHeight,
      scroll: node.scrollWidth,
    }));
    expect(metrics.height).toBeGreaterThanOrEqual(44);
    expect(metrics.scroll).toBeLessThanOrEqual(metrics.width + 1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).include('[data-compact-translation="true"]').analyze()).violations).toEqual(
    [],
  );
  if (info.project.name === "desktop-chromium")
    await page.screenshot({ path: info.outputPath("phone-translation-320-200.png") });
});

test.describe("touch reading guidance", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("shows touch guidance without keyboard instructions", async ({ page }, info) => {
    await page.addInitScript(() => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language: "ar", reduceMotion: true }, profile: { isGuest: true } }),
      );
    });
    await page.goto("/#/quran/42");
    await page.getByTestId("mushaf-more-actions").click();
    await openMushafOptions(page, "help");
    const sheet = page.getByTestId("mushaf-settings-sheet");
    await expect(sheet.getByText(t("ar", "mushaf.gestureGuide"), { exact: true })).toBeVisible();
    await expect(sheet.getByText(t("ar", "mushaf.keyboardTitle"), { exact: true })).toHaveCount(0);
    await page.screenshot({ path: info.outputPath("phone-settings.png") });
  });
});
