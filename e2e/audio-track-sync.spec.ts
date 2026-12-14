import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import records from "../src/app/audio/mushafAudio.data.json" with { type: "json" };
import evidence from "../docs/audio/provider-timings/manifest.json" with { type: "json" };
import { t } from "../src/app/i18n";
import { getSurahMeta } from "../src/app/content/surahInfo";
import { getAudioVoiceName } from "../src/app/audio/audioVoices";
import { formatNumerals } from "../src/app/formatting";
import { revealAudioReadingOptions } from "./helpers/audio-reading-options";

test.use({ serviceWorkers: "block" });
const scenarios = [
  { language: "ar" as const, width: 390, height: 844, theme: "midnight", material: "glass", scale: 1 },
  { language: "en" as const, width: 1440, height: 1000, theme: "light", material: "solid", scale: 1 },
  { language: "ar" as const, width: 834, height: 1112, theme: "dark", material: "glass", scale: 1 },
  { language: "en" as const, width: 320, height: 700, theme: "light", material: "glass", scale: 2 },
  {
    language: "ar" as const,
    width: 412,
    height: 915,
    theme: "midnight",
    material: "glass",
    scale: 1,
    mushafTheme: "light",
  },
];
async function setClock(page: Page, seconds: number) {
  await page.evaluate((seconds) => {
    const audio = (window as unknown as { __trackAudio: HTMLAudioElement }).__trackAudio;
    audio.currentTime = seconds;
    audio.dispatchEvent(new Event("timeupdate"));
  }, seconds);
}
async function openSurahScenario(page: Page, scenario: (typeof scenarios)[number]) {
  const { language } = scenario;
  await page.setViewportSize(scenario);
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(
    ({ scenario, variants }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: scenario.language,
            themeMode: scenario.theme,
            appMaterial: scenario.material,
            reduceMotion: true,
          },
          profile: { isGuest: true },
          mushafTheme: "mushafTheme" in scenario ? scenario.mushafTheme : "follow-app",
        }),
      );
      localStorage.setItem(
        "azkar.audio-preferences.v1",
        JSON.stringify({ quranReciterId: "mp3quran-yasser-al-dosari", autoAdvance: false }),
      );
      class TrackAudio extends EventTarget {
        src = "";
        currentTime = 0;
        duration = 120;
        volume = 1;
        muted = false;
        playbackRate = 1;
        paused = true;
        ended = false;
        constructor() {
          super();
          Object.assign(window, {
            __trackAudio: this,
            __trackAudioCount: ((window as unknown as { __trackAudioCount?: number }).__trackAudioCount ?? 0) + 1,
          });
        }
        load() {
          this.duration = (variants.find((variant) => this.src.includes(variant.sha256))?.durationMs ?? 120000) / 1000;
          this.dispatchEvent(new Event("loadedmetadata"));
          this.dispatchEvent(new Event("canplay"));
        }
        play() {
          this.paused = false;
          this.dispatchEvent(new Event("playing"));
          return Promise.resolve();
        }
        pause() {
          this.paused = true;
          this.dispatchEvent(new Event("pause"));
        }
        removeAttribute() {
          this.src = "";
        }
      }
      Object.defineProperty(window, "Audio", { value: TrackAudio });
    },
    {
      scenario,
      variants: records.flatMap((record) => record.variants.map(({ sha256, durationMs }) => ({ sha256, durationMs }))),
    },
  );
  await page.goto("/#/quran/1");
  await expect(page.locator("[data-mushaf-line-content]").first()).toBeVisible();
  if (scenario.scale > 1)
    await page.locator("html").evaluate((element) => {
      element.style.fontSize = "32px";
    });
  const direct = page.getByTestId("mushaf-rail-listen");
  if (await direct.isVisible()) await direct.click();
  else {
    await page.getByTestId("mushaf-more-actions").click();
    await page.getByTestId("mushaf-quick-audio").click();
  }
  const player = page.getByRole("region", { name: t(language, "audioPlayer.region"), exact: true });
  await player.getByTestId("reader-audio-expand").click();
  await player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true }).click();
  await page.getByRole("tab", { name: t(language, "listening.queueShort"), exact: true }).click();
  const queue = page.getByTestId("audio-queue-sheet");
  await expect(queue.locator('[aria-current="true"]')).toContainText(
    language === "ar" ? getSurahMeta(1)!.nameArabic : getSurahMeta(1)!.nameEnglish,
  );
  await queue.getByRole("button", { name: /البقرة|Al-Baqarah/i }).click();
  const variant = records
    .find((record) => record.surah === 2)!
    .variants.find((variant) => variant.voiceId === "mp3quran-yasser-al-dosari")!;
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __trackAudio: HTMLAudioElement }).__trackAudio.src))
    .toContain(variant.sha256);
  await expect(page.getByTestId("listening-timing-status")).toHaveText(t(language, "quranListening.estimatedWords"));
  const annotationSha = evidence.evidence.find((entry) => entry.audioSha256 === variant.sha256)!.annotationSha256;
  const data = JSON.parse(gunzipSync(readFileSync(`docs/audio/timing-assets/${annotationSha}.bin`)).toString("utf8"));
  const word = data.annotation.wordOccurrences.find((word: { verseKey: string }) => word.verseKey === "2:6");
  await setClock(page, (word.startMs + 1) / 1000);
  const reader = player.getByRole("region", { name: t(language, "quranListening.reader"), exact: true });
  await expect(reader.locator('[data-mushaf-page="3"]')).toBeVisible();
  await expect(reader.locator(`[data-playback-word="true"][data-listening-verse="2:6"]`)).toHaveCount(1);
  const optionsTrigger = player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true });
  return { language, player, reader, word, optionsTrigger };
}
for (const scenario of scenarios) {
  const identity = `${scenario.language}-${scenario.width}-${scenario.scale}`;
  test(`@cross-browser exact-file following and seamless reading ${identity}`, async ({ page }, info) => {
    const { language, player, reader, word, optionsTrigger } = await openSurahScenario(page, scenario);
    await expect(player.locator(".audio-header-names .audio-desk-title")).toBeVisible();
    await expect(player.locator(".audio-header-reciter")).toBeVisible();
    const canvas = page.locator(".audio-player-surface[data-listening-canvas]");
    await expect(canvas).toHaveClass(
      new RegExp(`theme-${"mushafTheme" in scenario ? scenario.mushafTheme : scenario.theme}`),
    );
    const contrastGround = await canvas.evaluate((node) => {
      const color = document.createElement("span");
      color.style.color = "var(--mushaf-ink)";
      color.style.backgroundColor = "var(--mushaf-paper)";
      node.append(color);
      const expected = getComputedStyle(color),
        actual = getComputedStyle(node);
      const result = {
        actualGround: actual.backgroundColor,
        actualInk: actual.color,
        paper: expected.backgroundColor,
        ink: expected.color,
      };
      color.remove();
      return result;
    });
    expect(contrastGround.actualGround).toBe(contrastGround.paper);
    expect(contrastGround.actualInk).toBe(contrastGround.ink);
    const paper = reader.locator(".audio-listening-page");
    await expect(paper).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(paper).toHaveCSS("background-image", "none");
    await expect(paper).toHaveCSS("border-top-width", "0px");
    await expect(paper).toHaveCSS("box-shadow", "none");
    await expect(paper).toHaveCSS("backdrop-filter", "none");
    await expect(paper).toHaveCSS("color", contrastGround.ink);
    await page.screenshot({ path: info.outputPath("player-word-following.png"), scale: "css" });
    await optionsTrigger.click();
    const options = page.getByRole("dialog", { name: t(language, "audioPlayer.options"), exact: true });
    await options.getByRole("tab", { name: t(language, "audioPlayer.playbackTab"), exact: true }).click();
    await expect(options).toHaveAttribute("data-dropdown-surface", "");
    await expect(options).toHaveCSS("background-color", /^rgb\(/);
    const panel = (await options.boundingBox())!;
    expect(panel.x).toBeGreaterThanOrEqual(7);
    expect(panel.y).toBeGreaterThanOrEqual(7);
    expect(panel.x + panel.width).toBeLessThanOrEqual(scenario.width - 7);
    expect(panel.y + panel.height).toBeLessThanOrEqual(scenario.height - 7);
    await page.screenshot({ path: info.outputPath("player-options.png"), scale: "css" });
    const reciter = options.getByTestId("audio-reciter-select");
    await reciter.click();
    const reciters = page.getByRole("listbox");
    await expect(reciters).toBeVisible();
    const protectedPicker = reciters.locator("xpath=ancestor::*[@data-dropdown-surface]").first();
    await expect(protectedPicker).toHaveCSS("background-color", /^rgb\(/);
    const search = page.getByRole("dialog").filter({ has: reciters }).getByRole("textbox");
    await expect(search).toBeVisible();
    expect(
      await search.evaluate((node) => {
        const r = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }),
    ).toBe(true);
    await page.screenshot({ path: info.outputPath("player-reciter-picker.png"), scale: "css" });
    await page.keyboard.press("Escape");
    await expect(reciter).toBeFocused();
    await revealAudioReadingOptions(page);
    const pagePicker = page.getByTestId("quran-listening-preferences").getByRole("combobox");
    await pagePicker.click();
    await page.getByRole("option", { name: formatNumerals(5, language), exact: true }).click();
    await expect(pagePicker).toContainText(formatNumerals(5, language));
    await page.keyboard.press("Escape");
    await expect(reader.locator('[data-mushaf-page="5"]')).toBeVisible();
    await setClock(page, (word.startMs + 2) / 1000);
    await expect(reader.locator('[data-mushaf-page="5"]')).toBeVisible();
    await expect(page.getByTestId("listening-timing-status")).toHaveText(t(language, "quranListening.followingPaused"));
    await player.getByRole("button", { name: t(language, "quranListening.returnToVerse"), exact: true }).click();
    await expect(reader.locator('[data-mushaf-page="3"]')).toBeVisible();
  });
  if (scenario.width === 390)
    test(`@cross-browser each Baqarah voice uses its own word timings ${identity}`, async ({ page }) => {
      const { language, reader, optionsTrigger } = await openSurahScenario(page, scenario);
      if (scenario.width === 390) {
        for (const voice of [
          "mp3quran-al-minshawi",
          "mp3quran-al-hussary",
          "mp3quran-yasser-al-dosari",
          "mp3quran-abdullah-al-juhani",
          "mp3quran-bandar-baleela",
          "mp3quran-ali-jaber",
        ]) {
          await optionsTrigger.click();
          await page.getByRole("tab", { name: t(language, "audioPlayer.playbackTab"), exact: true }).click();
          await page.locator("#audio-reciter-select-trigger").click();
          await page.getByRole("option", { name: getAudioVoiceName(voice, language)!, exact: true }).click();
          await page.keyboard.press("Escape");
          const recording = records
            .find((record) => record.surah === 2)!
            .variants.find((variant) => variant.voiceId === voice)!;
          await expect
            .poll(() => page.evaluate(() => (window as unknown as { __trackAudio: HTMLAudioElement }).__trackAudio.src))
            .toContain(recording.sha256);
          const annotationSha = evidence.evidence.find(
            (entry) => entry.audioSha256 === recording.sha256,
          )!.annotationSha256;
          const annotation = JSON.parse(
            gunzipSync(readFileSync(`docs/audio/timing-assets/${annotationSha}.bin`)).toString("utf8"),
          ).annotation;
          const event = annotation.wordOccurrences.find((word: { verseKey: string }) => word.verseKey === "2:6");
          await expect(page.getByTestId("listening-timing-status")).toHaveText(
            t(language, "quranListening.estimatedWords"),
          );
          await setClock(page, (event.startMs + 1) / 1000);
          await expect(reader.locator('[data-playback-word="true"][data-listening-verse="2:6"]')).toHaveCount(1);
          const gap = annotation.wordOccurrences.find(
            (word: { endMs: number }, index: number, words: { startMs: number }[]) =>
              words[index + 1] && words[index + 1]!.startMs - word.endMs > 40,
          );
          expect(gap, `${voice} has a measurable inter-word gap`).toBeTruthy();
          await setClock(page, (gap.endMs + 10) / 1000);
          await expect(reader.locator('[data-playback-word="true"]')).toHaveCount(0);
          await page.evaluate(() => {
            const audio = (window as unknown as { __trackAudio: HTMLAudioElement }).__trackAudio;
            audio.pause();
            audio.playbackRate = 1.5;
            audio.dispatchEvent(new Event("ratechange"));
          });
          await setClock(page, (event.startMs + 1) / 1000);
          await expect(reader.locator('[data-playback-word="true"][data-listening-verse="2:6"]')).toHaveCount(1);
          await expect
            .poll(() =>
              page.evaluate(() => (window as unknown as { __trackAudio: HTMLAudioElement }).__trackAudio.paused),
            )
            .toBe(true);
        }
      }
    });
  test(`@cross-browser paused surah queue and centered transport ${identity}`, async ({ page }, info) => {
    const { language, player } = await openSurahScenario(page, scenario);
    await player.getByRole("button", { name: t(language, "audioPlayer.pause"), exact: true }).click();
    await setClock(page, 7.25);
    await player.getByRole("button", { name: t(language, "audioPlayer.jumpForward10"), exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate(() => (window as unknown as { __trackAudio: HTMLAudioElement }).__trackAudio.currentTime),
      )
      .toBe(17.25);
    const queueTrigger = player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true });
    await queueTrigger.click();
    await page.getByRole("tab", { name: t(language, "listening.queueShort"), exact: true }).click();
    await page
      .getByTestId("audio-queue-sheet")
      .getByRole("button", { name: /آل عمران|Ali 'Imran/i })
      .click();
    await expect(player.locator(".audio-desk-title")).toHaveText(
      language === "ar" ? `سورة ${getSurahMeta(3)!.nameArabic}` : `Surah ${getSurahMeta(3)!.nameEnglish}`,
    );
    await expect(player.getByRole("button", { name: t(language, "audioPlayer.play"), exact: true })).toBeVisible();
    await queueTrigger.click();
    await page.getByRole("tab", { name: t(language, "listening.queueShort"), exact: true }).click();
    const queue = page.getByTestId("audio-queue-sheet");
    await expect(queue.locator("li")).toHaveCount(114);
    await expect(queue.locator('[aria-current="true"]')).toContainText(
      getSurahMeta(3)![language === "ar" ? "nameArabic" : "nameEnglish"],
    );
    await expect(queue.locator("xpath=ancestor::*[@data-dropdown-surface]").first()).toBeVisible();
    await page.screenshot({ path: info.outputPath("queue-current-surah.png"), scale: "css" });
    await page.keyboard.press("Escape");
    await expect(queueTrigger).toBeFocused();
    const transport = player.locator(".audio-expanded-transport");
    const geometry = await transport.evaluate((element) =>
      Array.from(element.querySelectorAll("button")).map((button) => {
        const rect = button.getBoundingClientRect();
        return { x: rect.x, right: rect.right, width: rect.width, height: rect.height };
      }),
    );
    expect(geometry).toHaveLength(5);
    for (const rect of geometry) {
      expect(rect.width).toBeGreaterThanOrEqual(44);
      expect(rect.height).toBeGreaterThanOrEqual(44);
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.right).toBeLessThanOrEqual(scenario.width);
    }
    const centerOffset = await transport.evaluate((element) => {
      const buttons = element.querySelectorAll("button");
      const play = buttons[2]!.getBoundingClientRect();
      const controls = element.closest(".audio-expanded-controls")!.getBoundingClientRect();
      return Math.abs(play.x + play.width / 2 - (controls.x + controls.width / 2));
    });
    expect(centerOffset).toBeLessThanOrEqual(1);
    expect(
      await player.locator(".audio-seek-control").evaluate((node) => node.getBoundingClientRect().width),
    ).toBeGreaterThan(44);
    if (scenario.width === 320) {
      const timeline = await player.locator(".audio-seek-control").boundingBox();
      expect(timeline).not.toBeNull();
      const labels = player.locator(".audio-seek-row > span");
      await expect(labels).toHaveCount(2);
      for (const label of await labels.all()) await expect(label).toBeInViewport();
      await page.screenshot({ path: info.outputPath("narrow-seek-timeline.png"), scale: "css" });
    }
    expect((await new AxeBuilder({ page }).include('[data-variant="expanded"]').analyze()).violations).toEqual([]);
  });
  test(`@cross-browser reading Focus preserves paused playback and returns header focus ${identity}`, async ({
    page,
  }, info) => {
    const { language, player, optionsTrigger } = await openSurahScenario(page, scenario);
    await player.getByRole("button", { name: t(language, "audioPlayer.pause"), exact: true }).click();
    await optionsTrigger.click();
    await page.getByRole("tab", { name: t(language, "audioPlayer.playbackTab"), exact: true }).click();
    await page.getByRole("dialog").getByTestId("audio-focus-toggle").click();
    const exitFocus = player.getByTestId("audio-focus-toggle");
    await expect(exitFocus).toBeVisible();
    await expect(exitFocus).toBeFocused();
    await expect(exitFocus).toHaveAttribute("aria-pressed", "true");
    await expect(optionsTrigger).toBeHidden();
    await page.screenshot({ path: info.outputPath("player-focus.png"), scale: "css" });
    await page.keyboard.press("Escape");
    await expect(optionsTrigger).toBeVisible();
    try {
      await expect(optionsTrigger).toBeFocused();
    } catch (error) {
      await info.attach("focus-return-state", {
        contentType: "application/json",
        body: JSON.stringify(
          await optionsTrigger.evaluate((node) => ({
            active: document.activeElement?.outerHTML.slice(0, 800),
            parents: Array.from(
              (function* () {
                for (let parent: Element | null = node; parent; parent = parent.parentElement) yield parent;
              })(),
            ).map((parent) => ({
              tag: parent.tagName,
              class: parent.className,
              inert: parent.hasAttribute("inert"),
              hidden: parent.getAttribute("aria-hidden"),
            })),
          })),
        ),
      });
      throw error;
    }
    await expect(player.getByRole("button", { name: t(language, "audioPlayer.play"), exact: true })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __trackAudioCount: number }).__trackAudioCount)).toBe(1);
  });
}
