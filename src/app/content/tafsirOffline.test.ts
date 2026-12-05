import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { readFile } from "node:fs/promises";
import { webcrypto } from "node:crypto";
import { Blob } from "node:buffer";
import { gzipSync, gunzipSync } from "node:zlib";
import { createOfflineTafsir } from "./tafsirOffline";
import { createTafsirReader, sha256 } from "./tafsir";
import { TAFSIR_MANIFESTS, TAFSIR_RELEASE } from "./tafsirAnchor";
import type { TafsirControl, TafsirSnapshot, TafsirStore } from "./tafsirStore";

beforeEach(() => {
  vi.stubGlobal("crypto", webcrypto);
  vi.stubGlobal("Blob", Blob);
});
afterEach(() => vi.unstubAllGlobals());

// Contract adapter for orchestration tests. Real IDB atomicity is tested in browsers.
function memoryStore() {
  let state: TafsirControl = { generation: 0, active: null };
  const rows = new Map<string, ArrayBuffer>();
  const store: TafsirStore = {
    async snapshot(): Promise<TafsirSnapshot> {
      return { control: { ...state }, rows: [...rows].map(([id, data]) => ({ id, data: data.slice(0) })) };
    },
    async write(token, release, surah, manifest, chapter, staged, signal) {
      signal?.throwIfAborted();
      if (
        token.generation !== state.generation ||
        (state.active !== token.active && !(token.active === null && state.active === release))
      )
        throw new Error("superseded");
      rows.set(`manifest:${release}`, new Uint8Array(manifest).buffer);
      rows.set(`chapter:${release}:${surah}`, new Uint8Array(chapter).buffer);
      if (!staged && state.active === null) state.active = release;
    },
    async activate(token, release, saved) {
      const actual = [...rows.keys()]
        .filter((key) => key.startsWith(`chapter:${state.active}:`))
        .map((key) => Number(key.split(":").at(-1)))
        .sort((a, b) => a - b);
      if (
        state.generation !== token.generation ||
        state.active !== token.active ||
        JSON.stringify(actual) !== JSON.stringify(saved)
      )
        throw new Error("superseded");
      for (const key of rows.keys()) if (!key.includes(`:${release}`)) rows.delete(key);
      state = { generation: state.generation + 1, active: release };
    },
    async invalidate() {
      state.generation += 1;
    },
    async remove() {
      rows.clear();
      state = { generation: state.generation + 1, active: null };
    },
  };
  return { store, rows };
}

async function fixtures() {
  const root = `docs/external-sources/tafsir-muyassar/${TAFSIR_RELEASE}`;
  const manifest = await readFile(`${root}/manifest.json`);
  const files = new Map<string, Uint8Array>([[`${TAFSIR_RELEASE}/manifest.json`, manifest]]);
  const next = "approved-next";
  const newer = JSON.parse(manifest.toString());
  newer.releaseId = next;
  for (const d of newer.chapters) {
    const bytes = await readFile(`${root}/${d.path}`);
    files.set(`${TAFSIR_RELEASE}/${d.path}`, bytes);
    const chapter = JSON.parse(gunzipSync(bytes).toString());
    chapter.releaseId = next;
    const decoded = new TextEncoder().encode(JSON.stringify(chapter));
    const compressed = gzipSync(decoded);
    d.bytes = compressed.length;
    d.decodedBytes = decoded.length;
    d.sha256 = await sha256(compressed);
    files.set(`${next}/${d.path}`, compressed);
  }
  const nextBytes = new TextEncoder().encode(JSON.stringify(newer));
  files.set(`${next}/manifest.json`, nextBytes);
  const hashes = { ...TAFSIR_MANIFESTS, [next]: await sha256(nextBytes) };
  const fetcher: typeof fetch = async (url) => {
    const key = String(url).split("/tafsir/")[1]!;
    const bytes = files.get(key);
    if (!bytes) throw new Error("fixture unavailable");
    return new Response(new Uint8Array(bytes).buffer);
  };
  return { files, next, hashes, fetcher };
}
const controller = () => new AbortController().signal;

describe("Tafsir offline lifecycle", () => {
  it("does not let an older app downgrade an unrecognized newer saved edition", async () => {
    const f = await fixtures();
    const { store } = memoryStore();
    const newer = createOfflineTafsir(createTafsirReader(f.fetcher, { current: f.next, hashes: f.hashes }), store);
    await newer.save("1:1", false, controller(), () => undefined);
    const older = createOfflineTafsir(createTafsirReader(f.fetcher), store);
    expect((await older.status()).unknown).toBe(true);
    expect((await older.status()).update).toBe(false);
    await expect(older.update(controller(), () => undefined)).rejects.toThrow("Unrecognized");
    expect((await store.snapshot()).control.active).toBe(f.next);
  });

  it("reads verified saved text/metadata after a fresh offline reload and withholds corrupted data", async () => {
    const { fetcher } = await fixtures();
    const { store, rows } = memoryStore();
    const client = createOfflineTafsir(createTafsirReader(fetcher), store);
    await client.save("1:1", false, controller(), () => undefined);
    const offline = createOfflineTafsir(
      createTafsirReader(async () => {
        throw new Error("offline");
      }),
      store,
    );
    expect((await offline.read("1:1")).persisted).toBe(true);
    expect((await offline.status()).saved).toEqual([1]);
    rows.set(`chapter:${TAFSIR_RELEASE}:1`, new Uint8Array([0]).buffer);
    const corrupted = createOfflineTafsir(
      createTafsirReader(async () => {
        throw new Error("offline");
      }),
      store,
    );
    await expect(corrupted.read("1:1")).rejects.toThrow();
    expect((await corrupted.status()).saved).toEqual([]);
  });

  it("keeps the old saved edition through an interrupted update, then replaces all saved chapters together", async () => {
    const f = await fixtures();
    const { store } = memoryStore();
    const original = createOfflineTafsir(createTafsirReader(f.fetcher), store);
    await original.save("1:1", false, controller(), () => undefined);
    await original.save("2:255", false, controller(), () => undefined);
    let fail = true;
    const fetcher: typeof fetch = (url, init) => {
      if (fail && String(url).includes(`${f.next}/2.json.gz`)) return Promise.reject(new Error("interrupted"));
      return f.fetcher(url, init);
    };
    const updated = createOfflineTafsir(createTafsirReader(fetcher, { current: f.next, hashes: f.hashes }), store);
    await expect(updated.update(controller(), () => undefined)).rejects.toThrow("interrupted");
    expect((await store.snapshot()).control.active).toBe(TAFSIR_RELEASE);
    expect((await updated.read("1:1")).releaseId).toBe(TAFSIR_RELEASE);
    expect((await updated.status()).saved).toEqual([1, 2]);
    fail = false;
    await updated.update(controller(), () => undefined);
    expect((await store.snapshot()).control.active).toBe(f.next);
    expect((await updated.read("1:1")).releaseId).toBe(f.next);
    expect((await updated.read("2:255")).persisted).toBe(true);
    expect((await store.snapshot()).rows.every((row) => !row.id.includes(TAFSIR_RELEASE))).toBe(true);
  });

  it("does not resurrect downloads after removal even if the transfer ignores cancellation", async () => {
    const f = await fixtures();
    const { store } = memoryStore();
    let release!: () => void;
    let requested!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const started = new Promise<void>((resolve) => (requested = resolve));
    const fetcher: typeof fetch = async (url, init) => {
      if (String(url).endsWith("1.json.gz")) {
        requested();
        await gate;
      }
      return f.fetcher(url, init);
    };
    const client = createOfflineTafsir(createTafsirReader(fetcher), store);
    const saving = client.save("1:1", false, controller(), () => undefined);
    await started;
    await client.remove();
    release();
    await expect(saving).rejects.toThrow("superseded");
    expect((await store.snapshot()).rows).toHaveLength(0);
    expect((await store.snapshot()).control.active).toBeNull();
  });

  it("keeps memory-only reading truthful when storage is denied or quota fails", async () => {
    const f = await fixtures();
    const { store } = memoryStore();
    const quota: TafsirStore = {
      ...store,
      write: async () => {
        throw new DOMException("Quota", "QuotaExceededError");
      },
    };
    const client = createOfflineTafsir(createTafsirReader(f.fetcher), quota);
    expect((await client.read("1:1")).persisted).toBe(false);
    await expect(client.save("1:1", false, controller(), () => undefined)).rejects.toThrow("Quota");
    expect((await client.status()).saved).toEqual([]);
    const denied: TafsirStore = {
      ...store,
      snapshot: async () => {
        throw new Error("denied");
      },
    };
    const visit = createOfflineTafsir(createTafsirReader(f.fetcher), denied);
    expect((await visit.read("1:1")).persisted).toBe(false);
    expect((await visit.status()).available).toBe(false);
  });

  it("rejects a forged stored manifest and an unapproved/withdrawn active resource", async () => {
    const f = await fixtures();
    const { store, rows } = memoryStore();
    const client = createOfflineTafsir(createTafsirReader(f.fetcher), store);
    await client.save("1:1", false, controller(), () => undefined);
    rows.set(`manifest:${TAFSIR_RELEASE}`, new TextEncoder().encode("{}").buffer);
    await expect(client.read("1:1")).rejects.toThrow("Unapproved tafsir manifest");
    expect((await client.status()).saved).toEqual([]);
    const withdrawn = createOfflineTafsir(
      createTafsirReader(f.fetcher, { current: f.next, hashes: { [f.next]: f.hashes[f.next]! } }),
      store,
    );
    await expect(withdrawn.read("1:1")).rejects.toThrow("withdrawn");
  });
});
