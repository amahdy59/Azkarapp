import { afterEach, describe, expect, it, vi } from "vitest";
import { Capacitor } from "@capacitor/core";
import { copyDownloadedAudio, supportsNativeAudio, type AudioSessionPlugin } from "./audioSession";

const sha256 = "a".repeat(64);
const source = { url: `https://audio.test/a.mp3?sha256=${sha256}`, sha256 };
function plugin() {
  return {
    hasFile: vi.fn().mockResolvedValue({ exists: false }),
    beginFile: vi.fn().mockResolvedValue({ transfer: "transfer" }),
    appendFile: vi.fn().mockResolvedValue(undefined),
    finishFile: vi.fn().mockResolvedValue(undefined),
    cancelFile: vi.fn().mockResolvedValue(undefined),
  } as unknown as AudioSessionPlugin;
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("native system audio boundary", () => {
  it("requires Android and the installed bridge, preserving older hosts", () => {
    const platform = vi.spyOn(Capacitor, "getPlatform").mockReturnValue("web");
    const available = vi.spyOn(Capacitor, "isPluginAvailable").mockReturnValue(true);
    expect(supportsNativeAudio()).toBe(false);
    platform.mockReturnValue("android");
    available.mockReturnValue(false);
    expect(supportsNativeAudio()).toBe(false);
    available.mockReturnValue(true);
    expect(supportsNativeAudio()).toBe(true);
  });
  it("streams exact cached bytes in bounded chunks, deduplicating recordings without network", async () => {
    const bytes = Uint8Array.from({ length: 180000 }, (_, index) => index % 251);
    const match = vi.fn().mockResolvedValue(new Response(bytes, { headers: { "content-type": "audio/mpeg" } }));
    vi.stubGlobal("caches", { open: vi.fn().mockResolvedValue({ match }) });
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const native = plugin();
    await copyDownloadedAudio([source, source], new AbortController().signal, native);
    const chunks = vi
      .mocked(native.appendFile)
      .mock.calls.map(([call]) => Uint8Array.from(atob(call.data), (c) => c.charCodeAt(0)));
    expect(chunks.every((chunk) => chunk.length <= 48 * 1024)).toBe(true);
    expect([...chunks.flatMap((chunk) => [...chunk])]).toEqual([...bytes]);
    expect(native.beginFile).toHaveBeenCalledTimes(1);
    expect(native.finishFile).toHaveBeenCalledWith({ transfer: "transfer" });
    expect(native.cancelFile).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });
  it("does not transfer already verified native files, missing responses or partial downloads", async () => {
    const native = plugin();
    vi.mocked(native.hasFile).mockResolvedValueOnce({ exists: true });
    const match = vi
      .fn()
      .mockResolvedValueOnce(new Response("saved", { headers: { "content-type": "audio/mpeg" } }))
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(new Response("partial", { status: 206, headers: { "content-type": "audio/mpeg" } }));
    vi.stubGlobal("caches", { open: vi.fn().mockResolvedValue({ match }) });
    for (let index = 0; index < 3; index++) await copyDownloadedAudio([source], new AbortController().signal, native);
    expect(match).toHaveBeenCalledTimes(3);
    expect(native.hasFile).toHaveBeenCalledTimes(1);
    expect(native.beginFile).not.toHaveBeenCalled();
  });
  it("does not reactivate a removed download from a leftover native cache copy", async () => {
    const native = plugin();
    vi.mocked(native.hasFile).mockResolvedValue({ exists: true });
    vi.stubGlobal("caches", { open: vi.fn().mockResolvedValue({ match: vi.fn().mockResolvedValue(undefined) }) });
    expect(await copyDownloadedAudio([source], new AbortController().signal, native)).toEqual(new Set());
    expect(native.hasFile).not.toHaveBeenCalled();
  });
  it("cancels an interrupted transfer and keeps its original download intact", async () => {
    const native = plugin(),
      abort = new AbortController();
    const match = vi
      .fn()
      .mockImplementation(() => new Response("original audio", { headers: { "content-type": "audio/mpeg" } }));
    vi.stubGlobal("caches", { open: vi.fn().mockResolvedValue({ match }) });
    vi.mocked(native.appendFile).mockImplementation(async () => {
      abort.abort();
    });
    await expect(copyDownloadedAudio([source], abort.signal, native)).rejects.toMatchObject({ name: "AbortError" });
    expect(native.cancelFile).toHaveBeenCalledWith({ transfer: "transfer" });
    expect(native.finishFile).not.toHaveBeenCalled();
    expect(await (await match()).text()).toBe("original audio");
  });
  it("rejects invalid identity and cleans up a failed native SHA validation", async () => {
    const native = plugin();
    vi.stubGlobal("caches", {
      open: vi.fn().mockResolvedValue({
        match: vi.fn().mockImplementation(() => new Response("corrupt", { headers: { "content-type": "audio/mpeg" } })),
      }),
    });
    await expect(
      copyDownloadedAudio([{ ...source, sha256: "../escape" }], new AbortController().signal, native),
    ).rejects.toThrow("checksum");
    vi.mocked(native.finishFile).mockRejectedValue(new Error("Recording checksum mismatch"));
    await expect(copyDownloadedAudio([source], new AbortController().signal, native)).rejects.toThrow(
      "checksum mismatch",
    );
    expect(native.cancelFile).toHaveBeenCalledWith({ transfer: "transfer" });
  });
});
