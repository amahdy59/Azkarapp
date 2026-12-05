/** Publish the owner-accepted exact-word study resources; never the research edition. */
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { loadAudioUploadConfiguration, uploadImmutableAudio } from "./upload-opendua-audio.mjs";
import { hash as digest } from "./prepare-tajweed-study.mjs";
const { process, fetch, AbortSignal } = globalThis;
const configIndex = process.argv.indexOf("--env-file");
assert(configIndex >= 0 && process.argv[configIndex + 1], "Required: --env-file <local configuration>");
const configuration = loadAudioUploadConfiguration(process.argv[configIndex + 1]);
assert(
  configuration.bucket === "azkar-audio" && configuration.endpoint?.includes("6afd7942d94b35e0de2336b58eab93a8"),
  "Unexpected R2 target",
);
assert.equal(configuration.publicBase.replace(/\/$/u, ""), "https://pub-6e537fd865454e599c23a2bcfc22136e.r2.dev");
const root = "docs/external-sources/tajweed-study";
const evidence = JSON.parse(await readFile(`${root}/activation.json`, "utf8"));
assert.equal(evidence.acceptedBy, "owner");
assert.equal(evidence.acceptedOn, "2026-12-04");
assert(evidence.words > 0 && evidence.occurrences > 0);
const manifestBytes = await readFile(`${root}/${evidence.release}/manifest.json`);
assert.equal(digest(manifestBytes), evidence.manifestSha256);
const manifest = JSON.parse(manifestBytes);
assert.equal(manifest.release, evidence.release);
assert.equal(manifest.chapters.length, 114);
const results = [];
const verifiedOrigins = ["https://amahdy59.github.io", "https://wa-zaker.com", "https://localhost"];
async function publish(path, bytes, expected, mimeType) {
  assert.equal(digest(bytes), expected);
  const relativePath = `tajweed/${manifest.release}/${path}`;
  const status = await uploadImmutableAudio({
    variant: { relativePath, byteSize: bytes.length, sha256: expected, mimeType },
    bytes,
    configuration,
  });
  const url = `${configuration.publicBase}/${relativePath}`;
  for (const origin of verifiedOrigins) {
    const response = await fetch(url, { headers: { Origin: origin }, signal: AbortSignal.timeout(30000) });
    assert.equal(response.status, 200);
    assert.equal(digest(new Uint8Array(await response.arrayBuffer())), expected);
    assert(response.headers.get("content-type")?.startsWith(mimeType));
    assert(
      [origin, "*"].includes(response.headers.get("access-control-allow-origin")),
      `CORS unavailable for ${origin}`,
    );
  }
  results.push({ path, url, status, bytes: bytes.length, sha256: expected });
  console.log(`Verified immutable resource ${path}`);
}
for (let index = 0; index < manifest.chapters.length; index += 4) {
  await Promise.all(
    manifest.chapters
      .slice(index, index + 4)
      .map(async (chapter) =>
        publish(
          chapter.path,
          await readFile(`${root}/${manifest.release}/${chapter.path}`),
          chapter.sha256,
          "application/gzip",
        ),
      ),
  );
}
// Publish the approved manifest only after every chapter verifies publicly.
await publish("manifest.json", manifestBytes, evidence.manifestSha256, "application/json");
await writeFile(
  `${root}/hosting-verification.json`,
  JSON.stringify(
    {
      release: manifest.release,
      checkedAt: new Date().toISOString(),
      verifiedOrigins,
      results: results.sort((a, b) => a.path.localeCompare(b.path)),
    },
    null,
    2,
  ) + "\n",
);
