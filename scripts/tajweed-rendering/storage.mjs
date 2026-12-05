/* global indexedDB, Response */
import { CACHE } from "/model.mjs";
function database() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(CACHE, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("resources");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.onblocked = () => reject(Error("Storage blocked"));
  });
}
export async function readSaved(key) {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("resources", "readonly"),
        r = tx.objectStore("resources").get(key);
      tx.oncomplete = () => resolve(r.result ? new Response(r.result) : undefined);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
export async function writeSaved(entries, signal) {
  const db = await database();
  try {
    signal.throwIfAborted();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("resources", "readwrite");
      const cancel = () => tx.abort();
      signal.addEventListener("abort", cancel, { once: true });
      const finish = (callback) => {
        signal.removeEventListener("abort", cancel);
        callback();
      };
      tx.oncomplete = () => finish(resolve);
      tx.onerror = () => finish(() => reject(tx.error));
      tx.onabort = () => finish(() => reject(tx.error || Error("Save cancelled")));
      try {
        for (const [key, bytes] of entries) tx.objectStore("resources").put(bytes, key);
      } catch (e) {
        tx.abort();
        reject(e);
      }
    });
  } finally {
    db.close();
  }
}
export async function removeSaved() {
  const db = await database();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction("resources", "readwrite");
      tx.objectStore("resources").clear();
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
