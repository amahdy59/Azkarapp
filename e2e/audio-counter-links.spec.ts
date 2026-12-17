import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";
import partitions from "../src/app/audio/ownerTimingPartitions.json" with { type: "json" };
import { expandOwnerTiming, type OwnerTimingPack } from "../src/app/audio/ownerTimingPreviews";
import { AUDIO_WAVEFORM_PACK_SHA } from "../src/app/audio/audioWaveformPack";
import { AUTHENTIC_AZKAR_COLLECTION } from "../src/app/content/authenticAzkar";
import { revealAudioReadingOptions } from "./helpers/audio-reading-options";

test.use({ serviceWorkers: "block" });

async function stubAudioElementAndSeed(page: import("@playwright/test").Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en", reduceMotion: true }, profile: { isGuest: true } }),
    );
    class EstimatedAudio extends EventTarget {
      src = "";
      currentTime = 0;
      duration = 30;
      volume = 1;
      muted = false;
      playbackRate = 1;
      paused = true;
      ended = false;
      constructor() {
        super();
        Object.assign(window, { __estimatedAudio: this });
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
    Object.defineProperty(window, "Audio", { value: EstimatedAudio });
  });
}

function readTimingAnnotation(arabicText: string, variantIdPrefix: string) {
  const digest = createHash("sha256").update(arabicText).digest("hex");
  for (const partition of partitions) {
    const pack = JSON.parse(
      gunzipSync(readFileSync(`docs/audio/timing-assets/${partition.sha256}.bin`)).toString(),
    ) as OwnerTimingPack;
    const record = pack.records.find((item) => item.h === digest && item.v.some((id) => id.includes(variantIdPrefix)));
    if (record) {
      const annotation = expandOwnerTiming(pack, record, arabicText);
      if (!("words" in annotation)) throw new Error("Expected word-level timing annotation");
      return { partition, record, annotation };
    }
  }
  throw new Error(`Missing timing record for ${variantIdPrefix}`);
}

test("@cross-browser Masbaha Listen loads audio on demand, switches to Hamad Al-Durailem, and highlights words", async ({
  page,
}) => {
  await stubAudioElementAndSeed(page);
  const baqiyat = AUTHENTIC_AZKAR_COLLECTION.find((item) => item.id === "auth_baqiyat_salihat")!;
  const { partition, record, annotation } = readTimingAnnotation(
    baqiyat.textAr,
    "masbaha-baqiyat-salihat-hamad-al-durailem",
  );

  const timingRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("__timing-assets__") && !request.url().includes(AUDIO_WAVEFORM_PACK_SHA))
      timingRequests.push(request.url());
  });

  await page.goto("/#/counter");
  await expect(page.getByTestId("masbaha-utility-listen")).toBeVisible();
  expect(timingRequests).toHaveLength(0);

  await page.getByTestId("counter-zikr-filter").click();
  await page.getByTestId("zikr-option-auth_baqiyat_salihat").click();

  await page.getByTestId("masbaha-utility-listen").click();
  const player = page.getByRole("region", { name: "Audio player", exact: true });
  await expect(player).toBeVisible();

  await player.getByTestId("reader-audio-expand").click();
  await player.getByRole("button", { name: "Audio options", exact: true }).click();
  const options = page.getByRole("dialog", { name: "Audio options", exact: true });
  await options.getByTestId("audio-reciter-select").click();
  await page.getByRole("option", { name: "Hamad Al-Durailem", exact: true }).click();

  await expect
    .poll(() =>
      page.evaluate(() =>
        new URL((window as unknown as { __estimatedAudio: HTMLAudioElement }).__estimatedAudio.src).searchParams.get(
          "sha256",
        ),
      ),
    )
    .toBe(record.s);

  await revealAudioReadingOptions(page);
  const readingOptions = options.locator(".audio-reading-options");
  await expect(readingOptions.getByRole("switch", { name: "Highlight words", exact: true })).toBeChecked();
  expect(timingRequests.some((url) => url.includes(partition.sha256))).toBe(true);

  await page.keyboard.press("Escape");
  await page.evaluate(
    (time) => {
      const audio = (window as unknown as { __estimatedAudio: HTMLAudioElement }).__estimatedAudio;
      audio.currentTime = time;
      audio.dispatchEvent(new Event("timeupdate"));
    },
    (annotation.words[0]!.startMs + 20) / 1000,
  );
  await expect(player.locator("[data-listening-word]")).toHaveCount(1);
});

test("@cross-browser Friday Salawat Listen supports salawat_short and salawat_ibrahimiyyah and omits unrecorded formula", async ({
  page,
}) => {
  await stubAudioElementAndSeed(page);
  const ibrahimiyyahText =
    "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ";
  const { record, annotation } = readTimingAnnotation(ibrahimiyyahText, "salawat-ibrahimiyyah-hamad-al-durailem");

  await page.goto("/#/friday/salawat");
  const toggle = page.getByTestId("salawat-audio-toggle");
  await expect(toggle).toBeVisible();
  await toggle.click();

  const player = page.getByRole("region", { name: "Audio player", exact: true });
  await expect(player).toBeVisible();

  await page.getByTestId("salawat-formula-filter").click();
  await page.getByTestId("salawat-formula-option-salawat_ibrahimiyyah").click();
  await toggle.click();

  await player.getByTestId("reader-audio-expand").click();
  await player.getByRole("button", { name: "Audio options", exact: true }).click();
  const options = page.getByRole("dialog", { name: "Audio options", exact: true });
  await options.getByTestId("audio-reciter-select").click();
  await page.getByRole("option", { name: "Hamad Al-Durailem", exact: true }).click();

  await expect
    .poll(() =>
      page.evaluate(() =>
        new URL((window as unknown as { __estimatedAudio: HTMLAudioElement }).__estimatedAudio.src).searchParams.get(
          "sha256",
        ),
      ),
    )
    .toBe(record.s);

  await page.keyboard.press("Escape");
  await page.evaluate(
    (time) => {
      const audio = (window as unknown as { __estimatedAudio: HTMLAudioElement }).__estimatedAudio;
      audio.currentTime = time;
      audio.dispatchEvent(new Event("timeupdate"));
    },
    (annotation.words[0]!.startMs + 20) / 1000,
  );
  await expect(player.locator("[data-listening-word]")).toHaveCount(1);

  await player.locator(".audio-minimize").click();
  await page.getByTestId("salawat-formula-filter").click();
  await page.getByTestId("salawat-formula-option-salawat_tashahhud").click();
  await expect(page.getByTestId("salawat-audio-toggle")).toHaveCount(0);
});

test("@cross-browser Worship guide say-takbir and say-refuge-before-reading link verified catalog audio", async ({
  page,
}) => {
  await stubAudioElementAndSeed(page);

  await page.goto("/#/learn/guides/prayer/lesson-P-00");
  const takbirCard = page.locator('[data-recitation="say-takbir"]');
  await expect(takbirCard).toBeVisible();
  const takbirToggle = takbirCard.locator(".worship-audio-toggle");
  await expect(takbirToggle).toBeVisible();
  await takbirToggle.click();

  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { __estimatedAudio?: HTMLAudioElement }).__estimatedAudio?.src ?? ""),
    )
    .toContain("s-hm-106-allahu-akbar");

  await page.getByRole("button", { name: "Next step", exact: true }).click();
  const openingCard = page.locator('[data-recitation="say-opening-bukhari-744"]');
  await expect(openingCard).toBeVisible();
  await expect(openingCard.locator(".worship-audio-toggle")).toHaveCount(0);

  const refugeCard = page.locator('[data-recitation="say-refuge-before-reading"]');
  await expect(refugeCard).toBeVisible();
  await refugeCard.locator(".worship-audio-toggle").click();

  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { __estimatedAudio?: HTMLAudioElement }).__estimatedAudio?.src ?? ""),
    )
    .toMatch(
      /\/audio\/devotional\/opendua-misc-ref-14\/opendua-muhammad-jumah\/98fc6347d9d25f2b095cfb006eb6ead5f237301da560dd1e31bddd613766be4b\.mp3\?sha256=98fc6347d9d25f2b095cfb006eb6ead5f237301da560dd1e31bddd613766be4b$/,
    );
});
