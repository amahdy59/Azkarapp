import { Capacitor, registerPlugin, type PluginListenerHandle } from "@capacitor/core";
import type { AudioStatus, PlaybackPlan, ResolvedAudioSegment } from "../audio/audioTypes";
import type { ListeningBookmark } from "../audio/listeningBookmark";
import { AUDIO_CACHE_NAME } from "../audio/audioOfflineCache";

export interface NativeAudioEntry {
  id: string;
  title: string;
  artist: string;
  voice: string;
  repetitions: number;
  ritual: string;
  round: boolean;
  surah: number;
  sources: { url: string; sha256: string; variantId: string; cached?: boolean }[];
}
export interface NativeAudioSession {
  token: string;
  entries: NativeAudioEntry[];
  language?: "ar" | "en";
  theme?: "light" | "dark" | "midnight";
  entry: number;
  segment: number;
  repetition: number;
  seconds: number;
  autoPlay: boolean;
  autoAdvance: boolean;
  rate: number;
  volume: number;
  sleepDeadline: number;
  bookmark: Pick<ListeningBookmark, "context" | "ids" | "mode">;
}
export interface NativeAudioSnapshot {
  token: string;
  sequence: number;
  status: AudioStatus;
  entry: number;
  segment: number;
  repetition: number;
  seconds: number;
  duration: number;
  rate: number;
  sleepDeadline: number;
  sleepExpired: boolean;
  sampledAt: number;
  error?: string;
  bookmark?: ListeningBookmark;
  completions: { sequence: number; zikrId: string; at: number }[];
}
export interface AudioSessionPlugin {
  start(options: NativeAudioSession): Promise<NativeAudioSnapshot>;
  command(options: { token: string; action: string; value?: number }): Promise<NativeAudioSnapshot>;
  snapshot(): Promise<NativeAudioSnapshot>;
  addListener(event: "state", listener: (state: NativeAudioSnapshot) => void): Promise<PluginListenerHandle>;
  hasFile(options: { sha256: string }): Promise<{ exists: boolean; persistent?: boolean }>;
  beginFile(options: { sha256: string }): Promise<{ transfer: string }>;
  appendFile(options: { transfer: string; data: string }): Promise<void>;
  finishFile(options: { transfer: string }): Promise<void>;
  cancelFile(options: { transfer: string }): Promise<void>;
}
export const AudioSession = registerPlugin<AudioSessionPlugin>("AzkarAudio");
export const supportsNativeAudio = () =>
  Capacitor.getPlatform() === "android" && Capacitor.isPluginAvailable("AzkarAudio");

/** Browser Cache Storage remains authoritative. Only complete responses cross
 * the bridge, in bounded chunks; Android verifies their exact SHA before use.
 * No URLs, saved downloads, registry entries or bookmarks are rewritten. */
export async function copyDownloadedAudio(
  sources: readonly Pick<ResolvedAudioSegment, "url" | "sha256">[],
  signal: AbortSignal,
  plugin: AudioSessionPlugin = AudioSession,
) {
  const available = new Set<string>();
  const cache = "caches" in globalThis ? await caches.open(AUDIO_CACHE_NAME).catch(() => null) : null;
  const seen = new Set<string>();
  for (const source of sources) {
    signal.throwIfAborted();
    if (!source.sha256 || !/^[a-f0-9]{64}$/.test(source.sha256)) throw new Error("Recording checksum unavailable");
    if (seen.has(source.sha256)) continue;
    seen.add(source.sha256);
    if (
      Capacitor.isPluginAvailable("AzkarAudioFiles") &&
      (await plugin.hasFile({ sha256: source.sha256 })).persistent
    ) {
      available.add(source.sha256);
      continue;
    }
    const response = await cache?.match(source.url);
    if (!response || response.status !== 200 || !response.headers.get("content-type")?.startsWith("audio/")) continue;
    if ((await plugin.hasFile({ sha256: source.sha256 })).exists) {
      available.add(source.sha256);
      continue;
    }
    const reader = response.body?.getReader();
    if (!reader) continue;
    let transfer: string | undefined;
    try {
      ({ transfer } = await plugin.beginFile({ sha256: source.sha256 }));
      while (true) {
        signal.throwIfAborted();
        const { value, done } = await reader.read();
        if (done) break;
        for (let offset = 0; offset < value.length; offset += 48 * 1024) {
          signal.throwIfAborted();
          let binary = "";
          for (const byte of value.subarray(offset, offset + 48 * 1024)) binary += String.fromCharCode(byte);
          await plugin.appendFile({ transfer, data: btoa(binary) });
        }
      }
      signal.throwIfAborted();
      await plugin.finishFile({ transfer });
      available.add(source.sha256);
      transfer = undefined;
    } finally {
      if (transfer) await plugin.cancelFile({ transfer }).catch(() => {});
      await reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  }
  return available;
}

export function sessionBookmark(plan: PlaybackPlan): NativeAudioSession["bookmark"] {
  return {
    context: plan.context,
    ids: plan.entries.map((entry) => entry.zikrId),
    mode: plan.entries.some((entry) => entry.playbackMode === "repeat-prescribed-count")
      ? "repeat-prescribed-count"
      : "play-once",
  };
}
