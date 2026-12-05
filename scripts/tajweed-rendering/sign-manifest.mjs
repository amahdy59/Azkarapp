import { createPrivateKey, createPublicKey, createHash, sign } from "node:crypto";
import { Buffer } from "node:buffer";
import trusted from "../../src/app/content/qfTajweedManifestKey.json" with { type: "json" };
import { tajweedManifestPayload } from "../../src/app/content/tajweedManifestPayload.ts";
export function signManifest(value, env, verifier = trusted) {
  const encoded = env.QF_MANIFEST_SIGNING_KEY_B64;
  if (!encoded || encoded.length > 2000) throw Error("QF_MANIFEST_SIGNER_MISSING");
  try {
    const key = createPrivateKey({ key: Buffer.from(encoded, "base64"), format: "der", type: "pkcs8" });
    const pub = createPublicKey(key).export({ format: "jwk" });
    const jwk = { kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y };
    const keyId = createHash("sha256").update(JSON.stringify(jwk)).digest("hex");
    if (keyId !== verifier.keyId) throw Error("QF_SIGNING_KEY_MISMATCH");
    const payload = tajweedManifestPayload(value);
    const signature = sign("sha256", Buffer.from(payload), { key, dsaEncoding: "ieee-p1363" }).toString("base64url");
    return { ...JSON.parse(payload), keyId, signature };
  } catch (error) {
    // eslint-disable-next-line preserve-caught-error -- never expose private key parse errors
    throw Error(error.message === "QF_SIGNING_KEY_MISMATCH" ? error.message : "QF_SIGNING_FAILED");
  }
}
