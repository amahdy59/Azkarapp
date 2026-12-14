/* global fetch, AbortSignal, Audio, AudioContext, atob, Blob, URL, window, document, navigator, clearTimeout */
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { chromium, firefox, webkit } from "playwright";

const output = "docs/agent/evidence/phase5b-media-2026-12-13/webkit-media-diagnosis.json";
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const prior = JSON.parse(
  await readFile("docs/agent/evidence/phase5b-media-2026-12-13/reciter-browser-playback.json", "utf8"),
);
const sample = prior.samples[0];
const response = await fetch(sample.url, { signal: AbortSignal.timeout(60000) });
if (!response.ok) throw new Error(`Sample HTTP ${response.status}`);
const reciter = Buffer.from(await response.arrayBuffer());
if (reciter.length !== sample.byteSize || digest(reciter) !== sample.sha256)
  throw new Error("Reciter identity mismatch");
const control = await readFile("e2e/fixtures/audio/m-hm-78m-english-george-v1.mp3");
if (digest(control) !== "2c17791c0916dedfe5fefaf8f44b6b132b3783c5dd76a555079a7a035e94c6b1")
  throw new Error("Control identity mismatch");
// One second of independently generated 16-bit mono PCM at 8 kHz.
const wav = Buffer.alloc(44 + 16000);
wav.write("RIFF", 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(8000, 24);
wav.writeUInt32LE(16000, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(16000, 40);
for (let index = 0; index < 8000; index++)
  wav.writeInt16LE(Math.round(Math.sin((index * 2 * Math.PI * 440) / 8000) * 1000), 44 + index * 2);
const files = new Map([
  ["/control.mp3", [control, "audio/mpeg"]],
  ["/control.wav", [wav, "audio/wav"]],
  ["/reciter.mp3", [reciter, "audio/mpeg"]],
]);
const report = {
  observedAt: new Date().toISOString(),
  platform: process.platform,
  node: process.version,
  sample,
  controls: { mp3Sha256: digest(control), wavSha256: digest(wav) },
  engines: [],
  cases: [],
  requests: [],
};
const server = createServer((request, res) => {
  const file = files.get(request.url);
  if (!file) {
    res.setHeader("content-type", "text/html");
    res.end('<!doctype html><title>Local media diagnosis</title><button id="play">Play test</button>');
    return;
  }
  const [bytes, mime] = file;
  const match = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "");
  const start = match ? Number(match[1]) : 0;
  const end = match && match[2] ? Math.min(Number(match[2]), bytes.length - 1) : bytes.length - 1;
  if (start > end || start >= bytes.length) {
    res.writeHead(416, { "content-range": `bytes */${bytes.length}` });
    res.end();
    return;
  }
  const status = match ? 206 : 200;
  report.requests.push({ path: request.url, range: request.headers.range ?? null, status });
  res.writeHead(status, {
    "content-type": mime,
    "content-length": end - start + 1,
    "accept-ranges": "bytes",
    "cache-control": "no-store",
    ...(match ? { "content-range": `bytes ${start}-${end}/${bytes.length}` } : {}),
  });
  res.end(bytes.subarray(start, end + 1));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
try {
  for (const [engine, launcher] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await launcher.launch();
    try {
      const context = await browser.newContext();
      const productionPage = "https://wa-zaker.com/__phase5b-local-diagnostic";
      await context.route(productionPage, (route) =>
        route.fulfill({
          contentType: "text/html",
          body: '<!doctype html><title>Local origin simulation</title><button id="play">Play test</button>',
        }),
      );
      const page = await context.newPage();
      await page.goto(origin);
      const capabilities = await page.evaluate(
        async ({ mp3, wav }) => {
          const audio = new Audio();
          const formats = Object.fromEntries(
            [
              "audio/mpeg",
              'audio/mpeg; codecs="mp3"',
              "audio/wav",
              'audio/wav; codecs="1"',
              'audio/ogg; codecs="opus"',
              'audio/mp4; codecs="mp4a.40.2"',
            ].map((type) => [type, audio.canPlayType(type)]),
          );
          let context;
          const decoded = {};
          try {
            context = new AudioContext();
            for (const [name, base64] of Object.entries({ mp3, wav })) {
              try {
                const data = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
                const buffer = await context.decodeAudioData(data.buffer);
                decoded[name] = {
                  duration: buffer.duration,
                  sampleRate: buffer.sampleRate,
                  channels: buffer.numberOfChannels,
                };
              } catch (error) {
                decoded[name] = { error: error.name, message: error.message };
              }
            }
          } catch (error) {
            decoded.context = { error: error.name, message: error.message };
          } finally {
            await context?.close();
          }
          return { userAgent: navigator.userAgent, formats, decoded };
        },
        { mp3: control.toString("base64"), wav: wav.toString("base64") },
      );
      report.engines.push({
        engine,
        version: browser.version(),
        executable: launcher.executablePath(),
        ...capabilities,
      });
      const cases = [
        { id: "control-mp3-http", url: `${origin}/control.mp3` },
        { id: "control-wav-http", url: `${origin}/control.wav` },
        { id: "reciter-http", url: `${origin}/reciter.mp3` },
        { id: "control-mp3-blob-online", base64: control.toString("base64"), mime: "audio/mpeg" },
        { id: "control-wav-blob-online", base64: wav.toString("base64"), mime: "audio/wav" },
        { id: "reciter-blob-online", base64: reciter.toString("base64"), mime: "audio/mpeg" },
        { id: "reciter-blob-offline", base64: reciter.toString("base64"), mime: "audio/mpeg", offline: true },
        { id: "reciter-hosted", url: sample.url },
        { id: "reciter-hosted-cors", url: sample.url, crossOrigin: "anonymous" },
        { id: "reciter-hosted-production-origin", url: sample.url, documentUrl: productionPage },
        {
          id: "reciter-hosted-cors-production-origin",
          url: sample.url,
          crossOrigin: "anonymous",
          documentUrl: productionPage,
        },
        ...prior.samples.slice(1).map((sample) => ({
          id: `reciter-hosted-${sample.voiceId}`,
          url: sample.url,
          crossOrigin: "anonymous",
          documentUrl: productionPage,
        })),
      ];
      for (const scenario of cases) {
        await context.setOffline(false);
        await page.goto(scenario.documentUrl ?? origin);
        await page.evaluate(async (scenario) => {
          const url =
            scenario.url ??
            URL.createObjectURL(
              new Blob([Uint8Array.from(atob(scenario.base64), (char) => char.charCodeAt(0))], { type: scenario.mime }),
            );
          let blobIdentity = null;
          if (!scenario.url) {
            try {
              const bytes = await (await fetch(url)).arrayBuffer();
              const hash = [...new Uint8Array(await window.crypto.subtle.digest("SHA-256", bytes))]
                .map((value) => value.toString(16).padStart(2, "0"))
                .join("");
              blobIdentity = { byteSize: bytes.byteLength, sha256: hash };
            } catch (error) {
              blobIdentity = { error: error.message };
            }
          }
          const audio = new Audio();
          if (scenario.crossOrigin) audio.crossOrigin = scenario.crossOrigin;
          audio.muted = true;
          const events = [];
          for (const name of ["loadedmetadata", "canplay", "playing", "error", "stalled"])
            audio.addEventListener(name, () => events.push(name));
          audio.src = url;
          window.__mediaProbe = { audio, url, events, blob: !scenario.url };
          document.querySelector("#play").onclick = () => {
            window.__mediaProbe.promise = (async () => {
              let playError = null;
              const timeout = setTimeout(() => audio.pause(), 8000);
              try {
                await Promise.race([
                  audio.play(),
                  new Promise((_, reject) => setTimeout(() => reject(new Error("Play timeout")), 8000)),
                ]);
                const start = Date.now();
                while (audio.currentTime < 0.15 && !audio.error && Date.now() - start < 8000)
                  await new Promise((resolve) => setTimeout(resolve, 25));
              } catch (error) {
                playError = { name: error.name, message: error.message };
              } finally {
                clearTimeout(timeout);
              }
              const result = {
                documentOrigin: window.location.origin,
                blobIdentity,
                advanced: audio.currentTime >= 0.15,
                currentTime: audio.currentTime,
                duration: Number.isFinite(audio.duration) ? audio.duration : null,
                readyState: audio.readyState,
                networkState: audio.networkState,
                mediaError: audio.error ? { code: audio.error.code, message: audio.error.message } : null,
                playError,
                events: [...events],
              };
              audio.pause();
              audio.removeAttribute("src");
              audio.load();
              if (!scenario.url) URL.revokeObjectURL(url);
              return result;
            })();
          };
        }, scenario);
        await context.setOffline(Boolean(scenario.offline));
        await page.getByRole("button", { name: "Play test" }).click();
        const result = await page.evaluate(() => window.__mediaProbe.promise);
        report.cases.push({ engine, id: scenario.id, ...result });
        console.log(`${result.advanced ? "PASS" : "FAIL"} ${engine} ${scenario.id}`);
        if (!result.advanced) process.exitCode = 1;
      }
    } finally {
      await browser.close();
    }
  }
} catch (error) {
  report.error = error.message;
  process.exitCode = 1;
} finally {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  await writeFile(output, `${JSON.stringify(report, null, 2)}\n`);
  console.log(output);
}
