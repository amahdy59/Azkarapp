import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { loadMushafPage } from "../content/qcfMushaf";
import { useQuranPlaybackPage } from "./useQuranPlaybackPage";

vi.mock("../content/qcfMushaf", () => ({ loadMushafPage: vi.fn() }));
afterEach(() => vi.resetAllMocks());
const pages = [
  { page: 48, startAyah: 282, endAyah: 282 },
  { page: 49, startAyah: 282, endAyah: 286 },
];
it("follows a verse across printed page boundaries by the existing semantic word position", async () => {
  vi.mocked(loadMushafPage).mockImplementation(async (page) => [
    {
      k: "2:282",
      w:
        page === 48
          ? [
              [1, "", 0, "fixture"],
              [2, "", 0, "fixture"],
            ]
          : [
              [3, "", 0, "fixture"],
              [4, "", 0, "fixture"],
            ],
    },
  ]);
  const hook = renderHook(({ position }) => useQuranPlaybackPage(pages, "2:282", { verseKey: "2:282", position }), {
    initialProps: { position: 1 },
  });
  await waitFor(() => expect(loadMushafPage).toHaveBeenCalledTimes(2));
  act(() => hook.rerender({ position: 3 }));
  await waitFor(() => expect(hook.result.current).toBe(1));
  act(() => hook.rerender({ position: 2 }));
  expect(hook.result.current).toBe(0);
  expect(loadMushafPage).toHaveBeenCalledTimes(2);
});
it("keeps a verse fallback after unavailable page data and rejects a word from another verse", async () => {
  vi.mocked(loadMushafPage).mockRejectedValue(new Error("offline"));
  const hook = renderHook(() => useQuranPlaybackPage(pages, "2:282", { verseKey: "2:283", position: 3 }));
  await waitFor(() => expect(loadMushafPage).toHaveBeenCalledTimes(2));
  expect(hook.result.current).toBe(0);
});
