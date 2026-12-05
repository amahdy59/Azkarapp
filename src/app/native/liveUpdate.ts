import { registerPlugin } from "@capacitor/core";
import type { LiveUpdatePlugin } from "@capawesome/capacitor-live-update";
import { isNativeAndroid } from "./platform";

// The Android implementation is discovered by Capacitor at runtime. Keeping
// the package import type-only prevents native-only code from entering the web
// bundle while preserving the same plugin contract on Android.
const LiveUpdate = registerPlugin<LiveUpdatePlugin>("LiveUpdate");

const DEFAULT_MANIFEST_URL = "https://amahdy59.github.io/Azkarapp/live-updates/manifest.json";
const REQUEST_TIMEOUT_MS = 15_000;
let preparedBundleId: string | undefined;

export interface NativeLiveUpdateManifest {
  bundleId: string;
  url: string;
  checksum: string;
  signature?: string;
  minVersionCode?: string;
}

export function liveUpdateManifestUrl() {
  return import.meta.env.VITE_NATIVE_LIVE_UPDATE_MANIFEST_URL || DEFAULT_MANIFEST_URL;
}

export function parseLiveUpdateManifest(value: unknown): NativeLiveUpdateManifest | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Record<string, unknown>;
  // Bundle IDs become native directory names; the publisher emits a sibling ZIP.
  if (
    typeof candidate.bundleId !== "string" ||
    !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(candidate.bundleId) ||
    typeof candidate.url !== "string"
  )
    return null;
  try {
    const manifestUrl = new URL(liveUpdateManifestUrl());
    if (manifestUrl.protocol !== "https:" || manifestUrl.username || manifestUrl.password || manifestUrl.hash)
      return null;
    const expectedUrl = new URL(`${candidate.bundleId}.zip`, new URL(".", manifestUrl));
    if (candidate.url !== expectedUrl.href) return null;
  } catch {
    return null;
  }
  if (typeof candidate.checksum !== "string" || !/^[a-f0-9]{64}$/i.test(candidate.checksum)) {
    return null;
  }
  if (
    candidate.signature !== undefined &&
    (typeof candidate.signature !== "string" ||
      candidate.signature.length < 344 ||
      candidate.signature.length > 2048 ||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(candidate.signature))
  )
    return null;
  if (
    candidate.minVersionCode !== undefined &&
    (typeof candidate.minVersionCode !== "string" ||
      !/^\d{1,10}$/.test(candidate.minVersionCode) ||
      Number(candidate.minVersionCode) < 1 ||
      Number(candidate.minVersionCode) > 2_147_483_647)
  ) {
    return null;
  }
  return {
    bundleId: candidate.bundleId,
    url: candidate.url,
    checksum: candidate.checksum.toLowerCase(),
    ...(candidate.signature ? { signature: candidate.signature } : {}),
    ...(candidate.minVersionCode ? { minVersionCode: candidate.minVersionCode } : {}),
  };
}

async function fetchManifest(): Promise<NativeLiveUpdateManifest | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const url = new URL(liveUpdateManifestUrl());
    if (url.protocol !== "https:" || url.username || url.password || url.hash) return null;
    url.searchParams.set("v", String(Date.now()));
    const response = await fetch(url.href, {
      cache: "no-store",
      redirect: "error",
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return parseLiveUpdateManifest(await response.json());
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function checkForNativeLiveUpdate(): Promise<boolean> {
  if (import.meta.env.VITE_WIDGET_PREVIEW === "true") return false;
  if (!isNativeAndroid() || !navigator.onLine) return false;
  const manifest = await fetchManifest();
  if (!manifest) return false;

  const versionCode = (await LiveUpdate.getVersionCode()).versionCode;
  if (manifest.minVersionCode && Number(versionCode) < Number(manifest.minVersionCode)) return false;

  const current = await LiveUpdate.getCurrentBundle();
  if (current.bundleId === manifest.bundleId) return false;

  await LiveUpdate.downloadBundle({
    artifactType: "zip",
    bundleId: manifest.bundleId,
    url: manifest.url,
    checksum: manifest.checksum,
    ...(manifest.signature ? { signature: manifest.signature } : {}),
  });
  preparedBundleId = manifest.bundleId;
  window.dispatchEvent(new Event("azkar-update-available"));
  return true;
}

export async function initializeNativeLiveUpdate() {
  if (!isNativeAndroid()) return;
  // Must happen before any download or bundle switch so the rollback timer can
  // distinguish a working bundle from one that failed during startup.
  await LiveUpdate.ready();
  void checkForNativeLiveUpdate().catch(() => {
    // OTA is optional. The bundled app remains the source of truth when the
    // network, manifest, or bundle is unavailable.
  });
}

export async function applyNativeLiveUpdate() {
  if (!isNativeAndroid()) return;
  if (!preparedBundleId) throw new Error("No prepared native update");
  await LiveUpdate.setNextBundle({ bundleId: preparedBundleId });
  await LiveUpdate.reload();
}
