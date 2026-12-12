import { createHash, createPrivateKey, sign } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import fixtureKey from "../fixtures/tajweed-manifest-test-key.json" with { type: "json" };
import { tajweedManifestPayload } from "../../src/app/content/tajweedManifestPayload";
const font = readFileSync("e2e/fixtures/tajweed-page-test-font.woff2");
const sha = (value: Buffer | string) => createHash("sha256").update(value).digest("hex");
export function syntheticTajweedPage(page = 42, text = "Fixture word") {
  return {
    schema: 1,
    edition: 19,
    page,
    inkHeightEm: 1.1,
    ayahTexts: { "2:255": "Fixture ayah text from the selected edition" },
    ayahWords: {
      "2:255": [
        { position: 1, text },
        { position: 2, text: "Second fixture word" },
      ],
    },
    words: [
      {
        key: "2:255:1",
        verse: "2:255",
        position: 1,
        page,
        line: 1,
        end: false,
        text,
        code: "ﱁ",
        pagePosition: 1,
        colourGroups: [6],
      },
      {
        key: "2:255:2",
        verse: "2:255",
        position: 2,
        page,
        line: 1,
        end: false,
        text: "Second fixture word",
        code: "ﱂ",
        pagePosition: 2,
        colourGroups: [3],
      },
      {
        key: "2:255:3",
        verse: "2:255",
        position: 3,
        page,
        line: 1,
        end: true,
        text: "255",
        code: "ﱃ",
        pagePosition: 3,
        colourGroups: [],
      },
    ],
    font: {
      url: `https://verses.quran.foundation/fonts/quran/hafs/v4/colrv1/woff2/p${page}.woff2`,
      sha256: sha(font),
      bytes: font.length,
    },
  };
}
export async function installTajweedFixture(page: Page) {
  const control = {
    mismatch: false,
    printedVersion: 1,
    differentFont: false,
    offline: false,
    withdrawn: false,
    corrupt: false,
    forged: false,
    version: 1,
    requests: 0,
  };
  const source = (version: number) =>
    syntheticTajweedPage(42, version === 1 ? "Fixture word" : "Corrected fixture word");
  // The success fixture binds both editions to the same synthetic glyph metrics.
  await page.route("**/fonts/qcf-v2/*/p42.woff2", async (route) => {
    if (control.offline) return route.abort("internetdisconnected");
    if (control.differentFont) return route.continue();
    await route.fulfill({ body: font, contentType: "font/woff2" });
  });
  await page.route("**/data/mushaf/42.json", async (route) => {
    if (control.offline) return route.abort("internetdisconnected");
    const printed = source(control.printedVersion);
    await route.fulfill({
      json: [
        {
          k: "2:255",
          w: printed.words.map((word) => [word.position, word.line, Number(word.end), word.text, word.code]),
        },
      ],
    });
  });
  const data = () => {
    const candidate = source(control.version);
    if (control.mismatch) candidate.words[2]!.line = 2;
    return JSON.stringify(candidate);
  };
  const descriptor = () => {
    const body = data();
    const payload = {
      schema: 1,
      unavailable: control.withdrawn,
      checkedAt: new Date(Date.now() + control.version * 1000).toISOString(),
      generation: sha(`edition-${control.version}`),
      pages: control.withdrawn
        ? []
        : Array.from({ length: 604 }, (_, i) => ({ page: i + 1, sha256: sha(body), bytes: Buffer.byteLength(body) })),
    };
    const signature = sign("sha256", Buffer.from(tajweedManifestPayload(payload)), {
      key: createPrivateKey({ key: Buffer.from(fixtureKey.privateKeyB64, "base64"), format: "der", type: "pkcs8" }),
      dsaEncoding: "ieee-p1363",
    }).toString("base64url");
    return { ...payload, keyId: fixtureKey.public.keyId, signature: control.forged ? "A".repeat(86) : signature };
  };
  await page.route("**/__tajweed-pages__**", async (route) => {
    control.requests++;
    if (control.offline) {
      await route.abort("internetdisconnected");
      return;
    }
    const path = new URL(route.request().url()).pathname;
    await route.fulfill({
      contentType: "application/json",
      body: path.endsWith("/__tajweed-pages__") ? JSON.stringify(descriptor()) : control.corrupt ? "{}" : data(),
    });
  });
  await page.route("**/fonts/quran/hafs/v4/colrv1/woff2/p42.woff2", async (route) => {
    if (control.offline) await route.abort("internetdisconnected");
    else
      await route.fulfill({ body: font, contentType: "font/woff2", headers: { "access-control-allow-origin": "*" } });
  });
  return control;
}
