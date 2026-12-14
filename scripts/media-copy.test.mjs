import { describe, it, expect, vi } from "vitest";
import { copyMediaObject, createMediaCopyWorker } from "../cloudflare/media-copy.mjs";
const sha = "a".repeat(64);
const bytes = Uint8Array.from({ length: 32 }, () => 170).buffer;
const job = {
  id: "job",
  sourceBucket: "azkar-audio",
  destinationBucket: "azkar-audio",
  sourceKey: "old/file.mp3",
  destinationKey: "audio/voice/" + sha + ".mp3",
  sourceEtag: "source-version",
  sha256: sha,
  bytes: 12,
  mime: "audio/mpeg",
};
function fixture() {
  const source = {
    body: new globalThis.Response("test content").body,
    size: 12,
    etag: "source-version",
    httpMetadata: { contentType: "audio/mpeg", cacheControl: "public, max-age=31536000, immutable" },
    customMetadata: { source: "original" },
    storageClass: "Standard",
  };
  const destination = { size: 12, httpMetadata: { contentType: "audio/mpeg" }, checksums: { sha256: bytes } };
  const bucket = {
    head: vi.fn().mockResolvedValue(null),
    get: vi.fn().mockResolvedValue(source),
    put: vi.fn().mockResolvedValue(destination),
  };
  return { bucket, source, destination };
}
describe("bounded media copy within R2", () => {
  it("streams only the pinned source and preserves metadata", async () => {
    const { bucket, source } = fixture();
    expect(await copyMediaObject(bucket, job)).toMatchObject({ status: "copied", sha256: sha });
    expect(bucket.get).toHaveBeenCalledWith(job.sourceKey, { onlyIf: { etagMatches: job.sourceEtag } });
    const [key, body, options] = bucket.put.mock.calls[0];
    expect(key).toBe(job.destinationKey);
    expect(body).toBe(source.body);
    expect(options.onlyIf.get("If-None-Match")).toBe("*");
    expect(options.sha256).toBe(sha);
    expect(options.httpMetadata).toEqual(source.httpMetadata);
    expect(options.customMetadata).toMatchObject({ source: "original", "azkar-source-key": job.sourceKey });
  });
  it("reuses a checksum-verified destination without another body read", async () => {
    const { bucket, destination } = fixture();
    bucket.head.mockResolvedValue(destination);
    expect(await copyMediaObject(bucket, job)).toMatchObject({ status: "reused" });
    expect(bucket.get).not.toHaveBeenCalled();
    expect(bucket.put).not.toHaveBeenCalled();
  });
  it("refuses an existing object without the expected full checksum", async () => {
    const { bucket, destination } = fixture();
    bucket.head.mockResolvedValue({ ...destination, checksums: {} });
    await expect(copyMediaObject(bucket, job)).rejects.toThrow("Destination conflict");
    expect(bucket.put).not.toHaveBeenCalled();
  });
  it("refuses a changed source before any write", async () => {
    const { bucket, source } = fixture();
    bucket.get.mockResolvedValue({ ...source, etag: "different" });
    await expect(copyMediaObject(bucket, job)).rejects.toThrow("Source changed");
    expect(bucket.put).not.toHaveBeenCalled();
  });
  it("handles a concurrent successful create and a retry consistently", async () => {
    const { bucket, destination } = fixture();
    bucket.put.mockResolvedValue(null);
    bucket.head.mockResolvedValueOnce(null).mockResolvedValueOnce(destination);
    expect(await copyMediaObject(bucket, job)).toMatchObject({ status: "reused" });
  });
  it("propagates interrupted writes without claiming completion", async () => {
    const { bucket } = fixture();
    bucket.put.mockRejectedValue(new Error("interrupted"));
    await expect(copyMediaObject(bucket, job)).rejects.toThrow("interrupted");
  });
  it("refuses private-bucket and arbitrary-source jobs", async () => {
    const { bucket } = fixture();
    await expect(copyMediaObject(bucket, { ...job, sourceBucket: "azkar-quran-content" })).rejects.toThrow(
      "Invalid bounded",
    );
    expect(bucket.get).not.toHaveBeenCalled();
  });
  it("protects the fixed allowlist with authentication", async () => {
    const worker = createMediaCopyWorker({ copies: [job] });
    const { bucket } = fixture(),
      env = { AUTH: "test-only", BUCKET: bucket };
    expect(
      (await worker.fetch(new globalThis.Request("https://helper.test/copy", { method: "POST" }), env)).status,
    ).toBe(401);
    const response = await worker.fetch(
      new globalThis.Request("https://helper.test/copy", {
        method: "POST",
        headers: { authorization: "Bearer test-only" },
        body: JSON.stringify({ id: "unknown" }),
      }),
      env,
    );
    expect(response.status).toBe(400);
    expect(bucket.get).not.toHaveBeenCalled();
  });
});
