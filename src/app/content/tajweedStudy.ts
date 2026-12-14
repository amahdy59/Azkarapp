declare const __TAJWEED_ASSET_BASE__: string;
import { TAJWEED_BASE, TAJWEED_MANIFEST_SHA256, TAJWEED_RELEASE } from "./tajweedAnchor";
import { LEGACY_MEDIA_ORIGIN } from "./mediaOrigin";
import { SURAHS } from "./surahInfo";
import { loadMushafPage } from "./qcfMushaf";

export const TAJWEED_CACHE = "azkar-tajweed-study-v1";
export type StudyWord = { position: number; text: string };
export type StudyRule = {
  id: string;
  focus: [number, number];
  context: [number, string][];
  condition: "stop" | "join" | "source";
  ayn: boolean;
};
export type StudyRow = { position: number; wordSha256: string; rules: StudyRule[] };
export type StudyDefinition = {
  ar: string;
  en: string;
  explanationAr: string;
  scope: string;
  sourceStatus: string;
  sourceNeedsReview: boolean;
  references: { source: string; locator: string }[];
};
type Descriptor = { surah: number; path: string; bytes: number; decodedBytes: number; sha256: string };
export type StudyChapter = {
  schemaVersion: 1;
  release: string;
  surah: number;
  ayahs: Record<string, StudyRow[]>;
  definitions: Record<string, StudyDefinition>;
};
type Manifest = { schemaVersion: number; release: string; chapters: Descriptor[] };
const sha = async (bytes: Uint8Array) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(bytes).buffer)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
const textHash = (text: string) => sha(new TextEncoder().encode(text));
const isHash = (value: unknown) => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
const safeText = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0 && value.length < 6000 && !/[<>]/.test(value);

async function bounded(response: Response, max: number, signal?: AbortSignal) {
  if (response.status !== 200 || !response.body) throw new Error("Study unavailable");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  const abort = () => {
    void reader.cancel().catch(() => undefined);
  };
  signal?.addEventListener("abort", abort, { once: true });
  try {
    for (;;) {
      signal?.throwIfAborted();
      const { done, value } = await reader.read();
      signal?.throwIfAborted();
      if (done) break;
      length += value.length;
      if (length > max) throw new Error("Study size exceeded");
      chunks.push(value);
    }
  } finally {
    signal?.removeEventListener("abort", abort);
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

export function validateStudyChapter(value: unknown, surah: number): StudyChapter {
  const chapter = value as StudyChapter;
  if (
    chapter?.schemaVersion !== 1 ||
    chapter.release !== TAJWEED_RELEASE ||
    chapter.surah !== surah ||
    !chapter.ayahs ||
    !chapter.definitions ||
    Array.isArray(chapter.ayahs) ||
    Array.isArray(chapter.definitions)
  )
    throw new Error("Invalid study chapter");
  for (const [id, definition] of Object.entries(chapter.definitions)) {
    if (
      !/^[a-z0-9-]+\.\d+$/.test(id) ||
      !safeText(definition.ar) ||
      !safeText(definition.en) ||
      !safeText(definition.explanationAr) ||
      !["within-word", "across-words", "either"].includes(definition.scope) ||
      !["stable", "disputed"].includes(definition.sourceStatus) ||
      typeof definition.sourceNeedsReview !== "boolean" ||
      !Array.isArray(definition.references) ||
      !definition.references.length ||
      definition.references.some(
        (ref) => !["tuhfa", "jazariyya", "qpc-muyassar"].includes(ref.source) || !safeText(ref.locator),
      )
    )
      throw new Error("Invalid study definition");
  }
  for (const [key, rows] of Object.entries(chapter.ayahs)) {
    const [s, a] = key.split(":").map(Number);
    if (
      key !== `${s}:${a}` ||
      s !== surah ||
      !a ||
      a > SURAHS[surah - 1]!.versesCount ||
      !Array.isArray(rows) ||
      rows.length > 200
    )
      throw new Error("Invalid study ayah");
    let previous = 0;
    for (const row of rows) {
      if (
        !Number.isSafeInteger(row.position) ||
        row.position <= previous ||
        row.position > 200 ||
        !isHash(row.wordSha256) ||
        !Array.isArray(row.rules) ||
        !row.rules.length ||
        row.rules.length > 30
      )
        throw new Error("Invalid study word");
      previous = row.position;
      for (const rule of row.rules) {
        if (
          !Object.hasOwn(chapter.definitions, rule.id) ||
          !Array.isArray(rule.focus) ||
          rule.focus.length !== 2 ||
          !rule.focus.every(Number.isSafeInteger) ||
          rule.focus[0] < 0 ||
          rule.focus[1] <= rule.focus[0] ||
          rule.focus[1] > 200 ||
          !["stop", "join", "source"].includes(rule.condition) ||
          typeof rule.ayn !== "boolean" ||
          !Array.isArray(rule.context) ||
          !rule.context.length ||
          rule.context.length > 10 ||
          rule.context.some(
            (pair) =>
              !Array.isArray(pair) ||
              pair.length !== 2 ||
              !Number.isSafeInteger(pair[0]) ||
              pair[0] < 1 ||
              pair[0] > 200 ||
              !isHash(pair[1]),
          )
        )
          throw new Error("Invalid study occurrence");
        if (key === "42:2" && rule.id === "qalqalah-kubra.1") throw new Error("Excluded occurrence");
      }
    }
  }
  return chapter;
}

/** Offsets are accepted only against exact app-owned word/context hashes. */
export async function resolveStudyRows(chapter: StudyChapter, key: string, words: StudyWord[]) {
  const hashes = new Map<number, string>();
  for (const [i, word] of words.entries()) {
    if (word.position !== i + 1) throw new Error("Incomplete canonical word identity");
    hashes.set(word.position, await textHash(word.text));
  }
  const result: StudyRow[] = [];
  for (const row of chapter.ayahs[key] ?? []) {
    if (hashes.get(row.position) !== row.wordSha256) continue;
    const word = words[row.position - 1]!;
    const rules = row.rules.filter(
      (rule) =>
        rule.focus[1] <= Array.from(word.text).length &&
        rule.context.every(([position, hash]) => hashes.get(position) === hash),
    );
    if (rules.length) result.push({ ...row, rules });
  }
  return result;
}

export async function loadCanonicalStudyWords(key: string, page: number, signal?: AbortSignal) {
  if (!/^[1-9]\d{0,2}:[1-9]\d{0,2}$/.test(key) || !Number.isInteger(page) || page < 1 || page > 604)
    throw new Error("Invalid selection");
  const map = new Map<number, StudyWord>();
  let hasEnd = false;
  const read = async (target: number) => {
    signal?.throwIfAborted();
    const verses = await loadMushafPage(target);
    signal?.throwIfAborted();
    const verse = verses.find((verse) => verse.k === key);
    if (!verse) return false;
    for (const tuple of verse.w) {
      if (tuple[2] === 1) hasEnd = true;
      else if (tuple[2] === 0) map.set(tuple[0], { position: tuple[0], text: tuple[3] });
    }
    return true;
  };
  if (!(await read(page))) throw new Error("Selected ayah missing");
  for (let target = page - 1; target >= Math.max(1, page - 8) && !map.has(1); target--)
    if (!(await read(target))) break;
  for (let target = page + 1; target <= Math.min(604, page + 8) && !hasEnd; target++) if (!(await read(target))) break;
  const words = [...map.values()].sort((a, b) => a.position - b.position);
  if (!hasEnd || !words.length || words.some((word, i) => word.position !== i + 1))
    throw new Error("Incomplete canonical ayah");
  return words;
}

export function createStudyReader(
  fetcher: typeof fetch = globalThis.fetch,
  base = typeof __TAJWEED_ASSET_BASE__ === "string" ? __TAJWEED_ASSET_BASE__ : TAJWEED_BASE,
) {
  const memory = new Map<number, { chapter: StudyChapter; bytes: Uint8Array; manifestBytes: Uint8Array }>();
  let generation = 0;
  const url = (path: string) =>
    new URL(`${TAJWEED_RELEASE}/${path}`, new URL(base, globalThis.location?.href ?? "http://localhost/")).href;
  const legacyUrl = (path: string) => `${LEGACY_MEDIA_ORIGIN}/tajweed/${TAJWEED_RELEASE}/${path}`;
  const cache = async () => {
    try {
      return await globalThis.caches?.open(TAJWEED_CACHE);
    } catch {
      return undefined;
    }
  };
  async function matchOrPromoteCached(store: Cache | undefined, path: string) {
    if (!store) return undefined;
    const primary = await store.match(url(path));
    if (primary) return primary;
    const legacy = await store.match(legacyUrl(path));
    if (!legacy) return undefined;
    const clone = legacy.clone();
    await store.put(url(path), legacy);
    return clone;
  }
  async function manifest(bytes: Uint8Array): Promise<Manifest> {
    if (bytes.length > 64000 || (await sha(bytes)) !== TAJWEED_MANIFEST_SHA256)
      throw new Error("Untrusted study manifest");
    const value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as Manifest;
    if (
      value.schemaVersion !== 1 ||
      value.release !== TAJWEED_RELEASE ||
      !Array.isArray(value.chapters) ||
      value.chapters.length !== 114 ||
      value.chapters.some(
        (d, i) =>
          d.surah !== i + 1 ||
          d.path !== `${i + 1}.json.gz` ||
          !Number.isSafeInteger(d.bytes) ||
          d.bytes < 1 ||
          d.bytes > 300000 ||
          !Number.isSafeInteger(d.decodedBytes) ||
          d.decodedBytes < 1 ||
          d.decodedBytes > 2_000_000 ||
          !isHash(d.sha256),
      )
    )
      throw new Error("Invalid study manifest");
    return value;
  }
  async function decode(bytes: Uint8Array, descriptor: Descriptor, signal?: AbortSignal) {
    if (bytes.length !== descriptor.bytes || (await sha(bytes)) !== descriptor.sha256)
      throw new Error("Corrupt study chapter");
    const stream = new Blob([new Uint8Array(bytes).buffer]).stream().pipeThrough(new DecompressionStream("gzip"));
    const decoded = await bounded(new Response(stream), descriptor.decodedBytes, signal);
    if (decoded.length !== descriptor.decodedBytes) throw new Error("Invalid decoded study length");
    return validateStudyChapter(
      JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(decoded)),
      descriptor.surah,
    );
  }
  async function fetchBytes(path: string, max: number, signal?: AbortSignal) {
    const deadline = AbortSignal.timeout(20000);
    const combined = signal ? AbortSignal.any([signal, deadline]) : deadline;
    return bounded(await fetcher(url(path), { signal: combined, cache: "no-store" }), max, combined);
  }
  async function read(surah: number, signal?: AbortSignal) {
    if (!Number.isInteger(surah) || surah < 1 || surah > 114) throw new Error("Invalid surah");
    signal?.throwIfAborted();
    const store = await cache();
    try {
      const cachedManifest = await matchOrPromoteCached(store, "manifest.json");
      const cachedChapter = await matchOrPromoteCached(store, `${surah}.json.gz`);
      if (cachedManifest && cachedChapter) {
        const manifestBytes = await bounded(cachedManifest, 64000, signal);
        const source = await manifest(manifestBytes);
        const descriptor = source.chapters[surah - 1]!;
        const bytes = await bounded(cachedChapter, descriptor.bytes, signal);
        const chapter = await decode(bytes, descriptor, signal);
        return { chapter, saved: true };
      }
    } catch {
      signal?.throwIfAborted();
    }
    let entry = memory.get(surah);
    if (!entry) {
      const manifestBytes = await fetchBytes("manifest.json", 64000, signal);
      const source = await manifest(manifestBytes);
      const descriptor = source.chapters[surah - 1]!;
      const bytes = await fetchBytes(descriptor.path, descriptor.bytes, signal);
      entry = { chapter: await decode(bytes, descriptor, signal), bytes, manifestBytes };
      memory.set(surah, entry);
      if (memory.size > 3) memory.delete(memory.keys().next().value!);
    }
    signal?.throwIfAborted();
    return { chapter: entry.chapter, saved: false };
  }
  async function save(surah: number, signal?: AbortSignal) {
    const token = generation;
    const result = await read(surah, signal);
    if (result.saved) return;
    const entry = memory.get(surah);
    const store = await cache();
    if (!store || !entry) throw new Error("Study storage unavailable");
    signal?.throwIfAborted();
    if (token !== generation) throw new Error("Study save invalidated");
    await store.put(url("manifest.json"), new Response(new Uint8Array(entry.manifestBytes).buffer));
    await store.put(url(`${surah}.json.gz`), new Response(new Uint8Array(entry.bytes).buffer));
    if (token !== generation || signal?.aborted) {
      await store.delete(url(`${surah}.json.gz`));
      throw new Error("Study save invalidated");
    }
    const verified = await read(surah, signal);
    if (!verified.saved) throw new Error("Study save could not be verified");
  }
  async function remove() {
    generation++;
    memory.clear();
    if (!globalThis.caches) throw new Error("Study storage unavailable");
    await globalThis.caches.delete(TAJWEED_CACHE);
  }
  return { read, save, remove, clearMemory: () => memory.clear() };
}

export const studyReader = createStudyReader();
