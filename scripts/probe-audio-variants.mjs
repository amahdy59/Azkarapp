/* global fetch, AbortController, clearTimeout */

/** Bound network work while retaining every recording's validation and retry policy. */
export async function probeAudioVariants(
  variants,
  baseUrl,
  {
    concurrency = 4,
    fetchImpl = fetch,
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    timeoutMs = 20_000,
    origin = "https://amahdy59.github.io",
    origins,
  } = {},
) {
  if (!Number.isInteger(concurrency) || concurrency < 1) throw new Error("Concurrency must be a positive integer.");
  const requiredOrigins = Array.isArray(origins) && origins.length > 0 ? origins : [origin];
  const primaryOrigin = requiredOrigins[0];
  const issues = new Array(variants.length);
  const extraIssues = [];
  const probes = new Map();
  let next = 0;
  async function fetchMetadata(url, requestOrigin = primaryOrigin) {
    let response;
    for (let attempt = 1; attempt <= 3; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        response = await fetchImpl(url, {
          headers: { Range: "bytes=0-0", Origin: requestOrigin },
          signal: controller.signal,
        });
        if (response.status !== 429 || attempt === 3) break;
        // A rate-limited recording is still required to pass HTTP/MIME checks.
        // Release the body and timer before a bounded server-directed backoff.
        await response.body?.cancel();
        clearTimeout(timer);
        const retryAfter = response.headers.get("retry-after");
        const seconds = retryAfter === null ? NaN : Number(retryAfter);
        const requestedDelay = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(retryAfter ?? "") - Date.now();
        await sleep(Math.min(30_000, Math.max(1000 * 2 ** (attempt - 1), requestedDelay || 0)));
      } catch (error) {
        if (attempt === 3) throw error;
        // Release the request timer before the retry backoff.
        clearTimeout(timer);
        await sleep(1000 * 2 ** (attempt - 1));
      } finally {
        clearTimeout(timer);
      }
    }
    try {
      return {
        status: response.status,
        mimeType: response.headers.get("content-type")?.split(";")[0],
        range: response.headers.get("content-range"),
        length: response.headers.get("content-length"),
        allowedOrigin: response.headers.get("access-control-allow-origin"),
      };
    } finally {
      // A server ignoring Range must not leave a full recording downloading.
      await response.body?.cancel();
    }
  }
  function assertProbeMetadata(variant, { status, mimeType, range, length, allowedOrigin }, expectedOrigin) {
    if (![200, 206].includes(status)) throw new Error(`HTTP ${status}`);
    if (mimeType !== variant.mimeType) throw new Error(`MIME ${mimeType ?? "missing"}`);
    if (status !== 206) throw new Error("Byte range ignored; seeking cannot be verified");
    const match = /^bytes 0-0\/(\d+)$/.exec(range ?? "");
    if (!match || Number(match[1]) <= 0 || length !== "1") throw new Error("Invalid byte-range response");
    if (Number(match[1]) !== variant.byteSize) {
      throw new Error(`Size ${match[1]}, manifest ${variant.byteSize}`);
    }
    if (allowedOrigin !== "*" && allowedOrigin !== expectedOrigin) {
      throw new Error(`CORS unavailable for ${expectedOrigin}`);
    }
  }
  async function probe(variant) {
    const url = `${baseUrl}/${variant.relativePath.replace(/^\/+/, "")}`;
    // Reused recordings need one request per run, but every variant still
    // compares the response against its own manifest metadata.
    if (!probes.has(url)) probes.set(url, fetchMetadata(url, primaryOrigin));
    assertProbeMetadata(variant, await probes.get(url), primaryOrigin);
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, variants.length) }, async () => {
      while (next < variants.length) {
        const index = next++;
        const variant = variants[index];
        try {
          await probe(variant);
        } catch (error) {
          issues[index] = {
            code: "unavailable-url",
            message: `${variant.id}: ${error instanceof Error ? error.message : String(error)}`,
          };
        }
      }
    }),
  );
  if (variants.length > 0 && requiredOrigins.length > 1) {
    const representative = variants[0];
    const url = `${baseUrl}/${representative.relativePath.replace(/^\/+/, "")}`;
    for (const secondaryOrigin of requiredOrigins.slice(1)) {
      try {
        assertProbeMetadata(representative, await fetchMetadata(url, secondaryOrigin), secondaryOrigin);
      } catch (error) {
        extraIssues.push({
          code: "unavailable-url",
          message: `${representative.id}: ${error instanceof Error ? error.message : String(error)}`,
        });
      }
    }
  }
  return [...issues.filter(Boolean), ...extraIssues];
}
