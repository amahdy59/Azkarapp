import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useReaderImage } from "./useReaderImage";
import { readerArtworks } from "../learning/readerArtwork";
import { fetchLearningAsset } from "../learning/learningAssets";
vi.mock("../learning/learningAssets", () => ({ fetchLearningAsset: vi.fn() }));
afterEach(() => vi.restoreAllMocks());
describe("verified reader image lifecycle", () => {
  it("uses verified optional cache bytes, revokes old URLs and never shows the previous view while switching", async () => {
    vi.mocked(fetchLearningAsset).mockResolvedValue(new ArrayBuffer(4));
    const create = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:verified");
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const { result, rerender, unmount } = renderHook(({ artwork }) => useReaderImage(artwork), {
      initialProps: { artwork: readerArtworks.hands },
    });
    await waitFor(() => expect(result.current?.url).toBe("blob:verified"));
    const signal = vi.mocked(fetchLearningAsset).mock.calls.at(-1)![1]!;
    rerender({ artwork: readerArtworks.face });
    expect(result.current).toBeUndefined();
    expect(signal.aborted).toBe(true);
    expect(revoke).toHaveBeenCalledWith("blob:verified");
    await waitFor(() => expect(create).toHaveBeenCalledTimes(2));
    unmount();
    expect(revoke).toHaveBeenCalledTimes(2);
  });
  it("reports integrity/network failure and retries without retaining failed image data", async () => {
    vi.mocked(fetchLearningAsset)
      .mockRejectedValueOnce(new Error("checksum mismatch"))
      .mockResolvedValueOnce(new ArrayBuffer(4));
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:retried");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const { result, rerender } = renderHook(({ attempt }) => useReaderImage(readerArtworks.hands, attempt), {
      initialProps: { attempt: 0 },
    });
    await waitFor(() => expect(result.current?.failed).toBe(true));
    rerender({ attempt: 1 });
    expect(result.current).toBeUndefined();
    await waitFor(() => expect(result.current?.url).toBe("blob:retried"));
  });
});
