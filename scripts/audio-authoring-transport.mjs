/** Authoring-only HTTPS transport. Credentials stay in memory, never shell arguments. */
import https from "node:https";
import { setTimeout, clearTimeout } from "node:timers";
import dns from "node:dns";
import { URL } from "node:url";
import { Buffer } from "node:buffer";
const { Response, DOMException } = globalThis;
const agent = new https.Agent({ keepAlive: true, maxSockets: 32 });
export async function httpsFetch(url, options = {}) {
  if (new URL(url).hostname.endsWith("r2.cloudflarestorage.com"))
    return (await import("./audio-authoring-curl.mjs")).curlFetch(url, options);
  for (let attempt = 0; ; attempt++) {
    try {
      return await request(url, options);
    } catch (error) {
      if (attempt >= 2 || options.signal?.aborted) throw error;
    }
  }
}
function request(url, options) {
  return new Promise((resolve, reject) => {
    const body = options.body;
    const cancel = () => req.destroy(new DOMException("Aborted", "AbortError"));
    const req = https.request(
      url,
      {
        method: options.method ?? "GET",
        family: 4,
        autoSelectFamily: false,
        agent,
        headers: { ...options.headers, ...(body ? { "Content-Length": body.length } : {}) },
        lookup: (hostname, settings, callback) => dns.lookup(hostname, { ...settings, order: "ipv4first" }, callback),
      },
      (response) => {
        const chunks = [];
        response.on("data", (bytes) => chunks.push(bytes));
        response.on("error", reject);
        response.on("end", () =>
          resolve(
            new Response([204, 205, 304].includes(response.statusCode) ? null : Buffer.concat(chunks), {
              status: response.statusCode,
              headers: response.headers,
            }),
          ),
        );
      },
    );
    const connectTimer = setTimeout(() => req.destroy(new Error("Authoring HTTPS connection timeout")), 20000);
    req.once("socket", (socket) => {
      if (!socket.connecting) clearTimeout(connectTimer);
      else socket.once("secureConnect", () => clearTimeout(connectTimer));
    });
    options.signal?.addEventListener("abort", cancel, { once: true });
    req.setTimeout(90000, () => req.destroy(new Error("Authoring HTTPS idle timeout")));
    req.on("error", reject);
    req.on("close", () => {
      clearTimeout(connectTimer);
      options.signal?.removeEventListener("abort", cancel);
    });
    if (options.signal?.aborted) cancel();
    else req.end(body);
  });
}
