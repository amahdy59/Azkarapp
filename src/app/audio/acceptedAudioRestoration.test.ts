import { describe, expect, it } from "vitest";
import acceptance from "../../../docs/audio/accepted-restoration-2026-12-04.json";
import { ALL_AZKAR } from "../content/azkar";
import { COMPREHENSIVE_DUAS } from "../content/comprehensiveDuas";
import { AUDIO_CATALOG } from "./audioManifest";
import { DEFAULT_AUDIO_PREFERENCES } from "./audioPreferences";
import { resolveAudioAsset, getVoiceIdForLanguage } from "./resolveAudioAsset";
import { resolveListeningTiming } from "./listeningTimings";
import { estimateAudioDownloadBytes } from "./audioOfflineCache";

describe("owner-accepted corrected recording restoration", () => {
  it("restores all four exact shared assignments in both languages without changing reviewed reading text", () => {
    const content = [...ALL_AZKAR, ...COMPREHENSIVE_DUAS];
    for (const [id, assetId] of Object.entries(acceptance.assignments)) {
      const zikr = content.find((z) => z.id === id)!;
      const resolution = resolveAudioAsset(zikr);
      expect(resolution.available, id).toBe(true);
      if (!resolution.available) throw new Error(`Restoration unavailable: ${id}`);
      const accepted = acceptance.assets[assetId as keyof typeof acceptance.assets];
      const acceptedWithoutLegacyPaths = {
        ...accepted,
        segments: accepted.segments.map((segment) => ({
          ...segment,
          variants: segment.variants.map(({ relativePath: _legacyPath, ...rest }) => rest),
        })),
      };
      expect(resolution.asset).toMatchObject(acceptedWithoutLegacyPaths);
      expect(resolution.asset.id).toBe(assetId);
      expect(resolution.asset.canonicalArabicText).toBe(zikr.arabicText);
      expect(resolution.availableVoiceIds).toEqual(["abdullah-muhammad", "english-george"]);
      for (const language of ["ar", "en"] as const) {
        const voice = getVoiceIdForLanguage(resolution, DEFAULT_AUDIO_PREFERENCES, language)!;
        const segment = resolution.segmentsByVoice[voice][0];
        const variant = accepted.segments[0].variants.find((v) => v.voiceId === voice)!;
        expect(segment.sha256).toBe(variant.sha256);
        expect(segment.url).toContain(`/audio/devotional/${assetId}/${voice}/${variant.sha256}.mp3`);
        expect(segment.durationMs).toBe(variant.durationMs);
        expect(
          resolveListeningTiming(segment, language === "ar" ? zikr.arabicText : zikr.translation, language),
        ).toBeNull();
      }
    }
  });
  it("downloads one exact recording for the morning/evening/sleep shared group and retains v1 historical assets", () => {
    const shared = ALL_AZKAR.filter((z) => ["m-hm-85", "e-hm-85", "s-hm-109"].includes(z.id));
    expect(shared).toHaveLength(3);
    expect(new Set(shared.map((z) => z.audioAssetId)).size).toBe(1);
    expect(estimateAudioDownloadBytes(shared, { ...DEFAULT_AUDIO_PREFERENCES, duaVoiceId: "abdullah-muhammad" })).toBe(
      301868,
    );
    expect(AUDIO_CATALOG.assets["friday-dua-18"].segments[0].variants[0].sha256).toBe(
      "e8c8075b87cc1293c566116ca1a4933fbde5fe00add8dde687b58f27d984bf26",
    );
    expect(AUDIO_CATALOG.assets["m-hm-85"].segments[0].variants[0].sha256).toBe(
      "7e2f9375e5db6186b0df9c79c60dd5c06898f42b644fa8ebcbb7e6bece642c5c",
    );
  });
});
