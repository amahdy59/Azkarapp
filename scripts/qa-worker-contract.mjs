import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";

const base = "http://127.0.0.1:8897";
const request = (path, options) =>
  globalThis.fetch(base + path, { ...options, redirect: "error", signal: globalThis.AbortSignal.timeout(5000) });
const health = await request("/v1/health");
assert.equal(health.status, 200);
assert.equal((await health.json()).ok, true);
// Repeating one visitor must deduplicate, and a distinct visitor must increase the count.
for (const [visitorId, expectedActive] of [
  ["qa-first", 1],
  ["qa-first", 1],
  ["qa-second", 2],
]) {
  const visitor = await request("/v1/visitors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ visitorId }),
  });
  assert.equal(visitor.status, 200);
  assert.equal((await visitor.json()).active, expectedActive);
}
if (process.argv.includes("--load")) {
  const samples = [];
  for (let batch = 0; batch < 20; batch++) {
    await Promise.all(
      Array.from({ length: 5 }, async () => {
        const start = performance.now();
        const response = await request("/v1/health");
        assert.equal(response.status, 200);
        assert.equal((await response.json()).ok, true);
        samples.push(performance.now() - start);
      }),
    );
  }
  samples.sort((a, b) => a - b);
  console.log(`100 loopback health requests, concurrency 5, p95 ${samples[94].toFixed(1)}ms`);
}
