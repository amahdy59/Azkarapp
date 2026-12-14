# Owner category photography — delivery evidence

20 category pairs are linked by src/app/content/categoryPhotography.json. Purification uses the supplied courtyard water and stone detail.

- `accepted-sources.json`: explicit category-to-original mapping and original SHA-256.
- `category-pairs-ledger.json`: generated file identity, width, format, bytes and hash.
- `source-optimization-ledger.json`: all 33 owner-supplied JPEGs and their responsive variants; unused landmarks remain archived assets.
- `derivative-integrity.json`: decoded dimensions, byte counts and integrity checks for 240 category derivatives.
- `light-dark-review.jpg`: same-composition local pair review.
- `REMAINING_IMAGES.md`: current source coverage.

R2 bucket: azkar-audio. Prefix: images/category-photography/2026-12-13/. Separate originals/, responsive/ and categories/{category}/ namespaces. Originals remain intact; live keys include source digests. No overwrites, object deletions or CORS mutations. The application loads only an appropriate responsive derivative, never a multi-megabyte original.

Authoring settings: sRGB, orientation normalization, Lanczos3 resizing without enlargement; AVIF quality 60/effort 5/4:4:4 and WebP quality 84/effort 5/smart chroma subsampling. ICC/EXIF metadata is not retained in derivatives. Dark treatment preserves geometry using brightness 0.73, saturation 0.91 and restrained RGB gain 1.015/1/0.975; no generative edits or synthetic objects. Retain the original scene time of day.

Reproduction: use scripts/prepare-category-photography.mjs with --input (owner JPEG directory), --sharp-module (an existing authoring-only Sharp installation), and optionally --sources / --output. This adds no runtime dependency. Pin the Sharp/libvips versions recorded in the original optimization ledger when exact derivative hashes are required.

## Owner replacements and complete theme audit — 13 December 2026

Home, Mosque, Natural Events and Community now use the owner's supplied light/dark JPEG pairs. Mosque (2) is light and (1) dark; the remaining pairs use (1) light and (2) dark. Independent dark originals are normalized and encoded directly without applying the synthetic exposure treatment. Pair filenames use a digest of both complete source SHA-256 values, so changing either source changes both theme URLs. The authoring script validates each original before encoding.

Eight originals and 48 responsive derivatives are published to the existing originals/ and categories/ namespaces. The complete derivative set totals 1,961,781 bytes; an individual derivative ranges from 4,378 to 172,426 bytes. Each browser selects one appropriate format/width, rather than downloading the set. Existing semantic labels and contrast backdrops remain in place.

replacement-derivatives.json records encoder identity, dimensions and generated checksums. replacement-publication.json records uploaded/reused objects, fetched-back checksums, MIME and cache metadata, including archive copies. final-theme-coverage.json records all 256 currently linked light/dark derivatives across all 21 identities.

Superseded four-category derivatives are copied into archive/superseded-2026-12-13/. Unused originals and their responsive exports from the original 33-photo supply are copied into archive/unused-supplied/. Existing public keys are retained for cached clients, earlier previews and shared source dependencies (notably the original Mosque source still used by Purification). No source folder deletion, CORS mutation, DNS change, audio change or application deployment is included.

The completed archive contains 205 verified copies: 48 superseded category derivatives, three superseded originals and 154 unused supplied originals/responsive exports. The 56 new source/derivative objects plus these archive copies total 261 verified publications. A separate checksum-bound archive index is published at https://pub-6e537fd865454e599c23a2bcfc22136e.r2.dev/images/category-photography/2026-12-13/archive/index-2230c90ef80d.json. archive-index-publication.json records its SHA-256 and aggregate archive size. Earlier failed network attempts are superseded by the complete successful publication receipt; no failed object remains in that receipt.
