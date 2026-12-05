/* global fetch, AbortSignal */
import { createHash, createHmac } from "node:crypto";
import { Buffer } from "node:buffer";
import { URL } from "node:url";
const sha = (value) => createHash("sha256").update(value).digest("hex");
const hmac = (key, value) => createHmac("sha256", key).update(value).digest();
export function privateR2(env, transport = fetch) {
  const { QF_R2_ACCESS_KEY_ID: access, QF_R2_SECRET_ACCESS_KEY: secret, QF_R2_ENDPOINT: endpoint } = env;
  const origin = new URL(endpoint || "https://invalid.example");
  if (!access || !secret || !/^https:\/\/[a-f0-9]{32}\.r2\.cloudflarestorage\.com\/?$/.test(origin.href))
    throw Error("QF_PRIVATE_STORAGE_CONFIG_MISSING");
  const bucket = "azkar-quran-content";
  return async (method, key, body) => {
    if (
      !["GET", "PUT", "HEAD", "DELETE"].includes(method) ||
      !/^[a-zA-Z0-9/_-]+(?:\.json)?$/.test(key) ||
      key.includes("..")
    )
      throw Error("QF_PRIVATE_PATH_REJECTED");
    if (method === "DELETE" && !/^quran-v4\/pages\/[a-f0-9]{64}\/(?:[1-9]|[1-9]\d|[1-5]\d\d|60[0-4])\.json$/.test(key))
      throw Error("QF_PRIVATE_PATH_REJECTED");
    const bytes = body === undefined ? Buffer.alloc(0) : Buffer.from(body);
    const url = new URL(`/${bucket}/${key}`, origin);
    const date = new Date().toISOString().replace(/[:-]|\.\d{3}/g, ""),
      day = date.slice(0, 8);
    const headers = { host: url.host, "x-amz-content-sha256": sha(bytes), "x-amz-date": date };
    if (method === "PUT") {
      headers["content-type"] = "application/json";
      headers["cache-control"] = "private, no-store";
    }
    const names = Object.keys(headers).sort(),
      signed = names.join(";");
    const canonical = [
      method,
      url.pathname,
      "",
      names.map((name) => `${name}:${headers[name]}\n`).join(""),
      signed,
      sha(bytes),
    ].join("\n");
    const scope = `${day}/auto/s3/aws4_request`;
    const signing = hmac(hmac(hmac(hmac(`AWS4${secret}`, day), "auto"), "s3"), "aws4_request");
    const signature = hmac(signing, `AWS4-HMAC-SHA256\n${date}\n${scope}\n${sha(canonical)}`).toString("hex");
    try {
      const response = await transport(url, {
        method,
        headers: {
          ...headers,
          Authorization: `AWS4-HMAC-SHA256 Credential=${access}/${scope}, SignedHeaders=${signed}, Signature=${signature}`,
        },
        ...(method === "PUT" ? { body: bytes } : {}),
        redirect: "error",
        signal: AbortSignal.timeout(60000),
      });
      if (response.status === 404) return null;
      if (!response.ok) throw Error(`QF_PRIVATE_HTTP_${response.status}`);
      return response;
    } catch (error) {
      // eslint-disable-next-line preserve-caught-error -- strip credential-bearing transport causes
      throw Error(/^QF_PRIVATE_HTTP_\d+$/.test(error.message) ? error.message : "QF_PRIVATE_TRANSPORT_FAILED");
    }
  };
}
