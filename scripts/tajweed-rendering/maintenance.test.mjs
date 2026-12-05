/* global Response */
import { describe, it, expect } from "vitest";
import { commitMaintainedCopy } from "./maintain-private-content.mjs";
const copy = {
  pages: [
    { page: 1, json: "page one" },
    { page: 2, json: "page two" },
  ],
  pointer: { generation: "new" },
  state: { token: "opaque-checkpoint" },
};
describe("atomic private backend refresh", () => {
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
