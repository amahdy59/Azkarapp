import { openMushafOptions, openMushafResource } from "./helpers/mushaf-options";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { getAzkarForMode } from "../src/app/content/azkar";
import { FRIDAY_KAHF } from "../src/app/content/fridayKahf";
import { t } from "../src/app/i18n";
import { listeningCases, listeningTiming, openListeningPage } from "./helpers/quran-listening";
import { revealAudioReadingOptions } from "./helpers/audio-reading-options";

test("Main Mushaf follows audio beside readable English and yields to manual browsing @cross-browser", async ({
  page,
}, testInfo) => {
  const player = await openListeningPage(page, listeningCases[0], "en", { mushafLayout: "spread" });
  const verifyFollowing = async (enabled: boolean, toggle = false) => {
    const options = await openMushafOptions(page);
    const control = options.getByRole("switch", { name: t("en", "quranListening.follow"), exact: true });
    if (toggle) await control.click();
    await expect(control).toHaveAttribute("aria-checked", String(enabled));
    await page.keyboard.press("Escape");
  };
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByTestId("reader-sidebar-toggle")).toHaveAttribute("aria-expanded", "false");
  const annotation = listeningTiming(listeningCases[0]);
  const playVerse = async (key: string) => {
    const verse = annotation.verses.find((verse) => verse.verseKey === key)!;
    await page.evaluate(
      (seconds) => {
        const audio = (window as unknown as { __listeningAudio: HTMLAudioElement }).__listeningAudio;
        audio.currentTime = seconds;
        audio.dispatchEvent(new Event("timeupdate"));
      },
      (verse.startMs + 10) / 1000,
    );
  };
  await playVerse("2:6");
  await page.evaluate(() => {
    window.location.hash = "/quran/3";
  });
  await expect(page.locator('.mushaf-paper [data-mushaf-page="3"]')).toBeVisible();
  await openMushafResource(page, "translation");
  await expect(page.getByTestId("mushaf-settings-sheet")).toBeHidden();
  const meaning = page.locator(".quran-page-meaning");
  await expect(meaning.locator('[aria-current="true"]')).toHaveAttribute("data-translation-verse", "2:6");
  await expect(page.locator('.mushaf-paper [data-playback-verse="2:6"]').first()).toBeVisible();
  const layoutCheck = await meaning.evaluate((element) => {
    const text = element.querySelector(".quran-meaning-text")!;
    const arabicFrame = element.closest(".mushaf-paper")!.querySelector(".mushaf-page-frame")!.getBoundingClientRect();
    const facingFrame = element.closest(".mushaf-page-frame")!.getBoundingClientRect();
    return {
      boundsRight: facingFrame.right,
      arabicLeft: arabicFrame.left,
      beside: facingFrame.right <= arabicFrame.left,
      boundsTop: facingFrame.top,
      arabicTop: arabicFrame.top,
      diffTop: Math.abs(facingFrame.top - arabicFrame.top),
      fontSize: parseFloat(getComputedStyle(text).fontSize),
    };
  });
  expect(layoutCheck.beside).toBe(true);
  expect(layoutCheck.diffTop).toBeLessThanOrEqual(1);
  expect(layoutCheck.fontSize).toBeGreaterThanOrEqual(14);
  const verseGeometry = await meaning.locator('[aria-current="true"]').evaluate((verse) => {
    const marker = verse.querySelector(".tafsir-page-reference")!.getBoundingClientRect();
    const bounds = verse.getBoundingClientRect();
    const pane = getComputedStyle(verse.closest(".quran-meaning-text")!);
    const style = getComputedStyle(verse);
    return {
      absolute: getComputedStyle(verse.querySelector(".tafsir-page-reference")!).position,
      paragraphLeft: parseFloat(style.paddingLeft),
      paragraphRight: parseFloat(style.paddingRight),
      paddingDifference: parseFloat(style.paddingBottom) - parseFloat(style.paddingTop),
      right: bounds.right - marker.right,
      leftPadding: parseFloat(pane.paddingLeft),
      rightPadding: parseFloat(pane.paddingRight),
    };
  });
  expect(verseGeometry.absolute).toBe("static");
  expect(verseGeometry.paragraphLeft).toBe(verseGeometry.paragraphRight);
  expect(verseGeometry.paragraphLeft).toBe(8);
  expect(verseGeometry.paddingDifference).toBe(2);
  const reference = meaning.locator('[aria-current="true"] .tafsir-page-reference');
  await expect(reference).toHaveText("6");
  await expect(reference).toHaveAccessibleName("Select ayah 2:6");
  await expect(reference).toHaveAttribute("aria-pressed", "true");
  expect(verseGeometry.leftPadding).toBeGreaterThanOrEqual(12);
  expect(verseGeometry.rightPadding).toBeGreaterThanOrEqual(12);
  await expect(page.locator("[data-playback-line]")).toHaveCount(0);
  const marker = page.locator('.mushaf-paper [data-current-ayah-marker="true"]').first();
  await expect(marker).toBeVisible();
  await expect(marker).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await playVerse("2:16");
  await expect(meaning.locator('[aria-current="true"]')).toHaveAttribute("data-translation-verse", "2:16");
  await page.getByTestId("mushaf-rail-next").click();
  await verifyFollowing(false);
  await playVerse("2:7");
  await expect(page.locator('.mushaf-paper [data-mushaf-page="4"]')).toBeVisible();
  await verifyFollowing(true, true);
  await expect(page.locator('.mushaf-paper [data-mushaf-page="3"]')).toBeVisible();
  await playVerse("2:25");
  await expect(page.locator('.mushaf-paper [data-mushaf-page="5"]')).toBeVisible();
  await expect(meaning.locator('[aria-current="true"]')).toHaveAttribute("data-translation-verse", "2:25");
  await meaning.locator(".quran-meaning-text").click();
  await page.screenshot({ path: testInfo.outputPath("meaning-pointer.png") });
  await verifyFollowing(false);
  await verifyFollowing(true, true);
  await expect(player).toHaveAttribute("data-variant", "compact");
  const paperHeight = await meaning.evaluate(
    (element) => element.closest(".mushaf-paper")!.getBoundingClientRect().height,
  );
  await page.screenshot({ path: testInfo.outputPath("mushaf-overlay-visible.png") });
  await player.getByRole("button", { name: t("en", "audioPlayer.hidePlayer"), exact: true }).click();
  const show = player.getByRole("button", { name: t("en", "audioPlayer.showPlayer"), exact: true });
  await expect(show).toBeFocused();
  await expect(player.getByRole("slider")).toHaveCount(0);
  expect(
    await meaning.evaluate((element) => element.closest(".mushaf-paper")!.getBoundingClientRect().height),
  ).toBeCloseTo(paperHeight, 0);
  await page.screenshot({ path: testInfo.outputPath("mushaf-overlay-hidden.png") });
  await show.click();
  await expect(player.getByRole("button", { name: t("en", "audioPlayer.hidePlayer"), exact: true })).toBeFocused();
  await expect(player.getByRole("slider")).toBeVisible();
  expect(
    await meaning.evaluate((element) => element.closest(".mushaf-paper")!.getBoundingClientRect().height),
  ).toBeCloseTo(paperHeight, 0);
  expect(
    await page.evaluate(() => (window as unknown as { __listeningAudioCount: number }).__listeningAudioCount),
  ).toBe(1);
  await page.screenshot({ path: testInfo.outputPath("main-mushaf-synchronized.png") });
  expect((await new AxeBuilder({ page }).include(".mushaf-paper").analyze()).violations).toEqual([]);
});

for (const item of listeningCases) {
  test(`Paired translation ${item.id} follows hidden audio and reflows @cross-browser`, async ({ page }, testInfo) => {
    const player = await openListeningPage(page, item, "en");
    const passage = (pageNumber: number) => player.locator(`[data-mushaf-page="${pageNumber}"]`);
    await expect(passage(item.first)).toBeVisible();
    await page.setViewportSize({ width: 1440, height: 1100 });
    await expect(page.getByTestId("reader-sidebar-toggle")).toHaveAttribute("aria-expanded", "false");
    if ((await player.getAttribute("data-variant")) === "compact") {
      await player.getByTestId("reader-audio-expand").click();
    }
    const translation = player.getByTestId("quran-page-translation");
    await expect(translation).toHaveAttribute("open", "");
    const layout = await player.evaluate((element) => {
      // A paged passage now has an enlargement action before its printed page.
      // Compare the actual reading surfaces, rather than that control's wrapper.
      const paper = element.querySelector(".audio-listening-page")!.getBoundingClientRect();
      const translation = element.querySelector(".audio-listening-translation")!.getBoundingClientRect();
      const text = element.querySelector(".audio-listening-translation-text")!.getBoundingClientRect();
      return {
        beside: translation.right <= paper.left,
        topGap: Math.abs(translation.top - paper.top),
        width: text.width,
      };
    });
    expect(layout.beside).toBe(true);
    expect(layout.topGap).toBeLessThanOrEqual(1);
    expect(layout.width).toBeLessThan(650);
    const annotation = listeningTiming(item);
    const zikr =
      item.id === "friday-kahf"
        ? FRIDAY_KAHF[0]!
        : getAzkarForMode(item.category, "complete").find((zikr) => zikr.id === item.id)!;
    const lastVerse = annotation.verses
      .filter((verse) => Number(verse.verseKey.split(":")[1]) <= zikr.mushafPages![0]!.endAyah && verse.words?.length)
      .at(-1)!;
    await page.evaluate(
      (time) => {
        Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
        document.dispatchEvent(new Event("visibilitychange"));
        const audio = (window as unknown as { __listeningAudio: HTMLAudioElement }).__listeningAudio;
        audio.currentTime = time;
        audio.dispatchEvent(new Event("timeupdate"));
      },
      (lastVerse.words!.at(-1)!.startMs + 1) / 1000,
    );
    await expect(translation.locator('[aria-current="true"]')).toHaveAttribute(
      "data-translation-verse",
      lastVerse.verseKey,
    );
    const meaningInView = () =>
      translation.locator('[aria-current="true"]').evaluate((active) => {
        const view = active.closest("[role=region]")!.getBoundingClientRect();
        const pane = active.closest(".audio-listening-translation")!.getBoundingClientRect();
        const canvas = active.closest(".audio-expanded-text")!.getBoundingClientRect();
        const bounds = active.getBoundingClientRect();
        return (
          bounds.top >= Math.max(view.top, pane.top, canvas.top) - 1 &&
          bounds.bottom <= Math.min(view.bottom, pane.bottom, canvas.bottom) + 1
        );
      });
    await expect.poll(meaningInView).toBe(true);
    const nextPlayingVerse = annotation.verses.find(
      (verse) => Number(verse.verseKey.split(":")[1]) > zikr.mushafPages![0]!.endAyah && verse.words?.length,
    )!;
    await page.evaluate(
      (time) => {
        const audio = (window as unknown as { __listeningAudio: HTMLAudioElement }).__listeningAudio;
        audio.currentTime = time;
        audio.dispatchEvent(new Event("timeupdate"));
      },
      (nextPlayingVerse.words![0]!.startMs + 1) / 1000,
    );
    await expect(passage(item.next)).toBeVisible();
    await expect(passage(item.next).locator('[data-playback-word="true"]')).toHaveCount(1);
    await expect(translation.locator('[aria-current="true"]')).toHaveAttribute(
      "data-translation-verse",
      nextPlayingVerse.verseKey,
    );
    await expect.poll(meaningInView).toBe(true);
    await page.evaluate(() => {
      Reflect.deleteProperty(document, "visibilityState");
      document.dispatchEvent(new Event("visibilitychange"));
      window.dispatchEvent(new Event("focus"));
    });
    await page.screenshot({ path: testInfo.outputPath(`${item.id}-paired.png`) });
    await page.setViewportSize({ width: 1440, height: 760 });
    await expect.poll(meaningInView).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`${item.id}-short.png`) });
    await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(
      await translation.locator("[role=region]").evaluate((region) => {
        const view = region.getBoundingClientRect();
        return Array.from(region.querySelectorAll("p")).every((verse) => {
          const bounds = verse.getBoundingClientRect();
          return bounds.left >= view.left && bounds.right <= view.right && verse.scrollWidth <= verse.clientWidth + 1;
        });
      }),
    ).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`${item.id}-enlarged-text.png`) });
  });
}

test("Enlarged paired Mushaf fits portions without Arabic panning @cross-browser", async ({ page }, testInfo) => {
  const player = await openListeningPage(page, listeningCases[0], "en");
  await expect(player.locator('[data-mushaf-page="2"]')).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 1100 });
  await expect(page.getByTestId("reader-sidebar-toggle")).toHaveAttribute("aria-expanded", "false");
  if ((await player.getAttribute("data-variant")) === "compact") {
    await player.getByTestId("reader-audio-expand").click();
  }
  await player.getByRole("button", { name: t("en", "audioPlayer.options"), exact: true }).click();
  await revealAudioReadingOptions(page);
  const magnification = page.getByRole("slider", { name: t("en", "quranZoom.size"), exact: true });
  await magnification.focus();
  await page.keyboard.press("End");
  await expect(magnification).toHaveValue("200");
  await page.keyboard.press("Escape");
  const arabic = player.getByRole("region", { name: t("en", "quranZoom.title"), exact: true });
  await expect(arabic).toHaveAttribute("tabindex", "0");
  await expect(arabic.getByTestId("quran-enlarged-text")).toHaveAttribute("data-layout-ready", "true");
  await expect(player.locator(".audio-listening-body")).toHaveAttribute("data-listening-magnified", "true");
  expect(
    await arabic.evaluate(
      (region) => region.scrollWidth <= region.clientWidth + 1 && region.scrollHeight <= region.clientHeight + 1,
    ),
  ).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await arabic.focus();
  await page.keyboard.press("PageDown");
  await expect(arabic).toBeFocused();
  expect(
    (await new AxeBuilder({ page }).include('[data-variant="expanded"][role="region"]').analyze()).violations,
  ).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("bounded-arabic-magnification.png") });
});
