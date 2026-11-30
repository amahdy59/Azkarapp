import { Capacitor, registerPlugin } from "@capacitor/core";
import type { AudioStore } from "../audio/audioStore";
import type { AudioVariant } from "../audio/audioTypes";

interface StoredAudio {
  exists: boolean;
  uri?: string;
  size?: number;
  mime?: string;
}
export interface AudioFilesPlugin {
  stat(options: { sha256: string; size?: number; mime?: string }): Promise<StoredAudio>;
  begin(options: { sha256: string; size: number; mime: string }): Promise<{ transfer: string }>;
  append(options: { transfer: string; data: string }): Promise<void>;
  finish(options: { transfer: string }): Promise<void>;
  cancel(options: { transfer: string }): Promise<void>;
  remove(options: { sha256: string }): Promise<void>;
  clear(): Promise<void>;
}
const files = registerPlugin<AudioFilesPlugin>("AzkarAudioFiles");
const available = () => Capacitor.getPlatform() === "android" && Capacitor.isPluginAvailable("AzkarAudioFiles");
export const audioStoreAvailable = () => available() || (typeof window !== "undefined" && "caches" in window);
export const audioStreamingSupported = true;

/** Native-only bounded transfer. Browser bundles exclude this implementation. */
export async function streamAudioResponse(
  response: Response,
  expected: number,
  keepAlive: () => void,
  onBytes: (received: number) => void,
  sink: (response: Response) => Promise<void>,
) {
  const reader = response.body!.getReader();
  let received = 0;
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        keepAlive();
        if (done) {
          if (received !== expected) throw new DOMException("Recording size mismatch", "DataError");
          controller.close();
          return;
        }
        received += value.byteLength;
        if (received > expected) throw new DOMException("Recording size mismatch", "DataError");
        onBytes(received);
        controller.enqueue(value);
      } catch (error) {
        controller.error(error);
      }
    },
    cancel: () => reader.cancel(),
  });
  const headers = new Headers(response.headers);
  headers.set("content-length", String(expected));
  try {
    await sink(new Response(body, { status: 200, headers }));
    return { buffer: new ArrayBuffer(0), headers };
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
const checksum = (url: string) => {
  const value = new URL(url).searchParams.get("sha256");
  if (!value || !/^[a-f0-9]{64}$/.test(value)) throw new Error("Invalid recording identity");
  return value;
};

/** Export and old-host playback may stream via Capacitor's local file handler.
 * Native media playback uses the very same file directly, without a JS blob. */
export async function persistentAudioUrl(url: string): Promise<string | null> {
  if (!available()) return null;
  const record = await files.stat({ sha256: checksum(url) });
  return record.exists && record.uri ? Capacitor.convertFileSrc(record.uri) : null;
}

export function createNativeAudioStore(
  legacy: (AudioStore & Pick<Cache, "keys">) | null,
  plugin: AudioFilesPlugin = files,
): AudioStore {
  const write = async (url: string, response: Response, signal?: AbortSignal) => {
    signal?.throwIfAborted();
    const sha256 = checksum(url);
    const size = Number(response.headers.get("content-length"));
    const mime = response.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
    if (response.status !== 200 || !Number.isSafeInteger(size) || size <= 0 || !mime.startsWith("audio/"))
      throw new Error("Incomplete audio response");
    const reader = response.body?.getReader();
    if (!reader) throw new Error("Audio stream unavailable");
    let transfer: string | undefined;
    try {
      ({ transfer } = await plugin.begin({ sha256, size, mime }));
      while (true) {
        signal?.throwIfAborted();
        const { done, value } = await reader.read();
        if (done) break;
        for (let offset = 0; offset < value.length; offset += 48 * 1024) {
          signal?.throwIfAborted();
          let binary = "";
          for (const byte of value.subarray(offset, offset + 48 * 1024)) binary += String.fromCharCode(byte);
          await plugin.append({ transfer, data: btoa(binary) });
        }
      }
      signal?.throwIfAborted();
      await plugin.finish({ transfer });
      transfer = undefined;
    } finally {
      if (transfer) await plugin.cancel({ transfer }).catch(() => {});
      await reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  };
  const find = async (url: string, variant?: AudioVariant): Promise<StoredAudio> => {
    const sha256 = checksum(url);
    if (variant && sha256 !== variant.sha256.toLowerCase()) throw new Error("Recording identity mismatch");
    const identity = { sha256, ...(variant ? { size: variant.byteSize, mime: variant.mimeType } : {}) };
    const saved = await plugin.stat(identity);
    if (saved.exists) return saved;
    const previous = await legacy?.match(url);
    if (!previous) return saved;
    // Copy first. A failed copy/hash/stat retains the only old offline copy.
    // Legacy responses may predate explicit Content-Length metadata.
    const response = previous;
    let migration = response;
    if (!response.headers.has("content-length")) {
      if (!variant) return saved; // Only a pinned manifest may supply a missing length.
      const headers = new Headers(response.headers);
      headers.set("content-length", String(variant.byteSize));
      migration = new Response(response.body, { status: response.status, headers });
    }
    await write(url, migration);
    const verified = await plugin.stat(identity);
    if (!verified.exists) throw new Error("Native audio commit unavailable");
    await legacy?.delete(url);
    return verified;
  };
  return {
    streaming: true,
    verified: async (url, variant) => (await find(url, variant)).exists,
    match: async (url) => {
      const record = await find(url);
      if (!record.exists || !record.uri) return legacy?.match(url);
      const response = await fetch(Capacitor.convertFileSrc(record.uri));
      if (!response.ok) throw new Error("Native audio file unavailable");
      return new Response(response.body, {
        status: 200,
        headers: { "content-type": record.mime!, "content-length": String(record.size) },
      });
    },
    put: write,
    clear: async () => {
      await plugin.clear();
      // Clear the migration source too, including files with lost bookkeeping.
      // Otherwise a later readiness scan can restore a deliberately removed file.
      for (const request of (await legacy?.keys()) ?? []) await legacy!.delete(request.url);
    },
    delete: async (url) => {
      // Remove both copies, including migration checkpoints and unregistered files.
      await plugin.remove({ sha256: checksum(url) });
      await legacy?.delete(url);
      return true;
    },
  };
}

export async function openAudioStore(name: string): Promise<AudioStore> {
  if (!available()) return caches.open(name);
  const legacy = "caches" in globalThis ? await caches.open(name) : null;
  return createNativeAudioStore(legacy);
}
