import { createHash, createPrivateKey, sign } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import fixtureKey from "../fixtures/tajweed-manifest-test-key.json" with { type: "json" };
import { tajweedManifestPayload } from "../../src/app/content/tajweedManifestPayload";
const font = readFileSync("e2e/fixtures/tajweed-page-test-font.woff2");
const sha = (value: Buffer | string) => createHash("sha256").update(value).digest("hex");
export function syntheticTajweedPage(page = 42, text = "Fixture word", verse = "2:255") {
  return {
    schema: 1,
    edition: 19,
    page,
    inkHeightEm: 1.1,
    ayahTexts: { [verse]: "Fixture ayah text from the selected edition" },
    ayahWords: {
      [verse]: [
        { position: 1, text },
        { position: 2, text: "Second fixture word" },
      ],
    },
    words: [
      {
        key: `${verse}:1`,
        verse,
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
        key: `${verse}:2`,
        verse,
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
        key: `${verse}:3`,
        verse,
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
export async function installTajweedFixture(page: Page, options?: { firstWordText?: string }) {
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
    manifests: 0,
  };
  const baseWord = options?.firstWordText ?? "Fixture word";
  const source = (version: number, pageNumber = 42, verse = "2:255") =>
    syntheticTajweedPage(pageNumber, version === 1 ? baseWord : "Corrected fixture word", verse);
  // The success fixture binds both editions to the same synthetic glyph metrics.
  await page.route("**/fonts/qcf-v2/*/p42.woff2", async (route) => {
    if (control.offline) return route.abort("internetdisconnected");
    if (control.differentFont) return route.continue();
    await route.fulfill({ body: font, contentType: "font/woff2" });
  });
  await page.route(/\/data\/mushaf\/4[12]\.json(?:\?|$)/, async (route) => {
    if (control.offline) return route.abort("internetdisconnected");
    const printed = source(
      control.printedVersion,
      Number(new URL(route.request().url()).pathname.split("/").pop()!.split(".")[0]),
    );
    await route.fulfill({
      json: [
        {
          k: "2:255",
          w: printed.words.map((word) => [word.position, word.line, Number(word.end), word.text, word.code]),
        },
      ],
    });
  });
  const data = (pageNumber = 42) => {
    const candidate = source(control.version, pageNumber, control.mismatch && pageNumber === 42 ? "2:254" : "2:255");
    return JSON.stringify(candidate);
  };
  const descriptor = () => {
    const identity = (body: string) => ({ sha256: sha(body), bytes: Buffer.byteLength(body) });
    const current = identity(data());
    const facing = identity(data(41));
    const payload = {
      schema: 1,
      unavailable: control.withdrawn,
      checkedAt: new Date(Date.now() + control.version * 1000).toISOString(),
      generation: sha(`edition-${control.version}`),
      pages: control.withdrawn
        ? []
        : Array.from({ length: 604 }, (_, i) => ({ page: i + 1, ...(i === 40 ? facing : current) })),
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
    const manifest = path.endsWith("/__tajweed-pages__");
    if (manifest) control.manifests++;
    await route.fulfill({
      contentType: "application/json",
      body: manifest ? JSON.stringify(descriptor()) : control.corrupt ? "{}" : data(Number(path.split("/").pop())),
    });
  });
  await page.route("**/fonts/quran/hafs/v2/woff2/p41.woff2", (route) =>
    route.fulfill({ body: font, contentType: "font/woff2", headers: { "access-control-allow-origin": "*" } }),
  );
  await page.route("**/fonts/quran/hafs/v4/colrv1/woff2/p4{1,2}.woff2*", async (route) => {
    if (control.offline) await route.abort("internetdisconnected");
    else
      await route.fulfill({ body: font, contentType: "font/woff2", headers: { "access-control-allow-origin": "*" } });
  });
  return control;
}
