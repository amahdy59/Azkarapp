import { constants, createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { readFileSync } from "node:fs";

function publicKeyFromFile(file) {
  // Public keys alone belong in the native binary; reject accidental private-key input.
  const pem = readFileSync(file, "utf8");
  if (!/^-----BEGIN PUBLIC KEY-----/.test(pem.trim())) throw new Error("Expected an SPKI public key file.");
  const key = createPublicKey(pem);
  assertRsaKey(key);
  return key;
}

function assertRsaKey(key) {
  if (key.asymmetricKeyType !== "rsa" || (key.asymmetricKeyDetails?.modulusLength ?? 0) < 3072) {
    throw new Error("Live updates require an RSA key of at least 3072 bits.");
  }
}

export function nativeLiveUpdatePublicKey(env = process.env) {
  if (!env.AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE) return undefined;
  return publicKeyFromFile(env.AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE).export({ type: "spki", format: "pem" }).toString();
}

export function signLiveUpdate(archive, env = process.env) {
  const privateFile = env.AZKAR_LIVE_UPDATE_PRIVATE_KEY_FILE;
  const publicFile = env.AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE;
  if (!privateFile && !publicFile) return undefined;
  if (!privateFile || !publicFile) throw new Error("Signing requires both protected private and public key files.");
  const publicKey = publicKeyFromFile(publicFile);
  const privateKey = createPrivateKey(readFileSync(privateFile));
  assertRsaKey(privateKey);
  // Match the installed plugin's SHA256withRSA over ZIP bytes, not over hex text.
  const signature = sign("sha256", archive, { key: privateKey, padding: constants.RSA_PKCS1_PADDING });
  if (!verify("sha256", archive, { key: publicKey, padding: constants.RSA_PKCS1_PADDING }, signature)) {
    throw new Error("Live update signing keys do not match.");
  }
  return signature.toString("base64");
}
