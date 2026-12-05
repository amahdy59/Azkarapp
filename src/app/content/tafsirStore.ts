/** A separate resource database; no account, bookmark or application-state data. */
export type TafsirControl = { generation: number; active: string | null };
export type TafsirStoredRow = { id: string; data: ArrayBuffer };
export type TafsirSnapshot = { control: TafsirControl; rows: TafsirStoredRow[] };
export const TAFSIR_DATABASE = "azkar-tafsir-resources-v1";

export interface TafsirStore {
  snapshot(): Promise<TafsirSnapshot>;
  write(
    token: TafsirControl,
    release: string,
    surah: number,
    manifest: Uint8Array,
    chapter: Uint8Array,
    staged: boolean,
    signal?: AbortSignal,
  ): Promise<void>;
  activate(token: TafsirControl, release: string, saved: number[], signal?: AbortSignal): Promise<void>;
  invalidate(): Promise<void>;
  remove(): Promise<void>;
}

function control(value: unknown): TafsirControl {
  if (value === undefined) return { generation: 0, active: null };
  const row = value as TafsirControl;
  if (
    !Number.isSafeInteger(row.generation) ||
    row.generation < 0 ||
    (row.active !== null && typeof row.active !== "string")
  )
    throw new Error("Invalid tafsir resource state");
  return { generation: row.generation, active: row.active };
}

export function createTafsirStore(name = TAFSIR_DATABASE): TafsirStore {
  let pending: Promise<IDBDatabase> | null = null;
  function open() {
    if (pending) return pending;
    pending = new Promise<IDBDatabase>((resolve, reject) => {
      const request = globalThis.indexedDB.open(name, 1);
      let settled = false;
      request.onupgradeneeded = () => request.result.createObjectStore("resources", { keyPath: "id" });
      request.onerror = request.onblocked = () => {
        settled = true;
        reject(new Error("Tafsir storage unavailable"));
      };
      request.onsuccess = () => {
        const database = request.result;
        if (settled) {
          database.close();
          return;
        }
        database.onversionchange = () => {
          database.close();
          pending = null;
        };
        resolve(database);
      };
    }).catch((error) => {
      pending = null;
      throw error;
    });
    return pending;
  }

  async function mutate(run: (store: IDBObjectStore, fail: (error: Error) => void) => void, signal?: AbortSignal) {
    signal?.throwIfAborted();
    const database = await open();
    signal?.throwIfAborted();
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction("resources", "readwrite");
      const store = transaction.objectStore("resources");
      let failure: Error | undefined;
      const fail = (error: Error) => {
        failure = error;
        transaction.abort();
      };
      const abort = () => fail(new DOMException("Cancelled", "AbortError"));
      signal?.addEventListener("abort", abort, { once: true });
      const cleanup = () => signal?.removeEventListener("abort", abort);
      transaction.oncomplete = () => {
        cleanup();
        resolve();
      };
      transaction.onerror = transaction.onabort = () => {
        cleanup();
        reject(failure ?? transaction.error ?? new Error("Tafsir write failed"));
      };
      try {
        run(store, fail);
      } catch (error) {
        fail(error instanceof Error ? error : new Error("Tafsir write failed"));
      }
    });
  }

  async function snapshot(): Promise<TafsirSnapshot> {
    const database = await open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction("resources", "readonly");
      const request = transaction.objectStore("resources").getAll(undefined, 512);
      let result: TafsirSnapshot;
      request.onsuccess = () => {
        try {
          const all = request.result as Array<TafsirStoredRow & TafsirControl>;
          if (all.length >= 512) throw new Error("Oversized tafsir resource index");
          const state = control(all.find((row) => row.id === "control"));
          const rows = all.filter((row) => row.id !== "control");
          if (
            rows.some(
              (row) =>
                typeof row.id !== "string" || !(row.data instanceof ArrayBuffer) || row.data.byteLength > 1048576,
            )
          )
            throw new Error("Invalid tafsir resource index");
          result = { control: state, rows };
        } catch {
          transaction.abort();
        }
      };
      transaction.oncomplete = () => resolve(result);
      transaction.onerror = transaction.onabort = () => reject(new Error("Tafsir storage unavailable"));
    });
  }

  async function write(
    token: TafsirControl,
    release: string,
    surah: number,
    manifest: Uint8Array,
    chapter: Uint8Array,
    staged: boolean,
    signal?: AbortSignal,
  ) {
    if (
      !/^[a-z0-9.-]+$/u.test(release) ||
      !Number.isInteger(surah) ||
      surah < 1 ||
      surah > 114 ||
      manifest.length > 65536 ||
      chapter.length > 262144
    )
      throw new Error("Invalid tafsir resource write");
    await mutate((store, fail) => {
      const request = store.get("control");
      request.onsuccess = () => {
        try {
          const current = control(request.result);
          if (
            current.generation !== token.generation ||
            (current.active !== token.active && !(token.active === null && current.active === release))
          )
            throw new Error("Tafsir operation superseded");
          store.put({ id: `manifest:${release}`, data: new Uint8Array(manifest).buffer });
          store.put({ id: `chapter:${release}:${surah}`, data: new Uint8Array(chapter).buffer });
          if (!staged && current.active === null) store.put({ id: "control", ...current, active: release });
        } catch (error) {
          fail(error instanceof Error ? error : new Error("Invalid tafsir state"));
        }
      };
    }, signal);
  }

  async function activate(token: TafsirControl, release: string, saved: number[], signal?: AbortSignal) {
    await mutate((store, fail) => {
      const request = store.getAllKeys();
      request.onsuccess = () => {
        const keys = request.result.map(String);
        const currentRequest = store.get("control");
        currentRequest.onsuccess = () => {
          try {
            const current = control(currentRequest.result);
            const expected = [...saved].sort((a, b) => a - b);
            const actual = keys
              .filter((key) => key.startsWith(`chapter:${token.active}:`))
              .map((key) => Number(key.split(":").at(-1)))
              .sort((a, b) => a - b);
            if (
              current.generation !== token.generation ||
              current.active !== token.active ||
              JSON.stringify(expected) !== JSON.stringify(actual) ||
              !keys.includes(`manifest:${release}`) ||
              expected.some((surah) => !keys.includes(`chapter:${release}:${surah}`))
            )
              throw new Error("Tafsir update superseded or incomplete");
            for (const key of keys)
              if (
                key !== "control" &&
                key !== `manifest:${release}` &&
                !expected.some((surah) => key === `chapter:${release}:${surah}`)
              )
                store.delete(key);
            store.put({ id: "control", generation: current.generation + 1, active: release });
          } catch (error) {
            fail(error instanceof Error ? error : new Error("Invalid tafsir update"));
          }
        };
      };
    }, signal);
  }

  async function change(remove: boolean) {
    await mutate((store, fail) => {
      const request = store.get("control");
      request.onsuccess = () => {
        try {
          const current = control(request.result);
          if (remove) store.clear();
          else {
            const keys = store.getAllKeys();
            keys.onsuccess = () => {
              for (const key of keys.result.map(String)) {
                if (
                  key !== "control" &&
                  key !== `manifest:${current.active}` &&
                  !key.startsWith(`chapter:${current.active}:`)
                )
                  store.delete(key);
              }
            };
          }
          store.put({ id: "control", generation: current.generation + 1, active: remove ? null : current.active });
        } catch (error) {
          fail(error instanceof Error ? error : new Error("Invalid tafsir state"));
        }
      };
    });
  }
  return { snapshot, write, activate, invalidate: () => change(false), remove: () => change(true) };
}
