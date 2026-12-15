import { webcrypto } from "node:crypto";
import { Blob } from "node:buffer";
import { existsSync, readFileSync } from "node:fs";
import { DecompressionStream } from "node:stream/web";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AUTHENTIC_AZKAR_COLLECTION } from "../content/authenticAzkar";
import { DEFAULT_AUDIO_PREFERENCES } from "./audioPreferences";
import { buildCounterPlaybackPlan } from "./buildCounterPlaybackPlan";
import { hasCounterAudio } from "./counterAudioLinks";
import { loadAudioWaveform } from "./audioWaveform";
import { loadReviewedListeningTiming } from "./listeningTimingLoader";
import { getListeningWordCue } from "./listeningTimings";

afterEach(() => vi.unstubAllGlobals());

function stubLocalTimingAssets() {
  vi.stubGlobal("crypto", webcrypto);
  vi.stubGlobal("Blob", Blob);
  vi.stubGlobal("DecompressionStream", DecompressionStream);
  vi.stubGlobal("fetch", async (url: string) => {
    const fileName = url.split("/").pop()!;
    const assetPath = `docs/audio/timing-assets/${fileName}`;
    const resolvedPath = existsSync(assetPath) ? assetPath : `public/data/listening-timings/${fileName}`;
    return new Response(readFileSync(resolvedPath));
  });
}

describe("Masbaha and Friday Salawat catalog audio links", () => {
  it("resolves verified learning plans with waveforms and aligned timings for all 9 Masbaha presets", async () => {
    stubLocalTimingAssets();

    for (const item of AUTHENTIC_AZKAR_COLLECTION) {
      expect(hasCounterAudio("masbaha", item.id), item.id).toBe(true);
      const plan = buildCounterPlaybackPlan({
        scope: "masbaha",
        itemId: item.id,
        titleArabic: item.shortNameAr,
        titleEnglish: item.shortNameEn,
        preferences: DEFAULT_AUDIO_PREFERENCES,
      });
      expect(plan, item.id).not.toBeNull();
      expect(plan!.context.purpose).toBe("learning");
      expect(plan!.context.subCategory).toBe("masbaha");
      const entry = plan!.entries[0]!;
      expect(entry.repetitions).toBe(1);
      expect(entry.availableVoiceIds.length).toBeGreaterThan(0);

      for (const voiceId of entry.availableVoiceIds.filter((v) => v !== "english-george")) {
        const segment = entry.segmentsByVoice[voiceId]?.[0];
        expect(segment, `${item.id}:${voiceId}`).toBeDefined();
        expect(await loadAudioWaveform(segment!)).toHaveLength(96);
        const timing = await loadReviewedListeningTiming(
          segment!,
          entry.arabicText ?? item.textAr,
          "ar",
          new AbortController().signal,
        );
        expect(timing, `${item.id}:${voiceId}`).not.toBeNull();
        expect(timing!.words.length).toBeGreaterThan(0);
        const firstWord = timing!.words[0]!;
        expect(getListeningWordCue(timing, (firstWord.startMs + firstWord.endMs) / 2000)).toEqual(firstWord);
      }
    }
  });

  it("resolves verified learning plans for Friday Salawat formulas and rejects unrecorded ones", async () => {
    stubLocalTimingAssets();

    for (const id of ["salawat_short", "salawat_ibrahimiyyah"] as const) {
      expect(hasCounterAudio("friday_salawat", id)).toBe(true);
      const plan = buildCounterPlaybackPlan({
        scope: "friday_salawat",
        itemId: id,
        titleArabic: id,
        titleEnglish: id,
        preferences: { ...DEFAULT_AUDIO_PREFERENCES, duaVoiceId: "hamad-al-durailem" },
      });
      expect(plan, id).not.toBeNull();
      expect(plan!.context.purpose).toBe("learning");
      expect(plan!.context.subCategory).toBe("friday_salawat");
      const entry = plan!.entries[0]!;
      expect(entry.availableVoiceIds).toContain("opendua-muhammad-jumah");
      expect(entry.availableVoiceIds).toContain("hamad-al-durailem");

      const hamadSegment = entry.segmentsByVoice["hamad-al-durailem"]![0]!;
      expect(await loadAudioWaveform(hamadSegment)).toHaveLength(96);
      const timing = await loadReviewedListeningTiming(
        hamadSegment,
        entry.arabicText!,
        "ar",
        new AbortController().signal,
      );
      expect(timing, id).not.toBeNull();
      expect(timing!.words.length).toBeGreaterThan(0);
    }

    expect(hasCounterAudio("friday_salawat", "salawat_tashahhud")).toBe(false);
    expect(
      buildCounterPlaybackPlan({
        scope: "friday_salawat",
        itemId: "salawat_tashahhud",
        titleArabic: "tashahhud",
        titleEnglish: "tashahhud",
      }),
    ).toBeNull();
  });
});
