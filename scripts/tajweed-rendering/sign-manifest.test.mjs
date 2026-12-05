import { describe, it, expect } from "vitest";
import { createPrivateKey, createPublicKey, verify } from "node:crypto";
import { Buffer } from "node:buffer";
import { signManifest } from "./sign-manifest.mjs";
import key from "../../e2e/fixtures/tajweed-manifest-test-key.json" with { type: "json" };
import { tajweedManifestPayload } from "../../src/app/content/tajweedManifestPayload.ts";
describe("private manifest signer", () => {
  const payload = {
    schema: 1,
    unavailable: true,
    checkedAt: "2026-12-04T12:00:00Z",
    generation: "a".repeat(64),
    pages: [],
  };
  it("signs the exact ordered browser payload and excludes every private key field", () => {
    const signed = signManifest(payload, { QF_MANIFEST_SIGNING_KEY_B64: key.privateKeyB64 }, key.public);
    const publicKey = createPublicKey(
      createPrivateKey({ key: Buffer.from(key.privateKeyB64, "base64"), type: "pkcs8", format: "der" }),
    );
    expect(
      verify(
        "sha256",
        Buffer.from(tajweedManifestPayload(signed)),
        { key: publicKey, dsaEncoding: "ieee-p1363" },
        Buffer.from(signed.signature, "base64url"),
      ),
    ).toBe(true);
    expect(
      verify(
        "sha256",
        Buffer.from(tajweedManifestPayload({ ...signed, checkedAt: "2026-12-05T12:00:00Z" })),
        { key: publicKey, dsaEncoding: "ieee-p1363" },
        Buffer.from(signed.signature, "base64url"),
      ),
    ).toBe(false);
    expect(JSON.stringify(signed)).not.toContain(key.privateKeyB64);
  });
  it("rejects missing or mismatched production signing keys without leaking parse details", () => {
    expect(() => signManifest(payload, {})).toThrow("QF_MANIFEST_SIGNER_MISSING");
    expect(() => signManifest(payload, { QF_MANIFEST_SIGNING_KEY_B64: key.privateKeyB64 })).toThrow(
      "QF_SIGNING_KEY_MISMATCH",
    );
    expect(() => signManifest(payload, { QF_MANIFEST_SIGNING_KEY_B64: "malformed" })).toThrow(/^QF_SIGNING_FAILED$/);
  });
});
