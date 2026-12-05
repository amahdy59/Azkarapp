/** Authoring only. Credentials stay in the ignored env file; immutable objects are never overwritten. */
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname } from "node:path";
import { loadAudioUploadConfiguration, uploadImmutableAudio } from "./upload-opendua-audio.mjs";

const { fetch, AbortSignal } = globalThis;
const envIndex = process.argv.indexOf("--env-file");
if (envIndex < 0 || !process.argv[envIndex + 1]) throw new Error("Required: --env-file <local configuration>");
const configuration = loadAudioUploadConfiguration(process.argv[envIndex + 1]);
if (configuration.bucket !== "azkar-audio" || !configuration.endpoint.includes("6afd7942d94b35e0de2336b58eab93a8"))
  throw new Error("Unexpected R2 account or bucket");
const ledgerIndex = process.argv.indexOf("--ledger");
const reportIndex = process.argv.indexOf("--report");
const ledgerFile =
  ledgerIndex >= 0
    ? process.argv[ledgerIndex + 1]
    : "docs/learning/worship-artwork/reader-image-selection-2026-12-02.json";
const reportFile =
  reportIndex >= 0 ? process.argv[reportIndex + 1] : "output/reader-images-2026-12-02/r2-verification.json";
if (!ledgerFile || !reportFile) throw new Error("--ledger and --report require file paths");
const ledger = JSON.parse(readFileSync(ledgerFile, "utf8"));
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const results = [];
for (const row of ledger.selected) {
  const objects = [
    {
      file: row.original.master,
      relativePath: `learning/reader-images/originals/${row.original.sha256}.jpg`,
      sha256: row.original.sha256,
      byteSize: row.original.bytes,
      mimeType: "image/jpeg",
    },
    {
      file: `docs/learning/assets/${row.asset.path}`,
      relativePath: `learning/reader-images/${row.asset.path}`,
      sha256: row.asset.sha256,
      byteSize: row.asset.bytes,
      mimeType: "image/webp",
    },
  ];
  for (const object of objects) {
    const bytes = readFileSync(object.file);
    const status = await uploadImmutableAudio({ variant: object, bytes, configuration, timeoutMs: 45_000 });
    const url = `${configuration.publicBase.replace(/\/$/, "")}/${object.relativePath}`;
    for (const origin of ["https://wa-zaker.com", "https://amahdy59.github.io"]) {
      const response = await fetch(url, { headers: { Origin: origin }, signal: AbortSignal.timeout(45_000) });
      if (!response.ok || digest(new Uint8Array(await response.arrayBuffer())) !== object.sha256)
        throw new Error(`Hosted checksum failed: ${row.id}`);
      if (!response.headers.get("content-type")?.startsWith(object.mimeType))
        throw new Error(`Hosted MIME failed: ${row.id}`);
      if (response.headers.get("access-control-allow-origin") !== origin)
        throw new Error(`Hosted CORS failed: ${origin}`);
    }
    results.push({
      id: row.id,
      url,
      sha256: object.sha256,
      bytes: bytes.length,
      status,
      verifiedOrigins: ["https://wa-zaker.com", "https://amahdy59.github.io"],
    });
  }
  mkdirSync(dirname(reportFile), { recursive: true });
  writeFileSync(reportFile, JSON.stringify({ bucket: configuration.bucket, results }, null, 2) + "\n");
  console.log(`${row.id}: original and WebP verified on R2 (${row.asset.bytes} reader bytes).`);
}
