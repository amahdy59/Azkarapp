import { URL } from "node:url";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const base = path.dirname(fileURLToPath(import.meta.url));
const assets = path.resolve(base, "../../output/tajweed-rendering-3/assets");
const synced = path.resolve(base, "../../output/tajweed-phase4");
const names = new Set(["index.html", "lab.mjs", "lab.css", "model.mjs", "storage.mjs"]);
const port = Number(process.env.TAJWEED_LAB_PORT || 4317);
createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' blob:; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  );
  if (!["GET", "HEAD"].includes(req.method)) {
    res.writeHead(405).end();
    return;
  }
  const url = new URL(req.url, "http://localhost");
  const name = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  let file;
  if (names.has(name)) file = path.join(base, name);
  else if (/^synced\/(?:[1-9]|[1-9]\d|[1-5]\d\d|60[0-4])\.json$/.test(name))
    file = path.join(synced, "private-pages", name.slice(7));
  else if (/^synced\/p(?:[1-9]|[1-9]\d|[1-5]\d\d|60[0-4])\.woff2$/.test(name))
    file = path.join(synced, "fonts", name.slice(7));
  else if (
    /^assets\/(manifest\.json|p(?:[1-9]|[1-9]\d|[1-5]\d\d|60[0-4])(?:-(?:v2|v4|colrv1|svgLight|svgDark)\.woff2|\.json))$/.test(
      name,
    )
  )
    file = path.join(assets, name.slice(7));
  else {
    res.writeHead(404).end();
    return;
  }
  try {
    let bytes = await readFile(file);
    if (name === "index.html") {
      const digest = createHash("sha256")
        .update(await readFile(path.join(assets, "manifest.json")))
        .digest("hex");
      bytes = Buffer.from(
        bytes.toString().replace("</head>", `<meta name="lab-manifest-sha" content="${digest}"></head>`),
      );
    }
    res.setHeader(
      "Content-Type",
      file.endsWith(".html")
        ? "text/html; charset=utf-8"
        : file.endsWith(".mjs")
          ? "text/javascript; charset=utf-8"
          : file.endsWith(".css")
            ? "text/css; charset=utf-8"
            : file.endsWith(".json")
              ? "application/json"
              : "font/woff2",
    );
    res.writeHead(200).end(req.method === "HEAD" ? undefined : bytes);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, "127.0.0.1", () => console.log(`Local research only: http://127.0.0.1:${port}`));
