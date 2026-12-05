import { afterEach, describe, expect, it, vi } from "vitest";
import { parseLiveUpdateManifest } from "./liveUpdate";

const validManifest = {
  bundleId: "2026-12-04-abcdef123456",
  url: "https://amahdy59.github.io/Azkarapp/live-updates/2026-12-04-abcdef123456.zip",
  checksum: "a".repeat(64),
  minVersionCode: "1",
};

afterEach(() => vi.unstubAllEnvs());

describe("native live update manifest", () => {
  it("accepts a checksum-verified zip bundle", () => {
    expect(
      parseLiveUpdateManifest({
        bundleId: "2026-10-23.1",
        url: "https://amahdy59.github.io/Azkarapp/live-updates/2026-10-23.1.zip",
        checksum: "a".repeat(64),
        minVersionCode: "1",
      }),
    ).toEqual({
      bundleId: "2026-10-23.1",
      url: "https://amahdy59.github.io/Azkarapp/live-updates/2026-10-23.1.zip",
      checksum: "a".repeat(64),
      minVersionCode: "1",
    });
  });

  it("rejects malformed or unverifiable manifests", () => {
    expect(parseLiveUpdateManifest(null)).toBeNull();
    expect(parseLiveUpdateManifest({ bundleId: "", url: "https://example.com/a.zip" })).toBeNull();
    expect(parseLiveUpdateManifest({ bundleId: "1", url: "http://example.com/a.zip" })).toBeNull();
    expect(
      parseLiveUpdateManifest({ bundleId: "1", url: "https://example.com/a.zip", checksum: "not-a-hash" }),
    ).toBeNull();
    expect(
      parseLiveUpdateManifest({ bundleId: "1", url: "https://example.com/a.zip", minVersionCode: "not-a-number" }),
    ).toBeNull();
  });

  it("normalizes hexadecimal hashes and retains signatures for the native verifier", () => {
    expect(parseLiveUpdateManifest({ ...validManifest, checksum: "A".repeat(64) })?.checksum).toBe("a".repeat(64));
    const signed = { ...validManifest, signature: "A".repeat(512) };
    expect(parseLiveUpdateManifest(signed)).toEqual(signed);
  });

  it.each([undefined, "", "not-a-hash", "a".repeat(63), "g".repeat(64), 42])(
    "rejects invalid checksum %s",
    (checksum) => {
      expect(parseLiveUpdateManifest({ ...validManifest, checksum })).toBeNull();
    },
  );

  it.each(["", "../escape", "a/b", "a\\b", ".hidden", "a%2fb", "a".repeat(129), "bad\nname"])(
    "rejects unsafe native bundle ID %s",
    (bundleId) => expect(parseLiveUpdateManifest({ ...validManifest, bundleId })).toBeNull(),
  );

  it.each([
    "http://amahdy59.github.io/Azkarapp/live-updates/2026-12-04-abcdef123456.zip",
    "https://attacker.example/2026-12-04-abcdef123456.zip",
    "https://amahdy59.github.io/another-project/2026-12-04-abcdef123456.zip",
    "https://amahdy59.github.io/Azkarapp/live-updates/another.zip",
    `${validManifest.url}?redirect=elsewhere`,
    `${validManifest.url}#fragment`,
    validManifest.url.replace("https://", "https://user:password@"),
    validManifest.url.replace("live-updates/", "live-updates/nested/../"),
    validManifest.url.replace(".zip", "%2ezip"),
  ])("rejects a ZIP outside the configured publication path: %s", (url) => {
    expect(parseLiveUpdateManifest({ ...validManifest, url })).toBeNull();
  });

  it("supports a deliberately configured HTTPS publisher without trusting other paths or origins", () => {
    vi.stubEnv(
      "VITE_NATIVE_LIVE_UPDATE_MANIFEST_URL",
      "https://updates.example/app/live-updates/manifest.json?channel=stable",
    );
    expect(parseLiveUpdateManifest(validManifest)).toBeNull();
    expect(
      parseLiveUpdateManifest({
        ...validManifest,
        url: "https://updates.example/app/live-updates/2026-12-04-abcdef123456.zip",
      }),
    ).not.toBeNull();
  });

  it.each([
    "http://updates.example/manifest.json",
    "https://user:password@updates.example/manifest.json",
    "https://updates.example/manifest.json#fragment",
    "not-a-url",
  ])("rejects an unsafe configured manifest endpoint %s", (endpoint) => {
    vi.stubEnv("VITE_NATIVE_LIVE_UPDATE_MANIFEST_URL", endpoint);
    expect(parseLiveUpdateManifest(validManifest)).toBeNull();
  });

  it.each(["", "not-base64!", "A".repeat(343), "A".repeat(2049), 12])("rejects malformed signature %s", (signature) => {
    expect(parseLiveUpdateManifest({ ...validManifest, signature })).toBeNull();
  });

  it.each(["not-a-number", "0", "-1", "1.2", "2147483648", "9".repeat(50), 1])(
    "rejects invalid native version %s",
    (minVersionCode) => {
      expect(parseLiveUpdateManifest({ ...validManifest, minVersionCode })).toBeNull();
    },
  );

  it("rejects non-object input and permits a publisher without an optional native minimum", () => {
    expect(parseLiveUpdateManifest([])).toBeNull();
    expect(parseLiveUpdateManifest({ ...validManifest, minVersionCode: undefined })?.minVersionCode).toBeUndefined();
  });
});
