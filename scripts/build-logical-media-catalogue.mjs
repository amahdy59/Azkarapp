import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { collectExpected, reconcileMedia } from "./audit-phase5b-media.mjs";

const hash = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const root = "docs/agent/evidence/phase5b-media-2026-12-13";
export function buildLogicalCatalogue(references, { inventory = [], sources = {} } = {}) {
  const objects = new Map(),
    urls = new Map();
  const metadata = reconcileMedia(
    references.filter((r) => r.bucket),
    inventory,
  ).mapped;
  for (const reference of references) {
    if (!/^[a-f0-9]{64}$/.test(reference.sha256) || !Number.isSafeInteger(reference.bytes) || reference.bytes < 0)
      throw new Error("Missing immutable identity");
    const url = reference.url ?? `https://pub-6e537fd865454e599c23a2bcfc22136e.r2.dev/${reference.key}`;
    if (urls.has(url) && urls.get(url) !== reference.sha256) throw new Error(`Conflicting hashes for URL: ${url}`);
    urls.set(url, reference.sha256);
    let entry = objects.get(reference.sha256);
    if (entry && entry.bytes !== reference.bytes) throw new Error(`Conflicting sizes for hash: ${reference.sha256}`);
    if (!entry) {
      entry = {
        id: `sha256:${reference.sha256}`,
        sha256: reference.sha256,
        bytes: reference.bytes,
        locations: [],
        uses: [],
      };
      objects.set(reference.sha256, entry);
    }
    let location = entry.locations.find((l) => l.url === url);
    if (!location) {
      const observation = metadata.find((m) => m.bucket === reference.bucket && m.key === reference.key);
      location = {
        url,
        storage: reference.bucket ? "r2" : "external",
        ...(reference.bucket ? { bucket: reference.bucket, key: reference.key } : {}),
        metadataStatus: observation?.status ?? "not-in-r2-inventory",
        observedMime: observation?.observedMime ?? null,
        remoteFullByteVerification: "not established by catalogue",
        retainExistingLocation: true,
      };
      entry.locations.push(location);
    }
    const use = {
      domain: reference.domain,
      contentId: reference.assetId ?? reference.resourceId ?? reference.id ?? reference.key ?? url,
      variantId: reference.id,
      voiceId: reference.voiceId,
      language: reference.language,
      expectedMime: reference.mime,
      dimensions:
        reference.width && reference.height ? { width: reference.width, height: reference.height } : undefined,
      sourceRegistry: reference.source,
      deliveryOwner: reference.deliveryOwner,
      sourceId: reference.sourceId,
      reviewStatus: reference.reviewStatus ?? "inherited; consult source registry",
      transcriptIdentity: reference.transcriptHash,
      timing: reference.timing,
      rights: reference.sourceId
        ? (sources[reference.sourceId] ?? { status: "source record requires lookup" })
        : { status: "consult source registry and domain review; no new rights inferred" },
      expectedLocation: url,
    };
    entry.uses.push(use);
  }
  return {
    schema: 1,
    purpose: "Local engineering catalogue; not a runtime registry or activation manifest",
    identity:
      "Expected SHA-256 groups byte-identical candidates; preserves separate content uses and every existing URL",
    assets: [...objects.values()].sort((a, b) => a.id.localeCompare(b.id)),
  };
}
export function generateCatalogue(hadithRoot) {
  const input = collectExpected({ hadithRoot });
  const inventory = JSON.parse(fs.readFileSync(`${root}/r2-inventory.json`));
  const catalogue = buildLogicalCatalogue([...input.expected, ...input.externalResources], {
    inventory: inventory.buckets,
    sources: input.sources,
  });
  catalogue.generatedAt = new Date().toISOString();
  catalogue.baseCommit = "66862515";
  catalogue.inventoryObservedAt = inventory.observedAt;
  catalogue.externalHadithSnapshot = input.hadith;
  catalogue.inputs = [
    ...new Set(
      [...input.expected, ...input.externalResources]
        .map((r) => r.source)
        .filter((s) => s && !s.startsWith("external-worktree:")),
    ),
  ]
    .filter((file) => fs.existsSync(file))
    .map((file) => ({ file, sha256: hash(fs.readFileSync(file)) }));
  fs.writeFileSync(`${root}/logical-media-catalogue.json`, JSON.stringify(catalogue, null, 2) + "\n");
  const quote = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const columns = [
    "assetId",
    "bytes",
    "domain",
    "contentId",
    "variantId",
    "language",
    "voiceId",
    "reviewStatus",
    "deliveryOwner",
    "url",
  ];
  const rows = catalogue.assets.flatMap((asset) =>
    asset.uses.map((use) =>
      [
        asset.id,
        asset.bytes,
        use.domain,
        use.contentId,
        use.variantId,
        use.language,
        use.voiceId,
        use.reviewStatus,
        use.deliveryOwner,
        use.expectedLocation,
      ]
        .map(quote)
        .join(","),
    ),
  );
  fs.writeFileSync(`${root}/logical-media-catalogue.csv`, [columns.join(","), ...rows].join("\n") + "\n");
  console.log(
    JSON.stringify({
      assets: catalogue.assets.length,
      locations: catalogue.assets.reduce((s, a) => s + a.locations.length, 0),
      uses: catalogue.assets.reduce((s, a) => s + a.uses.length, 0),
      inputs: catalogue.inputs.length,
    }),
  );
  return catalogue;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  generateCatalogue(process.argv[2]);
