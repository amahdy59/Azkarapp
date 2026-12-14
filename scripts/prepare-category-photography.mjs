/** Authoring only: reproduce reviewed light/dark responsive category photographs. No runtime dependency. */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { join, isAbsolute } from "node:path";
const option = (name, fallback) => {
  const i = process.argv.indexOf(name);
  const value = i < 0 ? fallback : process.argv[i + 1];
  if (!value) throw Error(`Required ${name}`);
  return value;
};
const require = createRequire(import.meta.url);
const sharp = require(option("--sharp-module"));
const input = option("--input");
const output = option("--output", "output/category-photos/reproduced");
mkdirSync(output, { recursive: true });
const sources = JSON.parse(
  readFileSync(option("--sources", "docs/agent/assets/category-photography-2026-12-13/accepted-sources.json"), "utf8"),
);
const prefix = "images/category-photography/2026-12-13";
const assets = [];
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
for (const [category, record] of Object.entries(sources)) {
  if (!/^[a-z_]+$/.test(category)) throw Error("Invalid category");
  const source =
    isAbsolute(record.source) || record.source.startsWith("public/") ? record.source : join(input, record.source);
  const bytes = readFileSync(source);
  if (digest(bytes) !== record.sha256) throw Error("Original source changed: " + category);
  const metadata = await sharp(bytes).metadata();
  const darkBytes = record.darkSource
    ? readFileSync(isAbsolute(record.darkSource) ? record.darkSource : join(input, record.darkSource))
    : null;
  if (darkBytes && digest(darkBytes) !== record.darkSha256) throw Error("Dark source changed: " + category);
  const identity = darkBytes ? digest(`${record.sha256}:${record.darkSha256}`) : record.sha256;
  for (const mode of ["light", "dark"]) {
    const modeBytes = mode === "dark" && darkBytes ? darkBytes : bytes;
    const modeMetadata = await sharp(modeBytes).metadata();
    const pipeline = sharp(modeBytes).rotate().toColourspace("srgb");
    if (record.crop) pipeline.extract(record.crop);
    if (mode === "dark" && !darkBytes)
      pipeline
        .modulate({ brightness: record.darkBrightness ?? 0.73, saturation: record.darkSaturation ?? 0.91 })
        .linear([1.015, 1, 0.975], [0, 0, 0]);
    const master = await pipeline.png().toBuffer();
    for (const width of record.widths ?? [240, 480, 960])
      for (const format of ["avif", "webp"]) {
        const name = `${category}-${mode}-${identity.slice(0, 12)}-${width}.${format}`;
        const resized = sharp(master).resize({
          width,
          height: Math.round((width * 2) / 3),
          fit: "cover",
          position: "centre",
          withoutEnlargement: true,
          kernel: "lanczos3",
        });
        const encoded = await (
          format === "avif"
            ? resized.avif({ quality: 60, effort: 5, chromaSubsampling: "4:4:4" })
            : resized.webp({ quality: 84, effort: 5, smartSubsample: true })
        ).toBuffer();
        writeFileSync(join(output, name), encoded);
        assets.push({
          category,
          mode,
          width,
          format,
          key: `${prefix}/categories/${category}/${name}`,
          bytes: encoded.length,
          sha256: digest(encoded),
          sourceWidth: modeMetadata.width ?? metadata.width,
          sourceHeight: modeMetadata.height ?? metadata.height,
        });
      }
  }
  console.log(category + " prepared");
}
writeFileSync(join(output, "ledger.json"), JSON.stringify({ prefix, encoder: sharp.versions, assets }, null, 2) + "\n");
