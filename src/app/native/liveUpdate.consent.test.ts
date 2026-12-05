import { afterEach, beforeEach, expect, it, vi } from "vitest";

const plugin = vi.hoisted(() => ({
  getVersionCode: vi.fn(),
  getCurrentBundle: vi.fn(),
  downloadBundle: vi.fn(),
  setNextBundle: vi.fn(),
  reload: vi.fn(),
  ready: vi.fn(),
}));
vi.mock("@capacitor/core", () => ({ registerPlugin: () => plugin }));
vi.mock("./platform", () => ({ isNativeAndroid: () => true }));
beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  plugin.getVersionCode.mockResolvedValue({ versionCode: "1" });
  plugin.getCurrentBundle.mockResolvedValue({ bundleId: "old" });
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      json: async () => ({
        bundleId: "new",
        url: "https://amahdy59.github.io/Azkarapp/live-updates/new.zip",
        checksum: "a".repeat(64),
      }),
    })),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("keeps an isolated widget preview on its packaged candidate rather than downloading production OTA", async () => {
  vi.stubEnv("VITE_WIDGET_PREVIEW", "true");
  const { checkForNativeLiveUpdate } = await import("./liveUpdate");
  expect(await checkForNativeLiveUpdate()).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
  expect(plugin.downloadBundle).not.toHaveBeenCalled();
});

it("downloads without selecting a bundle or reloading until the reader accepts", async () => {
  const { checkForNativeLiveUpdate, applyNativeLiveUpdate } = await import("./liveUpdate");
  expect(await checkForNativeLiveUpdate()).toBe(true);
  expect(plugin.downloadBundle).toHaveBeenCalledOnce();
  expect(plugin.setNextBundle).not.toHaveBeenCalled();
  expect(plugin.reload).not.toHaveBeenCalled();
  await applyNativeLiveUpdate();
  expect(plugin.setNextBundle).toHaveBeenCalledWith({ bundleId: "new" });
  expect(plugin.reload).toHaveBeenCalledOnce();
  expect(plugin.setNextBundle.mock.invocationCallOrder[0]).toBeLessThan(plugin.reload.mock.invocationCallOrder[0]!);
});

it("does not reload when there is no prepared bundle", async () => {
  const { applyNativeLiveUpdate } = await import("./liveUpdate");
  await expect(applyNativeLiveUpdate()).rejects.toThrow("No prepared native update");
  expect(plugin.setNextBundle).not.toHaveBeenCalled();
  expect(plugin.reload).not.toHaveBeenCalled();
});

it("keeps a failed activation retryable without reloading", async () => {
  const { checkForNativeLiveUpdate, applyNativeLiveUpdate } = await import("./liveUpdate");
  await checkForNativeLiveUpdate();
  plugin.setNextBundle.mockRejectedValueOnce(new Error("storage"));
  await expect(applyNativeLiveUpdate()).rejects.toThrow("storage");
  expect(plugin.reload).not.toHaveBeenCalled();
  await applyNativeLiveUpdate();
  expect(plugin.reload).toHaveBeenCalledOnce();
});

it.each([
  { bundleId: "new", url: "https://amahdy59.github.io/Azkarapp/live-updates/new.zip" },
  { bundleId: "new", url: "https://untrusted.example/new.zip", checksum: "a".repeat(64) },
])("does not pass an unverified or foreign candidate to native storage", async (manifest) => {
  vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => manifest } as Response);
  const { checkForNativeLiveUpdate } = await import("./liveUpdate");
  expect(await checkForNativeLiveUpdate()).toBe(false);
  expect(plugin.downloadBundle).not.toHaveBeenCalled();
});

it("preserves configured query parameters and forbids manifest redirects", async () => {
  vi.stubEnv(
    "VITE_NATIVE_LIVE_UPDATE_MANIFEST_URL",
    "https://amahdy59.github.io/Azkarapp/live-updates/manifest.json?channel=stable",
  );
  const { checkForNativeLiveUpdate } = await import("./liveUpdate");
  expect(await checkForNativeLiveUpdate()).toBe(true);
  const [requestedUrl, options] = vi.mocked(fetch).mock.calls[0]!;
  const url = new URL(String(requestedUrl));
  expect(url.searchParams.get("channel")).toBe("stable");
  expect(url.searchParams.has("v")).toBe(true);
  expect(options).toMatchObject({ redirect: "error", cache: "no-store" });
});

it("passes a signature and required checksum to the existing native verifier", async () => {
  const signedManifest = {
    bundleId: "new",
    url: "https://amahdy59.github.io/Azkarapp/live-updates/new.zip",
    checksum: "a".repeat(64),
    signature: "A".repeat(512),
  };
  vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => signedManifest } as Response);
  const { checkForNativeLiveUpdate } = await import("./liveUpdate");
  await checkForNativeLiveUpdate();
  expect(plugin.downloadBundle).toHaveBeenCalledWith({ artifactType: "zip", ...signedManifest });
});

it("keeps packaged startup ready and never activates a rejected or unavailable update", async () => {
  vi.mocked(fetch).mockRejectedValueOnce(new Error("redirect or unavailable"));
  const { initializeNativeLiveUpdate, applyNativeLiveUpdate } = await import("./liveUpdate");
  await expect(initializeNativeLiveUpdate()).resolves.toBeUndefined();
  expect(plugin.ready).toHaveBeenCalledOnce();
  await expect(applyNativeLiveUpdate()).rejects.toThrow("No prepared native update");
  expect(plugin.setNextBundle).not.toHaveBeenCalled();
  expect(plugin.reload).not.toHaveBeenCalled();
});

it("does not offer or activate a bundle that fails native integrity verification", async () => {
  plugin.downloadBundle.mockRejectedValueOnce(new Error("checksum mismatch"));
  const { checkForNativeLiveUpdate, applyNativeLiveUpdate } = await import("./liveUpdate");
  await expect(checkForNativeLiveUpdate()).rejects.toThrow("checksum mismatch");
  await expect(applyNativeLiveUpdate()).rejects.toThrow("No prepared native update");
  expect(plugin.reload).not.toHaveBeenCalled();
});
