import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { useWorshipAudio } from "./useWorshipAudio";
import type { AudioController } from "../audio/AudioProvider";
import { worshipClip } from "../learning/worship";
import { createInitialAudioState } from "../audio/audioReducer";
import type { PlaybackPlan } from "../audio/audioTypes";

const controller = () => {
  const audio = {
    state: createInitialAudioState(),
    preferences: {},
    startPlan: vi.fn((plan: PlaybackPlan) => {
      audio.state = { ...audio.state, status: "playing", plan, currentTime: 0 };
      return true;
    }),
    play: vi.fn(() => {
      audio.state = { ...audio.state, status: "playing" };
    }),
    pause: vi.fn(() => {
      audio.state = { ...audio.state, status: "paused" };
    }),
    replay: vi.fn(() => {
      audio.state = { ...audio.state, currentTime: 0, status: "playing" };
    }),
  };
  return audio as unknown as AudioController;
};
let reviewedPlan: PlaybackPlan;

// These assertions exercise request ownership and exact registry matching.
// Load the real registry before timing assertions, independently of cold transforms.
beforeAll(async () => {
  const [{ ALL_AZKAR }, { buildPlaybackPlan }] = await Promise.all([
    import("../content/azkarCore"),
    import("../audio/buildPlaybackPlan"),
  ]);
  const clip = worshipClip("say-in-prayer-ruku-tasbih")!;
  reviewedPlan = buildPlaybackPlan({
    zikrs: [ALL_AZKAR.find((item) => item.id === clip.existingContent?.id && item.arabicText === clip.spokenText)!],
    context: { category: "morning", routineMode: "complete", source: "single", purpose: "learning" },
    mode: "play-once",
    preferences: controller().preferences,
    audioLanguage: "ar",
  });
  expect(reviewedPlan.entries.length).toBeGreaterThan(0);
});

describe("instruction audio isolation", () => {
  it.each(["pause", "cancel"] as const)("%s cancels a request waiting for the audio module", async (action) => {
    const audio = controller();
    const request = vi.fn();
    const { result, rerender } = renderHook(
      ({ ready }) => useWorshipAudio(ready ? audio : undefined, request, "lesson-P-00:1"),
      { initialProps: { ready: false } },
    );
    act(() => result.current.listen("say-in-prayer-ruku-tasbih"));
    expect(request).toHaveBeenCalledOnce();
    act(() => result.current[action]());
    rerender({ ready: true });
    await act(async () => {});
    expect(audio.startPlan).not.toHaveBeenCalled();
    expect(result.current.notice).toBeNull();
    expect(result.current.activeClipId).toBeNull();
  });
  it.each(["pause", "cancel"] as const)(
    "%s prevents an in-flight plan from starting after resolution",
    async (action) => {
      let resolve!: (plan: PlaybackPlan) => void;
      const audio = {
        ...controller(),
        buildMushafSurahPlan: vi.fn(
          () =>
            new Promise<PlaybackPlan>((done) => {
              resolve = done;
            }),
        ),
      };
      const { result } = renderHook(() => useWorshipAudio(audio, undefined, "lesson-P-00:1"));
      act(() => result.current.listen("quran-1"));
      await waitFor(() => expect(audio.buildMushafSurahPlan).toHaveBeenCalledOnce());
      act(() => result.current[action]());
      await act(async () => resolve(reviewedPlan));
      expect(audio.startPlan).not.toHaveBeenCalled();
      expect(result.current.notice).toBeNull();
      expect(result.current.activeClipId).toBeNull();
    },
  );
  it("does not resume or pause a replacement plan owned by another listening context", async () => {
    const audio = controller();
    const { result, rerender, unmount } = renderHook(() => useWorshipAudio(audio, undefined, "p05"));
    act(() => result.current.listen("say-in-prayer-ruku-tasbih"));
    await waitFor(() => expect(audio.startPlan).toHaveBeenCalledOnce());
    audio.state = { ...audio.state, plan: { ...reviewedPlan, id: "another-learning-plan" }, status: "paused" };
    rerender();
    expect(result.current.activeClipId).toBeNull();
    act(() => result.current.pause());
    expect(audio.pause).not.toHaveBeenCalled();
    act(() => result.current.listen("say-in-prayer-ruku-tasbih"));
    await waitFor(() => expect(audio.startPlan).toHaveBeenCalledTimes(2));
    expect(audio.play).not.toHaveBeenCalled();
    act(() => result.current.cancel());
    expect(result.current.activeClipId).toBeNull();
    expect(audio.pause).toHaveBeenCalledOnce();
    act(() => result.current.listen("say-in-prayer-ruku-tasbih"));
    await waitFor(() => expect(audio.startPlan).toHaveBeenCalledTimes(3));
    expect(audio.play).not.toHaveBeenCalled();
    unmount();
    expect(audio.pause).toHaveBeenCalledTimes(2);
  });
  it("retains ownership when native preparation resolves the same logical plan into a copy", async () => {
    const audio = controller();
    const { result, rerender } = renderHook(() => useWorshipAudio(audio, undefined, "p05"));
    act(() => result.current.listen("say-in-prayer-ruku-tasbih"));
    await waitFor(() => expect(audio.startPlan).toHaveBeenCalledOnce());
    audio.state = { ...audio.state, plan: { ...audio.state.plan! }, status: "paused", currentTime: 11 };
    rerender();
    expect(result.current.paused).toBe(true);
    expect(result.current.activeClipId).toBe("say-in-prayer-ruku-tasbih");
    act(() => result.current.listen("say-in-prayer-ruku-tasbih"));
    expect(audio.play).toHaveBeenCalledOnce();
    expect(audio.startPlan).toHaveBeenCalledOnce();
    expect(audio.state.currentTime).toBe(11);
  });
  it("marks exact canonical audio as learning and plays once without changing its transcript", async () => {
    const audio = controller();
    const { result } = renderHook(() => useWorshipAudio(audio, undefined, "p05"));
    act(() => result.current.listen("say-in-prayer-ruku-tasbih"));
    await waitFor(() => expect(audio.startPlan).toHaveBeenCalledTimes(1));
    const plan = vi.mocked(audio.startPlan).mock.calls[0]![0];
    expect(plan.context.purpose).toBe("learning");
    expect(plan.entries[0]?.arabicText).toBe(worshipClip("say-in-prayer-ruku-tasbih")?.spokenText);
    expect(plan.entries[0]?.repetitions).toBe(1);
  });
  it("does not substitute the existing opening dua for a different approved source wording", async () => {
    const audio = controller();
    const { result } = renderHook(() => useWorshipAudio(audio, undefined, "p02"));
    act(() => result.current.listen("say-opening-bukhari-744"));
    await waitFor(() => expect(result.current.notice).toBe("audioUnavailable"));
    expect(audio.startPlan).not.toHaveBeenCalled();
  });
  it("cancels a pending request on navigation and pauses only learning-owned playback", async () => {
    const request = vi.fn();
    const audio = controller();
    const { result, rerender, unmount } = renderHook(
      ({ ready, stage }) => useWorshipAudio(ready ? audio : undefined, request, stage),
      { initialProps: { ready: false, stage: "w01" } },
    );
    act(() => result.current.listen("say-pur-ref-1"));
    expect(request).toHaveBeenCalledOnce();
    rerender({ ready: true, stage: "w02" });
    await waitFor(() => expect(result.current.notice).toBeNull());
    expect(audio.startPlan).not.toHaveBeenCalled();
    act(() => result.current.pause());
    unmount();
    expect(audio.pause).not.toHaveBeenCalled();
  });
  it("retains the selected recording on pause and resumes its timestamp without rebuilding", async () => {
    const audio = controller();
    const { result, rerender } = renderHook(() => useWorshipAudio(audio, undefined, "lesson-P-00:2"));
    act(() => result.current.listen("say-in-prayer-ruku-tasbih"));
    await waitFor(() => expect(result.current.activeClipId).toBe("say-in-prayer-ruku-tasbih"));
    audio.state = { ...audio.state, currentTime: 8, duration: 20 };
    rerender();
    act(() => result.current.pause());
    rerender();
    expect(result.current.activeClipId).toBe("say-in-prayer-ruku-tasbih");
    expect(result.current.paused).toBe(true);
    expect(result.current.currentTime).toBe(8);
    act(() => result.current.listen("say-in-prayer-ruku-tasbih"));
    rerender();
    expect(audio.play).toHaveBeenCalledOnce();
    expect(audio.startPlan).toHaveBeenCalledOnce();
    expect(result.current.currentTime).toBe(8);
    expect(result.current.playing).toBe(true);
    act(() => result.current.replay());
    rerender();
    expect(audio.replay).toHaveBeenCalledOnce();
    expect(result.current.currentTime).toBe(0);
  });
  it("exposes duration progress, playback rate controls, error state, and replay for learning audio", async () => {
    const replaySpy = vi.fn();
    const rateSpy = vi.fn();
    const audio = controller();
    audio.replay = replaySpy;
    audio.setPlaybackRate = rateSpy;
    const { result, rerender } = renderHook(({ ctrl }) => useWorshipAudio(ctrl, undefined, "lesson-P-00:2"), {
      initialProps: { ctrl: audio },
    });
    act(() => result.current.listen("say-in-prayer-ruku-tasbih"));
    await waitFor(() => expect(result.current.activeClipId).toBe("say-in-prayer-ruku-tasbih"));
    audio.state = { ...audio.state, currentTime: 3.4, duration: 12, playbackRate: 1.25 };
    rerender({ ctrl: audio });
    expect(result.current.playing).toBe(true);
    expect(result.current.currentTime).toBe(3.4);
    expect(result.current.duration).toBe(12.0);
    expect(result.current.playbackRate).toBe(1.25);
    expect(result.current.hasError).toBe(false);
    act(() => result.current.replay());
    expect(replaySpy).toHaveBeenCalledOnce();
    act(() => result.current.setPlaybackRate?.(1.5));
    expect(rateSpy).toHaveBeenCalledWith(1.5);
    rerender({
      ctrl: {
        ...audio,
        state: { ...audio.state, status: "error", currentTime: 0, duration: 0, playbackRate: 1 },
      } as unknown as AudioController,
    });
    expect(result.current.hasError).toBe(true);
  });

  it("links say-takbir and say-refuge-before-reading to verified catalog audio as learning playback", async () => {
    for (const [clipId, expectedZikrId, expectedAssetId] of [
      ["say-takbir", "s-hm-106-allahu-akbar", "s-hm-106-allahu-akbar"],
      ["say-refuge-before-reading", "misc-ref-14", "opendua-misc-ref-14"],
    ] as const) {
      const audio = controller();
      const { result } = renderHook(() => useWorshipAudio(audio, undefined, "p01"));
      act(() => result.current.listen(clipId));
      await waitFor(() => expect(audio.startPlan).toHaveBeenCalledOnce());
      const plan = vi.mocked(audio.startPlan).mock.calls[0]![0];
      expect(plan.context.purpose).toBe("learning");
      expect(plan.entries[0]?.zikrId).toBe(expectedZikrId);
      expect(plan.entries[0]?.audioAssetId).toBe(expectedAssetId);
      expect(plan.entries[0]?.repetitions).toBe(1);
    }
  });
});
