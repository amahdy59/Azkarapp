/* global Response */
import { describe, it, expect } from "vitest";
import { credentials, snapshotPath, validateSnapshot, verifyContentSync, RESOURCES } from "./verify-content-sync.mjs";
const env = { QF_CLIENT_ID: "unit-client-id", QF_CLIENT_SECRET: "unit-client-secret" };
const envelope = (group, id) => ({
  resource_group: group,
  resource_id: id,
  schema_version: 1,
  sync_sequence: 5,
  records: [{ record_type: "example" }],
});
describe("official Content Sync verification boundary", () => {
  it("stops before network without credentials and rejects prelive or excessive scopes", async () => {
    let called = false;
    await expect(
      verifyContentSync({}, () => {
        called = true;
      }),
    ).rejects.toThrow("QF_CREDENTIALS_MISSING");
    expect(called).toBe(false);
    expect(() => credentials({ ...env, QF_ENV: "prelive" })).toThrow("QF_PRODUCTION_REQUIRED");
    expect(() => credentials({ ...env, QF_CONTENT_SCOPE: "content.quran.read content.audio.read" })).toThrow();
  });
  it("never combines partial credentials from two naming schemes", () => {
    expect(() => credentials({ QF_CLIENT_ID: "one-client", QURAN_CLIENT_SECRET: "another-secret" })).toThrow(
      "QF_CREDENTIALS_MISSING",
    );
  });
  it("accepts the existing documented naming scheme and legacy scope only when explicit", () => {
    expect(
      credentials({ QURAN_CLIENT_ID: "id", QURAN_CLIENT_SECRET: "secret", QF_CONTENT_SCOPE: "content" }).scope,
    ).toBe("content");
    expect(credentials(env).scope).toBe("content.sync.read");
  });
  it("allowlists only the three exact production snapshot resources", () => {
    for (const [g, id] of RESOURCES) expect(snapshotPath(g, id)).toMatch(/^\/api\/v4\/resources\/snapshots\//);
    expect(() => snapshotPath("mushafs", 1)).toThrow();
    expect(() => snapshotPath("https://other.example", 19)).toThrow();
  });
  it("rejects wrong, empty, future and unsequenced snapshot envelopes", () => {
    for (const edit of [
      { resource_id: 1 },
      { resource_group: "quran_core" },
      { schema_version: 2 },
      { records: [] },
      { sync_sequence: -1 },
    ])
      expect(() => validateSnapshot({ ...envelope("mushafs", 19), ...edit }, "mushafs", 19)).toThrow(
        "QF_SNAPSHOT_INVALID",
      );
  });
  it("keeps authentication server-side and retrieves only authenticated sync snapshots", async () => {
    const calls = [];
    const snapshots = await verifyContentSync(env, async (url, options) => {
      calls.push([url, options]);
      if (calls.length === 1)
        return new Response(JSON.stringify({ access_token: "unit-memory-token", expires_in: 3600 }));
      const [g, id] = RESOURCES[calls.length - 2];
      return new Response(JSON.stringify(envelope(g, id)));
    });
    expect(snapshots).toHaveLength(3);
    expect(calls[0][0]).toBe("https://oauth2.quran.foundation/oauth2/token");
    expect(calls[0][1].body.get("scope")).toBe("content.sync.read");
    for (const [url, options] of calls.slice(1)) {
      expect(url.startsWith("https://apis.quran.foundation/content/api/v4/resources/snapshots/")).toBe(true);
      expect(options.headers["x-auth-token"]).toBe("unit-memory-token");
      expect(url).not.toContain(env.QF_CLIENT_SECRET);
      expect(options.redirect).toBe("error");
    }
    expect(JSON.stringify(snapshots)).not.toContain("unit-memory-token");
  });
  it("does not expose provider response bodies or credential-bearing transport errors", async () => {
    await expect(verifyContentSync(env, async () => new Response("private response", { status: 401 }))).rejects.toThrow(
      "QF_HTTP_401",
    );
    await expect(
      verifyContentSync(env, async () => {
        throw Error(env.QF_CLIENT_SECRET);
      }),
    ).rejects.toThrow(/^QF_TRANSPORT_FAILED$/);
    await expect(verifyContentSync(env, async () => new Response("{}"))).rejects.toThrow("QF_TOKEN_INVALID");
  });
});
