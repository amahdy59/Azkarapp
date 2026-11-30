import { afterEach, expect, it, vi } from "vitest";
import type { MushafAudioRecord } from "./mushafAudioIntegrity";
import type { AudioVariant } from "./audioTypes";
vi.mock("./mushafAudio", () => ({
  loadMushafAudioRecords: vi.fn(),
  mushafAudioId: (surah: number) => `mushaf-surah-${surah}`,
}));
vi.mock("./resolveAudioAsset", () => ({ getAudioBaseUrl: () => "https://audio.test" }));
vi.mock("./audioOfflineCache", () => ({
  downloadVerifiedAudio: vi.fn(),
  getVerifiedAudioStatuses: vi.fn(),
  removeVerifiedAudioDownloads: vi.fn(),
}));
vi.mock("./providerTimingLoader", () => ({ loadProviderQuranTiming: vi.fn() }));
import {
  selectMushafAudioDownloads,
  downloadMushafRecordings,
  getMushafRecordingDownloadStatus,
} from "./mushafAudioDownloads";
import { downloadVerifiedAudio, getVerifiedAudioStatuses } from "./audioOfflineCache";
import { loadProviderQuranTiming } from "./providerTimingLoader";
afterEach(() => vi.clearAllMocks());
const variants = ["juhani", "baleela"].map(
  (voiceId, index) =>
    ({
      id: voiceId,
      voiceId,
      reviewStatus: "approved",
      sourceId: "mp3quran",
      relativePath: `${voiceId}.mp3`,
      sha256: String(index).repeat(64),
      durationMs: 1000,
      byteSize: 123,
      voiceName: voiceId,
      mimeType: "audio/mpeg",
    }) as AudioVariant,
);
const records = [
  { surah: 1, verseCount: 7, variants },
  { surah: 2, verseCount: 286, variants: [variants[1]!] },
] as MushafAudioRecord[];
it("downloads exactly the selected voice/surah, never another reciter's fallback", () => {
  const items = selectMushafAudioDownloads(records, "juhani");
  expect(items).toHaveLength(1);
  expect(items[0]?.url).toBe(`https://audio.test/juhani.mp3?sha256=${"0".repeat(64)}`);
  expect(selectMushafAudioDownloads(records, "juhani", 2)).toEqual([]);
  expect(selectMushafAudioDownloads(records, "baleela", 2)).toHaveLength(1);
});
it("requires matching persisted highlighting before completing a recording download", async () => {
  vi.mocked(downloadVerifiedAudio).mockImplementation(async (items, options) => {
    await options?.onSaved?.(items[0]!);
    return { assetCount: 1, byteSize: 123 };
  });
  vi.mocked(loadProviderQuranTiming).mockResolvedValue(null);
  const items = selectMushafAudioDownloads(records, "juhani"),
    signal = new AbortController().signal;
  await expect(downloadMushafRecordings(items, { signal })).rejects.toThrow("highlighting");
  vi.mocked(loadProviderQuranTiming).mockResolvedValue({} as never);
  await expect(downloadMushafRecordings(items, { signal })).resolves.toMatchObject({ assetCount: 1 });
  expect(loadProviderQuranTiming).toHaveBeenLastCalledWith(
    expect.objectContaining({
      variantId: "juhani",
      sha256: "0".repeat(64),
      quranReference: { surah: 1, ayahStart: 1, ayahEnd: 7 },
    }),
    signal,
    true,
  );
});
it("does not advertise offline readiness when only the audio is saved", async () => {
  vi.mocked(getVerifiedAudioStatuses).mockResolvedValue([{ completed: 1, total: 1, remainingBytes: 0 }]);
  vi.mocked(loadProviderQuranTiming).mockResolvedValue(null);
  const items = selectMushafAudioDownloads(records, "juhani"),
    signal = new AbortController().signal;
  expect(await getMushafRecordingDownloadStatus(items, signal)).toEqual({
    completed: 0,
    total: 1,
    remainingBytes: 0,
    savedAudio: 1,
  });
  vi.mocked(loadProviderQuranTiming).mockResolvedValue({} as never);
  expect(await getMushafRecordingDownloadStatus(items, signal)).toEqual({
    completed: 1,
    total: 1,
    remainingBytes: 0,
    savedAudio: 1,
  });
});
