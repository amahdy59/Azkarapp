import assert from "node:assert/strict";
import { appendFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath, URL } from "node:url";

function targetUrl(rawUrl, expectedSha) {
  const target = new URL(rawUrl);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
  assert(target.protocol === "https:" || (local && target.protocol === "http:"), "Use HTTPS or loopback");
  assert(!target.username && !target.password && !target.search && !target.hash, "Use a clean application base URL");
  assert(/^[a-f0-9]{40}$/.test(expectedSha), "An exact expected commit SHA is required");
  if (!target.pathname.endsWith("/")) target.pathname += "/";
  return target;
}

/** Strict probes: an HTML fallback, missing asset or wrong base is not healthy. */
export async function probeProductionHttp({
  baseUrl,
  expectedSha,
  requireLiveUpdate = false,
  fetchImpl = globalThis.fetch,
  signal,
}) {
  const target = targetUrl(baseUrl, expectedSha);
  async function get(relative, type) {
    const url = new URL(relative, target);
    assert(url.origin === target.origin && url.pathname.startsWith(target.pathname), "Asset escaped the deployed base");
    url.searchParams.set("release-check", `${expectedSha}-${Date.now()}`);
    const response = await fetchImpl(url, {
      signal,
      redirect: "error",
      headers: { "Cache-Control": "no-cache, no-store", Pragma: "no-cache" },
    });
    assert.equal(response.status, 200, `${url.pathname} returned HTTP ${response.status}`);
    assert(type.test(response.headers.get("content-type") ?? ""), `${url.pathname} has an unexpected content type`);
    const body = await response.text();
    assert(body.trim(), `${url.pathname} is empty`);
    return body;
  }
  const fetches = [
    get("", /text\/html/i),
    get("deployment-meta.json", /application\/json/i),
    get("manifest.webmanifest", /application\/(?:manifest\+)?json/i),
    get("sw.js", /(?:java|ecma)script/i),
    get("release-notes.json", /application\/json/i),
  ];
  if (requireLiveUpdate) fetches.push(get("live-updates/manifest.json", /application\/json/i));
  const [html, metadataText, manifestText, , releaseNotesText, liveUpdateText] = await Promise.all(fetches);
  assert(/id\s*=\s*["']root["']/.test(html), "HTML is missing the application root");
  const metadata = JSON.parse(metadataText);
  assert.equal(metadata.sha, expectedSha, "Production SHA does not match the verified release");
  assert(!metadata.localReview, "A review artifact cannot identify production");
  const manifest = JSON.parse(manifestText);
  assert(manifest.name && typeof manifest.start_url === "string", "Invalid PWA manifest");
  const start = new URL(manifest.start_url, target);
  assert(
    start.origin === target.origin && start.pathname.startsWith(target.pathname),
    "PWA start URL escaped the deployed base",
  );
  const releaseNotes = JSON.parse(releaseNotesText);
  assert(
    typeof releaseNotes.release === "string" && releaseNotes.release.trim().length > 0,
    "Invalid release notes stamp",
  );
  assert(
    Array.isArray(releaseNotes.ar) &&
      Array.isArray(releaseNotes.en) &&
      releaseNotes.ar.length >= 3 &&
      releaseNotes.ar.length <= 4 &&
      releaseNotes.ar.length === releaseNotes.en.length &&
      [...releaseNotes.ar, ...releaseNotes.en].every((entry) => typeof entry === "string" && entry.trim().length > 0),
    "Invalid release notes entries",
  );
  if (requireLiveUpdate) {
    const liveUpdate = JSON.parse(liveUpdateText);
    assert(typeof liveUpdate.bundleId === "string" && liveUpdate.bundleId.trim().length > 0, "Invalid live update ID");
    assert.equal(liveUpdate.release, releaseNotes.release, "Live update release does not match release notes");
    assert(/^[a-f0-9]{64}$/.test(liveUpdate.checksum ?? ""), "Invalid live update checksum");
    const archive = new URL(liveUpdate.url, target);
    assert(
      archive.protocol === "https:" &&
        archive.origin === target.origin &&
        archive.pathname.startsWith(`${target.pathname}live-updates/`),
      "Live update URL escaped the deployed base",
    );
  }
  const js = html.match(/<script\b[^>]*\bsrc=["']([^"']+\.js(?:\?[^"']*)?)["']/i)?.[1];
  const css = html.match(/<link\b[^>]*\bhref=["']([^"']+\.css(?:\?[^"']*)?)["']/i)?.[1];
  assert(js && css, "HTML must reference built JavaScript and CSS assets");
  await Promise.all([get(js, /(?:java|ecma)script/i), get(css, /text\/css/i)]);
  const resources = ["HTML", "metadata", "manifest", "service worker", "release notes"];
  if (requireLiveUpdate) resources.push("live update manifest");
  resources.push("JavaScript", "CSS");
  return {
    url: target.href,
    sha: metadata.sha,
    resources,
  };
}

/** Bounded requests and total propagation deadline; retries never accept stale SHA. */
export async function verifyProductionHttp({
  baseUrl,
  expectedSha,
  requireLiveUpdate = false,
  timeoutMs = 120_000,
  requestTimeoutMs = 10_000,
  retryDelayMs = 5_000,
  fetchImpl = globalThis.fetch,
  log = console.log,
}) {
  targetUrl(baseUrl, expectedSha);
  for (const value of [timeoutMs, requestTimeoutMs, retryDelayMs])
    assert(Number.isFinite(value) && value > 0, "Timeouts must be positive");
  const deadline = Date.now() + timeoutMs;
  let lastError;
  let attempt = 0;
  while (Date.now() < deadline) {
    const controller = new globalThis.AbortController();
    const signal = globalThis.AbortSignal.any([
      controller.signal,
      globalThis.AbortSignal.timeout(Math.min(requestTimeoutMs, Math.max(1, deadline - Date.now()))),
    ]);
    try {
      const result = await probeProductionHttp({ baseUrl, expectedSha, requireLiveUpdate, fetchImpl, signal });
      log(
        `Production HTTP verification passed on attempt ${++attempt}: ${result.sha}; ${result.resources.join(", ")}.`,
      );
      return result;
    } catch (error) {
      lastError = error;
      log(`Production propagation attempt ${++attempt}: ${error.message}`);
    } finally {
      controller.abort();
    }
    const remaining = deadline - Date.now();
    if (remaining > 0) await delay(Math.min(retryDelayMs, remaining));
  }
  throw new Error(`Production verification deadline exceeded after ${attempt} attempts: ${lastError?.message}`, {
    cause: lastError,
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    const requireLiveUpdate = args.includes("--live-update");
    const positional = args.filter((arg) => arg !== "--live-update");
    const result = await verifyProductionHttp({
      baseUrl: positional[0],
      expectedSha: positional[1],
      requireLiveUpdate,
    });
    if (process.env.GITHUB_STEP_SUMMARY)
      await appendFile(
        process.env.GITHUB_STEP_SUMMARY,
        `## Production HTTP verification\n\nVerified ${result.sha} at ${result.url}\n\n${result.resources.join(", ")} passed.\n`,
      );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
