/* global Response */
import { describe, it, expect } from "vitest";
import { privateR2 } from "./private-r2.mjs";
const env = {
  QF_R2_ACCESS_KEY_ID: "unit-id",
  QF_R2_SECRET_ACCESS_KEY: "unit-secret",
  QF_R2_ENDPOINT: `https://${"a".repeat(32)}.r2.cloudflarestorage.com`,
};
describe("private R2 content boundary", () => {
  it("always uses the fixed private application bucket and authenticated no-redirect operations", async () => {
    const calls = [];
    const storage = privateR2(env, async (url, options) => {
      calls.push({ url: String(url), options });
      return new Response("{}");
    });
    await storage("PUT", "quran-v4/private-state.json", "{}");
    expect(calls[0].url.endsWith("/azkar-quran-content/quran-v4/private-state.json")).toBe(true);
    expect(calls[0].options.headers["cache-control"]).toBe("private, no-store");
    expect(calls[0].options.headers.Authorization).toContain("AWS4-HMAC-SHA256");
    expect(calls[0].options.headers.Authorization).not.toContain(env.QF_R2_SECRET_ACCESS_KEY);
    expect(calls[0].options.redirect).toBe("error");
  });
  it("rejects public endpoints, arbitrary paths and mutation methods", async () => {
    expect(() => privateR2({ ...env, QF_R2_ENDPOINT: "https://pub-test.r2.dev" })).toThrow();
    expect(() => privateR2({})).toThrow();
    const storage = privateR2(env, () => {
      throw Error("Should not fetch");
    });
    for (const path of ["../public", "https://other.example/key", "state.json?token=x"])
      await expect(storage("GET", path)).rejects.toThrow("QF_PRIVATE_PATH_REJECTED");
    await expect(storage("DELETE", "quran-v4/current.json")).rejects.toThrow();
  });
  it("keeps credential-bearing failures private and treats only 404 as absent", async () => {
    expect(
      await privateR2(env, async () => new Response(null, { status: 404 }))("GET", "quran-v4/current.json"),
    ).toBeNull();
    await expect(
      privateR2(env, async () => new Response(env.QF_R2_SECRET_ACCESS_KEY, { status: 403 }))(
        "GET",
        "quran-v4/current.json",
      ),
    ).rejects.toThrow("QF_PRIVATE_HTTP_403");
    await expect(
      privateR2(env, async () => {
        throw Error(env.QF_R2_SECRET_ACCESS_KEY);
      })("GET", "quran-v4/current.json"),
    ).rejects.toThrow(/^QF_PRIVATE_TRANSPORT_FAILED$/);
  });
});
