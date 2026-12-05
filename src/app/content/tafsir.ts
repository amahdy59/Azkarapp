declare const __TAFSIR_ASSET_BASE__: string;
import { SURAHS } from "./surahInfo";
import { TAFSIR_BASE, TAFSIR_MANIFESTS, TAFSIR_RELEASE } from "./tafsirAnchor";

export type TafsirEntry = [verseKey: string, sourceId: string, text: string, footnotes: string | null];
export type TafsirSource = {
  key: string;
  title: string;
  titleEnglish: string;
  issuer: string;
  issuerEnglish: string;
  provider: string;
  version: string;
  date: string;
  url: string;
  termsUrl: string;
  permissionUrl: string;
  versionUrl: string;
};
export type TafsirDescriptor = {
  surah: number;
  count: number;
  path: string;
  bytes: number;
  decodedBytes: number;
  sha256: string;
};
export type TafsirManifest = {
  schemaVersion: 1;
  resourceId: string;
  releaseId: string;
  source: TafsirSource;
  chapters: TafsirDescriptor[];
};
export type TafsirChapter = {
  schemaVersion: 1;
  releaseId: string;
  source: TafsirSource;
  surah: number;
  entries: TafsirEntry[];
};

export function parseAyahKey(key: string) {
  if (!/^[1-9]\d{0,2}:[1-9]\d{0,2}$/u.test(key)) throw new Error("Invalid ayah key");
  const parts = key.split(":");
  const surah = Number(parts[0]);
  const ayah = Number(parts[1]);
  const meta = SURAHS[surah - 1];
  if (!meta || ayah > meta.versesCount) throw new Error("Invalid ayah key");
  return { surah, ayah };
}

export function adjacentAyahKey(key: string, delta: -1 | 1) {
  const { surah, ayah } = parseAyahKey(key);
  const next = ayah + delta;
  if (next >= 1 && next <= SURAHS[surah - 1]!.versesCount) return `${surah}:${next}`;
  if (delta === 1) return surah < 114 ? `${surah + 1}:1` : null;
  return surah > 1 ? `${surah - 1}:${SURAHS[surah - 2]!.versesCount}` : null;
}

export async function sha256(bytes: Uint8Array) {
  const result = await globalThis.crypto.subtle.digest("SHA-256", new Uint8Array(bytes).buffer);
  return Array.from(new Uint8Array(result), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function boundedBytes(response: Response, limit: number, signal?: AbortSignal) {
  if (response.status !== 200 || !response.body) throw new Error("Tafsir resource unavailable");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      signal?.throwIfAborted();
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) throw new Error("Oversized tafsir resource");
      chunks.push(value);
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

export function validateManifest(value: unknown, release = TAFSIR_RELEASE): TafsirManifest {
  const manifest = value as TafsirManifest;
  if (
    manifest?.schemaVersion !== 1 ||
    manifest.resourceId !== "arabic_moyassar" ||
    manifest.releaseId !== release ||
    !manifest.source ||
    manifest.source.key !== "arabic_moyassar" ||
    !Array.isArray(manifest.chapters) ||
    manifest.chapters.length !== 114
  )
    throw new Error("Invalid tafsir manifest");
  for (const [index, chapter] of manifest.chapters.entries()) {
    if (
      chapter.surah !== index + 1 ||
      chapter.count !== SURAHS[index]!.versesCount ||
      chapter.path !== `${index + 1}.json.gz` ||
      !Number.isInteger(chapter.bytes) ||
      chapter.bytes < 1 ||
      chapter.bytes > 262144 ||
      !Number.isInteger(chapter.decodedBytes) ||
      chapter.decodedBytes < 1 ||
      chapter.decodedBytes > 1048576 ||
      !/^[a-f0-9]{64}$/u.test(chapter.sha256)
    )
      throw new Error("Invalid tafsir chapter descriptor");
  }
  return manifest;
}

export function validateChapter(value: unknown, manifest: TafsirManifest, surah: number): TafsirChapter {
  const chapter = value as TafsirChapter;
  if (
    chapter?.schemaVersion !== 1 ||
    chapter.releaseId !== manifest.releaseId ||
    chapter.surah !== surah ||
    JSON.stringify(chapter.source) !== JSON.stringify(manifest.source) ||
    !Array.isArray(chapter.entries) ||
    chapter.entries.length !== SURAHS[surah - 1]?.versesCount
  )
    throw new Error("Invalid tafsir chapter");
  const firstId = SURAHS.slice(0, surah - 1).reduce((sum, chapter) => sum + chapter.versesCount, 1);
  chapter.entries.forEach((entry, index) => {
    if (
      !Array.isArray(entry) ||
      entry.length !== 4 ||
      entry[0] !== `${surah}:${index + 1}` ||
      entry[1] !== String(firstId + index) ||
      typeof entry[2] !== "string" ||
      !entry[2].trim() ||
      (entry[3] !== null && typeof entry[3] !== "string") ||
      [entry[2], entry[3] ?? ""].some((text) => /<[a-z/][^>]*>/iu.test(text))
    )
      throw new Error("Invalid or substituted tafsir entry");
  });
  return chapter;
}

export function createTafsirReader(
  fetcher: typeof fetch = (...args) => globalThis.fetch(...args),
  trust: { current: string; hashes: Readonly<Record<string, string>> } = {
    current: TAFSIR_RELEASE,
    hashes: TAFSIR_MANIFESTS,
  },
) {
  const memory = new Map<string, TafsirChapter>();
  const approved = new Map<string, { manifest: TafsirManifest; bytes: Uint8Array }>();
  const resourceBase = new URL(
    typeof __TAFSIR_ASSET_BASE__ === "string" ? __TAFSIR_ASSET_BASE__ : TAFSIR_BASE,
    globalThis.location?.href ?? "http://localhost/",
  ).href;
  async function fetchBytes(url: string, limit: number, signal?: AbortSignal) {
    signal?.throwIfAborted();
    const controller = new AbortController();
    const cancel = () => controller.abort(signal?.reason);
    signal?.addEventListener("abort", cancel, { once: true });
    const timeout = globalThis.setTimeout(
      () => controller.abort(new DOMException("Tafsir request timed out", "TimeoutError")),
      20000,
    );
    try {
      return await boundedBytes(await fetcher(url, { signal: controller.signal }), limit, controller.signal);
    } finally {
      globalThis.clearTimeout(timeout);
      signal?.removeEventListener("abort", cancel);
    }
  }
  async function manifest(signal?: AbortSignal, release = trust.current, stored?: Uint8Array) {
    const expected = trust.hashes[release];
    if (!expected) throw new Error("Unapproved or withdrawn tafsir release");
    if (!stored && approved.has(release)) return approved.get(release)!.manifest;
    const bytes = stored ?? (await fetchBytes(new URL(`${release}/manifest.json`, resourceBase).href, 65536, signal));
    if (bytes.length > 65536 || (await sha256(bytes)) !== expected) throw new Error("Unapproved tafsir manifest");
    const value = validateManifest(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)), release);
    approved.set(release, { manifest: value, bytes: new Uint8Array(bytes) });
    return value;
  }
  async function decode(bytes: Uint8Array, descriptor: TafsirDescriptor, source: TafsirManifest) {
    if (bytes.length !== descriptor.bytes || (await sha256(bytes)) !== descriptor.sha256)
      throw new Error("Tafsir checksum mismatch");
    const stream = new Blob([new Uint8Array(bytes).buffer]).stream().pipeThrough(new DecompressionStream("gzip"));
    const decoded = await boundedBytes(new Response(stream), descriptor.decodedBytes);
    if (decoded.length !== descriptor.decodedBytes) throw new Error("Tafsir decoded size mismatch");
    return validateChapter(
      JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(decoded)),
      source,
      descriptor.surah,
    );
  }
  async function acquire(source: TafsirManifest, surah: number, signal?: AbortSignal) {
    const descriptor = source.chapters[surah - 1];
    if (!descriptor || descriptor.surah !== surah) throw new Error("Invalid surah");
    const bytes = await fetchBytes(
      new URL(`${source.releaseId}/${descriptor.path}`, resourceBase).href,
      descriptor.bytes,
      signal,
    );
    signal?.throwIfAborted();
    return { bytes, chapter: await decode(bytes, descriptor, source) };
  }
  async function read(key: string, signal?: AbortSignal, selected?: TafsirManifest, stored?: Uint8Array) {
    const { surah, ayah } = parseAyahKey(key);
    const source = selected ?? (await manifest(signal));
    signal?.throwIfAborted();
    const id = `${source.releaseId}:${surah}`;
    let chapter = stored ? await decode(stored, source.chapters[surah - 1]!, source) : memory.get(id);
    if (!chapter) {
      chapter = (await acquire(source, surah, signal)).chapter;
      memory.set(id, chapter);
      if (memory.size > 4) memory.delete(memory.keys().next().value!);
    }
    signal?.throwIfAborted();
    const entry = chapter.entries[ayah - 1];
    if (!entry) throw new Error("Missing ayah");
    return { entry, source: source.source, releaseId: source.releaseId };
  }
  return {
    manifest,
    read,
    acquire,
    decode,
    currentRelease: trust.current,
    isApproved: (release: string) => Object.hasOwn(trust.hashes, release),
    manifestBytes: (release: string) => new Uint8Array(approved.get(release)!.bytes),
    clearMemory: () => memory.clear(),
  };
}
