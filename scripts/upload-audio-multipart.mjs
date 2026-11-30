import { Buffer } from "node:buffer";
import { URL, URLSearchParams } from "node:url";
import { createHash, createHmac } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { httpsFetch as curlFetch } from "./audio-authoring-transport.mjs";
const hash = (b) => createHash("sha256").update(b).digest("hex");
const hmac = (k, v) => createHmac("sha256", k).update(v).digest();
export async function uploadParts(variant, bytes, c, file) {
  if (bytes !== null && (hash(bytes) !== variant.sha256 || bytes.length !== variant.byteSize))
    throw Error("Multipart source identity mismatch");
  async function request(method, query, body = Buffer.alloc(0), extra = {}) {
    const url = new URL("/" + c.bucket + "/" + variant.relativePath, c.endpoint);
    url.search = new URLSearchParams(query).toString();
    const date = new Date().toISOString().replace(/[:-]|\.\d{3}/g, ""),
      day = date.slice(0, 8),
      digest = hash(body);
    const headers = { host: url.host, "x-amz-content-sha256": digest, "x-amz-date": date, ...extra };
    const signed = Object.keys(headers).sort().join(";");
    const canonical = [
      method,
      url.pathname,
      url.searchParams.toString(),
      Object.keys(headers)
        .sort()
        .map((k) => `${k}:${headers[k]}\n`)
        .join(""),
      signed,
      digest,
    ].join("\n");
    const scope = `${day}/auto/s3/aws4_request`;
    const key = hmac(hmac(hmac(hmac("AWS4" + c.secretKey, day), "auto"), "s3"), "aws4_request");
    const signature = hmac(key, `AWS4-HMAC-SHA256\n${date}\n${scope}\n${hash(canonical)}`).toString("hex");
    const response = await curlFetch(url, {
      method,
      headers: {
        ...headers,
        Authorization: `AWS4-HMAC-SHA256 Credential=${c.accessKey}/${scope}, SignedHeaders=${signed}, Signature=${signature}`,
      },
      ...(body.length ? { body } : {}),
    });
    if (!response.ok) {
      const text = await response.text();
      const code = /<Code>([^<]+)<\/Code>/.exec(text)?.[1];
      throw Error(`Multipart ${method} HTTP ${response.status} ${code ?? ""}`);
    }
    return response;
  }
  let checkpoint;
  try {
    checkpoint = JSON.parse(await readFile(file + ".multipart.json", "utf8"));
  } catch {
    // No owned checkpoint exists yet.
  }
  if (bytes === null) {
    if (!checkpoint || checkpoint.aborted) return "no-pending-owned-upload";
    if (checkpoint.sha256 !== variant.sha256) throw Error("Multipart source identity mismatch");
    try {
      await request("DELETE", { uploadId: checkpoint.id });
    } catch (error) {
      if (!/HTTP 404.*NoSuchUpload/.test(error.message)) throw error;
    }
    checkpoint.aborted = true;
    await writeFile(file + ".multipart.json", JSON.stringify(checkpoint));
    return "owned-multipart-upload-aborted-or-already-completed";
  }
  if (!checkpoint) {
    const r = await request("POST", { uploads: "" }, Buffer.alloc(0), {
      "content-type": "audio/mpeg",
      "cache-control": "public, max-age=31536000, immutable",
    });
    const id = /<UploadId>([^<]+)<\/UploadId>/.exec(await r.text())?.[1];
    if (!id) throw Error("No multipart upload identity");
    checkpoint = { id, sha256: variant.sha256, parts: {} };
    await writeFile(file + ".multipart.json", JSON.stringify(checkpoint));
  }
  if (checkpoint.sha256 !== variant.sha256) throw Error("Multipart source identity mismatch");
  if (hash(bytes) !== variant.sha256 || bytes.length !== variant.byteSize)
    throw Error("Multipart source identity mismatch");
  const chunk = 8 * 1024 * 1024;
  let next = 1;
  const count = Math.ceil(bytes.length / chunk);
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (next <= count) {
        const part = next++;
        if (checkpoint.parts[part]) continue;
        const response = await request(
          "PUT",
          { partNumber: String(part), uploadId: checkpoint.id },
          bytes.subarray((part - 1) * chunk, Math.min(part * chunk, bytes.length)),
        );
        const etag = response.headers.get("etag");
        if (!etag) throw Error("Missing part integrity identity");
        checkpoint.parts[part] = etag;
        await writeFile(file + ".multipart.json", JSON.stringify(checkpoint));
        console.log(`PART ${variant.relativePath.split("/").at(-1)} ${part}/${count}`);
      }
    }),
  );
  const xml =
    "<CompleteMultipartUpload>" +
    Array.from(
      { length: count },
      (_, i) =>
        `<Part><PartNumber>${i + 1}</PartNumber><ETag>${checkpoint.parts[i + 1].replace(/"/g, "&quot;")}</ETag></Part>`,
    ).join("") +
    "</CompleteMultipartUpload>";
  await request("POST", { uploadId: checkpoint.id }, Buffer.from(xml), { "content-type": "application/xml" });
  return "multipart-uploaded";
}
