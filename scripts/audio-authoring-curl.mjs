import { spawn } from "node:child_process";
import { readFile, writeFile, rm, mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
const directory = "output/haram-reciters-20261129/transport";
const { Headers, Response } = globalThis;
const quote = (s) => '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
export async function curlFetch(url, options = {}) {
  await mkdir(directory, { recursive: true });
  const key = `${directory}/${randomUUID()}`;
  const lines = [
    "silent",
    "show-error",
    "location",
    "retry = 2",
    "connect-timeout = 20",
    "max-time = 180",
    `url = ${quote(url)}`,
    `request = ${quote(options.method ?? "GET")}`,
    `dump-header = ${quote(key + ".headers")}`,
    `output = ${quote(key + ".body")}`,
  ];
  for (const [name, value] of Object.entries(options.headers ?? {}))
    lines.push(`header = ${quote(`${name}: ${value}`)}`);
  if (options.body) {
    await writeFile(key + ".upload", options.body);
    lines.push(`data-binary = ${quote("@" + key + ".upload")}`);
  }
  try {
    await new Promise((resolve, reject) => {
      const p = spawn("curl.exe", ["--config", "-"], { windowsHide: true });
      let error = "";
      p.stderr.on("data", (b) => (error += b));
      p.on("error", reject);
      p.on("close", (code) =>
        code === 0 ? resolve() : reject(Error(`Curl transport failed (${code}): ${error.slice(-250)}`)),
      );
      p.stdin.end(lines.join("\n") + "\n");
    });
    const raw = await readFile(key + ".headers", "utf8");
    const last = raw
      .trim()
      .split(/\r?\n\r?\n/)
      .at(-1);
    const rows = last.split(/\r?\n/);
    const status = Number(rows.shift().split(" ")[1]);
    const headers = new Headers();
    for (const row of rows) {
      const colon = row.indexOf(":");
      if (colon > 0) headers.append(row.slice(0, colon), row.slice(colon + 1).trim());
    }
    const body = await readFile(key + ".body");
    return new Response([204, 205, 304].includes(status) ? null : body, { status, headers });
  } finally {
    await Promise.all([".headers", ".body", ".upload"].map((ext) => rm(key + ext, { force: true })));
  }
}
