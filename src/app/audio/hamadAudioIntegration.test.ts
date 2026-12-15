import { webcrypto } from "node:crypto";
import { Blob } from "node:buffer";
import { DecompressionStream } from "node:stream/web";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ALL_AZKAR } from "../content/azkar";
import { COMPREHENSIVE_DUAS } from "../content/comprehensiveDuas";
import { AUDIO_CATALOG, AUDIO_MANIFEST_VERSION } from "./audioManifest";
import { DEFAULT_AUDIO_PREFERENCES } from "./audioPreferences";
import { isAudioSourceAllowed } from "./platformAudioPolicy";
import { getPreferredVoiceId, getVoiceIdForLanguage, resolveAudioAssetById } from "./resolveAudioAsset";
import { loadAudioWaveform } from "./audioWaveform";
import { loadReviewedListeningTiming } from "./listeningTimingLoader";
import { getListeningWordCue } from "./listeningTimings";

afterEach(() => vi.unstubAllGlobals());

describe("Hamad Al-Durailem verified recordings and word timings", () => {
  it("registers all 77 verified v1/v2 recordings additively without altering defaults or existing variants", () => {
    const hamadVariants = Object.values(AUDIO_CATALOG.assets).flatMap((asset) =>
      asset.segments.flatMap((segment) =>
        segment.variants
          .filter((variant) => variant.voiceId === "hamad-al-durailem")
          .map((variant) => ({ asset, variant })),
      ),
    );
    expect(hamadVariants).toHaveLength(77);
    expect(AUDIO_MANIFEST_VERSION).toBe(10);
    expect(isAudioSourceAllowed("hamad-al-durailem", true)).toBe(true);
    expect(AUDIO_CATALOG.sources["hamad-al-durailem"]).toMatchObject({
      licenseEvidence: "https://github.com/rn0x/Adhkar-json",
    });

    for (const { asset, variant } of hamadVariants) {
      expect(variant.reviewStatus).toBe("approved");
      expect(variant.mimeType).toBe("audio/mpeg");
      expect(variant.embeddedRepetitions).toBe(1);
      expect(variant.relativePath).toBe(`audio/devotional/${asset.id}/hamad-al-durailem/${variant.sha256}.mp3`);
      const resolution = resolveAudioAssetById(asset.id)!;
      expect(resolution.availableVoiceIds).toContain("hamad-al-durailem");
      expect(resolution.availableVoiceIds).toContain(asset.defaultVoiceId);
      expect(getPreferredVoiceId({ available: true, ...resolution }, DEFAULT_AUDIO_PREFERENCES)).toBe(
        asset.defaultVoiceId,
      );
      expect(
        getVoiceIdForLanguage(
          { available: true, ...resolution },
          { ...DEFAULT_AUDIO_PREFERENCES, duaVoiceId: "hamad-al-durailem" },
          "ar",
        ),
      ).toBe("hamad-al-durailem");
    }

    // Previously English-only assets now also offer Arabic playback via Hamad Al-Durailem
    for (const id of ["ap-ref-2-english", "pur-ref-3-english"]) {
      const resolution = resolveAudioAssetById(id)!;
      expect(resolution.availableVoiceIds).toContain("hamad-al-durailem");
      expect(resolution.availableVoiceIds).toContain("english-george");
    }
  });

  it("preserves default fallback on uncovered items and loads waveforms and word timings for v1/v2 recordings", async () => {
    vi.stubGlobal("crypto", webcrypto);
    vi.stubGlobal("Blob", Blob);
    vi.stubGlobal("DecompressionStream", DecompressionStream);
    vi.stubGlobal(
      "fetch",
      async (url: string) => new Response(readFileSync(`docs/audio/timing-assets/${url.split("/").pop()}`)),
    );

    const preferences = { ...DEFAULT_AUDIO_PREFERENCES, duaVoiceId: "hamad-al-durailem" };
    const uncovered = resolveAudioAssetById("s-hm-107")!;
    expect(getPreferredVoiceId({ available: true, ...uncovered }, preferences)).toBe(uncovered.asset.defaultVoiceId);

    const allContent = [...ALL_AZKAR, ...COMPREHENSIVE_DUAS];
    for (const zikrId of ["m-hm-79", "m-hm-97", "ap-ref-2"]) {
      const zikr = allContent.find((item) => item.id === zikrId)!;
      const resolution = resolveAudioAssetById(zikr.audioAssetId!)!;
      const segment = resolution.segmentsByVoice["hamad-al-durailem"]![0]!;
      expect(await loadAudioWaveform(segment)).toHaveLength(96);

      const timing = await loadReviewedListeningTiming(segment, zikr.arabicText, "ar", new AbortController().signal);
      expect(timing, zikrId).not.toBeNull();
      expect(timing!.reviewStatus).toBe("owner-preview");
      expect(timing!.words.length).toBeGreaterThan(0);
      const firstWord = timing!.words[0]!;
      expect(getListeningWordCue(timing, (firstWord.startMs + firstWord.endMs) / 2000)).toEqual(firstWord);
    }

    for (const assetId of ["masbaha-baqiyat-salihat", "salawat-ibrahimiyyah"] as const) {
      const resolution = resolveAudioAssetById(assetId)!;
      const segment = resolution.segmentsByVoice["hamad-al-durailem"]![0]!;
      expect(await loadAudioWaveform(segment)).toHaveLength(96);
      const timing = await loadReviewedListeningTiming(
        segment,
        resolution.asset.canonicalArabicText,
        "ar",
        new AbortController().signal,
      );
      expect(timing, assetId).not.toBeNull();
      expect(timing!.reviewStatus).toBe("owner-preview");
      expect(timing!.words.length).toBeGreaterThan(0);
    }
  });
});
