import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { useWorshipAudio } from "./useWorshipAudio";
import type { AudioController } from "../audio/AudioProvider";
import { worshipClip } from "../learning/worship";

const controller = () =>
  ({
    state: { status: "idle", plan: null },
    preferences: {},
    startPlan: vi.fn(() => true),
    pause: vi.fn(),
  }) as unknown as AudioController;

// These assertions exercise request ownership and exact registry matching.
// Load the real registry before timing assertions, independently of cold transforms.
beforeAll(async () => {
  await Promise.all([import("../content/azkarCore"), import("../audio/buildPlaybackPlan")]);
});

describe("instruction audio isolation", () => {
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
});
