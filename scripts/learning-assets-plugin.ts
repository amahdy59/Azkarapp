import { createReadStream } from "node:fs";
import { stat, readFile } from "node:fs/promises";
import path from "node:path";
import type { Plugin, Connect } from "vite";
import { quranContentResponse, POINTER_KEY, type QuranContentBucket } from "../cloudflare/quranContent.mjs";

/** Local serving only. Optional publications never become installation assets. */
export function learningAssetsPlugin(): Plugin {
  const directory = path.resolve("docs/learning/assets");
  const timingDirectory = path.resolve("docs/audio/timing-assets");
  const middleware: Connect.NextHandleFunction = (request, response, next) => {
    if (request.url?.startsWith("/__tajweed-pages__")) {
      const privateRoot = path.resolve("output/tajweed-phase4/private-pages");
      const bucket: QuranContentBucket = {
        async get(key) {
          const match = key.match(/^quran-v4\/pages\/([a-f0-9]{64})\/(\d{1,3})\.json$/);
          const page = match?.[2];
          if (key !== POINTER_KEY && (!page || Number(page) < 1 || Number(page) > 604)) return null;
          const file = path.join(privateRoot, key === POINTER_KEY ? "current.json" : `${match![1]}/${page}.json`);
          try {
            const info = await stat(file);
            if (info.size > 500000) return { size: info.size, json: async () => null };
            const bytes = await readFile(file);
            return {
              size: bytes.length,
              body: new Response(bytes).body!,
              json: async () => JSON.parse(bytes.toString("utf8")),
            };
          } catch {
            return null;
          }
        },
      };
      const suffix = request.url.slice("/__tajweed-pages__".length);
      const target = new URL(`/v1/mushaf-tajweed${suffix}`, "http://127.0.0.1");
      void quranContentResponse(new Request(target, { method: request.method }), bucket)
        .then(async (result) => {
          if (result && result.status !== 503) {
            response.statusCode = result.status;
            result.headers.forEach((value, key) => response.setHeader(key, value));
            response.end(Buffer.from(await result.arrayBuffer()));
            return;
          }
          // In local dev without generated private-pages on disk, proxy the live
          // signed Tajweed catalogue so full-page Tajweed can be verified locally.
          const upstream = await fetch(`https://azkarapp-api.amahdy59.workers.dev/v1/mushaf-tajweed${suffix}`, {
            method: request.method,
          });
          const body = Buffer.from(await upstream.arrayBuffer());
          response.statusCode = upstream.status;
          response.setHeader("Content-Type", upstream.headers.get("content-type") ?? "application/json; charset=utf-8");
          response.setHeader("Cache-Control", "no-store");
          response.setHeader("X-Content-Type-Options", "nosniff");
          const etag = upstream.headers.get("etag");
          if (etag) response.setHeader("ETag", etag);
          response.setHeader("Content-Length", body.length);
          response.end(body);
        })
        .catch(() => {
          response.statusCode = 503;
          response.end();
        });
      return;
    }
    const study = request.url
      ?.split("?")[0]
      ?.match(/^\/__tajweed-assets__\/(study-2-[a-f0-9]{16})\/(manifest\.json|[1-9]\d{0,2}\.json\.gz)$/);
    if (study && (request.method === "GET" || request.method === "HEAD")) {
      const file = path.resolve("docs/external-sources/tajweed-study", study[1]!, study[2]!);
      void stat(file)
        .then((info) => {
          response.setHeader("Content-Length", info.size);
          response.setHeader("Content-Type", study[2] === "manifest.json" ? "application/json" : "application/gzip");
          if (request.method === "HEAD") response.end();
          else
            createReadStream(file)
              .on("error", () => response.destroy())
              .pipe(response);
        })
        .catch(() => {
          response.statusCode = 404;
          response.end();
        });
      return;
    }
    const tafsir = request.url
      ?.split("?")[0]
      ?.match(/^\/__tafsir-assets__\/(muyassar-1\.0\.1-[a-f0-9]{16})\/(manifest\.json|[1-9]\d{0,2}\.json\.gz)$/);
    if (tafsir && (request.method === "GET" || request.method === "HEAD")) {
      const file = path.resolve("docs/external-sources/tafsir-muyassar", tafsir[1]!, tafsir[2]!);
      void stat(file)
        .then((info) => {
          response.setHeader("Content-Length", info.size);
          response.setHeader("Content-Type", tafsir[2] === "manifest.json" ? "application/json" : "application/gzip");
          if (request.method === "HEAD") response.end();
          else
            createReadStream(file)
              .on("error", () => response.destroy())
              .pipe(response);
        })
        .catch(() => {
          response.statusCode = 404;
          response.end();
        });
      return;
    }
    const match = request.url
      ?.split("?")[0]
      ?.match(/^\/__(learning|timing)-assets__\/([a-f0-9]{64}\.(?:bin|pdf|jpeg|png|webp))$/);
    const name = match?.[2];
    if (!name || (request.method !== "GET" && request.method !== "HEAD")) {
      next();
      return;
    }
    if (match?.[1] === "timing" && !name.endsWith(".bin")) {
      next();
      return;
    }
    const file = path.join(match?.[1] === "timing" ? timingDirectory : directory, name);
    void stat(file)
      .then((info) => {
        response.setHeader("Content-Length", info.size);
        const imageType = name.endsWith(".webp")
          ? "image/webp"
          : name.endsWith(".png")
            ? "image/png"
            : name.endsWith(".jpeg")
              ? "image/jpeg"
              : undefined;
        response.setHeader(
          "Content-Type",
          imageType ?? (name.endsWith(".pdf") ? "application/pdf" : "application/octet-stream"),
        );
        if (request.method === "HEAD") response.end();
        else
          createReadStream(file)
            .on("error", () => response.destroy())
            .pipe(response);
      })
      .catch(() => {
        response.statusCode = 404;
        response.end();
      });
  };
  return {
    name: "azkar:local-learning-assets",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
