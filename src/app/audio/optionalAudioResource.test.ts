import { afterEach, expect, it, vi } from "vitest";
import { webcrypto, createHash } from "node:crypto";
import { Blob } from "node:buffer";
import { DecompressionStream } from "node:stream/web";
import { gzipSync } from "node:zlib";
import { readOptionalAudioResource } from "./optionalAudioResource";

afterEach(() => vi.unstubAllGlobals());
function setup(value = { ready: true }) {
  vi.stubGlobal("crypto", webcrypto);
  vi.stubGlobal("Blob", Blob);
  vi.stubGlobal("DecompressionStream", DecompressionStream);
  const files = new Map<string, Response>();
  vi.stubGlobal("caches", {
    open: async () => ({
      match: async (url: string) => files.get(url)?.clone(),
      put: async (url: string, response: Response) => {
        files.set(url, response.clone());
      },
      delete: async (url: string) => files.delete(url),
    }),
  });
  const bytes = gzipSync(JSON.stringify(value)),
    sha = createHash("sha256").update(bytes).digest("hex");
  const fetcher = vi.fn(async () => new Response(bytes));
  vi.stubGlobal("fetch", fetcher);
  return { files, fetcher, sha };
}
it("stores only verified bytes and reopens them offline without a service worker", async () => {
  const { files, fetcher, sha } = setup();
  expect(await readOptionalAudioResource(sha)).toEqual({ ready: true });
  expect(files.size).toBe(1);
  expect([...files.values()][0]?.headers.get("content-length")).toBeTruthy();
  fetcher.mockRejectedValue(new Error("offline"));
  expect(await readOptionalAudioResource(sha, undefined, true)).toEqual({ ready: true });
  expect(fetcher).toHaveBeenCalledOnce();
});
it("repairs a corrupt cached copy and never stores corrupt network bytes", async () => {
  const { files, fetcher, sha } = setup();
  files.set(`/__timing-assets__/${sha}.bin`, new Response("corrupt"));
  fetcher.mockResolvedValueOnce(new Response("wrong"));
  expect(await readOptionalAudioResource(sha)).toBeNull();
  expect(files.size).toBe(0);
  expect(await readOptionalAudioResource(sha)).toEqual({ ready: true });
});
it("preserves verified cached bytes when a superseded status scan cancels decoding", async () => {
  const { files, fetcher, sha } = setup();
  let started!: () => void;
  const reading = new Promise<void>((resolve) => {
    started = resolve;
  });
  const saved = new Response(
    new ReadableStream({
      pull() {
        started();
      },
    }),
  );
  files.set(`/__timing-assets__/${sha}.bin`, saved);
  const controller = new AbortController();
  const result = readOptionalAudioResource(sha, controller.signal, true);
  await reading;
  controller.abort();
  await expect(result).rejects.toMatchObject({ name: "AbortError" });
  expect(files.size).toBe(1);
  expect(fetcher).not.toHaveBeenCalled();
});
it("bounds decompressed data, missing offline resources and cancellation", async () => {
  const { sha, fetcher } = setup({ ready: true, content: "a".repeat(2_000_001) } as { ready: boolean });
  expect(await readOptionalAudioResource(sha)).toBeNull();
  expect(await readOptionalAudioResource(sha, undefined, true)).toBeNull();
  expect(fetcher).toHaveBeenCalledOnce();
  const controller = new AbortController();
  controller.abort();
  await expect(readOptionalAudioResource(sha, controller.signal)).rejects.toMatchObject({ name: "AbortError" });
});
