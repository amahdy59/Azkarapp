import { afterEach, describe, expect, it, vi } from "vitest";
import { createNativeAudioStore, type AudioFilesPlugin } from "./audioStore";
import type { AudioVariant } from "../audio/audioTypes";

const sha256 = "a".repeat(64);
const url = `https://audio.test/recording.mp3?sha256=${sha256}`;
const variant = { sha256, byteSize: 120000, mimeType: "audio/mpeg" } as AudioVariant;
const response = (size = variant.byteSize) =>
  new Response(new Uint8Array(size), {
    headers: { "content-type": "audio/mpeg", "content-length": String(size) },
  });
const fixture = () => {
  const plugin: AudioFilesPlugin = {
    stat: vi.fn().mockResolvedValue({ exists: false }),
    begin: vi.fn().mockResolvedValue({ transfer: "token" }),
    append: vi.fn().mockResolvedValue(undefined),
    finish: vi.fn().mockResolvedValue(undefined),
    cancel: vi.fn().mockResolvedValue(undefined),
    remove: vi.fn().mockResolvedValue(undefined),
    clear: vi.fn().mockResolvedValue(undefined),
  };
  const legacy = {
    match: vi.fn().mockResolvedValue(undefined),
    put: vi.fn(),
    delete: vi.fn().mockResolvedValue(true),
    keys: vi.fn().mockResolvedValue([]),
  };
  return { plugin, legacy, store: createNativeAudioStore(legacy, plugin) };
};
afterEach(() => vi.restoreAllMocks());

describe("persistent native audio store", () => {
  it("streams bounded bridge chunks and publishes only after the complete body", async () => {
    const { store, plugin } = fixture();
    await store.put(url, response());
    expect(plugin.begin).toHaveBeenCalledWith({ sha256, size: variant.byteSize, mime: variant.mimeType });
    const chunks = vi.mocked(plugin.append).mock.calls.map(([call]) => atob(call.data).length);
    expect(chunks.reduce((sum, size) => sum + size, 0)).toBe(variant.byteSize);
    expect(chunks.every((size) => size <= 48 * 1024)).toBe(true);
    expect(plugin.finish).toHaveBeenCalledWith({ transfer: "token" });
    expect(plugin.cancel).not.toHaveBeenCalled();
  });
  it("retains the old copy after failed native checksum/commit", async () => {
    const { store, plugin, legacy } = fixture();
    legacy.match.mockResolvedValue(response());
    vi.mocked(plugin.finish).mockRejectedValue(new Error("Checksum mismatch"));
    await expect(store.verified!(url, variant)).rejects.toThrow("Checksum mismatch");
    expect(plugin.cancel).toHaveBeenCalledWith({ transfer: "token" });
    expect(legacy.delete).not.toHaveBeenCalled();
  });
  it("removes the old copy only after exact destination verification", async () => {
    const { store, plugin, legacy } = fixture();
    legacy.match.mockResolvedValue(response());
    vi.mocked(plugin.stat).mockResolvedValueOnce({ exists: false }).mockResolvedValueOnce({ exists: true });
    expect(await store.verified!(url, variant)).toBe(true);
    expect(plugin.stat).toHaveBeenLastCalledWith({ sha256, size: variant.byteSize, mime: variant.mimeType });
    expect(legacy.delete).toHaveBeenCalledWith(url);
    expect(vi.mocked(plugin.finish).mock.invocationCallOrder[0]).toBeLessThan(
      legacy.delete.mock.invocationCallOrder[0]!,
    );
  });
  it("retains the old copy when a destination cannot be re-opened", async () => {
    const { store, plugin, legacy } = fixture();
    legacy.match.mockResolvedValue(response());
    await expect(store.verified!(url, variant)).rejects.toThrow("commit unavailable");
    expect(plugin.finish).toHaveBeenCalledOnce();
    expect(legacy.delete).not.toHaveBeenCalled();
  });
  it("checks existing native bytes without reading the legacy cache or JS file body", async () => {
    const { store, plugin, legacy } = fixture();
    vi.mocked(plugin.stat).mockResolvedValue({ exists: true });
    expect(await store.verified!(url, variant)).toBe(true);
    expect(legacy.match).not.toHaveBeenCalled();
    expect(plugin.begin).not.toHaveBeenCalled();
  });
  it("cancels an interrupted write and never publishes the temporary file", async () => {
    const { store, plugin } = fixture();
    const abort = new AbortController();
    vi.mocked(plugin.append).mockImplementation(async () => {
      abort.abort();
    });
    await expect(store.put(url, response(), abort.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(plugin.cancel).toHaveBeenCalledWith({ transfer: "token" });
    expect(plugin.finish).not.toHaveBeenCalled();
  });
  it("rejects partial responses, missing size and a different manifest identity", async () => {
    const { store, plugin } = fixture();
    await expect(store.put(url, new Response("partial", { status: 206 }))).rejects.toThrow("Incomplete");
    await expect(store.put(url, new Response("missing metadata"))).rejects.toThrow("Incomplete");
    await expect(store.verified!(url, { ...variant, sha256: "b".repeat(64) })).rejects.toThrow("identity mismatch");
    expect(plugin.begin).not.toHaveBeenCalled();
  });
  it("deletes both stores and can clear native orphan files without registry entries", async () => {
    const { store, plugin, legacy } = fixture();
    await store.delete(url);
    expect(plugin.remove).toHaveBeenCalledWith({ sha256 });
    expect(legacy.delete).toHaveBeenCalledWith(url);
    await store.clear!();
    expect(plugin.clear).toHaveBeenCalledOnce();
  });
  it("clears legacy files missing from the download registry so they cannot migrate back", async () => {
    const { store, plugin, legacy } = fixture();
    const orphan = new Request(`https://audio.test/orphan.mp3?sha256=${"b".repeat(64)}`);
    legacy.keys.mockResolvedValue([new Request(url), orphan]);
    await store.clear!();
    expect(plugin.clear).toHaveBeenCalledOnce();
    expect(legacy.delete).toHaveBeenCalledWith(url);
    expect(legacy.delete).toHaveBeenCalledWith(orphan.url);
  });
});
