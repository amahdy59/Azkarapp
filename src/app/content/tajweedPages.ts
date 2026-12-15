declare const __TAJWEED_PAGE_BASE__: string;
import type { MushafPageTheme } from "../types";
import { loadMushafPage, type MushafVerseData, type MushafWordTuple } from "./qcfMushaf";
import {
  readTajweedResource,
  saveTajweedResources,
  removeTajweedPages,
  tajweedStorageRevision,
} from "./tajweedPageStore";
import { verifyTajweedFont } from "./matchesPrintedFont";
import { tajweedPalette, tajweedInkFilter } from "./tajweedPagePresentation";
import { verifyTajweedManifest, type SignedTajweedManifest } from "./tajweedPageManifest";
type Identity = { sha256: string; bytes: number };
export type TajweedPageManifest = SignedTajweedManifest;
type Word = {
  key: string;
  verse: string;
  position: number;
  page: number;
  line: number;
  end: boolean;
  text: string;
  code: string;
  pagePosition: number;
  colourGroups: number[];
};
export type TajweedPage = {
  schema: 1;
  edition: 19;
  page: number;
  words: Word[];
  inkHeightEm: number;
  font: Identity & { url: string };
  ayahTexts: Record<string, string>;
  ayahWords: Record<string, { position: number; text: string }[]>;
};
const hashPattern = /^[a-f0-9]{64}$/;
const isIdentity = (value: Identity | undefined): value is Identity =>
  Boolean(
    value &&
    hashPattern.test(value.sha256) &&
    Number.isInteger(value.bytes) &&
    value.bytes > 0 &&
    value.bytes <= 500000,
  );
export function parseTajweedPageManifest(value: unknown): TajweedPageManifest {
  const v = value as TajweedPageManifest;
  if (
    v?.schema !== 1 ||
    typeof v.unavailable !== "boolean" ||
    !hashPattern.test(v.generation) ||
    !Number.isFinite(Date.parse(v.checkedAt)) ||
    Date.parse(v.checkedAt) > Date.now() + 300000 ||
    !Array.isArray(v.pages) ||
    (v.unavailable ? v.pages.length !== 0 : v.pages.length !== 604) ||
    v.pages.some((p, i) => p.page !== i + 1 || !isIdentity(p))
  )
    throw new Error("Invalid Tajweed descriptor");
  return v;
}
export function parseTajweedPage(value: unknown, page: number): TajweedPage {
  const v = value as TajweedPage;
  if (
    v?.schema !== 1 ||
    v.edition !== 19 ||
    v.page !== page ||
    !Number.isInteger(page) ||
    page < 1 ||
    page > 604 ||
    !Number.isFinite(v.inkHeightEm) ||
    v.inkHeightEm <= 0 ||
    v.inkHeightEm > 5 ||
    !Array.isArray(v.words) ||
    !v.words.length ||
    v.words.length > 500 ||
    !isIdentity(v.font) ||
    v.font.url !== `https://verses.quran.foundation/fonts/quran/hafs/v4/colrv1/woff2/p${page}.woff2`
  )
    throw new Error("Invalid Tajweed page");
  if (
    !v.ayahTexts ||
    Object.keys(v.ayahTexts).some((key) => !v.words.some((word) => word.verse === key)) ||
    v.words.some(
      (word) =>
        typeof v.ayahTexts[word.verse] !== "string" ||
        !v.ayahTexts[word.verse]?.trim() ||
        v.ayahTexts[word.verse]!.length > 20000 ||
        /[<>\uF000-\uFDFF]/u.test(v.ayahTexts[word.verse]!),
    )
  )
    throw new Error("Invalid Tajweed verse text");
  for (const key of Object.keys(v.ayahTexts)) {
    const words = v.ayahWords?.[key];
    if (
      !Array.isArray(words) ||
      !words.length ||
      words.length > 500 ||
      words.some(
        (word, index) =>
          word.position !== index + 1 ||
          typeof word.text !== "string" ||
          !word.text.trim() ||
          word.text.length > 1000 ||
          /[<>\uF000-\uFDFF]/u.test(word.text),
      )
    )
      throw new Error("Invalid Tajweed verse words");
    if (v.words.some((word) => word.verse === key && !word.end && words[word.position - 1]?.text !== word.text))
      throw new Error("Tajweed verse words differ");
  }
  const seen = new Set<string>();
  for (const [index, word] of v.words.entries()) {
    if (
      !/^[1-9]\d{0,2}:[1-9]\d{0,2}:[1-9]\d{0,2}$/.test(word.key) ||
      word.key !== `${word.verse}:${word.position}` ||
      seen.has(word.key) ||
      word.page !== page ||
      !Number.isInteger(word.line) ||
      word.line < 1 ||
      word.line > 15 ||
      word.pagePosition !== index + 1 ||
      typeof word.end !== "boolean" ||
      typeof word.text !== "string" ||
      !word.text.trim() ||
      word.text.length > 1000 ||
      /[<>]/.test(word.text) ||
      typeof word.code !== "string" ||
      !/^[\uF000-\uFDFF ]{1,100}$/u.test(word.code) ||
      (index > 0 && word.line < v.words[index - 1]!.line)
    )
      throw new Error("Invalid Tajweed word binding");
    if (
      !Array.isArray(word.colourGroups) ||
      new Set(word.colourGroups).size !== word.colourGroups.length ||
      word.colourGroups.some((group) => ![1, 2, 3, 4, 5, 6, 7, 8, 9, 15].includes(group)) ||
      (word.end && word.colourGroups.length)
    )
      throw new Error("Invalid Tajweed colour binding");
    seen.add(word.key);
  }
  return v;
}
const digest = async (bytes: Uint8Array) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(bytes).buffer)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
async function bounded(response: Response, max: number, signal: AbortSignal) {
  if (!response.ok || !response.body || Number(response.headers.get("content-length")) > max)
    throw new Error("Tajweed resource unavailable");
  const reader = response.body.getReader(),
    chunks: Uint8Array[] = [];
  let length = 0;
  const abort = () => {
    void reader.cancel().catch(() => undefined);
  };
  signal.addEventListener("abort", abort, { once: true });
  try {
    for (;;) {
      signal.throwIfAborted();
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > max) throw new Error("Tajweed resource oversized");
      chunks.push(value);
    }
  } finally {
    signal.removeEventListener("abort", abort);
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  signal.throwIfAborted();
  return bytes;
}
export class TajweedIntegrityError extends Error {
  constructor() {
    super("Tajweed integrity check failed");
    this.name = "TajweedIntegrityError";
  }
}

async function verified(bytes: unknown, identity: Identity): Promise<Uint8Array> {
  if (!(bytes instanceof Uint8Array) || bytes.length !== identity.bytes || (await digest(bytes)) !== identity.sha256)
    throw new TajweedIntegrityError();
  return bytes;
}

/** Reads a cached Tajweed asset or fetches it over the network, retrying integrity mismatches once via a cache-busted URL. */
export async function fetchVerifiedTajweedResource(
  key: string,
  identity: Identity,
  url: string,
  timeout: AbortSignal,
  retryUrl?: string,
): Promise<Uint8Array> {
  const fetchVerified = async (targetUrl: string) =>
    verified(
      await bounded(
        await fetch(targetUrl, { signal: timeout, credentials: "omit", cache: "no-store" }),
        identity.bytes,
        timeout,
      ),
      identity,
    );
  try {
    return await verified(await readTajweedResource(key), identity);
  } catch {
    try {
      return await fetchVerified(url);
    } catch (error) {
      if (retryUrl && error instanceof TajweedIntegrityError) return await fetchVerified(retryUrl);
      throw error;
    }
  }
}
const base = () =>
  typeof __TAJWEED_PAGE_BASE__ === "string"
    ? __TAJWEED_PAGE_BASE__
    : "https://azkarapp-api.amahdy59.workers.dev/v1/mushaf-tajweed";
const faces = new Map<string, { page: number; style: HTMLStyleElement; url: string }>();
const leases = new Map<number, number>();
// Remember only verified incompatibility for this signed page and the current
// in-memory printed copy. A fresh descriptor or default page can recover.
let mismatches = new WeakMap<MushafVerseData[], string>();
let mutation = 0;
let withdrawn = false;
export function retainTajweedPages(pages: number[]) {
  const unique = [...new Set(pages)];
  for (const p of unique) leases.set(p, (leases.get(p) ?? 0) + 1);
  return () => {
    for (const p of unique) {
      const n = (leases.get(p) ?? 1) - 1;
      if (n > 0) leases.set(p, n);
      else leases.delete(p);
    }
    trim();
  };
}
function trim() {
  for (const [family, face] of faces) {
    if (faces.size <= 12) break;
    if (leases.has(face.page)) continue;
    face.style.remove();
    URL.revokeObjectURL(face.url);
    faces.delete(family);
  }
}
export async function clearTajweedPages() {
  mutation++;
  mismatches = new WeakMap();
  await removeTajweedPages();
}
async function currentManifest(timeout: AbortSignal, signal = timeout) {
  let previous: TajweedPageManifest | undefined;
  try {
    previous = await verifyTajweedManifest(parseTajweedPageManifest(await readTajweedResource("manifest")));
  } catch {
    /* Never use unverified stored metadata as a trust anchor. */
  }
  let manifest: TajweedPageManifest;
  try {
    const response = await fetch(base(), { signal: timeout, cache: "no-store", credentials: "omit" });
    if (response.status === 401 || response.status === 403 || response.status === 410) {
      withdrawn = true;
      await clearTajweedPages().catch(() => undefined);
      throw new Error("Tajweed withdrawn");
    }
    manifest = await verifyTajweedManifest(
      parseTajweedPageManifest(JSON.parse(new TextDecoder().decode(await bounded(response, 150000, timeout)))),
    );
    withdrawn = manifest.unavailable;
    if (!manifest.unavailable && previous && Date.parse(previous.checkedAt) > Date.parse(manifest.checkedAt))
      manifest = previous;
  } catch (error) {
    signal.throwIfAborted();
    if (error instanceof Error && error.message === "Tajweed withdrawn") throw error;
    if (withdrawn) throw new Error("Tajweed withdrawn", { cause: error });
    if (!previous) throw error;
    manifest = previous;
  }
  if (manifest.unavailable) {
    withdrawn = true;
    await clearTajweedPages().catch(() => undefined);
    throw new Error("Tajweed withdrawn");
  }
  return manifest;
}
export async function maintainSavedTajweedPages(signal: AbortSignal) {
  const previous = await verifyTajweedManifest(parseTajweedPageManifest(await readTajweedResource("manifest")));
  const age = Date.now() - Date.parse(previous.checkedAt);
  if (age >= 0 && age < 6 * 86400000) return;
  const revision = await tajweedStorageRevision();
  const timeout = AbortSignal.any([signal, AbortSignal.timeout(20000)]);
  try {
    const manifest = await currentManifest(timeout, signal);
    if (manifest.checkedAt !== previous.checkedAt)
      await saveTajweedResources([{ key: "manifest", value: manifest }], revision, signal);
    if (manifest.generation !== previous.generation) window.dispatchEvent(new Event("azkar-tajweed-content"));
  } catch (error) {
    if (withdrawn) window.dispatchEvent(new Event("azkar-tajweed-content"));
    throw error;
  }
}
/** Require the same verse, word position, and ayah-marker sequence as the printed page. */
export function matchesPrintedPage(source: TajweedPage, printed: readonly MushafVerseData[]) {
  let index = 0;
  for (const verse of printed) {
    for (const [position, , end] of verse.w) {
      const word = source.words[index++];
      if (!word || word.verse !== verse.k || word.position !== position || Number(word.end) !== end) return false;
    }
  }
  return index === source.words.length && index > 0;
}
export class TajweedEditionMismatch extends Error {}

export async function resolveTajweedPages(pages: readonly number[], theme: MushafPageTheme, signal: AbortSignal) {
  const own = mutation;
  let revision: number | undefined;
  try {
    revision = await tajweedStorageRevision();
  } catch {
    /* Visit-only reading. */
  }
  const timeout = AbortSignal.any([signal, AbortSignal.timeout(20000)]);
  const manifest = await currentManifest(timeout, signal);
  signal.throwIfAborted();
  // Both leaves must use the same signed descriptor, including during a catalogue update.
  return Promise.all(pages.map((page) => resolvePage(page, theme, signal, timeout, manifest, revision, own)));
}

async function resolvePage(
  page: number,
  theme: MushafPageTheme,
  signal: AbortSignal,
  timeout: AbortSignal,
  manifest: TajweedPageManifest,
  revision: number | undefined,
  own: number,
) {
  const expected = manifest.pages[page - 1];
  if (!expected || expected.page !== page) throw new Error("Invalid Tajweed page number");
  const pageKey = `page:${page}:${expected.sha256}`;
  const printed = await loadMushafPage(page);
  signal.throwIfAborted();
  if (mismatches.get(printed) === expected.sha256) throw new TajweedEditionMismatch();
  const rejectMismatch = (): never => {
    if (own === mutation) mismatches.set(printed, expected.sha256);
    throw new TajweedEditionMismatch();
  };
  const pageBytes = await fetchVerifiedTajweedResource(
    pageKey,
    expected,
    `${base()}/${page}?generation=${manifest.generation}`,
    timeout,
  );
  const data = parseTajweedPage(JSON.parse(new TextDecoder().decode(pageBytes)), page);
  signal.throwIfAborted();
  if (!matchesPrintedPage(data, printed)) rejectMismatch();
  signal.throwIfAborted();
  const palette = tajweedPalette(theme),
    identity = data.font;
  const fontKey = `font:${identity.sha256}`;
  const retryFontUrl = identity.url.includes("?")
    ? `${identity.url}&sha256=${identity.sha256}`
    : `${identity.url}?sha256=${identity.sha256}`;
  const bytes = await fetchVerifiedTajweedResource(fontKey, identity, identity.url, timeout, retryFontUrl);
  const family = `qcf-v4-${page}-${palette}-${expected.sha256}`;
  if (!faces.has(family)) {
    const url = URL.createObjectURL(new Blob([new Uint8Array(bytes).buffer], { type: "font/woff2" }));
    const style = document.createElement("style");
    // The host waits for this face before painting its glyphs.
    style.textContent = `@font-face{font-family:"${family}";src:url("${url}") format("woff2")}@font-palette-values --${family}{font-family:"${family}";base-palette:${palette === "light" ? 0 : 1}}`;
    document.head.append(style);
    try {
      let abortFont: (() => void) | undefined;
      const loading = document.fonts.load(`48px "${family}"`, data.words[0]!.code);
      const stopped = new Promise<never>((_resolve, reject) => {
        abortFont = () => reject(new Error("Tajweed font timed out"));
        timeout.addEventListener("abort", abortFont, { once: true });
        if (timeout.aborted) abortFont();
      });
      let loaded: FontFace[];
      try {
        loaded = await Promise.race([loading, stopped]);
      } finally {
        if (abortFont) timeout.removeEventListener("abort", abortFont);
      }
      const [font] = loaded;
      signal.throwIfAborted();
      if (!font || own !== mutation) throw new Error("Tajweed font unavailable");
      if (!verifyTajweedFont(data.words, family)) rejectMismatch();
      const duplicate = faces.get(family);
      if (duplicate) {
        duplicate.style.remove();
        URL.revokeObjectURL(duplicate.url);
      }
      faces.set(family, { page, style, url });
      trim();
    } catch (error) {
      style.remove();
      URL.revokeObjectURL(url);
      throw error;
    }
  }
  signal.throwIfAborted();
  if (own !== mutation) throw new Error("Tajweed request superseded");
  let saved = false;
  try {
    if (revision === undefined) throw new Error("Tajweed storage unavailable");
    await saveTajweedResources(
      [
        { key: "manifest", value: manifest },
        { key: pageKey, value: pageBytes },
        { key: fontKey, value: bytes },
      ],
      revision,
      signal,
    );
    saved = own === mutation;
  } catch {
    signal.throwIfAborted(); /* Validated visit-only reading survives quota/denial. */
  }
  signal.throwIfAborted();
  if (own !== mutation || withdrawn) throw new Error("Tajweed request superseded");
  const verses = new Map<string, MushafWordTuple[]>();
  for (const word of data.words) {
    if (!verses.has(word.verse)) verses.set(word.verse, []);
    verses.get(word.verse)!.push([word.position, word.line, word.end ? 1 : 0, word.text, word.code]);
  }
  const result: MushafVerseData[] = [...verses].map(([k, w]) => ({ k, w }));
  return {
    page,
    data: result,
    qcf: true as const,
    family,
    palette: `--${family}`,
    filter: tajweedInkFilter(theme),
    inkHeightEm: data.inkHeightEm,
    saved,
    checkedAt: manifest.checkedAt,
    generation: manifest.generation,
    ayahTexts: data.ayahTexts,
    ayahWords: data.ayahWords,
    studyWords: data.words
      .filter((word) => !word.end)
      .map((word) => ({
        key: word.key,
        verse: word.verse,
        position: word.position,
        line: word.line,
        text: word.text,
        groups: word.colourGroups,
      })),
  };
}
