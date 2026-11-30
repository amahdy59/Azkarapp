declare const __TIMING_ASSET_BASE__: string;
export const OPTIONAL_AUDIO_CACHE = "azkar-listening-timings-v1";

/** Content-addressed optional data: checked before use/cache, bounded in both forms.
 * Explicit cache access also supports Android without a service worker. */
export async function readOptionalAudioResource(
  sha: string,
  signal?: AbortSignal,
  cacheOnly = false,
): Promise<unknown> {
  if (!/^[a-f0-9]{64}$/.test(sha)) return null;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.throwIfAborted();
  signal?.addEventListener("abort", cancel, { once: true });
  const timeout = setTimeout(cancel, 15_000);
  const base = typeof __TIMING_ASSET_BASE__ === "string" ? __TIMING_ASSET_BASE__ : "/__timing-assets__/";
  const url = `${base}${sha}.bin`;
  const decode = async (response: Response) => {
    if (!response.ok || Number(response.headers.get("content-length")) > 250_000) return null;
    const bytes = await boundedBytes(response.body, 250_000, controller.signal);
    if (!bytes) return null;
    const digest = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))]
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("");
    if (digest !== sha) return null;
    const decoded = await boundedBytes(
      new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
      2_000_000,
      controller.signal,
    );
    if (!decoded) return null;
    return { value: JSON.parse(new TextDecoder().decode(decoded)), bytes };
  };
  try {
    const cache =
      typeof caches === "undefined" ? undefined : await caches.open(OPTIONAL_AUDIO_CACHE).catch(() => undefined);
    const saved = await cache?.match(url);
    if (saved) {
      const result = await decode(saved).catch(() => null);
      // A superseded status scan cancels decoding; that is not evidence of corrupt bytes.
      controller.signal.throwIfAborted();
      if (result) return result.value;
      await cache?.delete(url);
    }
    if (cacheOnly) return null;
    const response = await fetch(url, { signal: controller.signal });
    const result = await decode(response);
    if (!result || controller.signal.aborted) return null;
    await cache
      ?.put(
        url,
        new Response(result.bytes, {
          headers: {
            "content-type": "application/octet-stream",
            "content-length": String(result.bytes.byteLength),
            "cache-control": "public, max-age=31536000, immutable",
          },
        }),
      )
      .catch(() => undefined);
    return result.value;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", cancel);
  }
}

async function boundedBytes(stream: ReadableStream<Uint8Array> | null, limit: number, signal: AbortSignal) {
  if (!stream) return null;
  const reader = stream.getReader(),
    chunks: Uint8Array[] = [];
  let size = 0;
  const cancel = () => {
    void reader.cancel().catch(() => undefined);
  };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    while (true) {
      signal.throwIfAborted();
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value.slice());
    }
    signal.throwIfAborted();
    const result = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return result.buffer;
  } finally {
    signal.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}
