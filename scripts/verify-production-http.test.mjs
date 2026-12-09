import { expect, test, vi } from "vitest";
import { URL } from "node:url";
import { probeProductionHttp, verifyProductionHttp } from "./verify-production-http.mjs";

const expectedSha = "a".repeat(40);
const baseUrl = "https://example.test/Azkarapp/";
const html =
  '<div id="root"></div><script type="module" src="/Azkarapp/assets/app.js"></script><link rel="stylesheet" href="/Azkarapp/assets/app.css">';
const validReleaseNotes = {
  release: "2026-12-05",
  ar: ["ملاحظة ١", "ملاحظة ٢", "ملاحظة ٣"],
  en: ["Note 1", "Note 2", "Note 3"],
};
const validLiveUpdate = {
  bundleId: "2026-12-05-aaaaaaaaaaaa",
  release: "2026-12-05",
  url: `${baseUrl}live-updates/2026-12-05-aaaaaaaaaaaa.zip`,
  checksum: "b".repeat(64),
};

function server(overrides = {}) {
  const resources = {
    "/Azkarapp/": [html, "text/html"],
    "/Azkarapp/deployment-meta.json": [JSON.stringify({ sha: expectedSha }), "application/json"],
    "/Azkarapp/manifest.webmanifest": [
      JSON.stringify({ name: "Azkar", start_url: "/Azkarapp/" }),
      "application/manifest+json",
    ],
    "/Azkarapp/sw.js": ["// service worker", "application/javascript"],
    "/Azkarapp/release-notes.json": [JSON.stringify(validReleaseNotes), "application/json"],
    "/Azkarapp/live-updates/manifest.json": [JSON.stringify(validLiveUpdate), "application/json"],
    "/Azkarapp/assets/app.js": ["// app", "text/javascript"],
    "/Azkarapp/assets/app.css": ["body{}", "text/css"],
    ...overrides,
  };
  return vi.fn(async (url) => {
    const [body, type, status = 200] = resources[new URL(url).pathname] ?? ["missing", "text/plain", 404];
    return new globalThis.Response(body, { status, headers: { "content-type": type } });
  });
}

test("requires all seven core production resources with cache-busted bounded safe requests", async () => {
  const fetchImpl = server();
  const signal = globalThis.AbortSignal.timeout(1000);
  const result = await probeProductionHttp({ baseUrl, expectedSha, fetchImpl, signal });
  expect(result.sha).toBe(expectedSha);
  expect(fetchImpl).toHaveBeenCalledTimes(7);
  for (const [url, options] of fetchImpl.mock.calls) {
    expect(url.searchParams.get("release-check")).toContain(expectedSha);
    expect(options).toMatchObject({ redirect: "error", signal, headers: { "Cache-Control": "no-cache, no-store" } });
  }
});

test("verifies live update manifest parity when enabled", async () => {
  const fetchImpl = server();
  const result = await probeProductionHttp({ baseUrl, expectedSha, requireLiveUpdate: true, fetchImpl });
  expect(result.resources).toContain("live update manifest");
  expect(fetchImpl).toHaveBeenCalledTimes(8);
  await expect(
    probeProductionHttp({
      baseUrl,
      expectedSha,
      requireLiveUpdate: true,
      fetchImpl: server({
        "/Azkarapp/live-updates/manifest.json": [
          JSON.stringify({ ...validLiveUpdate, release: "2026-01-01" }),
          "application/json",
        ],
      }),
    }),
  ).rejects.toThrow(/release does not match/);
  await expect(
    probeProductionHttp({
      baseUrl,
      expectedSha,
      requireLiveUpdate: true,
      fetchImpl: server({
        "/Azkarapp/live-updates/manifest.json": [
          JSON.stringify({ ...validLiveUpdate, url: "https://other.test/Azkarapp/live-updates/x.zip" }),
          "application/json",
        ],
      }),
    }),
  ).rejects.toThrow(/escaped the deployed base/);
});

test.each([
  [{ "/Azkarapp/deployment-meta.json": [JSON.stringify({ sha: "b".repeat(40) }), "application/json"] }, /SHA/],
  [
    { "/Azkarapp/deployment-meta.json": [JSON.stringify({ sha: expectedSha, localReview: true }), "application/json"] },
    /review artifact/,
  ],
  [{ "/Azkarapp/sw.js": [html, "text/html"] }, /content type/],
  [{ "/Azkarapp/assets/app.css": ["missing", "text/plain", 404] }, /HTTP 404/],
  [{ "/Azkarapp/": ["<div></div>", "text/html"] }, /application root/],
  [{ "/Azkarapp/": ['<div id="root"></div>', "text/html"] }, /JavaScript and CSS/],
  [
    { "/Azkarapp/": [html.replace("/Azkarapp/assets/app.js", "/assets/app.js"), "text/html"] },
    /escaped the deployed base/,
  ],
  [
    { "/Azkarapp/": [html.replace("/Azkarapp/assets/app.js", "https://other.test/app.js"), "text/html"] },
    /escaped the deployed base/,
  ],
  [
    { "/Azkarapp/manifest.webmanifest": [JSON.stringify({ name: "Azkar", start_url: "/" }), "application/json"] },
    /PWA start URL/,
  ],
  [
    {
      "/Azkarapp/release-notes.json": [JSON.stringify({ ...validReleaseNotes, ar: ["only one"] }), "application/json"],
    },
    /release notes entries/,
  ],
])("rejects incomplete or misleading production responses %j", async (overrides, message) => {
  await expect(probeProductionHttp({ baseUrl, expectedSha, fetchImpl: server(overrides) })).rejects.toThrow(message);
});

test("retries propagation while requiring the final exact identity", async () => {
  const good = server();
  const fetchImpl = vi.fn(async (...args) => {
    if (fetchImpl.mock.calls.length <= 5) return new globalThis.Response("unavailable", { status: 503 });
    return good(...args);
  });
  await expect(
    verifyProductionHttp({ baseUrl, expectedSha, fetchImpl, timeoutMs: 1000, retryDelayMs: 1, log: () => {} }),
  ).resolves.toMatchObject({ sha: expectedSha });
  expect(good).toHaveBeenCalledTimes(7);
});

test("aborts stalled requests and bounds the whole verification deadline", async () => {
  const fetchImpl = vi.fn(
    (_url, { signal }) =>
      new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      }),
  );
  const started = Date.now();
  await expect(
    verifyProductionHttp({
      baseUrl,
      expectedSha,
      fetchImpl,
      timeoutMs: 60,
      requestTimeoutMs: 10,
      retryDelayMs: 5,
      log: () => {},
    }),
  ).rejects.toThrow("deadline exceeded");
  expect(Date.now() - started).toBeLessThan(1000);
  expect(fetchImpl.mock.calls.every(([, { signal }]) => signal.aborted)).toBe(true);
});

test("rejects unsafe targets and invalid identity before making requests", async () => {
  const fetchImpl = server();
  for (const url of [
    "http://remote.test/",
    "https://user:pass@example.test/",
    `${baseUrl}?value=1`,
    `${baseUrl}#route`,
  ])
    await expect(verifyProductionHttp({ baseUrl: url, expectedSha, fetchImpl })).rejects.toThrow();
  await expect(verifyProductionHttp({ baseUrl, expectedSha: "main", fetchImpl })).rejects.toThrow(
    "exact expected commit",
  );
  await expect(verifyProductionHttp({ baseUrl, expectedSha, fetchImpl, timeoutMs: 0 })).rejects.toThrow("Timeouts");
  expect(fetchImpl).not.toHaveBeenCalled();
});
