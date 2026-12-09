import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import AxeBuilder from "@axe-core/playwright";
import records from "../src/app/audio/mushafAudio.data.json" with { type: "json" };
import timingManifest from "../docs/audio/provider-timings/manifest.json" with { type: "json" };
import { t } from "../src/app/i18n";
// Keep WebKit in its supported storage mode: blocking service workers clears its Cache Storage on reload.
const voices = [
  { id: "mp3quran-abdullah-al-juhani", file: 60, ar: "عبدالله الجهني", en: "Abdullah Al-Juhani" },
  { id: "mp3quran-bandar-baleela", file: 181, ar: "بندر بليلة", en: "Bandar Baleela" },
  { id: "mp3quran-ali-jaber", file: 74, ar: "علي جابر", en: "Ali Jaber" },
];
for (const scenario of [
  { language: "ar" as const, width: 390, height: 844, scale: 1, theme: "midnight" },
  { language: "en" as const, width: 1440, height: 1000, scale: 1, theme: "light" },
  { language: "en" as const, width: 320, height: 800, scale: 2, theme: "light" },
])
  for (const voice of voices) {
    test(`@cross-browser Haram reciter choices and exact offline downloads ${scenario.language}-${scenario.width} ${voice.en}`, async ({
      page,
    }, info) => {
      const language = scenario.language;
      await page.setViewportSize(scenario);
      await page.addInitScript((scenario) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        if (!localStorage.getItem("azkarapp.state.v1"))
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: {
                language: scenario.language,
                themeMode: scenario.theme,
                appMaterial: "glass",
                reduceMotion: true,
              },
              profile: { isGuest: true },
            }),
          );
      }, scenario);
      // Real original bytes exercise MIME/size/hash acquisition; playback clock is controlled separately.
      const requests: string[] = [];
      await page.route(
        /\/quran\/mp3quran\/mp3quran-(?:abdullah-al-juhani|bandar-baleela|ali-jaber)\//,
        async (route) => {
          const requestedVoice = voices.find((item) => route.request().url().includes(`/${item.id}/`))!;
          requests.push(requestedVoice.id);
          await route.fulfill({
            contentType: "audio/mpeg",
            body: readFileSync(`media/haram-reciter-fixtures/${requestedVoice.file}-112.mp3`),
          });
        },
      );
      await page.goto("/#/settings/downloads");
      if (scenario.scale > 1)
        await page.locator("html").evaluate((element) => {
          element.style.fontSize = "32px";
        });
      await page.getByTestId("quran-recording-disclosure").locator("summary").click();
      const panel = page.getByTestId("quran-recording-downloads");
      const reciter = panel.getByRole("combobox", { name: new RegExp(`^${t(language, "audioPlayer.voice")}`) });
      await panel.scrollIntoViewIfNeeded();
      await reciter.click();
      for (const voice of voices)
        await expect(page.getByRole("option", { name: voice[language], exact: true })).toBeVisible();
      await page.screenshot({ path: info.outputPath("reciter-choices.png"), scale: "css" });
      await page.keyboard.press("Escape");
      await expect(page.getByRole("listbox")).toHaveCount(0);
      {
        await reciter.click();
        await page.getByRole("option", { name: voice[language], exact: true }).click();
        const surah = panel.getByRole("combobox", { name: new RegExp(`^${t(language, "quranDownloads.selection")}`) });
        await surah.click();
        const option = page.getByRole("option").filter({ hasText: language === "ar" ? "الإخلاص" : "Al-Ikhlas" });
        await option.click();
        const save = panel
          .getByTestId("offline-resource-quran-recordings")
          .getByRole("button", { name: new RegExp(t(language, "downloads.downloadResource")) });
        await expect(save).toBeEnabled();
        await save.click();
        await expect(
          panel.getByRole("status").filter({ hasText: t(language, "downloads.downloadComplete") }),
        ).toHaveText(t(language, "downloads.downloadComplete"));
        await expect(panel).toContainText(
          t(language, "quranDownloads.saved", {
            completed: language === "ar" ? "١" : "1",
            total: language === "ar" ? "١" : "1",
          }),
        );
        const variant = records
          .find((record) => record.surah === 112)!
          .variants.find((item) => item.voiceId === voice.id)!;
        const downloaded = await page.evaluate(async (sha) => {
          const cache = await caches.open("azkar-audio-v10"),
            keys = await cache.keys();
          const key = keys.find((request) => request.url.includes(sha));
          const response = key ? await cache.match(key) : undefined;
          return response
            ? [...new Uint8Array(await crypto.subtle.digest("SHA-256", await response.arrayBuffer()))]
                .map((byte) => byte.toString(16).padStart(2, "0"))
                .join("")
            : null;
        }, variant.sha256);
        expect(downloaded).toBe(variant.sha256);
      }
      expect(requests).toEqual([voice.id]);
      const scan = await new AxeBuilder({ page })
        .include('[data-testid="quran-recording-downloads"]')
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(scan.violations).toEqual([]);
      await panel.scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath("saved-recitation.png"), scale: "css" });
      // Reload without network for optional catalogue/timings/audio. Existing app chunks stay available.
      await page.route(/\/__timing-assets__\//, (route) => route.abort());
      await page.reload();
      await page.getByTestId("quran-recording-disclosure").locator("summary").click();
      // Pointer acquisition above; keyboard search/selection after reload also verifies recovery.
      await expect(reciter).toBeEnabled();
      await reciter.press("Enter");
      const voiceSearch = page.getByRole("textbox", { name: t(language, "audioPlayer.voice"), exact: true });
      await voiceSearch.fill(voice[language]);
      await voiceSearch.press("ArrowDown");
      await voiceSearch.press("Enter");
      await expect(reciter).toBeFocused();
      await panel
        .getByRole("combobox", { name: new RegExp(`^${t(language, "quranDownloads.selection")}`) })
        .press("Enter");
      const surahSearch = page.getByRole("textbox", { name: t(language, "quranDownloads.selection"), exact: true });
      await surahSearch.fill("112");
      await surahSearch.press("ArrowDown");
      await surahSearch.press("Enter");
      await expect(panel).toContainText(
        t(language, "quranDownloads.saved", {
          completed: language === "ar" ? "١" : "1",
          total: language === "ar" ? "١" : "1",
        }),
      );
      expect(requests).toEqual([voice.id]);
    });
  }

for (const scenario of [
  { language: "ar" as const, width: 320, height: 800, scale: 2, material: "solid", highContrast: true },
  { language: "ar" as const, width: 820, height: 1180, scale: 1, material: "glass", highContrast: false },
  { language: "en" as const, width: 820, height: 1180, scale: 1, material: "solid", highContrast: false },
]) {
  test(`@cross-browser Haram picker geometry ${scenario.language}-${scenario.width}-${scenario.material}`, async ({
    page,
  }, info) => {
    await page.setViewportSize(scenario);
    await page.addInitScript((scenario) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: scenario.language,
            themeMode: "light",
            appMaterial: scenario.material,
            highContrast: scenario.highContrast,
            reduceTransparency: scenario.highContrast,
            reduceMotion: true,
          },
          profile: { isGuest: true },
        }),
      );
    }, scenario);
    await page.goto("/#/settings/downloads");
    if (scenario.scale === 2)
      await page.locator("html").evaluate((element) => {
        element.style.fontSize = "32px";
      });
    await page.getByTestId("quran-recording-disclosure").locator("summary").click();
    const panel = page.getByTestId("quran-recording-downloads");
    const trigger = panel.getByRole("combobox", { name: new RegExp(`^${t(scenario.language, "audioPlayer.voice")}`) });
    await trigger.click();
    const surface = page
      .locator("[data-dropdown-surface]")
      .filter({ has: page.getByRole("option", { name: voices[0]![scenario.language], exact: true }) });
    await expect(surface).toBeVisible();
    const geometry = await surface.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const color = getComputedStyle(element).backgroundColor;
      const alpha =
        color === "transparent"
          ? 0
          : Number(
              /\/\s*([\d.]+)\s*\)/.exec(color)?.[1] ?? /rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)/.exec(color)?.[1] ?? 1,
            );
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return { x: box.x, right: box.right, top: box.y, bottom: box.bottom, alpha, hit: !!hit && element.contains(hit) };
    });
    expect(geometry.x).toBeGreaterThanOrEqual(0);
    expect(geometry.right).toBeLessThanOrEqual(scenario.width);
    expect(geometry.top).toBeGreaterThanOrEqual(0);
    expect(geometry.bottom).toBeLessThanOrEqual(scenario.height);
    expect(geometry.alpha).toBe(1);
    expect(geometry.hit).toBe(true);
    const option = page.getByRole("option", { name: voices[2]![scenario.language], exact: true });
    await option.scrollIntoViewIfNeeded();
    expect((await option.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.screenshot({ path: info.outputPath("protected-picker.png"), scale: "css" });
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    expect(
      await page.locator("html").evaluate((element) => element.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(1);
  });
}

for (const voice of voices) {
  test(`@cross-browser exact word highlighting for ${voice.en}`, async ({ page }, info) => {
    const variant = records.find((record) => record.surah === 112)!.variants.find((item) => item.voiceId === voice.id)!;
    const evidence = timingManifest.evidence.find((item) => item.audioSha256 === variant.sha256)!;
    const annotation = JSON.parse(
      gunzipSync(readFileSync(`docs/audio/timing-assets/${evidence.annotationSha256}.bin`)).toString("utf8"),
    ).annotation;
    const word = annotation.wordOccurrences.find((item: { verseKey: string }) => item.verseKey === "112:2");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(
      ({ voice, duration }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language: "ar", themeMode: "midnight", reduceMotion: true },
            profile: { isGuest: true },
          }),
        );
        localStorage.setItem(
          "azkar.audio-preferences.v1",
          JSON.stringify({ quranReciterId: voice, autoAdvance: false }),
        );
        class AudioClock extends EventTarget {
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
            Object.assign(window, { __haramAudio: this });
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
        Object.defineProperty(window, "Audio", { value: AudioClock });
      },
      { voice: voice.id, duration: variant.durationMs / 1000 },
    );
    await page.goto("/#/quran/604");
    const listen = page.getByTestId("mushaf-rail-listen");
    if (await listen.isVisible()) await listen.click();
    else {
      await page.getByTestId("mushaf-more-actions").click();
      await page.getByTestId("mushaf-quick-audio").click();
    }
    const player = page.getByRole("region", { name: t("ar", "audioPlayer.region"), exact: true });
    await player.getByTestId("reader-audio-expand").click();
    await expect(player).toContainText(voice.ar);
    // Page 604 opens An-Nas; select Al-Ikhlas through real same-reciter track navigation.
    for (const surahNumber of [113, 112]) {
      await player.getByRole("button", { name: t("ar", "audioPlayer.previousSurah"), exact: true }).click();
      const exact = records
        .find((record) => record.surah === surahNumber)!
        .variants.find((item) => item.voiceId === voice.id)!;
      await expect
        .poll(() => page.evaluate(() => (window as unknown as { __haramAudio: HTMLAudioElement }).__haramAudio.src))
        .toContain(exact.sha256);
    }

    await expect(page.getByTestId("listening-timing-status")).toHaveText(t("ar", "quranListening.estimatedWords"));
    await page.evaluate(
      (seconds) => {
        const audio = (window as unknown as { __haramAudio: HTMLAudioElement }).__haramAudio;
        audio.currentTime = seconds;
        audio.dispatchEvent(new Event("timeupdate"));
      },
      (word.startMs + 1) / 1000,
    );
    await expect(player.locator(`[data-playback-word="true"][data-listening-verse="112:2"]`)).toHaveCount(1);
    await page.screenshot({ path: info.outputPath("highlighted-reciter.png"), scale: "css" });
  });
}
