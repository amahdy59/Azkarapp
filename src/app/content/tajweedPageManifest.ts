import trusted from "./qfTajweedManifestKey.json";
import { tajweedManifestPayload } from "./tajweedManifestPayload";
export { tajweedManifestPayload } from "./tajweedManifestPayload";
export type PageIdentity = { page: number; sha256: string; bytes: number };
export type SignedTajweedManifest = {
  schema: 1;
  generation: string;
  checkedAt: string;
  unavailable: boolean;
  pages: PageIdentity[];
  keyId: string;
  signature: string;
};
export async function verifyTajweedManifest(value: SignedTajweedManifest) {
  if (value.keyId !== trusted.keyId || !/^[A-Za-z0-9_-]{86}$/.test(value.signature))
    throw new Error("Untrusted Tajweed descriptor");
  const signature = Uint8Array.from(atob(value.signature.replace(/-/g, "+").replace(/_/g, "/")), (char) =>
    char.charCodeAt(0),
  );
  const key = await crypto.subtle.importKey("jwk", trusted.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, [
    "verify",
  ]);
  const valid = await crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    key,
    signature,
    new TextEncoder().encode(tajweedManifestPayload(value)),
  );
  if (!valid) throw new Error("Tajweed descriptor signature failed");
  return value;
}
