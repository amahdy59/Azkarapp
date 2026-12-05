export const TAJWEED_PAGE_DATABASE = "azkar-tajweed-pages-v1";
type Entry = { key: string; value: unknown };
let opening: Promise<IDBDatabase> | undefined;
function database() {
  if (opening) return opening;
  opening = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(TAJWEED_PAGE_DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("resources", { keyPath: "key" });
    request.onerror = () => reject(new Error("Tajweed storage unavailable"));
    request.onblocked = () => reject(new Error("Tajweed storage blocked"));
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        opening = undefined;
      };
      resolve(db);
    };
  }).catch((error) => {
    opening = undefined;
    throw error;
  });
  return opening;
}
export async function readTajweedResource(key: string): Promise<unknown> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("resources");
    const request = tx.objectStore("resources").get(key);
    request.onerror = () => reject(new Error("Tajweed storage read failed"));
    request.onsuccess = () => resolve((request.result as Entry | undefined)?.value);
  });
}
export async function tajweedStorageRevision() {
  const value = await readTajweedResource("mutation");
  return typeof value === "number" && Number.isSafeInteger(value) ? value : 0;
}
/** One commit binds the current descriptor to both checked page and font bytes. */
export async function saveTajweedResources(entries: Entry[], revision: number, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const db = await database();
  signal?.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("resources", "readwrite");
    const abort = () => {
      try {
        tx.abort();
      } catch {
        /* Already settled. */
      }
    };
    signal?.addEventListener("abort", abort, { once: true });
    const finish = () => signal?.removeEventListener("abort", abort);
    tx.oncomplete = () => {
      finish();
      resolve();
    };
    tx.onabort = tx.onerror = () => {
      finish();
      reject(new Error("Tajweed save failed"));
    };
    try {
      const store = tx.objectStore("resources");
      const check = store.get("mutation");
      check.onsuccess = () => {
        if ((check.result?.value ?? 0) !== revision) {
          abort();
          return;
        }
        const current = store.get("manifest");
        current.onsuccess = () => {
          const incoming = entries.find((entry) => entry.key === "manifest")?.value as
            { checkedAt?: string; generation?: string; pages?: { page: number; sha256: string }[] } | undefined;
          const existing = current.result?.value as { checkedAt?: string; generation?: string } | undefined;
          if (Date.parse(existing?.checkedAt ?? "") > Date.parse(incoming?.checkedAt ?? "")) {
            abort();
            return;
          }
          try {
            if (existing?.generation !== incoming?.generation && incoming?.pages) {
              const allowed = new Set(incoming.pages.map((page) => `page:${page.page}:${page.sha256}`));
              const cursor = store.openCursor();
              cursor.onsuccess = () => {
                const row = cursor.result;
                if (!row) return;
                if (String(row.key).startsWith("page:") && !allowed.has(String(row.key))) row.delete();
                row.continue();
              };
            }
            for (const entry of entries) store.put(entry);
          } catch {
            abort();
          }
        };
      };
    } catch {
      abort();
      finish();
      reject(new Error("Tajweed save failed"));
    }
  });
}
export async function removeTajweedPages() {
  const db = await database();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction("resources", "readwrite");
    const store = tx.objectStore("resources");
    const check = store.get("mutation");
    check.onsuccess = () => {
      const revision = (typeof check.result?.value === "number" ? check.result.value : 0) + 1;
      try {
        store.clear();
        store.put({ key: "mutation", value: revision });
      } catch {
        try {
          tx.abort();
        } catch {
          /* Already settled. */
        }
      }
    };
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(new Error("Tajweed removal failed"));
  });
}
