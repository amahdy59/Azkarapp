import { constants, generateKeyPairSync, verify } from "node:crypto";
import { Buffer } from "node:buffer";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { nativeLiveUpdatePublicKey, signLiveUpdate } from "./live-update-signing.mjs";

// Ephemeral test material only: no production key is created or provisioned.
const directory = mkdtempSync(path.join(os.tmpdir(), "azkar-update-signing-"));
const keys = generateKeyPairSync("rsa", { modulusLength: 3072 });
const publicFile = path.join(directory, "public.pem");
const privateFile = path.join(directory, "private.pem");
writeFileSync(publicFile, keys.publicKey.export({ type: "spki", format: "pem" }));
writeFileSync(privateFile, keys.privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600 });
const env = { AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE: publicFile, AZKAR_LIVE_UPDATE_PRIVATE_KEY_FILE: privateFile };
const archive = Buffer.from("PK\x03\x04test bundle bytes");

afterAll(() => rmSync(directory, { recursive: true, force: true }));

describe("self-hosted live update signing", () => {
  it("preserves the existing checksum-only release when signing is not configured", () => {
    expect(signLiveUpdate(archive, {})).toBeUndefined();
    expect(nativeLiveUpdatePublicKey({})).toBeUndefined();
  });

  it("authenticates the exact archive with the installed native plugin's RSA/SHA-256 format", () => {
    const signature = Buffer.from(signLiveUpdate(archive, env), "base64");
    const verifier = { key: keys.publicKey, padding: constants.RSA_PKCS1_PADDING };
    expect(verify("sha256", archive, verifier, signature)).toBe(true);
    expect(verify("sha256", Buffer.from("tampered bundle"), verifier, signature)).toBe(false);
    const corrupted = Buffer.from(signature);
    corrupted[0] ^= 1;
    expect(verify("sha256", archive, verifier, corrupted)).toBe(false);
  });

  it("embeds only the public key in native configuration", () => {
    const publicPem = nativeLiveUpdatePublicKey(env);
    expect(publicPem).toBe(readFileSync(publicFile, "utf8"));
    expect(publicPem).not.toContain("PRIVATE");
    expect(() => nativeLiveUpdatePublicKey({ AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE: privateFile })).toThrow(
      "SPKI public key",
    );
  });

  it("loads the trust key through the actual Capacitor CLI configuration loader", () => {
    const loadConfig = (keyFile) =>
      JSON.parse(
        execFileSync(
          process.execPath,
          [
            "-e",
            "require('@capacitor/cli/dist/config.js').loadConfig().then(c => console.log(JSON.stringify(c.app.extConfig.plugins.LiveUpdate)))",
          ],
          { env: { ...process.env, AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE: keyFile }, encoding: "utf8" },
        ),
      );
    expect(loadConfig("").publicKey).toBeUndefined();
    const signedConfig = loadConfig(publicFile);
    expect(signedConfig.publicKey).toBe(readFileSync(publicFile, "utf8"));
    expect(signedConfig.autoBlockRolledBackBundles).toBe(true);
    expect(signedConfig.readyTimeout).toBe(15_000);
  });

  it("fails closed instead of downgrading to unsigned artifacts after partial configuration", () => {
    expect(() => signLiveUpdate(archive, { AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE: publicFile })).toThrow("both protected");
    expect(() => signLiveUpdate(archive, { AZKAR_LIVE_UPDATE_PRIVATE_KEY_FILE: privateFile })).toThrow(
      "both protected",
    );
    expect(() =>
      signLiveUpdate(archive, { ...env, AZKAR_LIVE_UPDATE_PRIVATE_KEY_FILE: path.join(directory, "missing.pem") }),
    ).toThrow();
  });

  it("rejects mismatched signing keys", () => {
    const another = generateKeyPairSync("rsa", { modulusLength: 3072 });
    const anotherFile = path.join(directory, "another.pem");
    writeFileSync(anotherFile, another.publicKey.export({ type: "spki", format: "pem" }));
    expect(() => signLiveUpdate(archive, { ...env, AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE: anotherFile })).toThrow(
      "do not match",
    );
  });

  it("rejects unsupported algorithms and weak RSA keys", () => {
    const weak = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const weakFile = path.join(directory, "weak.pem");
    writeFileSync(weakFile, weak.publicKey.export({ type: "spki", format: "pem" }));
    expect(() => nativeLiveUpdatePublicKey({ AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE: weakFile })).toThrow("at least 3072");
    const ec = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
    const ecFile = path.join(directory, "ec.pem");
    writeFileSync(ecFile, ec.publicKey.export({ type: "spki", format: "pem" }));
    expect(() => nativeLiveUpdatePublicKey({ AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE: ecFile })).toThrow("RSA key");
  });
});
