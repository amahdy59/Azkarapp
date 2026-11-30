import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_AUDIO_PREFERENCES } from "../audio/audioPreferences";
import type { PlaybackPlan } from "../audio/audioTypes";
import { buildNativeQueue, resolveNativePlan } from "./nativeAudioPlan";

const downloads = vi.hoisted(() => vi.fn());
vi.mock("../audio/mushafAudioDownloads", () => ({ getMushafRecordingDownloads: downloads }));
const sha = "c".repeat(64);
function plan(surah = 2): PlaybackPlan {
  return {
    id: "mushaf",
    createdAt: 0,
    context: { category: "miscellaneous", routineMode: "complete", source: "single", subCategory: "mushaf" },
    entries: [
      {
        entryId: "selected",
        zikrId: `mushaf-surah-${surah}`,
        canonicalKey: "selected",
        audioAssetId: "selected",
        titleArabic: "عنوان",
        titleEnglish: "Title",
        contentKind: "quran",
        repetitions: 1,
        prescribedRepetitions: 1,
        repetitionUnit: "zikr",
        playbackMode: "play-once",
        supportedModes: ["play-once"],
        defaultVoiceId: "alafasy",
        availableVoiceIds: ["alafasy"],
        quranRange: { surah, ayahStart: 1, ayahEnd: 286 },
        mushafPages: [{ page: 2, ayahStart: 1, ayahEnd: 5 }],
        segmentsByVoice: {
          alafasy: [
            {
              id: "segment",
              variantId: "selected",
              voiceId: "alafasy",
              voiceName: "Reciter",
              sourceName: "Reviewed",
              attribution: "Reviewed",
              url: `https://audio.test/${surah}.mp3?sha256=${sha}`,
              sha256: sha,
              durationMs: 1000,
              mimeType: "audio/mpeg",
            },
          ],
        },
      },
    ],
  };
}
function recording(surah: number) {
  return {
    assetId: `mushaf-surah-${surah}`,
    quranReference: { surah },
    url: `https://audio.test/${surah}.mp3?sha256=${sha}`,
    variant: { id: "selected", sha256: sha, voiceId: "alafasy" },
  };
}
beforeEach(() => {
  downloads.mockReset();
  downloads.mockResolvedValue([1, 2, 3].map(recording));
});
describe("native exact-recording queue", () => {
  it("prepares same-reciter background surah transport using metadata without Quran page loads", async () => {
    const queue = await buildNativeQueue(plan(), 0, new AbortController().signal);
    expect(queue.entry).toBe(1);
    expect(queue.entries.map((entry) => entry.surah)).toEqual([1, 2, 3]);
    expect(queue.entries.every((entry) => entry.voice === "alafasy" && !("arabicText" in entry))).toBe(true);
    expect(downloads).toHaveBeenCalledWith("alafasy");
  });
  it("never jumps over unavailable recordings or substitutes a voice", async () => {
    downloads.mockResolvedValue([2, 4].map(recording));
    const queue = await buildNativeQueue(plan(), 0, new AbortController().signal);
    expect(queue.entries.map((entry) => entry.surah)).toEqual([2]);
    downloads.mockResolvedValue([1, 3].map(recording));
    await expect(buildNativeQueue(plan(), 0, new AbortController().signal)).rejects.toThrow("Selected recording");
  });
  it("rejects changed exact-recording identity and stale preparation", async () => {
    downloads.mockResolvedValue([{ ...recording(2), variant: { id: "changed", sha256: sha } }]);
    await expect(buildNativeQueue(plan(), 0, new AbortController().signal)).rejects.toThrow("identity changed");
    const abort = new AbortController();
    abort.abort();
    await expect(buildNativeQueue(plan(), 0, abort.signal)).rejects.toMatchObject({ name: "AbortError" });
  });
  it("resolves embedded repetitions exactly and never rounds up a prescribed count", () => {
    const base = plan();
    const entry = base.entries[0]!;
    const alternate = { ...entry.segmentsByVoice.alafasy![0]!, embeddedRepetitions: 3 };
    const input = {
      ...base,
      entries: [
        {
          ...entry,
          prescribedRepetitions: 100,
          repetitions: 100,
          playbackMode: "repeat-prescribed-count" as const,
          supportedModes: ["play-once", "repeat-prescribed-count"] as const,
          segmentsByVoice: { alafasy: [alternate] },
        },
      ],
    } as unknown as PlaybackPlan;
    expect(resolveNativePlan(input, DEFAULT_AUDIO_PREFERENCES).entries[0]?.repetitions).toBe(1);
    const divisible = { ...input, entries: [{ ...input.entries[0]!, prescribedRepetitions: 99 }] };
    expect(resolveNativePlan(divisible, DEFAULT_AUDIO_PREFERENCES).entries[0]?.repetitions).toBe(33);
  });
});
