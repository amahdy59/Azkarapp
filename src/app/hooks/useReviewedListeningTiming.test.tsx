import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { loadReviewedQuranTiming, loadReviewedListeningTiming } from "../audio/listeningTimingLoader";
import type { ResolvedAudioSegment } from "../audio/audioTypes";
import type { QuranTimingAnnotation } from "../audio/quranTimings";
import { useReviewedQuranTimingState, useListeningTimingState } from "./useReviewedListeningTiming";

vi.mock("../audio/listeningTimingLoader", () => ({
  loadReviewedQuranTiming: vi.fn(),
  loadReviewedListeningTiming: vi.fn(),
}));
afterEach(() => vi.resetAllMocks());
const segment = { variantId: "one", sha256: "a".repeat(64), durationMs: 1000 } as ResolvedAudioSegment;
const annotation = { variantId: "one", verses: [] } as unknown as QuranTimingAnnotation;
it("offers an explicit retry after a missing timing resource and exposes truthful loading state", async () => {
  vi.mocked(loadReviewedQuranTiming).mockResolvedValueOnce(null).mockResolvedValueOnce(annotation);
  const hook = renderHook(() => useReviewedQuranTimingState(segment));
  expect(hook.result.current.loading).toBe(true);
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  expect(hook.result.current.timing).toBeNull();
  act(hook.result.current.retry);
  expect(hook.result.current.loading).toBe(true);
  await waitFor(() => expect(hook.result.current.timing).toBe(annotation));
  expect(loadReviewedQuranTiming).toHaveBeenCalledTimes(2);
});
it("cancels a late annotation after changing the recording", async () => {
  let finish!: (value: QuranTimingAnnotation) => void;
  vi.mocked(loadReviewedQuranTiming)
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    )
    .mockResolvedValueOnce(null);
  const hook = renderHook(({ selected }) => useReviewedQuranTimingState(selected), {
    initialProps: { selected: segment },
  });
  hook.rerender({ selected: { ...segment, variantId: "two" } });
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  await act(async () => finish(annotation));
  expect(hook.result.current.timing).toBeNull();
});

it("reports devotional timing availability and retries only the requested recording/text/language", async () => {
  vi.mocked(loadReviewedListeningTiming).mockResolvedValueOnce(null).mockResolvedValueOnce(null);
  const hook = renderHook(() => useListeningTimingState(segment, "fixture", "en"));
  expect(hook.result.current.loading).toBe(true);
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  expect(hook.result.current.timing).toBeNull();
  act(hook.result.current.retry);
  expect(hook.result.current.loading).toBe(true);
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  expect(loadReviewedListeningTiming).toHaveBeenCalledTimes(2);
  expect(loadReviewedListeningTiming).toHaveBeenLastCalledWith(segment, "fixture", "en", expect.any(AbortSignal));
});
