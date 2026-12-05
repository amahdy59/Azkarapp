/* global Request, ReadableStream, TextEncoder */
import { describe, it, expect } from "vitest";
import { quranContentResponse, validatePointer, POINTER_KEY } from "../../cloudflare/quranContent.mjs";
const generation = "a".repeat(64);
const pointer = () => ({
  schema: 1,
  unavailable: false,
  checkedAt: "2026-12-04T12:00:00Z",
  generation,
  pages: Array.from({ length: 604 }, (_, i) => ({ page: i + 1, sha256: "b".repeat(64), bytes: 2 })),
});
function store(value = pointer()) {
  const calls = [];
  return {
    calls,
    async get(key) {
      calls.push(key);
      if (key === POINTER_KEY) return { size: JSON.stringify(value).length, json: async () => value };
      return {
        size: 2,
        body: new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode("{}"));
            controller.close();
          },
        }),
      };
    },
  };
}
const request = (path = "", method = "GET") => new Request(`https://api.example/v1/mushaf-tajweed${path}`, { method });
describe("private source projection app gateway", () => {
  it("does not intercept existing API routes", async () => {
    const bucket = store();
    expect(await quranContentResponse(new Request("https://api.example/v1/health"), bucket)).toBeNull();
    expect(bucket.calls).toHaveLength(0);
  });
  it("serves only the complete validated application descriptor without checkpoints or source snapshots", async () => {
    const bucket = store();
    const r = await quranContentResponse(request(), bucket, { "access-control-allow-origin": "https://wa-zaker.com" });
    expect(await r.json()).toEqual(pointer());
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(r.headers.get("access-control-allow-origin")).toBe("https://wa-zaker.com");
    expect(bucket.calls).toEqual([POINTER_KEY]);
  });
  it("streams one exactly sized page from the current private generation", async () => {
    const bucket = store();
    const r = await quranContentResponse(request(`/42?generation=${generation}`), bucket);
    expect(r.status).toBe(200);
    expect(await r.text()).toBe("{}");
    expect(r.headers.get("etag")).toBe(`"${"b".repeat(64)}"`);
    expect(bucket.calls[1]).toBe(`quran-v4/pages/${generation}/42.json`);
  });
  it("rejects stale generation requests rather than mixing editions", async () => {
    const bucket = store();
    expect((await quranContentResponse(request("/42?generation=old"), bucket)).status).toBe(409);
    expect(bucket.calls).toHaveLength(1);
  });
  it("reports withdrawal, including to a device that has an older saved edition", async () => {
    const bucket = store({ ...pointer(), unavailable: true, pages: [] });
    expect((await quranContentResponse(request(), bucket)).status).toBe(200);
    expect((await quranContentResponse(request(`/42?generation=${generation}`), bucket)).status).toBe(410);
  });
  it.each(["/0", "/605", "/42/font.woff2", "/state.json", "/snapshots", "/private-sync"])(
    "denies non-app-resource path %s",
    async (path) => {
      const bucket = store();
      expect((await quranContentResponse(request(path), bucket)).status).toBe(404);
      expect(bucket.calls).toHaveLength(0);
    },
  );
  it("exposes no writes, font-export route or raw snapshot fallback", async () => {
    const bucket = store();
    expect((await quranContentResponse(request("", "POST"), bucket)).status).toBe(405);
    expect(bucket.calls).toHaveLength(0);
    expect((await quranContentResponse(request(), undefined)).status).toBe(503);
  });
  it("rejects malformed pointers and truncated page objects", async () => {
    for (const edit of [{ pages: [] }, { generation: "../other" }, { checkedAt: "invalid" }, { schema: 2 }])
      expect(() => validatePointer({ ...pointer(), ...edit })).toThrow("QF_POINTER_INVALID");
    const bucket = store();
    const get = bucket.get.bind(bucket);
    bucket.get = async (key) => (key === POINTER_KEY ? get(key) : { size: 1 });
    expect((await quranContentResponse(request(`/42?generation=${generation}`), bucket)).status).toBe(503);
  });
});
