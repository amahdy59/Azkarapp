// Run after owner publication approval only. No app, bucket or Worker deployment here.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import { gzipSync, gunzipSync } from "node:zlib";
import { privateR2 } from "./private-r2.mjs";
import { authenticatedReader, readBytes, readJson } from "./verify-content-sync.mjs";
import { syncContent } from "./sync-engine.mjs";
import { projectSyncedPages } from "./project-synced-pages.mjs";
import { signManifest } from "./sign-manifest.mjs";
import { FULL_OUT } from "./confirm-edition.mjs";
import trust from "../../docs/external-sources/QF_V4_FONT_METADATA_2026_12_04.json" with { type: "json" };
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const MAX_STATE_BYTES = 120000000;
/** Private transport only. Preserve every source row while bounding recovery. */
export function encodePrivateState(state) {
  const bytes = Buffer.from(JSON.stringify(state));
  if (bytes.length > MAX_STATE_BYTES) throw Error("QF_STATE_OVERSIZED");
  return JSON.stringify({
    encoding: "gzip-base64-v1",
    bytes: bytes.length,
    sha256: sha(bytes),
    data: gzipSync(bytes).toString("base64"),
  });
}
export function decodePrivateState(value) {
  if (value?.encoding === undefined) return value;
  if (
    value.encoding !== "gzip-base64-v1" ||
    !Number.isSafeInteger(value.bytes) ||
    value.bytes < 1 ||
    value.bytes > MAX_STATE_BYTES ||
    !/^[a-f0-9]{64}$/.test(value.sha256) ||
    typeof value.data !== "string" ||
    value.data.length > MAX_STATE_BYTES
  )
    throw Error("QF_STATE_ENCODING_INVALID");
  try {
    const compressed = Buffer.from(value.data, "base64");
    if (compressed.toString("base64") !== value.data) throw Error("Invalid private state");
    const bytes = gunzipSync(compressed, { maxOutputLength: value.bytes });
    if (bytes.length !== value.bytes || sha(bytes) !== value.sha256) throw Error("Invalid private state");
    return JSON.parse(bytes.toString("utf8"));
  } catch {
    throw Error("QF_STATE_ENCODING_INVALID");
  }
}
export async function prepareMaintainedCopy(read, previous, metadata, env) {
  if (metadata.length !== trust.bytes || sha(metadata) !== trust.sha256) throw Error("QF_FONT_METADATA_UNTRUSTED");
  let result;
  try {
    result = await syncContent(read, previous);
  } catch (error) {
    if (!previous || !["QF_HTTP_409", "QF_HTTP_410", "QF_HTTP_400"].includes(error.message)) throw error;
    result = await syncContent(read, null);
  }
  let projected;
  try {
    projected = projectSyncedPages(result.state, JSON.parse(metadata.toString("utf8")).fontIdentities);
  } catch (error) {
    if (!/^QF_(SOURCE_|WORD_BINDING_|WRONG_EDITION|INCOMPLETE_EDITION|PAGE_ORDER_)/.test(error.message)) throw error;
    // Hide a corrected source beyond verified renderer coverage; never label
    // its older copy current. Preserve the refreshed source rows privately.
    projected = { unavailable: true, pages: [] };
    result.summary.rendererWithheld = error.message;
  }
  const descriptors = projected.pages.map(({ page, sha256, bytes }) => ({ page, sha256, bytes }));
  const pointer = signManifest(
    {
      schema: 1,
      unavailable: projected.unavailable,
      checkedAt: result.state.checkedAt,
      generation: sha(JSON.stringify(descriptors)),
      pages: descriptors,
    },
    env,
  );
  return { state: result.state, pages: projected.pages, pointer, summary: result.summary };
}
export async function commitMaintainedCopy(copy, storage) {
  // All generation objects are complete before the single visible pointer write.
  // A failure retains the previous app copy/checkpoint. No public bucket paths.
  const previous = await storage("GET", "quran-v4/current.json");
  const existing = previous ? await readJson(previous, 150000) : null;
  const pending = await storage("GET", "quran-v4/private-cleanup.json");
  const cleanups = pending ? await readJson(pending, 300000) : [];
  if (
    !Array.isArray(cleanups) ||
    cleanups.some(
      (item) =>
        !item ||
        !/^[a-f0-9]{64}$/.test(item.generation) ||
        !Array.isArray(item.pages) ||
        item.pages.some((page) => !Number.isInteger(page) || page < 1 || page > 604),
    )
  )
    throw Error("QF_CLEANUP_STATE_INVALID");
  if (existing?.generation !== copy.pointer.generation) {
    for (let offset = 0; offset < copy.pages.length; offset += 4)
      await Promise.all(
        copy.pages
          .slice(offset, offset + 4)
          .map((page) => storage("PUT", `quran-v4/pages/${copy.pointer.generation}/${page.page}.json`, page.json)),
      );
  }
  if (
    existing?.generation &&
    /^[a-f0-9]{64}$/.test(existing.generation) &&
    existing.generation !== copy.pointer.generation
  ) {
    if (!cleanups.some((item) => item.generation === existing.generation))
      cleanups.push({ generation: existing.generation, pages: existing.pages.map((page) => page.page) });
  }
  await storage("PUT", "quran-v4/private-cleanup.json", JSON.stringify(cleanups));
  await storage("PUT", "quran-v4/current.json", JSON.stringify(copy.pointer));
  for (const old of cleanups) {
    if (old.generation === copy.pointer.generation) continue;
    for (let offset = 0; offset < old.pages.length; offset += 4)
      await Promise.all(
        old.pages
          .slice(offset, offset + 4)
          .map((page) => storage("DELETE", `quran-v4/pages/${old.generation}/${page}.json`)),
      );
  }
  await storage("PUT", "quran-v4/private-cleanup.json", "[]");
  const checkpoint = encodePrivateState(copy.state);
  try {
    await storage("PUT", "quran-v4/private-state.json", checkpoint);
  } catch (error) {
    if (error.message !== "QF_PRIVATE_TRANSPORT_FAILED") throw error;
    // A response can be lost after R2 commits a large request. Accept only an
    // exact bounded readback; a previous checkpoint never proves this write.
    try {
      const response = await storage("GET", "quran-v4/private-state.json");
      if (response && (await readBytes(response, MAX_STATE_BYTES)).equals(Buffer.from(checkpoint))) return;
    } catch {
      // Retain the original sanitized transfer failure when readback fails.
    }
    throw error;
  }
}
async function main() {
  const publish = process.argv.includes("--publish-private");
  if (publish && process.env.QF_PUBLISH_APPROVED !== "true") throw Error("QF_PUBLICATION_NOT_APPROVED");
  let previous, metadata, storage;
  if (publish) {
    storage = privateR2(process.env);
    const [state, meta] = await Promise.all([
      storage("GET", "quran-v4/private-state.json"),
      storage("GET", "quran-v4/private-font-metadata.json"),
    ]);
    previous = state ? decodePrivateState(await readJson(state, MAX_STATE_BYTES)) : undefined;
    if (!meta) throw Error("QF_FONT_METADATA_NOT_PROVISIONED");
    // Hash the original reviewed bytes. JSON parse/stringify can round numbers
    // and must not transform a checksum-bound metadata object before verification.
    metadata = await readBytes(meta, trust.bytes);
  } else {
    previous = JSON.parse(await readFile(path.join(FULL_OUT, "private-sync/state.json"), "utf8"));
    metadata = await readFile(path.join(FULL_OUT, "private-font-metadata.json"));
  }
  const copy = await prepareMaintainedCopy(await authenticatedReader(process.env), previous, metadata, process.env);
  if (publish) await commitMaintainedCopy(copy, storage);
  else {
    const directory = path.join(FULL_OUT, "maintained-candidate");
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, "current.json"), JSON.stringify(copy.pointer));
    await writeFile(path.join(directory, "private-state.json"), JSON.stringify(copy.state), { mode: 0o600 });
  }
  console.log(
    JSON.stringify(
      {
        pages: copy.pages.length,
        withdrawn: copy.pointer.unavailable,
        checkedAt: copy.pointer.checkedAt,
        changes: copy.summary.changes,
        publication: publish ? "private application backend copy refreshed" : "local verification only; no uploads",
      },
      null,
      2,
    ),
  );
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main();
  } catch (error) {
    console.error(/^QF_[A-Z_0-9]+$/.test(error.message) ? error.message : "QF_MAINTENANCE_FAILED");
    process.exitCode = 2;
  }
}
