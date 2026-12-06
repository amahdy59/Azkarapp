/* global Response, ReadableStream */
import { Buffer } from "node:buffer";
import { describe, it, expect } from "vitest";
import { commitMaintainedCopy, encodePrivateState, decodePrivateState } from "./maintain-private-content.mjs";
import { readBytes } from "./verify-content-sync.mjs";
const copy = {
  pages: [
    { page: 1, json: "page one" },
    { page: 2, json: "page two" },
  ],
  pointer: { generation: "new" },
  state: { token: "opaque-checkpoint" },
};
describe("atomic private backend refresh", () => {
  it("recovers a lost checkpoint upload response only after exact readback", async () => {
    let written;
    await commitMaintainedCopy(copy, async (method, key, body) => {
      if (key !== "quran-v4/private-state.json") return null;
      if (method === "PUT") {
        written = body;
        throw Error("QF_PRIVATE_TRANSPORT_FAILED");
      }
      return new Response(written);
    });
    for (const readback of [null, "older checkpoint", "failed request"]) {
      await expect(
        commitMaintainedCopy(copy, async (method, key) => {
          if (key !== "quran-v4/private-state.json") return null;
          if (method === "PUT" || readback === "failed request") throw Error("QF_PRIVATE_TRANSPORT_FAILED");
          return readback === null ? null : new Response(readback);
        }),
      ).rejects.toThrow("QF_PRIVATE_TRANSPORT_FAILED");
    }
    await expect(
      commitMaintainedCopy(copy, async (method, key) => {
        if (key === "quran-v4/private-state.json" && method === "PUT") throw Error("QF_PRIVATE_HTTP_403");
        return null;
      }),
    ).rejects.toThrow("QF_PRIVATE_HTTP_403");
  });
  it("losslessly compresses private checkpoints and rejects corrupt or oversized recovery", () => {
    const state = { schema: 1, token: "private-checkpoint", rows: Array(100).fill({ text: "نص", value: 1.25 }) };
    const encoded = encodePrivateState(state);
    expect(encoded.length).toBeLessThan(JSON.stringify(state).length);
    expect(decodePrivateState(JSON.parse(encoded))).toEqual(state);
    expect(decodePrivateState(state)).toBe(state);
    const valid = JSON.parse(encoded);
    for (const edit of [
      { encoding: "unknown" },
      { bytes: 0 },
      { bytes: 120000001 },
      { bytes: 1 },
      { sha256: "a".repeat(64) },
      { data: "invalid" },
      { data: "AAAA" },
    ])
      expect(() => decodePrivateState({ ...valid, ...edit })).toThrow("QF_STATE_ENCODING_INVALID");
  });
  it("retains checksum-bound metadata spelling and bounds streamed bytes before parsing", async () => {
    const original = Buffer.from('{"metric":1.234567890123456789,"label":"خط"}\n');
    expect(Buffer.from(JSON.stringify(JSON.parse(original)) + "\n")).not.toEqual(original);
    expect(await readBytes(new Response(original), original.length)).toEqual(original);
    await expect(readBytes(new Response(original), original.length - 1)).rejects.toThrow("QF_RESPONSE_OVERSIZED");
    await expect(
      readBytes(new Response(original, { headers: { "content-length": String(original.length) } }), 2),
    ).rejects.toThrow("QF_RESPONSE_OVERSIZED");
    let cancelled = false;
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(original.subarray(0, 5));
        controller.enqueue(original.subarray(5));
      },
      cancel() {
        cancelled = true;
      },
    });
    await expect(readBytes(new Response(stream), 4)).rejects.toThrow("QF_RESPONSE_OVERSIZED");
    expect(cancelled).toBe(true);
    await expect(readBytes(new Response("failure", { status: 503 }), 100)).rejects.toThrow("QF_HTTP_503");
  });
  it("publishes all generation pages before the visible pointer, then checkpoints privately", async () => {
    const calls = [];
    await commitMaintainedCopy(copy, async (method, key, body) => {
      calls.push({ method, key, body });
      return null;
    });
    expect(calls.map((call) => `${call.method} ${call.key}`)).toEqual([
      "GET quran-v4/current.json",
      "GET quran-v4/private-cleanup.json",
      "PUT quran-v4/pages/new/1.json",
      "PUT quran-v4/pages/new/2.json",
      "PUT quran-v4/private-cleanup.json",
      "PUT quran-v4/current.json",
      "PUT quran-v4/private-cleanup.json",
      "PUT quran-v4/private-state.json",
    ]);
    expect(calls.find((call) => call.method === "PUT" && call.key === "quran-v4/current.json").body).not.toContain(
      "opaque-checkpoint",
    );
  });
  it("never activates or checkpoints partial transfer", async () => {
    const calls = [];
    await expect(
      commitMaintainedCopy(copy, async (method, key) => {
        calls.push(`${method} ${key}`);
        if (key.endsWith("2.json")) throw Error("QF_PRIVATE_HTTP_503");
        return null;
      }),
    ).rejects.toThrow("QF_PRIVATE_HTTP_503");
    expect(calls).not.toContain("PUT quran-v4/current.json");
    expect(calls).not.toContain("PUT quran-v4/private-state.json");
  });
  it("refreshes freshness/signature without uploading unchanged generation pages", async () => {
    const calls = [];
    await commitMaintainedCopy(copy, async (method, key) => {
      calls.push(`${method} ${key}`);
      return method === "GET" && key === "quran-v4/current.json"
        ? new Response(JSON.stringify({ generation: "new" }))
        : null;
    });
    expect(calls).toEqual([
      "GET quran-v4/current.json",
      "GET quran-v4/private-cleanup.json",
      "PUT quran-v4/private-cleanup.json",
      "PUT quran-v4/current.json",
      "PUT quran-v4/private-cleanup.json",
      "PUT quran-v4/private-state.json",
    ]);
  });
  it("publishes withdrawal before checkpointing its absence", async () => {
    const calls = [];
    await commitMaintainedCopy(
      { ...copy, pages: [], pointer: { generation: "empty", unavailable: true } },
      async (method, key, body) => {
        calls.push({ method, key, body });
        return null;
      },
    );
    expect(
      JSON.parse(calls.find((call) => call.method === "PUT" && call.key === "quran-v4/current.json").body).unavailable,
    ).toBe(true);
    expect(calls.at(-1).key).toBe("quran-v4/private-state.json");
  });
  it("removes obsolete private generation pages after atomic activation", async () => {
    const calls = [],
      old = "c".repeat(64);
    await commitMaintainedCopy(copy, async (method, key) => {
      calls.push(`${method} ${key}`);
      return method === "GET" && key === "quran-v4/current.json"
        ? new Response(JSON.stringify({ generation: old, pages: [{ page: 1 }, { page: 2 }] }))
        : null;
    });
    expect(calls.indexOf("PUT quran-v4/current.json")).toBeLessThan(
      calls.indexOf(`DELETE quran-v4/pages/${old}/1.json`),
    );
    expect(calls.at(-1)).toBe("PUT quran-v4/private-state.json");
  });
  it("retries a retained cleanup journal after a failed deletion without deleting the active generation", async () => {
    const old = "d".repeat(64),
      calls = [];
    await commitMaintainedCopy(copy, async (method, key) => {
      calls.push(`${method} ${key}`);
      if (method !== "GET") return null;
      if (key === "quran-v4/current.json") return new Response(JSON.stringify(copy.pointer));
      return new Response(JSON.stringify([{ generation: old, pages: [1, 2] }]));
    });
    expect(calls).toContain(`DELETE quran-v4/pages/${old}/1.json`);
    expect(calls.at(-1)).toBe("PUT quran-v4/private-state.json");
  });
});
