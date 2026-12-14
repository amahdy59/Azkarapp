/* global fetch, AbortSignal, URL */
import fs from "node:fs";
import crypto from "node:crypto";
const root = "docs/agent/evidence/phase5b-media-2026-12-13";
const audit = JSON.parse(fs.readFileSync(`${root}/media-reconciliation.json`));
const inventory = JSON.parse(fs.readFileSync(`${root}/r2-inventory.json`));
const base = "https://pub-6e537fd865454e599c23a2bcfc22136e.r2.dev/";
const origins = ["https://wa-zaker.com", "https://localhost", "https://amahdy59.github.io"];
const records = [];
async function probe(url, { method = "GET", headers = {}, full = false, sha256, bytes } = {}) {
  try {
    const response = await fetch(url, { method, headers, signal: AbortSignal.timeout(20000) });
    const info = {
      url,
      method,
      requestHeaders: headers,
      status: response.status,
      headers: Object.fromEntries(
        [...response.headers].filter(([key]) =>
          /^(content-|access-control-|accept-ranges|cache-control|etag)/.test(key),
        ),
      ),
    };
    if (full && response.ok) {
      const reader = response.body.getReader();
      const hash = crypto.createHash("sha256");
      let count = 0;
      try {
        while (true) {
          const part = await reader.read();
          if (part.done) break;
          count += part.value.length;
          if (count > 20_000_000) throw new Error("Sample exceeds 20 MB bound");
          hash.update(part.value);
        }
      } finally {
        await reader.cancel();
      }
      info.receivedBytes = count;
      info.sha256 = hash.digest("hex");
      info.matchesExpectedHash = info.sha256 === sha256;
      info.matchesExpectedSize = count === bytes;
    } else await response.body?.cancel();
    return info;
  } catch (error) {
    return { url, method, requestHeaders: headers, error: error.message };
  }
}
for (const voice of audit.voices) {
  const sample = audit.recordings.filter((r) => r.voiceId === voice.voiceId).sort((a, b) => a.bytes - b.bytes)[0];
  if (!sample) continue;
  const url = base + sample.key;
  const full = await probe(url, { full: true, sha256: sample.sha256, bytes: sample.bytes });
  records.push({ voiceId: voice.voiceId, variantId: sample.id, kind: "sample-full-byte-identity", result: full });
  for (const Origin of origins)
    records.push({
      voiceId: voice.voiceId,
      kind: "sample-range",
      result: await probe(url, { headers: { Origin, Range: "bytes=0-0" } }),
    });
}
const representative = audit.recordings[0];
for (const host of [base, "https://media.wa-zaker.com/"])
  for (const Origin of origins)
    records.push({
      kind: "preflight",
      result: await probe(host + representative.key, {
        method: "OPTIONS",
        headers: { Origin, "Access-Control-Request-Method": "GET", "Access-Control-Request-Headers": "range" },
      }),
    });
for (const row of audit.mapped.filter((row) => row.status === "missing")) {
  records.push({ kind: "image-r2-head", id: row.id, result: await probe(base + row.key, { method: "HEAD" }) });
  records.push({
    kind: "image-original-host",
    id: row.id,
    result: await probe(
      `https://raw.githubusercontent.com/amahdy59/Azkarapp/main/docs/learning/assets/${row.key.split("/").pop()}`,
      { full: true, sha256: row.sha256, bytes: row.bytes },
    ),
  });
}
for (const object of inventory.buckets
  .find((b) => b.bucket === "azkar-quran")
  .objects.filter((o) => o.key.endsWith(".mp3")))
  for (const Origin of origins)
    records.push({
      kind: "legacy-quran-bucket-range",
      key: object.key,
      result: await probe(`https://pub-63e4ad346ca24dfb9eb2cbcf75ac952f.r2.dev/${object.key}`, {
        headers: { Origin, Range: "bytes=0-0" },
      }),
    });
const home = await fetch("https://wa-zaker.com", { signal: AbortSignal.timeout(20000) });
const html = await home.text();
const script = html.match(/<script[^>]+src="([^"]+)"/);
const deployment = { status: home.status, script: script?.[1] };
if (script) {
  const js = await (await fetch(new URL(script[1], home.url), { signal: AbortSignal.timeout(20000) })).text();
  deployment.mainScriptSha256 = crypto.createHash("sha256").update(js).digest("hex");
  deployment.embeddedR2Origins = [...new Set(js.match(/https:\/\/[^\s"'`<>]+\.r2\.dev/g) ?? [])];
  deployment.embedsCustomMediaDomain = [...js.matchAll(/https:\/\/[^\s"'`<>]+/g)].some(([value]) => {
    try {
      return new URL(value).hostname === "media.wa-zaker.com";
    } catch {
      return false;
    }
  });
}
fs.writeFileSync(
  `${root}/hosted-samples.json`,
  JSON.stringify(
    {
      observedAt: new Date().toISOString(),
      scope: "Shortest registered recording per voice; not full-catalogue checksums, decoding or listening",
      deployment,
      records,
    },
    null,
    2,
  ) + "\n",
);
console.log(
  JSON.stringify(
    {
      deployment,
      requests: records.length,
      fullBytes: records
        .filter((r) => r.kind === "sample-full-byte-identity")
        .map((r) => ({
          voice: r.voiceId,
          status: r.result.status,
          hash: r.result.matchesExpectedHash,
          size: r.result.matchesExpectedSize,
          error: r.result.error,
        })),
      errors: records.filter((r) => r.result.error),
    },
    null,
    2,
  ),
);
