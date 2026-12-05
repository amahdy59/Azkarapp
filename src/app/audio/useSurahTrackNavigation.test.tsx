import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { createInitialAudioState } from "./audioReducer";
import { DEFAULT_AUDIO_PREFERENCES } from "./audioPreferences";
import type { PlaybackPlan } from "./audioTypes";
import { buildMushafSurahPlan } from "./mushafAudio";
import { getFullSurahNumber, useSurahTrackNavigation } from "./useSurahTrackNavigation";

vi.mock("./mushafAudio", () => ({ buildMushafSurahPlan: vi.fn() }));
const plan = {
  id: "surah",
  entries: [
    {
      contentKind: "quran",
      quranRange: { surah: 67, ayahStart: 1, ayahEnd: 30 },
      mushafPages: [{ page: 562, startAyah: 1, endAyah: 12 }],
      defaultVoiceId: "voice",
      availableVoiceIds: ["voice"],
    },
  ],
} as unknown as PlaybackPlan;
const target = { ...plan, id: "target" };
afterEach(() => vi.resetAllMocks());
function setup(status: "playing" | "paused" = "playing") {
  let state = { ...createInitialAudioState(), plan, currentVoiceId: "voice", status, generation: 1 };
  const load = vi.fn();
  const read = () => state;
  const preferences = () => DEFAULT_AUDIO_PREFERENCES;
  const hook = renderHook(() => useSurahTrackNavigation(state, read, preferences, load));
  return {
    ...hook,
    load,
    replace: (value: Partial<typeof state>) => {
      state = { ...state, ...value };
      hook.rerender();
    },
  };
}
it("prepares only the selected surah, retains the current voice and preserves pause", async () => {
  vi.mocked(buildMushafSurahPlan).mockResolvedValue(target);
  const hook = setup("paused");
  expect(hook.result.current?.tracks).toHaveLength(114);
  act(() => {
    expect(hook.result.current?.select(67)).toBe(true);
  });
  await waitFor(() => expect(hook.load).toHaveBeenCalledWith(target, false, "voice"));
  expect(buildMushafSurahPlan).toHaveBeenCalledExactlyOnceWith(
    68,
    expect.objectContaining({ quranReciterId: "voice" }),
  );
  expect(hook.result.current?.pendingIndex).toBeNull();
});
it("discards a late target after Stop or a newer recording and never completes the old track", async () => {
  let resolve!: (plan: PlaybackPlan) => void;
  vi.mocked(buildMushafSurahPlan).mockImplementation(
    () =>
      new Promise((done) => {
        resolve = done;
      }),
  );
  const hook = setup();
  act(() => {
    hook.result.current?.select(67);
  });
  await waitFor(() => expect(buildMushafSurahPlan).toHaveBeenCalled());
  act(() => hook.replace({ generation: 2 }));
  await act(async () => resolve(target));
  expect(hook.load).not.toHaveBeenCalled();
  expect(hook.result.current?.pendingIndex).toBeNull();
});
it("keeps a failed selection recoverable and uses the actual available voice on retry", async () => {
  vi.mocked(buildMushafSurahPlan)
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({
      ...target,
      entries: [{ ...target.entries[0]!, defaultVoiceId: "other", availableVoiceIds: ["other"] }],
    });
  const hook = setup();
  act(() => {
    hook.result.current?.select(67);
  });
  await waitFor(() => expect(hook.result.current?.errorIndex).toBe(67));
  expect(hook.load).not.toHaveBeenCalled();
  act(() => hook.result.current?.retry());
  await waitFor(() => expect(hook.load).toHaveBeenCalledWith(expect.anything(), true, "other"));
});
it("rejects invalid boundaries and partial passages and permits cancelling a pending selection", async () => {
  expect(
    getFullSurahNumber({
      ...createInitialAudioState(),
      plan: { ...plan, entries: [{ ...plan.entries[0]!, quranRange: { surah: 67, ayahStart: 1, ayahEnd: 2 } }] },
    }),
  ).toBeNull();
  let resolve!: (plan: PlaybackPlan) => void;
  vi.mocked(buildMushafSurahPlan).mockImplementation(
    () =>
      new Promise((done) => {
        resolve = done;
      }),
  );
  const hook = setup();
  act(() => {
    expect(hook.result.current?.select(-1)).toBe(false);
    expect(hook.result.current?.select(114)).toBe(false);
    hook.result.current?.select(67);
  });
  await waitFor(() => expect(buildMushafSurahPlan).toHaveBeenCalled());
  act(() => {
    hook.result.current?.select(66);
  });
  await act(async () => resolve(target));
  expect(hook.load).not.toHaveBeenCalled();
});

it("explicit cancellation rejects a late prepared source without replacing the current recording", async () => {
  let finish!: (value: PlaybackPlan) => void;
  vi.mocked(buildMushafSurahPlan).mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const hook = setup();
  act(() => {
    hook.result.current?.select(67);
  });
  await waitFor(() => expect(buildMushafSurahPlan).toHaveBeenCalledOnce());
  expect(hook.result.current?.pendingIndex).toBe(67);
  act(() => hook.result.current?.cancelPending?.());
  expect(hook.result.current?.pendingIndex).toBeNull();
  await act(async () => finish(target));
  expect(hook.load).not.toHaveBeenCalled();
  expect(hook.result.current?.errorIndex).toBeNull();
});
