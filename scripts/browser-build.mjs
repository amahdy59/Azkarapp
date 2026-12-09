import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { browserTestEnvironment } from "./browser-test-environment.mjs";

const receiptName = "browser-build.json";
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

function identity(port, environment) {
  if (!/^[a-f0-9]{40}$/.test(environment.GITHUB_SHA ?? "")) {
    throw new Error("A shared browser build requires an exact CI commit SHA.");
  }
  const entries = Object.entries(
    browserTestEnvironment(port, { ...environment, NODE_ENV: environment.NODE_ENV ?? "production" }),
  )
    .filter(([key]) => key.startsWith("VITE_") || key === "NODE_ENV")
    .sort(([a], [b]) => a.localeCompare(b));
  // Store only a digest: even public build configuration need not enter reports.
  return { sha: environment.GITHUB_SHA, environment: hash(JSON.stringify(entries)), node: process.version };
}

async function inventory(directory, prefix = "") {
  const files = [];
  for (const entry of await readdir(path.join(directory, prefix), { withFileTypes: true })) {
    const name = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (name === receiptName) continue;
    if (entry.isDirectory()) files.push(...(await inventory(directory, name)));
    else if (entry.isFile()) files.push({ name, sha256: hash(await readFile(path.join(directory, name))) });
    else throw new Error(`Unsupported browser artifact entry: ${name}.`);
  }
  return files.sort((a, b) => a.name.localeCompare(b.name));
}

export async function sealBrowserBuild(directory, port, environment = process.env) {
  const files = await inventory(directory);
  for (const name of ["index.html", "sw.js"]) {
    if (!files.some((file) => file.name === name)) throw new Error(`Browser artifact is missing ${name}.`);
  }
  const receipt = { ...identity(port, environment), files };
  await writeFile(path.join(directory, receiptName), JSON.stringify(receipt) + "\n");
  return receipt;
}

export async function verifyBrowserBuild(directory, port, environment = process.env) {
  const receipt = JSON.parse(await readFile(path.join(directory, receiptName), "utf8"));
  const expected = identity(port, environment);
  for (const key of Object.keys(expected)) {
    if (receipt[key] !== expected[key]) throw new Error(`Shared browser build ${key} mismatch; refusing stale bytes.`);
  }
  if (JSON.stringify(receipt.files) !== JSON.stringify(await inventory(directory))) {
    throw new Error("Shared browser build file hashes mismatch; refusing incomplete or changed bytes.");
  }
  for (const name of ["index.html", "sw.js"]) {
    if (!receipt.files.some((file) => file.name === name)) throw new Error(`Browser artifact is missing ${name}.`);
  }
  return receipt;
}
