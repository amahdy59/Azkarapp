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
    const sheet = await openMushafOptions(page, "help");
    await expect(sheet).toBeVisible();
    const touch = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
    await expect(sheet.getByText(t(language, "mushaf.gestureGuide"), { exact: true })).toHaveCount(1);
    await expect(sheet.getByText(t(language, "mushaf.keyboardTitle"), { exact: true })).toHaveCount(touch ? 0 : 1);
    expect(
      await sheet.locator(".mushaf-options-body").evaluate((node) => node.scrollHeight <= node.clientHeight + 1),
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
        paper: paper.height,
        slots: viewport.querySelectorAll("[data-mushaf-slot]").length,
      };
    });
    expect(readingFit.paper).toBeGreaterThanOrEqual(readingFit.viewport - 12);
    await expect(player.locator(".audio-expanded-transport > button")).toHaveCount(5);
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
      return {
        height: bounds.height,
        sameRow: Math.abs((names.top + names.bottom - stop.top - stop.bottom) / 2) < 1,
      };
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
            const dock = node.querySelector(".audio-reference-dock")!.getBoundingClientRect();
            const middle = play.x + play.width / 2;
            return Math.max(
              Math.abs(middle - dock.x - dock.width / 2),
              Math.abs(play.left - buttons[1]!.right - (buttons[3]!.left - play.right)),
              Math.abs(buttons[1]!.width - buttons[3]!.width),
              Math.abs(buttons[1]!.height - buttons[3]!.height),
            );
          }),
        { message: "Play is centered in the dock; rewind/forward have equal size and spacing" },
      )
      .toBeLessThanOrEqual(1);

    if (language === "en") {
      const meaning = player.getByTestId("quran-page-translation");
      if (width === 390) {
        await player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true }).click();
        const view = page.getByRole("button", { name: "Reading view", exact: true });
        await expect(view).toBeVisible();
        await expect(meaning).toBeHidden();
        const playback = () =>
          page.evaluate(() => {
            const state = window as unknown as { __listeningAudio: HTMLAudioElement; __listeningAudioCount: number };
            const { src, currentTime, paused } = state.__listeningAudio;
            return { src, currentTime, paused, instances: state.__listeningAudioCount };
          });
        const before = await playback();
        expect(before.src).toBeTruthy();
        expect(before.paused).toBe(false);
        await view.click();
        await page.getByRole("menuitemradio", { name: "English translation" }).click();
        await expect(meaning).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("lang", "en");
        await expect(player.locator(".audio-listening-arabic")).toBeHidden();
        expect(await playback()).toEqual(before);
        for (const selector of [".audio-expanded-layout", ".audio-expanded-text"])
          expect(
            await player.locator(selector).evaluate((node) => node.scrollHeight - node.clientHeight),
          ).toBeLessThanOrEqual(1);
        if (info.project.name === "desktop-chromium")
          await page.screenshot({ path: info.outputPath("phone-translation-selected.png") });
        await view.click();
        await page.getByRole("menuitemradio", { name: "Arabic Qur’an" }).click();
        await expect(meaning).toBeHidden();
        await expect(player.locator(".audio-listening-page")).toBeVisible();
        expect(await playback()).toEqual(before);
        await page.keyboard.press("Escape");
      } else {
        await expect(meaning).toHaveAttribute("open");
        await expect(player.getByRole("button", { name: "Reading view" })).toHaveCount(0);
      }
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
    await picker.press("Enter");
    const options = page.getByRole("listbox").getByRole("option");
    const pageChoices = await options.count();
    expect(pageChoices).toBeGreaterThan(1);
    const secondPage = await options.nth(1).innerText();
    await options.nth(1).press("Enter");
    await expect(picker).toContainText(secondPage);
    await picker.press("Enter");
    await options.first().press("Enter");
    await page.keyboard.press("Escape");
    await expect(player).toHaveAttribute("data-variant", "expanded");
  });
}

test("mobile Reading view opens from Options and supports keyboard selection @cross-browser", async ({
  page,
}, info) => {
  const player = await openListeningPage(
    page,
    listeningCases[0],
    "en",
    { themeMode: "midnight" },
    { width: 390, height: 844 },
  );
  await player.getByRole("button", { name: t("en", "audioPlayer.options"), exact: true }).click();
  const view = page.getByRole("button", { name: "Reading view", exact: true });
  const bounds = (await view.boundingBox())!;
  expect(Math.round(bounds.height * 1000) / 1000).toBeGreaterThanOrEqual(44);
  expect(Math.round(bounds.width * 1000) / 1000).toBeGreaterThanOrEqual(44);

  await view.press("Enter");
  const menu = page.getByRole("menu", { name: "Reading view" });
  await expect(menu).toHaveAttribute("data-dropdown-surface", "");
  const arabic = menu.getByRole("menuitemradio", { name: "Arabic Qur’an" });
  const english = menu.getByRole("menuitemradio", { name: "English translation" });
  await expect(arabic).toBeChecked();
  for (const item of [arabic, english]) {
    const box = (await item.boundingBox())!;
    expect(Math.round(box.width * 1000) / 1000).toBeGreaterThanOrEqual(44);
    expect(Math.round(box.height * 1000) / 1000).toBeGreaterThanOrEqual(44);
    expect(
      await item.evaluate((node) => {
        const r = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }),
    ).toBe(true);
  }
  await page.screenshot({ path: info.outputPath("reading-view-menu.png") });
  await page.keyboard.press("End");
  await expect(english).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(menu).toBeHidden();
  await expect(view).toBeFocused();
  await expect(player.getByRole("region", { name: "English translation", exact: true })).toBeVisible();
  await view.press("Enter");
  await expect(english).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(view).toBeFocused();
  await view.click();
  await arabic.click();
  await expect(player.locator(".audio-listening-page")).toBeVisible();
  await page.screenshot({ path: info.outputPath("phone-reading-view.png") });
});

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
  const actions = player.locator(".audio-expanded-header button:visible");
  await expect(actions).toHaveCount(4);
  const centers = await actions.evaluateAll((buttons) =>
    buttons.map((button) => {
      const bounds = button.getBoundingClientRect();
      return bounds.top + bounds.height / 2;
    }),
  );
  expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1);
  await player.getByRole("button", { name: t("en", "audioPlayer.options"), exact: true }).click();
  const view = page.getByRole("button", { name: "Reading view", exact: true });
  await view.click();
  const menu = page.getByRole("menu", { name: "Reading view" });
  const box = (await menu.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect((await new AxeBuilder({ page }).include("[data-dropdown-surface]").analyze()).violations).toEqual([]);
  await menu.getByRole("menuitemradio", { name: "English translation" }).click();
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
      reserved: node.querySelector(".audio-paged-reading")?.getAttribute("style"),
    }));
    await expect
      .poll(() => player.locator(selector).evaluate((node) => node.scrollHeight - node.clientHeight), {
        message: JSON.stringify(metrics),
      })
      .toBeLessThanOrEqual(1);
  }
  for (const action of await player.locator(".audio-expanded-header").getByRole("button").all()) {
    const metrics = await action.evaluate((node) => ({
      width: node.clientWidth,
      height: node.getBoundingClientRect().height,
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
