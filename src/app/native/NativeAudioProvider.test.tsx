import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioProvider, type AudioController } from "../audio/AudioProvider";
import type { PlaybackPlan } from "../audio/audioTypes";
import type { NativeAudioSession, NativeAudioSnapshot } from "./audioSession";
import { restoreListeningPlan } from "../audio/listeningBookmark";

const bridge = vi.hoisted(() => ({
  start: vi.fn(),
  command: vi.fn(),
  snapshot: vi.fn(),
  addListener: vi.fn(),
  copy: vi.fn(),
  remove: vi.fn(),
}));
vi.mock("./audioSession", () => ({
  supportsNativeAudio: () => true,
  AudioSession: bridge,
  copyDownloadedAudio: bridge.copy,
  sessionBookmark: (plan: PlaybackPlan) => ({
    context: plan.context,
    ids: plan.entries.map((e) => e.zikrId),
    mode: "play-once",
  }),
}));
vi.mock("../audio/listeningBookmark", async (original) => ({
  ...(await original<typeof import("../audio/listeningBookmark")>()),
  restoreListeningPlan: vi.fn(),
}));

const checksum = "b".repeat(64);
const plan: PlaybackPlan = {
  id: "test-plan",
  createdAt: 0,
  context: { category: "morning", routineMode: "core", source: "section" },
  entries: ["first", "second"].map((id) => ({
    entryId: id,
    zikrId: id,
    canonicalKey: id,
    audioAssetId: id,
    titleArabic: id,
    titleEnglish: id,
    contentKind: "dua",
    repetitions: 1,
    prescribedRepetitions: 1,
    repetitionUnit: "zikr",
    playbackMode: "play-once",
    supportedModes: ["play-once"],
    defaultVoiceId: "abdullah-muhammad",
    availableVoiceIds: ["abdullah-muhammad"],
    segmentsByVoice: {
      "abdullah-muhammad": [
        {
          id,
          variantId: id,
          voiceId: "abdullah-muhammad",
          voiceName: "Voice",
          sourceName: "Reviewed",
          attribution: "Reviewed",
          url: `https://audio.test/${id}.mp3?sha256=${checksum}`,
          sha256: checksum,
          durationMs: 12000,
          mimeType: "audio/mpeg",
        },
      ],
    },
  })),
};
let listener: (state: NativeAudioSnapshot) => void;
let current: NativeAudioSnapshot;
let latest: AudioController;
function capture(value: AudioController) {
  latest = value;
}
function makeSnapshot(session: NativeAudioSession): NativeAudioSnapshot {
  const entry = session.entries[session.entry]!;
  return {
    token: session.token,
    sequence: 1,
    status: session.autoPlay ? "playing" : "paused",
    entry: session.entry,
    segment: session.segment,
    repetition: session.repetition,
    seconds: session.seconds,
    duration: 12,
    sampledAt: Date.now(),
    rate: session.rate,
    sleepDeadline: session.sleepDeadline,
    sleepExpired: false,
    completions: [],
    bookmark: {
      ...session.bookmark,
      version: 1,
      savedAt: Date.now(),
      entry: session.entry,
      segment: session.segment,
      repetition: session.repetition,
      seconds: session.seconds,
      voice: entry.voice,
      fingerprint: `${entry.sources[session.segment]!.variantId}:${checksum}`,
    },
  };
}
function emit(patch: Partial<NativeAudioSnapshot>) {
  current = { ...current, ...patch, sequence: current.sequence + 1, sampledAt: Date.now() };
  listener(current);
}
beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  vi.stubGlobal(
    "Audio",
    vi.fn(() => {
      throw new Error("Native playback must not create HTML audio");
    }),
  );
  current = { token: "", sequence: 0, status: "idle", completions: [] } as unknown as NativeAudioSnapshot;
  bridge.copy.mockResolvedValue(new Set());
  bridge.snapshot.mockImplementation(async () => current);
  bridge.addListener.mockImplementation(async (_event, callback) => {
    listener = callback;
    return { remove: bridge.remove };
  });
  bridge.start.mockImplementation(async (session: NativeAudioSession) => {
    current = makeSnapshot(session);
    return current;
  });
  bridge.command.mockImplementation(async ({ action, value }) => {
    const patch: Partial<NativeAudioSnapshot> = {};
    if (action === "pause" || action === "play") patch.status = action === "pause" ? "paused" : "playing";
    if (action === "seek") patch.seconds = value;
    if (action === "rate") patch.rate = value;
    if (action === "sleep") patch.sleepDeadline = value;
    if (action === "stop") patch.status = "idle";
    current = { ...current, ...patch, sequence: current.sequence + 1, sampledAt: Date.now() };
    return current;
  });
  vi.mocked(restoreListeningPlan).mockResolvedValue(plan);
});
afterEach(() => {
  vi.unstubAllGlobals();
});
async function start() {
  render(<AudioProvider onControllerReady={capture} />);
  await waitFor(() => expect(bridge.addListener).toHaveBeenCalled());
  act(() => {
    expect(latest.startPlan(plan)).toBe(true);
  });
  await waitFor(() => expect(latest.state.status).toBe("playing"));
}

describe("Android-owned audio controller", () => {
  it("uses one native session and mirrors pause, seek, speed and external state", async () => {
    await start();
    expect(globalThis.Audio).not.toHaveBeenCalled();
    expect(bridge.start).toHaveBeenCalledTimes(1);
    expect(bridge.start.mock.calls[0]![0].entries).toHaveLength(2);
    act(() => latest.pause());
    await waitFor(() => expect(latest.state.status).toBe("paused"));
    act(() => {
      latest.seek(7);
      latest.setPlaybackRate(1.5);
    });
    await waitFor(() => expect(latest.state.playbackRate).toBe(1.5));
    expect(latest.state.currentTime).toBe(7);
    expect(latest.state.completionSequence).toBe(0);
    await act(async () => emit({ status: "playing", seconds: 9 }));
    expect(latest.getPlaybackTime!()).toBeGreaterThanOrEqual(9);
    expect(bridge.start).toHaveBeenCalledTimes(1);
  });
  it("reconciles every native natural ending without restarting playback", async () => {
    await start();
    const now = Date.now();
    await act(async () =>
      emit({
        entry: 1,
        seconds: 3,
        bookmark: { ...current.bookmark!, entry: 1, seconds: 3, fingerprint: `second:${checksum}` },
        completions: [{ sequence: 1, zikrId: "first", at: now }],
      }),
    );
    expect(latest.currentEntry?.zikrId).toBe("second");
    expect(latest.state.completedEntryId).toBe("first");
    await act(async () =>
      emit({
        status: "ended",
        seconds: 12,
        bookmark: { ...current.bookmark!, seconds: 12 },
        completions: [
          { sequence: 1, zikrId: "first", at: now },
          { sequence: 2, zikrId: "second", at: now + 1 },
        ],
      }),
    );
    expect(latest.state.completedEntries).toHaveLength(2);
    expect(latest.state.completionSequence).toBe(2);
    expect(bridge.start).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("azkarapp.listening-bookmark.v1")).toBeNull();
  });
  it("ignores stale session events after Stop and aborts pending source preparation", async () => {
    await start();
    const old = current;
    act(() => latest.stop());
    await waitFor(() => expect(latest.state.status).toBe("idle"));
    await act(async () => listener({ ...old, sequence: 999, status: "playing" }));
    expect(latest.state.status).toBe("idle");
    let finish: () => void = () => {};
    bridge.copy.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    act(() => {
      latest.startPlan(plan);
    });
    await waitFor(() => expect(bridge.copy).toHaveBeenCalledTimes(2));
    act(() => latest.stop());
    await act(async () => finish());
    expect(latest.state.status).toBe("idle");
    expect(bridge.start).toHaveBeenCalledTimes(1);
  });
  it("rejoins a surviving service from validated identities without a second start", async () => {
    current = makeSnapshot({
      token: "existing",
      entries: [
        {
          id: "first",
          voice: "abdullah-muhammad",
          sources: [{ variantId: "first", sha256: checksum }],
        } as NativeAudioSession["entries"][number],
      ],
      entry: 0,
      segment: 0,
      repetition: 0,
      seconds: 6,
      autoPlay: true,
      autoAdvance: true,
      rate: 1,
      volume: 1,
      sleepDeadline: 0,
      bookmark: { context: plan.context, ids: ["first", "second"], mode: "play-once" },
    });
    render(<AudioProvider onControllerReady={capture} />);
    await waitFor(() => expect(latest.state.status).toBe("playing"));
    expect(restoreListeningPlan).toHaveBeenCalled();
    expect(latest.state.currentTime).toBe(6);
    expect(bridge.start).not.toHaveBeenCalled();
  });
  it("mirrors a native sleep expiry without recording a natural ending", async () => {
    await start();
    act(() => latest.setSleepTimer!(15));
    await waitFor(() => expect(bridge.command).toHaveBeenCalledWith(expect.objectContaining({ action: "sleep" })));
    await act(async () => emit({ status: "paused", sleepDeadline: 0, sleepExpired: true }));
    expect(latest.state.announcement).toBe("sleep-timer-ended");
    expect(latest.state.completionSequence).toBe(0);
    expect(latest.sleepDeadline).toBeNull();
  });
  it("stops on private-data clearing without rewriting the erased bookmark", async () => {
    await start();
    await act(async () => emit({ status: "paused" }));
    expect(localStorage.getItem("azkarapp.listening-bookmark.v1")).not.toBeNull();
    act(() => window.dispatchEvent(new Event("azkar-private-data-cleared")));
    await waitFor(() => expect(bridge.command).toHaveBeenCalledWith(expect.objectContaining({ action: "stop" })));
    expect(latest.state.status).toBe("idle");
    expect(localStorage.getItem("azkarapp.listening-bookmark.v1")).toBeNull();
  });
});
