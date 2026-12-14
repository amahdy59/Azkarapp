/* global fetch, AbortSignal, atob, URL, Blob, Audio */
// Read-only hosted-byte checks followed by real browser playback of those bytes.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import { chromium, firefox, webkit } from "playwright";

const records = JSON.parse(await readFile("src/app/audio/mushafAudio.data.json", "utf8"));
const voices = [...new Set(records.flatMap((record) => record.variants.map((variant) => variant.voiceId)))];
const report = {
  generatedAt: new Date().toISOString(),
  platform: process.platform,
  node: process.version,
  scope: "smallest recording per MP3Quran voice; no human listening",
  samples: [],
  playback: [],
};
const output = "docs/agent/evidence/phase5b-media-2026-12-13/reciter-browser-playback.json";
const samples = [];
try {
  for (const voiceId of voices) {
    const variant = records
      .flatMap((record) => record.variants)
      .filter((variant) => variant.voiceId === voiceId)
      .sort((a, b) => a.byteSize - b.byteSize)[0];
    if (variant.byteSize > 20_000_000) throw new Error("Sample exceeds 20 MB bound");
    const url = `https://media.wa-zaker.com/${variant.relativePath}?sha256=${variant.sha256}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
    if (!response.ok) throw new Error(`${voiceId}: HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    if (bytes.length !== variant.byteSize || sha256 !== variant.sha256)
      throw new Error(`${voiceId}: identity mismatch`);
    report.samples.push({
      voiceId,
      variantId: variant.id,
      url,
      sha256,
      byteSize: bytes.length,
      expectedDurationMs: variant.durationMs,
    });
    samples.push({ voiceId, base64: bytes.toString("base64"), expectedDurationMs: variant.durationMs });
  }
  for (const [engine, launcher] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await launcher.launch();
    try {
      const context = await browser.newContext();
      const page = await context.newPage();
      for (const sample of samples) {
        // Offline Blob playback isolates decoder/transport acceptance from CORS.
        // Cache migration and timing use separate app-level tests.
        await context.setOffline(true);
        try {
          const result = await page.evaluate(async ({ base64, expectedDurationMs }) => {
            const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
            const url = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
            const audio = new Audio(url);
            audio.muted = true;
            const wait = async (predicate) => {
              const start = Date.now();
              while (!predicate()) {
                if (audio.error) throw new Error(`Media error ${audio.error.code}`);
                if (Date.now() - start > 10000) throw new Error("Media progress timeout");
                await new Promise((resolve) => setTimeout(resolve, 25));
              }
            };
            try {
              await audio.play();
              await wait(() => audio.currentTime > 0.15);
              const durationMs = audio.duration * 1000;
              if (!Number.isFinite(durationMs) || Math.abs(durationMs - expectedDurationMs) > 1000)
                throw new Error("Duration mismatch");
              audio.pause();
              const seek = audio.duration / 2;
              audio.currentTime = seek;
              await wait(() => !audio.seeking && Math.abs(audio.currentTime - seek) < 0.1);
              if (!audio.paused) throw new Error("Seek resumed paused audio");
              audio.playbackRate = 1.5;
              await audio.play();
              await wait(() => audio.currentTime > seek + 0.15);
              return {
                durationMs,
                offline: true,
                pausedSeek: true,
                rate: audio.playbackRate,
                advanced: true,
                error: audio.error?.code ?? null,
              };
            } finally {
              audio.pause();
              audio.removeAttribute("src");
              audio.load();
              URL.revokeObjectURL(url);
            }
          }, sample);
          report.playback.push({ engine, voiceId: sample.voiceId, ...result });
          console.log(`PASS ${engine} ${sample.voiceId}`);
        } catch (error) {
          report.playback.push({ engine, voiceId: sample.voiceId, error: error.message });
          process.exitCode = 1;
          console.error(`FAIL ${engine} ${sample.voiceId}: ${error.message}`);
        }
      }
    } finally {
      await browser.close();
    }
  }
} catch (error) {
  report.error = error.message;
  process.exitCode = 1;
} finally {
  await writeFile(output, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`${report.samples.length} verified samples; ${report.playback.length} real playback cases; ${output}`);
  if (report.error) console.error(report.error);
}
