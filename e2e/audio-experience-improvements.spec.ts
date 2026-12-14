import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { t } from "../src/app/i18n";
import { formatNumerals } from "../src/app/formatting";
import recordings from "../src/app/audio/mushafAudio.data.json" with { type: "json" };
import evidence from "../docs/audio/provider-timings/manifest.json" with { type: "json" };
import { revealAudioReadingOptions } from "./helpers/audio-reading-options";

test.use({ serviceWorkers: "block" });
const scenarios = [
  { language: "ar", theme: "midnight", material: "glass", width: 390, height: 844, scale: 1 },
  { language: "en", theme: "light", material: "solid", width: 390, height: 844, scale: 1 },
  { language: "ar", theme: "light", material: "solid", width: 320, height: 568, scale: 2 },
  { language: "en", theme: "midnight", material: "glass", width: 320, height: 568, scale: 2 },
  { language: "ar", theme: "dark", material: "glass", width: 834, height: 1112, scale: 1 },
  { language: "en", theme: "light", material: "solid", width: 1440, height: 900, scale: 1 },
  { language: "en", theme: "light", material: "solid", width: 844, height: 390, scale: 1 },
] as const;
type Scenario = (typeof scenarios)[number];

for (const theme of ["light", "dark", "midnight"] as const)
  for (const material of ["solid", "glass"] as const) {
    test(`devotional playback keeps its accent ${theme}-${material} across both sizes @cross-browser`, async ({
      page,
    }, info) => {
      const player = await openPlayer(page, { ...scenarios[0], theme, material } as Scenario);
      await player.getByRole("button", { name: t("ar", "audioPlayer.stop"), exact: true }).click();
      await page.goto("/#/azkar/evening/1");
      await page.getByTestId("reader-audio-dock-button").click();
      const primary = () => player.getByRole("button", { name: t("ar", "audioPlayer.pause"), exact: true });
      const accent = await primary().evaluate((node) => ({
        fill: getComputedStyle(node).backgroundColor,
        ink: getComputedStyle(node).color,
        ring: getComputedStyle(node).getPropertyValue("--ring"),
      }));
      const track = await player
        .locator(".audio-timeline-range")
        .evaluate((node) => node.style.getPropertyValue("--audio-range-fill"));
      await player.getByRole("button", { name: t("ar", "audioPlayer.options"), exact: true }).click();
      const continuation = page.getByRole("switch", { name: t("ar", "listening.autoContinue"), exact: true });
      await continuation.click();
      await expect(continuation).toBeChecked();
      await expect(continuation.locator(".settings-toggle-track")).toHaveCSS("background-color", accent.fill);
      await expect(continuation.locator(".settings-toggle-thumb")).toHaveCSS("background-color", accent.ink);
      const compactOptionsAccent = await page
        .locator(".audio-options-context")
        .evaluate((node) => getComputedStyle(node).getPropertyValue("--primary"));
      await page.keyboard.press("Escape");
      await page.screenshot({
        path: `output/playwright/audio-colors-2026-12-03/${info.project.name}/${theme}-${material}-compact.png`,
        scale: "css",
      });
      await player.getByTestId("reader-audio-expand").click();
      await expect(primary()).toHaveCSS("background-color", accent.fill);
      await expect(primary()).toHaveCSS("color", accent.ink);
      expect(await primary().evaluate((node) => getComputedStyle(node).getPropertyValue("--ring"))).toBe(accent.ring);
      expect(
        await player
          .locator(".audio-timeline-range")
          .evaluate((node) => node.style.getPropertyValue("--audio-range-fill")),
      ).toBe(track);
      await player.getByRole("button", { name: t("ar", "audioPlayer.options"), exact: true }).click();
      expect(
        await page
          .locator(".audio-options-context")
          .evaluate((node) => getComputedStyle(node).getPropertyValue("--primary")),
      ).toBe(compactOptionsAccent);
      await expect(
        page
          .getByRole("switch", { name: t("ar", "listening.autoContinue"), exact: true })
          .locator(".settings-toggle-track"),
      ).toHaveCSS("background-color", accent.fill);
      const scan = await new AxeBuilder({ page })
        .include(".audio-options-menu")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(scan.violations).toEqual([]);
      await page.screenshot({
        path: `output/playwright/audio-colors-2026-12-03/${info.project.name}/${theme}-${material}-options.png`,
        scale: "css",
      });
      await page.getByRole("combobox", { name: new RegExp(t("ar", "audioPlayer.speedShort")) }).click();
      await page.getByRole("option", { name: `${formatNumerals(1.25, "ar")}×`, exact: true }).click();
      await page.getByRole("combobox", { name: t("ar", "listening.sleep"), exact: true }).click();
      await page
        .getByRole("option", { name: t("ar", "listening.minutes", { minutes: formatNumerals(15, "ar") }), exact: true })
        .click();
      await page.keyboard.press("Escape");
      await expect(player.getByTestId("audio-active-settings")).toContainText(`${formatNumerals(1.25, "ar")}×`);
      await page.screenshot({
        path: `output/playwright/audio-colors-2026-12-03/${info.project.name}/${theme}-${material}-expanded.png`,
        scale: "css",
      });
    });
  }

for (const language of ["ar", "en"] as const)
  for (const scale of [1, 2]) {
    test(`single-line devotional title ${language} ${scale === 1 ? "phone" : "320px-200percent"} @cross-browser`, async ({
      page,
    }, info) => {
      const player = await openPlayer(page, { ...scenarios[0], language } as Scenario);
      await player.getByRole("button", { name: t(language, "audioPlayer.stop"), exact: true }).click();
      await page.goto("/#/azkar/evening/1");
      await page.setViewportSize({ width: scale === 1 ? 390 : 320, height: scale === 1 ? 844 : 568 });
      await page.getByTestId("reader-audio-dock-button").click();
      if (scale === 2)
        await page.locator("html").evaluate((node) => {
          node.style.fontSize = "32px";
        });
      const compactTitle = player.getByTestId("audio-compact-title");
      const fullTitle = await compactTitle.innerText();
      const oneLine = async (title: typeof compactTitle) => {
        await expect(title).toHaveCSS("white-space", "nowrap");
        await expect(title).toHaveCSS("text-overflow", "ellipsis");
        const metrics = await title.evaluate((node) => ({
          height: node.getBoundingClientRect().height,
          line: parseFloat(getComputedStyle(node).lineHeight),
        }));
        expect(metrics.height).toBeLessThanOrEqual(metrics.line + 1);
        await expect(title).toHaveText(fullTitle);
      };
      await oneLine(compactTitle);
      const voice = player.locator(".audio-compact-voice");
      await expect(voice).toHaveCSS("white-space", "nowrap");
      await expect(voice).toHaveCSS("text-overflow", "ellipsis");
      await page.screenshot({
        path: `output/playwright/compact-meanings-audio-2026-12-04/${info.project.name}/${language}-${scale}-compact.png`,
        scale: "css",
      });
      await expect(player.getByTestId("reader-audio-expand")).toHaveAccessibleName(new RegExp(fullTitle));
      await player.getByTestId("reader-audio-expand").click();
      const title = player.locator(".audio-desk-title");
      await oneLine(title);
      await expect(title).toHaveAttribute("title", fullTitle);
      const titleBounds = (await title.boundingBox())!;
      const header = (await player.locator(".audio-expanded-header").boundingBox())!;
      const contentWidth = await player.locator(".audio-expanded-header").evaluate((node) => {
        const style = getComputedStyle(node);
        return node.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      });
      expect(titleBounds.width).toBeGreaterThanOrEqual(contentWidth - 2);
      expect(Math.abs(titleBounds.x + titleBounds.width / 2 - header.x - header.width / 2)).toBeLessThanOrEqual(1);
      // The reported ordinary Arabic title fits completely without truncation.
      if (language === "ar" && scale === 1)
        expect(await title.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
      await page.screenshot({
        path: `output/playwright/audio-titles-2026-12-03/${info.project.name}/${language}-${scale}-expanded.png`,
        scale: "css",
      });
      await player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true }).click();
      const icon = player.locator(".audio-header-chevron");
      await expect(icon).toHaveCSS("transform", "none");
      await page.getByRole("tab", { name: t(language, "listening.queueShort"), exact: true }).click();
      const current = page.getByTestId("audio-queue-sheet").locator('[aria-current="true"]');
      await expect(current).toContainText(fullTitle);
      await expect(current).toHaveAccessibleName(new RegExp(fullTitle));
      await expect(current).toBeInViewport();
      await page.screenshot({
        path: `output/playwright/audio-titles-2026-12-03/${info.project.name}/${language}-${scale}-full-title.png`,
        scale: "css",
      });
      await page.keyboard.press("Escape");
      await expect(player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true })).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    });
  }

const recording = recordings
  .find((item) => item.surah === 67)!
  .variants.find((item) => item.voiceId === "mp3quran-yasser-al-dosari")!;
const annotationSha = evidence.evidence.find((item) => item.audioSha256 === recording.sha256)!.annotationSha256;
const annotation = JSON.parse(gunzipSync(readFileSync(`docs/audio/timing-assets/${annotationSha}.bin`)).toString());
const word = annotation.annotation.wordOccurrences[2];

for (const language of ["ar", "en"] as const) {
  test(`Queue reveals distant current track ${language} @cross-browser`, async ({ page }, info) => {
    const player = await openPlayer(page, { ...scenarios[0], language } as Scenario);
    const identity = await player.getByTestId("audio-compact-title").innerText();
    for (const expanded of [false, true]) {
      if (expanded) await player.getByTestId("reader-audio-expand").click();
      await player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true }).click();
      await page.getByRole("tab", { name: t(language, "listening.queueShort"), exact: true }).click();
      const list = page.getByTestId("audio-queue-sheet");
      const current = list.locator('[aria-current="true"]');
      const visibleSelection = async () => {
        await expect(current).toBeInViewport();
        expect(await list.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
        const selected = (await current.boundingBox())!,
          viewport = (await list.boundingBox())!;
        expect(selected.y).toBeGreaterThanOrEqual(viewport.y - 1);
        expect(selected.y + selected.height).toBeLessThanOrEqual(viewport.y + viewport.height + 1);
      };
      await visibleSelection();
      const search = page.getByRole("searchbox", { name: t(language, "audioPlayer.searchTracks") });
      await search.fill("zzzzzzzz");
      await expect(current).toHaveCount(0);
      await search.fill("");
      await visibleSelection();
      await expect(search).toBeFocused();
      await expect(current).toContainText(language === "ar" ? "الملك" : "Al-Mulk");
      await page.screenshot({
        path: `output/playwright/audio-queue-2026-12-03/${info.project.name}/${language}-${expanded ? "expanded" : "compact"}.png`,
        scale: "css",
      });
      await page.keyboard.press("Escape");
      await expect(player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true })).toBeFocused();
    }
    await page.keyboard.press("Escape");
    await expect(player.getByTestId("audio-compact-title")).toHaveText(identity);
  });
}

async function openPlayer(page: Page, scenario: Scenario) {
  await page.setViewportSize(scenario);
  // Keep the real Al-Mulk spread and adjacent page fonts available on a cold browser start.
  await page.route("https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p{561,562,563}.woff2", (route) => {
    const filename = new URL(route.request().url()).pathname.split("/").pop();
    return route.fulfill({ contentType: "font/woff2", path: `e2e/fixtures/fonts/${filename}` });
  });
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(
    ({ scenario, duration }) => {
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
        }),
      );
      localStorage.setItem(
        "azkar.audio-preferences.v1",
        JSON.stringify({ quranReciterId: "mp3quran-yasser-al-dosari", autoAdvance: false }),
      );
      class ReviewAudio extends EventTarget {
        src = "";
        currentTime = 0;
        duration = duration;
        volume = 1;
        muted = false;
        playbackRate = 1;
        paused = true;
        ended = false;
        constructor() {
          super();
          Object.assign(window, { __experienceAudio: this });
        }
        load() {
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
      Object.defineProperty(window, "Audio", { value: ReviewAudio });
    },
    { scenario, duration: recording.durationMs / 1000 },
  );
  await page.goto("/#/quran/562");
  await expect(
    page.locator('[data-mushaf-page="562"][data-mushaf-rendering="qcf-v2"] [data-mushaf-line-content]').first(),
  ).toBeVisible();
  const listen = page.getByTestId("mushaf-rail-listen");
  await expect(listen).toBeVisible();
  await listen.click();
  if (scenario.scale > 1)
    await page.locator("html").evaluate((node) => {
      node.style.fontSize = "32px";
    });
  return page.getByRole("region", { name: t(scenario.language, "audioPlayer.region"), exact: true });
}

for (const scenario of scenarios) {
  test(`audio review ${scenario.language}-${scenario.width}-${scenario.height}-${scenario.scale} @cross-browser`, async ({
    page,
  }, info) => {
    const { language } = scenario;
    const player = await openPlayer(page, scenario);
    const expand = player.getByTestId("reader-audio-expand");
    await expect(expand).toHaveAccessibleName(new RegExp(t(language, "audioPlayer.expand")));
    const metadata = await player.getByTestId("audio-compact-title").innerText();
    await expect(expand).toHaveAccessibleName(new RegExp(metadata));
    const options = player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true });
    await options.click();
    await expect(player).toHaveAttribute("data-variant", "compact");
    await page.keyboard.press("Escape");
    await expect(options).toBeFocused();
    await page.screenshot({
      path: `output/playwright/audio-experience-2026-12-03/${info.project.name}/${language}-${scenario.width}-${scenario.height}-${scenario.scale}-compact.png`,
      scale: "css",
    });
    await expand.click();
    await expect(player).toHaveAttribute("data-variant", "expanded");
    const transport = player.locator(".audio-expanded-transport");
    for (const control of await player.locator(".audio-expanded-header").getByRole("button").all()) {
      const box = (await control.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(
        await control.evaluate((node) => {
          const r = node.getBoundingClientRect();
          return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        }),
      ).toBe(true);
    }
    const titleBounds = (await player.getByTestId("audio-reference-dock").boundingBox())!;
    const primaryBounds = (await transport.locator(".audio-primary-play").boundingBox())!;
    expect(
      Math.abs(titleBounds.x + titleBounds.width / 2 - primaryBounds.x - primaryBounds.width / 2),
    ).toBeLessThanOrEqual(1);
    for (const control of await transport.getByRole("button").all()) {
      await expect(control).toBeInViewport({ ratio: 1 });
      const box = (await control.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      if (await control.isEnabled())
        expect(
          await control.evaluate((node) => {
            const r = node.getBoundingClientRect();
            return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          }),
        ).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    await page.evaluate(
      (time) => {
        const audio = (window as unknown as { __experienceAudio: HTMLAudioElement }).__experienceAudio;
        audio.currentTime = time;
        audio.dispatchEvent(new Event("timeupdate"));
      },
      (word.startMs + 1) / 1000,
    );
    const active = player.locator('[data-playback-word="true"]');
    await expect(active).toHaveCount(1);
    const before = await active.boundingBox();
    const scripture = await player.locator(".audio-expanded-text").innerText();
    await player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true }).click();
    await revealAudioReadingOptions(page);
    const high = page.getByRole("radio", { name: t(language, "audioPlayer.highVisibility"), exact: true });
    await high.check();
    await expect(high).toBeChecked();
    const details = page.locator(".audio-timing-details summary");
    await details.click();
    await expect(page.locator(".audio-timing-details")).toContainText(t(language, "quranListening.estimatedWords"));
    const panel = page.getByRole("dialog", { name: t(language, "audioPlayer.options"), exact: true });
    const bounds = (await panel.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.y).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(scenario.width + 1);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(scenario.height + 1);
    await page.screenshot({
      path: `output/playwright/audio-experience-2026-12-03/${info.project.name}/${language}-${scenario.width}-${scenario.height}-${scenario.scale}-options.png`,
      scale: "css",
    });
    await page.keyboard.press("Escape");
    await expect(active).toHaveCSS("text-decoration-line", "underline");
    const after = (await active.boundingBox())!;
    expect(after.width).toBeCloseTo(before!.width, 1);
    expect(after.height).toBeCloseTo(before!.height, 1);
    expect(await player.locator(".audio-expanded-text").innerText()).toBe(scripture);
    await page.screenshot({
      path: `output/playwright/audio-experience-2026-12-03/${info.project.name}/${language}-${scenario.width}-${scenario.height}-${scenario.scale}-expanded.png`,
      scale: "css",
    });
    const scan = await new AxeBuilder({ page })
      .include(".audio-player-surface")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(scan.violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(player).toHaveAttribute("data-variant", "compact");
    await expect(page.locator('#main-content[data-audio-word-emphasis="high"]')).toHaveCount(1);
    await expect(page.locator('.mushaf-paper [data-playback-word="true"]').first()).toHaveCSS(
      "text-decoration-line",
      "underline",
    );
    await player.getByTestId("reader-audio-expand").click();
    await expect(player).toHaveAttribute("data-word-emphasis", "high");
    if (language === "en" && scenario.width === 390) {
      await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
      await expect(active).toHaveCSS("outline-style", "solid");
      await page.screenshot({
        path: `output/playwright/audio-experience-2026-12-03/${info.project.name}/forced-colors.png`,
        scale: "css",
      });
      await page.emulateMedia({ forcedColors: "none", reducedMotion: "no-preference" });
    }
  });
}

test("compact surah failure keeps current recording and offers recovery without expansion @cross-browser", async ({
  page,
}, info) => {
  const player = await openPlayer(page, scenarios[0]);
  const identity = await player.getByTestId("audio-compact-title").innerText();
  await page.context().setOffline(true);
  try {
    await player.getByRole("button", { name: t("ar", "audioPlayer.nextSurah"), exact: true }).click();
    await expect(player.getByTestId("audio-track-notice")).toContainText(t("ar", "audioPlayer.trackLoadFailed"));
    await expect(player).toHaveAttribute("data-variant", "compact");
    await expect(player.getByTestId("audio-compact-title")).toHaveText(identity);
    await expect(player.getByRole("button", { name: t("ar", "audioPlayer.retry"), exact: true })).toBeVisible();
    await page.screenshot({
      path: `output/playwright/audio-experience-2026-12-03/${info.project.name}/offline-recovery.png`,
      scale: "css",
    });
    await player.getByRole("button", { name: t("ar", "audioPlayer.keepListening"), exact: true }).click();
    await expect(player.getByTestId("audio-track-notice")).toHaveCount(0);
    await expect(player.getByTestId("reader-audio-expand")).toBeFocused();
    await expect(player.getByRole("button", { name: t("ar", "audioPlayer.pause"), exact: true })).toBeVisible();
  } finally {
    await page.context().setOffline(false);
  }
});

test("Mushaf library playback keeps the localized surah picker and one dock row through rotation", async ({
  page,
}, info) => {
  const player = await openPlayer(page, scenarios[0]);
  await player.getByTestId("reader-audio-expand").click();
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    const dock = player.getByTestId("audio-reference-dock");
    await expect.poll(async () => (await dock.boundingBox())!.height).toBeLessThanOrEqual(76);
    const reading = player.locator(".audio-expanded-text");
    expect((await reading.boundingBox())!.height).toBeGreaterThan(height * 0.45);
    if (width === 1440)
      await expect(dock.getByRole("button", { name: t("ar", "mushafDestinations.surah"), exact: true })).toBeVisible();
    await page.screenshot({ path: info.outputPath("library-mushaf-" + width + ".png") });
  }
});

test("Surah popup follows its trigger and keeps player controls stable @cross-browser", async ({ page }, info) => {
  const player = await openPlayer(page, scenarios[0]);
  await player.getByTestId("reader-audio-expand").click();
  for (const width of [1440, 1280, 834, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const dock = player.getByTestId("audio-reference-dock");
    const queue = dock.getByRole("button", { name: t("ar", "mushafDestinations.surah"), exact: true });
    const geometry = () =>
      player.locator(".audio-reference-dock button, .audio-reading-header button").evaluateAll((nodes) =>
        nodes
          .filter((node) => node.getClientRects().length)
          .map((node) => {
            const r = node.getBoundingClientRect();
            return {
              name: node.getAttribute("aria-label") ?? node.textContent,
              x: r.x,
              y: r.y,
              width: r.width,
              height: r.height,
            };
          }),
      );
    const opener =
      width >= 1280 ? queue : player.getByRole("button", { name: t("ar", "audioPlayer.options"), exact: true });
    const before = await geometry();
    await opener.click();
    const panel = page.getByRole("dialog", { name: t("ar", "audioPlayer.options"), exact: true });
    await expect(panel).toBeVisible();
    expect(await geometry()).toEqual(before);
    const popup = await panel.boundingBox();
    const trigger = await opener.boundingBox();
    expect(popup!.x).toBeGreaterThanOrEqual(0);
    expect(popup!.x + popup!.width).toBeLessThanOrEqual(width);
    expect(
      Math.min(Math.abs(popup!.y + popup!.height - trigger!.y), Math.abs(trigger!.y + trigger!.height - popup!.y)),
    ).toBeLessThanOrEqual(16);
    expect(
      Math.min(popup!.x + popup!.width, trigger!.x + trigger!.width) - Math.max(popup!.x, trigger!.x),
    ).toBeGreaterThan(0);
    await page.screenshot({ path: info.outputPath("surah-anchor-" + width + ".png") });
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
    expect(await geometry()).toEqual(before);
  }
});
