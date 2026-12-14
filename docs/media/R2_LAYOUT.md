# Cloudflare R2 Bucket Layout and Naming Contract

Last updated: 2026-12-14

## 1. Bucket Inventory and Purpose

| Bucket                | Access / Origin                                                                                                                    | Storage Class     | Role                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------- |
| `azkar-audio`         | Public via custom domain `https://media.wa-zaker.com` (legacy `pub-6e537fd865454e599c23a2bcfc22136e.r2.dev` preserved during soak) | Standard          | All runtime-served public audio, images, and static data packs                            |
| `azkar-media-archive` | Private (`r2.dev` disabled)                                                                                                        | Infrequent Access | Unserved camera originals, archived/superseded derivatives, and historical reminder packs |
| `azkar-quran-content` | Private (Worker-bound)                                                                                                             | Standard          | Private Mushaf page store served through `azkar-quran-content-sync`                       |

Retired bucket: `azkar-quran` was emptied of its 3 redundant objects (`test.txt` and duplicate Al-Baqarah files identical to `azkar-audio`) and deleted on 2026-12-14.

## 2. Canonical Public Layout (`azkar-audio`)

All new runtime assets live under three lowercase kebab-case top-level families and embed immutable SHA-256 hashes where versioned:

```text
azkar-audio/
  audio/
    devotional/<asset-id>/<voice-id>/<sha256>.<mp3|wav>
    hadith/<lesson-id>/<sha256>.mp3
    quran/<reciter-id>/<recording-set>/<surah-3digit>-<sha256>.mp3
  images/
    category-photography/<release-date>/categories/<slug>.webp
    home/backgrounds/<file>.webp
    home/cards/<file>.webp
    learning/<sha256>.webp
    surah/<name>-<width>.webp
  data/
    tafsir/<release>/manifest.json, <1..114>.json.gz
    tajweed/<release>/manifest.json, <1..114>.json.gz
    reminders/home-reminder-readings-<sha256>.bin
```

### Rules Enforced by `pnpm media:check` and `pnpm media:check-upload`

1. Lowercase ASCII characters `[a-z0-9._/-]` only; no uppercase letters, spaces, `//`, or traversal segments.
2. Top-level family must be `audio/`, `images/`, or `data/` for public assets.
3. Immutable content keys embed the full 64-character lowercase SHA-256 hex digest matching the file's real bytes and file extension.
4. No single-file nested wrappers:
   - Learning reader images sit flat in `images/learning/<sha256>.webp` (never `images/learning/<slug>/...`).
   - Tafsir and Tajweed chapters sit inside release directories (`data/tafsir/<release>/...` and `data/tajweed/<release>/...`), never `data/tafsir/<surah>/` or `data/tajweed/<surah>/`.
   - Reminder packs sit under `data/reminders/` (never `data/reminder-data/`).
5. Unserved originals (`*.jpg` camera masters, superseded responsive sizes, archived sets) go to `azkar-media-archive`, never `azkar-audio`.

## 3. Caching, CORS, and Custom Domain

- Public delivery uses `https://media.wa-zaker.com` (`src/app/content/mediaOrigin.ts`).
- Cloudflare Zone Cache Rule on `wa-zaker.com` for `http.host eq "media.wa-zaker.com"` caches eligible objects at the edge (`edge_ttl` override `31536000` seconds) while respecting origin `Cache-Control` (`public, max-age=31536000, immutable` on hashed objects).
- `azkar-audio` CORS permits `GET`/`HEAD` (including `Range`) from `https://wa-zaker.com`, `https://amahdy59.github.io`, `https://localhost`, and local development origins.

## 4. Legacy Key Soak & Retirement Criteria

Legacy prefixes in `azkar-audio` (`dua/`, `azkar/`, `quran/`, `learning/`, `tafsir/`, `tajweed/`, `visuals/`, `content/`) and the `r2.dev` endpoint remain live during the transition soak so previously installed PWAs, native APKs, and in-flight feature branches continue operating without disruption. Client offline caches promote cached legacy `r2.dev` audio and Tajweed entries to canonical `media.wa-zaker.com` URLs using SHA-256 verification without re-downloading.

Before deleting any legacy prefix or disabling `r2.dev` on `azkar-audio`:

1. Confirm `https://media.wa-zaker.com` has been live in production (`wa-zaker.com`) and the active APK release for at least 30 days.
2. Verify edge analytics / R2 metrics show negligible legacy prefix / `r2.dev` requests for 7 consecutive days.
3. Confirm no open branch or staged catalog still references legacy paths (`git grep -E '^(dua|azkar|quran|learning|tafsir|tajweed|visuals|content)/'`).
