import { createTafsirReader, parseAyahKey, type TafsirManifest } from "./tafsir";
import { createTafsirStore, type TafsirSnapshot, type TafsirStore } from "./tafsirStore";

type Progress = (completed: number, total: number) => void;
const rowBytes = (snapshot: TafsirSnapshot, id: string) => {
  const row = snapshot.rows.find((row) => row.id === id);
  return row ? new Uint8Array(row.data) : undefined;
};
const savedSurahs = (snapshot: TafsirSnapshot) =>
  snapshot.rows
    .filter((row) => row.id.startsWith(`chapter:${snapshot.control.active}:`))
    .map((row) => Number(row.id.split(":").at(-1)))
    .filter((surah) => Number.isInteger(surah) && surah >= 1 && surah <= 114)
    .sort((a, b) => a - b);

export function createOfflineTafsir(reader = createTafsirReader(), store: TafsirStore = createTafsirStore()) {
  const listeners = new Set<() => void>();
  let channel: BroadcastChannel | null = null;
  function notify() {
    for (const listener of listeners) listener();
    try {
      const sender = channel ?? new BroadcastChannel("azkar-tafsir-resources");
      sender.postMessage("changed");
      if (sender !== channel) sender.close();
    } catch {
      /* Optional tab notifications do not own persistence. */
    }
  }
  async function selected(snapshot: TafsirSnapshot, signal?: AbortSignal) {
    const release = snapshot.control.active ?? reader.currentRelease;
    return reader.manifest(signal, release, rowBytes(snapshot, `manifest:${release}`));
  }
  async function read(key: string, signal?: AbortSignal) {
    const { surah } = parseAyahKey(key);
    let snapshot: TafsirSnapshot | null = null;
    try {
      snapshot = await store.snapshot();
    } catch {
      /* Validated visit-only reading remains available. */
    }
    const source = snapshot?.control.active ? await selected(snapshot, signal) : await reader.manifest(signal);
    const bytes = snapshot ? rowBytes(snapshot, `chapter:${source.releaseId}:${surah}`) : undefined;
    if (bytes) {
      try {
        return { ...(await reader.read(key, signal, source, bytes)), persisted: true };
      } catch {
        signal?.throwIfAborted(); /* Corrupt saved bytes are never displayed. */
      }
    }
    return { ...(await reader.read(key, signal, source)), persisted: false };
  }
  async function status() {
    let snapshot: TafsirSnapshot;
    try {
      snapshot = await store.snapshot();
    } catch {
      return { available: false, hasFiles: false, saved: [] as number[], update: false, unknown: false };
    }
    const hasFiles = snapshot.rows.length > 0;
    const unknown = !!snapshot.control.active && !reader.isApproved(snapshot.control.active);
    const update = !!snapshot.control.active && !unknown && snapshot.control.active !== reader.currentRelease;
    if (!snapshot.control.active) return { available: true, hasFiles, saved: [] as number[], update, unknown };
    let source: TafsirManifest;
    try {
      source = await selected(snapshot);
    } catch {
      return { available: true, hasFiles, saved: [] as number[], update, unknown };
    }
    const saved = [];
    for (const surah of savedSurahs(snapshot)) {
      try {
        await reader.decode(
          rowBytes(snapshot, `chapter:${source.releaseId}:${surah}`)!,
          source.chapters[surah - 1]!,
          source,
        );
        saved.push(surah);
      } catch {
        /* A corrupt chapter is not offline-ready. Explicit save repairs it. */
      }
    }
    return { available: true, hasFiles, saved, update, unknown };
  }
  async function save(key: string, all: boolean, signal: AbortSignal, progress: Progress) {
    const { surah } = parseAyahKey(key);
    const snapshot = await store.snapshot();
    const source = await selected(snapshot, signal);
    const chapters = all ? source.chapters.map((chapter) => chapter.surah) : [surah];
    let completed = 0;
    progress(completed, chapters.length);
    try {
      for (const number of chapters) {
        signal.throwIfAborted();
        const existing = rowBytes(snapshot, `chapter:${source.releaseId}:${number}`);
        let valid = false;
        if (existing) {
          try {
            await reader.decode(existing, source.chapters[number - 1]!, source);
            valid = true;
          } catch {
            /* Retry corrupt/partial data. */
          }
        }
        if (!valid) {
          const { bytes } = await reader.acquire(source, number, signal);
          signal.throwIfAborted();
          await store.write(
            snapshot.control,
            source.releaseId,
            number,
            reader.manifestBytes(source.releaseId),
            bytes,
            false,
            signal,
          );
        }
        progress(++completed, chapters.length);
      }
    } finally {
      notify();
    }
  }
  async function update(signal: AbortSignal, progress: Progress) {
    const initial = await store.snapshot();
    if (!initial.control.active || initial.control.active === reader.currentRelease) return;
    if (!reader.isApproved(initial.control.active))
      throw new Error("Unrecognized saved edition: update the app or remove downloads");
    await store.invalidate();
    const snapshot = await store.snapshot();
    if (!snapshot.control.active || snapshot.control.active === reader.currentRelease) return;
    if (!reader.isApproved(snapshot.control.active)) throw new Error("Unrecognized saved edition");
    const saved = savedSurahs(snapshot);
    if (!saved.length) throw new Error("No saved chapters to update");
    const source = await reader.manifest(signal);
    progress(0, saved.length);
    for (const [index, surah] of saved.entries()) {
      const { bytes } = await reader.acquire(source, surah, signal);
      signal.throwIfAborted();
      await store.write(
        snapshot.control,
        source.releaseId,
        surah,
        reader.manifestBytes(source.releaseId),
        bytes,
        true,
        signal,
      );
      progress(index + 1, saved.length);
    }
    if (saved.length) await store.activate(snapshot.control, source.releaseId, saved, signal);
    reader.clearMemory();
    notify();
  }
  function subscribe(listener: () => void) {
    listeners.add(listener);
    const refresh = () => listener();
    globalThis.addEventListener?.("focus", refresh);
    if (!channel) {
      try {
        channel = new BroadcastChannel("azkar-tafsir-resources");
        channel.onmessage = () => {
          reader.clearMemory();
          for (const notify of listeners) notify();
        };
      } catch {
        /* Focus reconciliation remains. */
      }
    }
    return () => {
      listeners.delete(listener);
      globalThis.removeEventListener?.("focus", refresh);
      if (!listeners.size) {
        channel?.close();
        channel = null;
      }
    };
  }
  return {
    read,
    status,
    save,
    update,
    subscribe,
    cancel: async () => {
      await store.invalidate();
      notify();
    },
    remove: async () => {
      await store.remove();
      reader.clearMemory();
      notify();
    },
  };
}

export const offlineTafsir = createOfflineTafsir();
