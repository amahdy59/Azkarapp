/* global fetch, AbortSignal */
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, URLSearchParams } from "node:url";
import { FULL_OUT } from "./confirm-edition.mjs";
const ORIGIN = "https://apis.quran.foundation/content";
export const RESOURCES = [
  ["quran_core", 1],
  ["mushafs", 4],
  ["mushafs", 19],
];
export function credentials(env) {
  const useQf = Boolean(env.QF_CLIENT_ID || env.QF_CLIENT_SECRET);
  const clientId = useQf ? env.QF_CLIENT_ID : env.QURAN_CLIENT_ID;
  const clientSecret = useQf ? env.QF_CLIENT_SECRET : env.QURAN_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw Error("QF_CREDENTIALS_MISSING");
  if (env.QF_ENV && env.QF_ENV !== "production") throw Error("QF_PRODUCTION_REQUIRED");
  const scope = env.QF_CONTENT_SCOPE || "content.sync.read";
  if (!["content.sync.read", "content"].includes(scope)) throw Error("QF_SCOPE_UNSUPPORTED");
  return { clientId, clientSecret, scope };
}
export function snapshotPath(group, id) {
  if (!RESOURCES.some(([g, n]) => g === group && n === id)) throw Error("QF_RESOURCE_UNSUPPORTED");
  return `/api/v4/resources/snapshots/${group}/${id}`;
}
export function validateSnapshot(value, group, id) {
  if (
    value?.resource_group !== group ||
    value.resource_id !== id ||
    value.schema_version !== 1 ||
    !Array.isArray(value.records) ||
    !value.records.length ||
    !Number.isSafeInteger(value.sync_sequence) ||
    value.sync_sequence < 0
  )
    throw Error("QF_SNAPSHOT_INVALID");
  return value;
}
export async function readBytes(response, limit) {
  if (!response.ok) throw Error(`QF_HTTP_${response.status}`);
  if (Number(response.headers.get("content-length")) > limit) {
    await response.body?.cancel();
    throw Error("QF_RESPONSE_OVERSIZED");
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    size += chunk.byteLength;
    if (size > limit) throw Error("QF_RESPONSE_OVERSIZED");
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}
export async function readJson(response, limit) {
  const bytes = await readBytes(response, limit);
  try {
    return JSON.parse(bytes.toString("utf8"));
  } catch {
    throw Error("QF_JSON_INVALID");
  }
}
export async function authenticatedReader(env, transport = fetch) {
  const { clientId, clientSecret, scope } = credentials(env);
  let token;
  try {
    const response = await transport("https://oauth2.quran.foundation/oauth2/token", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(30000),
      headers: {
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "client_credentials", scope }),
    });
    const value = await readJson(response, 65536);
    if (typeof value.access_token !== "string" || !value.access_token || !(value.expires_in > 0))
      throw Error("QF_TOKEN_INVALID");
    token = value.access_token;
  } catch (error) {
    // Deliberately omit the transport cause: it may contain secret headers.
    // eslint-disable-next-line preserve-caught-error
    throw Error(/^QF_[A-Z_0-9]+$/.test(error.message) ? error.message : "QF_TRANSPORT_FAILED");
  }
  return async (relative, limit = 100_000_000) => {
    // Provider paths are relative; never send a token to a redirect or arbitrary host.
    if (
      !/^\/api\/v4\/resources\/(sync\?|snapshots\/(quran_core\/1|mushafs\/(4|19))$)/.test(relative) ||
      relative.includes("#") ||
      relative.includes("\\")
    )
      throw Error("QF_PATH_REJECTED");
    try {
      return await readJson(
        await transport(ORIGIN + relative, {
          redirect: "error",
          signal: AbortSignal.timeout(45000),
          headers: { "x-auth-token": token, "x-client-id": clientId },
        }),
        limit,
      );
    } catch (error) {
      // eslint-disable-next-line preserve-caught-error -- transport causes may contain credentials
      throw Error(/^QF_[A-Z_0-9]+$/.test(error.message) ? error.message : "QF_TRANSPORT_FAILED");
    }
  };
}
export async function verifyContentSync(env, transport = fetch) {
  const { clientId, clientSecret, scope } = credentials(env);
  try {
    const response = await transport("https://oauth2.quran.foundation/oauth2/token", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(30000),
      headers: {
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "client_credentials", scope }),
    });
    const value = await readJson(response, 65536);
    if (
      typeof value.access_token !== "string" ||
      !value.access_token ||
      !Number.isFinite(value.expires_in) ||
      value.expires_in <= 0
    )
      throw Error("QF_TOKEN_INVALID");
    const token = value.access_token;
    const snapshots = [];
    for (const [group, id] of RESOURCES) {
      const response = await transport(ORIGIN + snapshotPath(group, id), {
        method: "GET",
        redirect: "error",
        signal: AbortSignal.timeout(45000),
        headers: { "x-auth-token": token, "x-client-id": clientId },
      });
      const value = validateSnapshot(await readJson(response, 100_000_000), group, id);
      snapshots.push({ group, id, value });
    }
    return snapshots;
  } catch (error) {
    if (/^QF_[A-Z_0-9]+$/.test(error.message)) throw error;
    throw Error("QF_TRANSPORT_FAILED", { cause: error });
  }
}
export async function captureVerifiedSnapshots(env) {
  const snapshots = await verifyContentSync(env);
  const directory = path.join(FULL_OUT, "authenticated");
  await mkdir(directory, { recursive: true });
  const summary = {
    date: "2026-12-04",
    provider: "Quran Foundation",
    source: "production Content Sync snapshots",
    ongoingSyncIntegrationVerified: false,
    resources: [],
  };
  for (const { group, id, value } of snapshots) {
    const bytes = Buffer.from(JSON.stringify(value));
    await writeFile(path.join(directory, `${group}-${id}.json`), bytes);
    summary.resources.push({
      group,
      id,
      records: value.records.length,
      syncSequence: value.sync_sequence,
      sha256: createHash("sha256").update(bytes).digest("hex"),
      bytes: bytes.length,
    });
  }
  await writeFile(path.join(FULL_OUT, "authenticated-capture.json"), JSON.stringify(summary, null, 2));
  return summary;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const summary = await captureVerifiedSnapshots(process.env);
    console.log(JSON.stringify(summary, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
