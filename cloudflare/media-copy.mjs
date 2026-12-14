/** Scoped authoring helper. Media bodies stay within R2 during a copy. */
const hex = (bytes) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

function matchingDestination(object, job) {
  return (
    object?.size === job.bytes &&
    object.httpMetadata?.contentType === job.mime &&
    object.checksums?.sha256 &&
    hex(object.checksums.sha256) === job.sha256
  );
}

export async function copyMediaObject(bucket, job) {
  if (
    job.sourceBucket !== "azkar-audio" ||
    job.destinationBucket !== "azkar-audio" ||
    !/^[a-f0-9]{64}$/.test(job.sha256) ||
    !Number.isSafeInteger(job.bytes) ||
    job.bytes < 1 ||
    !job.sourceEtag ||
    !/^(audio|images|data)\//.test(job.destinationKey) ||
    job.destinationKey.includes("..") ||
    !job.destinationKey.includes(job.sha256) ||
    job.sourceKey === job.destinationKey
  )
    throw new Error("Invalid bounded copy job");
  const existing = await bucket.head(job.destinationKey);
  if (existing) {
    if (!matchingDestination(existing, job)) throw new Error("Destination conflict");
    return { id: job.id, status: "reused", sha256: job.sha256, bytes: job.bytes };
  }
  const source = await bucket.get(job.sourceKey, { onlyIf: { etagMatches: job.sourceEtag } });
  if (
    !source?.body ||
    source.etag !== job.sourceEtag ||
    source.size !== job.bytes ||
    source.httpMetadata?.contentType !== job.mime
  ) {
    await source?.body?.cancel();
    throw new Error("Source changed or unavailable");
  }
  let stored;
  try {
    stored = await bucket.put(job.destinationKey, source.body, {
      onlyIf: new globalThis.Headers({ "If-None-Match": "*" }),
      sha256: job.sha256,
      httpMetadata: source.httpMetadata,
      customMetadata: {
        ...source.customMetadata,
        "azkar-source-key": job.sourceKey,
        "azkar-asset-id": "sha256:" + job.sha256,
        "azkar-copy-job": job.id,
      },
      storageClass: source.storageClass,
    });
  } finally {
    await source.body.cancel().catch(() => undefined);
  }
  // A concurrent successful retry may have won the create-only write.
  const destination = stored ?? (await bucket.head(job.destinationKey));
  if (!matchingDestination(destination, job)) throw new Error("Destination verification failed");
  return { id: job.id, status: stored ? "copied" : "reused", sha256: job.sha256, bytes: job.bytes };
}

export function createMediaCopyWorker(plan) {
  const jobs = new Map(plan.copies.map((job) => [job.id, job]));
  return {
    async fetch(request, env) {
      if (!env.AUTH || request.headers.get("authorization") !== "Bearer " + env.AUTH)
        return new globalThis.Response("Unauthorized", { status: 401 });
      if (request.method !== "POST" || new globalThis.URL(request.url).pathname !== "/copy")
        return new globalThis.Response("Not found", { status: 404 });
      try {
        const { id } = await request.json();
        const job = jobs.get(id);
        if (!job) return globalThis.Response.json({ error: "Unknown copy job" }, { status: 400 });
        return globalThis.Response.json(await copyMediaObject(env.BUCKET, job));
      } catch (error) {
        return globalThis.Response.json({ error: error.message }, { status: 409 });
      }
    },
  };
}
