import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { URL } from "node:url";
import { signLiveUpdate } from "./live-update-signing.mjs";

const sourceDirectory = path.resolve(".live-update-build");
const outputDirectory = path.resolve("dist/live-updates");
if (!existsSync(sourceDirectory)) throw new Error(`Missing live-update build at ${sourceDirectory}`);

const releaseNotes = JSON.parse(readFileSync("public/release-notes.json", "utf8"));
const release = typeof releaseNotes.release === "string" && releaseNotes.release ? releaseNotes.release : "development";
const commit = (process.env.GITHUB_SHA || "local").slice(0, 12);
const bundleId = `${release}-${commit}`;
if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(bundleId)) throw new Error("Unsafe live update bundle ID.");
const archiveName = `${bundleId}.zip`;
const archivePath = path.join(outputDirectory, archiveName);

rmSync(outputDirectory, { recursive: true, force: true });
mkdirSync(outputDirectory, { recursive: true });

// The Capacitor plugin expects the archive root to contain index.html and the
// assets directly. `zip` is available on GitHub-hosted runners and macOS; no
// runtime package is needed just to publish a static artifact.
execFileSync("zip", ["-qr", archivePath, "."], { cwd: sourceDirectory, stdio: "inherit" });
const archive = readFileSync(archivePath);
const checksum = createHash("sha256").update(archive).digest("hex");
const signature = signLiveUpdate(archive);
const baseUrl = (process.env.VITE_NATIVE_LIVE_UPDATE_BASE_URL || "https://amahdy59.github.io/Azkarapp").replace(
  /\/+$/,
  "",
);
const publisher = new URL(baseUrl);
if (publisher.protocol !== "https:" || publisher.username || publisher.password || publisher.search || publisher.hash) {
  throw new Error("Live updates require a credential-free HTTPS publisher without query or fragment.");
}

writeFileSync(
  path.join(outputDirectory, "manifest.json"),
  `${JSON.stringify(
    {
      bundleId,
      release,
      url: `${baseUrl}/live-updates/${archiveName}`,
      checksum,
      ...(signature ? { signature } : {}),
      minVersionCode: "1",
    },
    null,
    2,
  )}\n`,
);

console.log(`Packaged ${archiveName} (${checksum})`);
