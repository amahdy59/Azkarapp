import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAyahClipboard } from "./useAyahClipboard";

const source = vi.hoisted(() => ({ text: vi.fn(), translation: vi.fn(), write: vi.fn() }));
vi.mock("../content/qcfMushaf", () => ({ loadCanonicalAyahText: source.text }));
vi.mock("../content/quranTranslations", () => ({ loadAyahEnglishTranslation: source.translation }));
describe("selected ayah copy boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    source.text.mockResolvedValue("Canonical source fixture");
    source.translation.mockResolvedValue("Translation fixture");
    source.write.mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText: source.write }, configurable: true });
  });
  it("loads no content until requested, copies complete source/translation and serializes requests", async () => {
    const { result } = renderHook(() => useAyahClipboard({ key: "2:6", page: 3 }, "en"));
    expect(source.text).not.toHaveBeenCalled();
    await act(async () => {
      await Promise.all([result.current.copy(), result.current.copy()]);
    });
    expect(source.text).toHaveBeenCalledExactlyOnceWith("2:6", 3);
    expect(source.write).toHaveBeenCalledExactlyOnceWith(
      "Canonical source fixture\n\nTranslation fixture\n— Saheeh International",
    );
    expect(result.current.feedback).not.toBe("");
    expect(result.current.copying).toBe(false);
  });
  it("does not copy a late response after selection changes", async () => {
    let resolve!: (value: string) => void;
    source.text.mockReturnValueOnce(
      new Promise<string>((done) => {
        resolve = done;
      }),
    );
    const { result, rerender } = renderHook(({ key }) => useAyahClipboard({ key, page: 3 }, "en"), {
      initialProps: { key: "2:6" },
    });
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.copy();
    });
    rerender({ key: "2:7" });
    await act(async () => {
      resolve("Old source fixture");
      await pending;
    });
    expect(source.write).not.toHaveBeenCalled();
    expect(result.current.feedback).toBe("");
  });
  it("reports unavailable clipboard and permits retry without opening a dialog", async () => {
    source.write.mockRejectedValueOnce(new Error("Clipboard unavailable"));
    const { result } = renderHook(() => useAyahClipboard({ key: "2:6", page: 3 }, "en"));
    await act(async () => {
      await result.current.copy();
    });
    expect(result.current.feedback).toMatch(/Could not copy/);
    await act(async () => {
      await result.current.copy();
    });
    await waitFor(() => expect(source.write).toHaveBeenCalledTimes(2));
    expect(result.current.feedback).toMatch(/copied/i);
  });
});
