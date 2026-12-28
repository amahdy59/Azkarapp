import { defineConfig, loadEnv, type Plugin } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { readFileSync } from "node:fs";
import { AUDIO_MANIFEST_VERSION } from "./src/app/audio/audioManifest";
import { ignoreGeneratedWatchPath } from "./scripts/generated-watch-paths";
import { compactBuildManifest } from "./scripts/compact-build-manifest";
import { compactAudioLiterals } from "./scripts/compact-audio-literals";
import { compactLearningCatalogue } from "./scripts/compact-learning-catalogue";
import reminderManifest from "./src/app/content/homeReminderManifest.json";
import { learningAssetsPlugin } from "./scripts/learning-assets-plugin";
import { compactChunkStringsPlugin } from "./scripts/compact-chunk-strings";
import { compactUmrahReferences } from "./scripts/compact-umrah-references";
import { compactRecordingMetadata } from "./scripts/compact-recording-metadata";
import { compactDailyHadith } from "./scripts/compact-daily-hadith";
import { packShareArtworkPlugin } from "./scripts/pack-share-artwork";
import { packMasbahaArtworkPlugin } from "./scripts/pack-masbaha-artwork";
import { packWorshipRuntimePlugin } from "./scripts/pack-worship-runtime";

/**
 * The release this build is, stamped in at build time.
 *
 * The app fetches `release-notes.json` from the network while its own code comes
 * from the service-worker precache, so without this it could only ever compare
 * the deployed release against the last one a reader had dismissed — and a
 * reader still running last week's bundle was told "the app has been
 * updated" about a version they had not received. Knowing its own stamp lets
 * it tell "here is what you just got" from "here is what is waiting for you".
 */
function currentRelease(): string {
  /* Overridable so a test can build two genuinely different releases without
     editing `public/release-notes.json`. Proving the update path works needs a
     second build that the first can be upgraded *to*, and a test that mutates a
     tracked file leaves the repository dirty the moment it crashes. Unset in
     every real build, including CI. */
  const override = process.env.AZKAR_RELEASE_OVERRIDE;
  if (override) return override;

  try {
    const notes = JSON.parse(readFileSync("public/release-notes.json", "utf8")) as { release?: string };
    return typeof notes.release === "string" ? notes.release : "";
  } catch {
    return "";
  }
}

/**
 * Unwraps Tailwind's `color-mix` progressive-enhancement guards.
 *
 * Tailwind v4 emits every colour with an opacity modifier twice: a plain
 * fallback, then the same selector inside
 * `@supports (color: color-mix(in lab, red, red))` carrying the mixed value.
 * In this bundle that is 207 guards — 9.3 kB of pure wrapper syntax around
 * 19.9 kB of declarations, a fifth of the stylesheet spent on braces.
 *
 * Removing the wrapper changes nothing about which rule applies. A browser
 * that cannot parse `color-mix` drops that one declaration and keeps the
 * fallback emitted above it, which is exactly what the guard achieved; a
 * browser that can parse it applies the later rule, as it did inside the
 * guard. No support matrix has to be chosen for this to be safe — and that
 * matters, because the app's own hand-written CSS already uses `color-mix`
 * in eleven files, so the guards were protecting browsers that were never
 * going to render this app correctly anyway.
 *
 * Nested at-rules are preserved: the unwrapped rules stay inside whatever
 * media or supports block contained the guard, because the scan matches
 * braces rather than assuming top level.
 */
function unwrapColorMixGuards(): Plugin {
  const GUARD = /@supports\s*\(color:\s*color-mix\(in lab,\s*red,\s*red\)\)\s*\{/g;

  function unwrap(css: string) {
    let out = "";
    let index = 0;
    let removed = 0;
    GUARD.lastIndex = 0;

    for (let match = GUARD.exec(css); match; match = GUARD.exec(css)) {
      const bodyStart = match.index + match[0].length;
      let depth = 1;
      let cursor = bodyStart;
      for (; cursor < css.length && depth > 0; cursor++) {
        if (css[cursor] === "{") depth += 1;
        else if (css[cursor] === "}") depth -= 1;
      }
      // An unbalanced guard means the format changed under us; leave it alone.
      if (depth !== 0) continue;

      out += css.slice(index, match.index) + css.slice(bodyStart, cursor - 1);
      index = cursor;
      removed += 1;
      GUARD.lastIndex = index;
    }

    return { css: out + css.slice(index), removed };
  }

  return {
    name: "azkar:unwrap-color-mix-guards",
    apply: "build",
    generateBundle(_options, bundle) {
      for (const asset of Object.values(bundle)) {
        if (asset.type !== "asset" || !asset.fileName.endsWith(".css")) continue;
        const source = typeof asset.source === "string" ? asset.source : Buffer.from(asset.source).toString("utf8");
        const { css, removed } = unwrap(source);
        if (removed > 0) asset.source = css;
      }
    },
  };
}

/**
 * Chromium 91 (still shipped by some Android emulator images) does not
 * understand CSS Cascade Layers and ignores the rules inside @layer blocks.
 * Android builds flatten the wrappers while preserving their source order;
 * current browsers continue to receive the layered stylesheet unchanged.
 */
function flattenAndroidCascadeLayers(enabled: boolean): Plugin {
  return {
    name: "azkar:flatten-android-cascade-layers",
    apply: "build",
    generateBundle(_options, bundle) {
      if (!enabled) return;
      for (const asset of Object.values(bundle)) {
        if (asset.type !== "asset" || !asset.fileName.endsWith(".css")) continue;
        const source = typeof asset.source === "string" ? asset.source : Buffer.from(asset.source).toString("utf8");
        asset.source = flattenLayers(source);
      }
    },
  };
}

function stripCssTrailingSemicolons(): Plugin {
  return {
    name: "azkar:strip-css-trailing-semicolons",
    apply: "build",
    generateBundle(_options, bundle) {
      for (const asset of Object.values(bundle)) {
        if (asset.type !== "asset" || !asset.fileName.endsWith(".css")) continue;
        const source = typeof asset.source === "string" ? asset.source : Buffer.from(asset.source).toString("utf8");
        asset.source = source
          .replaceAll(";}", "}")
          .replace('@property --tw-duration{syntax:"*";inherits:false}', "")
          .replace('@property --tw-ease{syntax:"*";inherits:false}', "")
          .replace('@property --tw-backdrop-sepia{syntax:"*";inherits:false}', "")
          .replace('@property --tw-backdrop-saturate{syntax:"*";inherits:false}', "");
      }
    },
  };
}

function flattenLayers(css: string) {
  let output = "";
  let cursor = 0;
  while (cursor < css.length) {
    const layer = css.indexOf("@layer", cursor);
    if (layer < 0) {
      output += css.slice(cursor);
      break;
    }
    output += css.slice(cursor, layer);
    let headerEnd = layer + "@layer".length;
    let quote: string | undefined;
    let parentheses = 0;
    while (headerEnd < css.length) {
      const character = css[headerEnd]!;
      if (quote) {
        if (character === quote && css[headerEnd - 1] !== "\\") quote = undefined;
      } else if (character === '"' || character === "'") quote = character;
      else if (character === "(") parentheses += 1;
      else if (character === ")") parentheses -= 1;
      else if (parentheses === 0 && (character === "{" || character === ";")) break;
      headerEnd += 1;
    }
    if (headerEnd >= css.length) {
      output += css.slice(layer);
      break;
    }
    if (css[headerEnd] === ";") {
      cursor = headerEnd + 1;
      continue;
    }
    let depth = 1;
    let bodyEnd = headerEnd + 1;
    let bodyQuote: string | undefined;
    while (bodyEnd < css.length && depth > 0) {
      const character = css[bodyEnd]!;
      if (bodyQuote) {
        if (character === bodyQuote && css[bodyEnd - 1] !== "\\") bodyQuote = undefined;
      } else if (character === '"' || character === "'") bodyQuote = character;
      else if (character === "{") depth += 1;
      else if (character === "}") depth -= 1;
      bodyEnd += 1;
    }
    output += flattenLayers(css.slice(headerEnd + 1, bodyEnd - 1));
    cursor = bodyEnd;
  }
  return output;
}

/**
 * Injects the Content-Security-Policy into the built `index.html`.
 *
 * GitHub Pages cannot set response headers, so a meta tag is the only mechanism
 * available. It is injected at build time rather than written into
 * `index.html`, because the dev server serves that same file and Vite's React
 * Refresh preamble is an inline script: a static tag with `script-src 'self'`
 * would break `pnpm dev` for everyone while protecting nothing that runs there.
 *
 * `frame-ancestors` is deliberately absent. It is ignored when delivered in a
 * meta tag and only warns in the console, so it would cost noise for no
 * protection; clickjacking cover needs a real header and a host that can send
 * one.
 *
 * The hosts here are the ones the app actually contacts, verified against the
 * source rather than copied from the audit note: the QCF page fonts are
 * fetched and then injected as `@font-face`, so they need `connect-src` and
 * `font-src` both. Audio is added only when a base URL is configured — with no
 * recordings published there is no host to allow, and allowing one anyway would
 * be a permission granted for nothing.
 */
function contentSecurityPolicy(audioBaseUrl?: string, cloudflareApiUrl?: string, liveUpdateManifestUrl?: string) {
  const imageOrigin = "https://media.wa-zaker.com";
  const audioOrigin = audioBaseUrl ? new URL(audioBaseUrl).origin : undefined;
  const cloudflareApiOrigin = cloudflareApiUrl
    ? new URL(cloudflareApiUrl).origin
    : "https://azkarapp-api.amahdy59.workers.dev";
  const liveUpdateOrigin = liveUpdateManifestUrl ? new URL(liveUpdateManifestUrl).origin : undefined;
  const quranFonts = ["https://verses.quran.foundation", "https://quran.com"];
  const directives = [
    ["default-src", ["'self'"]],
    ["base-uri", ["'self'"]],
    ["object-src", ["'none'"]],
    ["form-action", ["'self'"]],
    ["script-src", ["'self'"]],
    // Tailwind 4 and the inline critical styles in index.html both need this.
    ["style-src", ["'self'", "'unsafe-inline'"]],
    // `blob:` covers the generated share card; `data:` the inlined icons.
    ["img-src", ["'self'", "data:", "blob:", imageOrigin]],
    ["font-src", ["'self'", "blob:", ...quranFonts]],
    [
      "connect-src",
      [
        "'self'",
        ...quranFonts,
        "https://*.supabase.co",
        cloudflareApiOrigin,
        new URL(reminderManifest.url).origin,
        "https://raw.githubusercontent.com",
        ...(liveUpdateOrigin ? [liveUpdateOrigin] : []),
        ...(audioOrigin ? [audioOrigin] : []),
      ],
    ],
    ["media-src", ["'self'", "blob:", ...(audioOrigin ? [audioOrigin] : [])]],
    ["worker-src", ["'self'"]],
    ["manifest-src", ["'self'"]],
  ] as const;

  const policy = directives.map(([name, values]) => `${name} ${values.join(" ")}`).join("; ");

  return {
    name: "azkar:content-security-policy",
    apply: "build" as const,
    transformIndexHtml() {
      return [
        {
          tag: "meta",
          attrs: { "http-equiv": "Content-Security-Policy", content: policy },
          injectTo: "head-prepend" as const,
        },
      ];
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const isGithubPages = mode === "github-pages";
  const isBrowserBuild = command === "build" && mode !== "android";
  const appBase = isGithubPages ? "/Azkarapp/" : "/";
  const envBaseUrl = loadEnv(mode, process.cwd(), "").VITE_AUDIO_BASE_URL;
  const cloudflareApiUrl = loadEnv(mode, process.cwd(), "").VITE_CLOUDFLARE_API_URL;
  const liveUpdateManifestUrl =
    loadEnv(mode, process.cwd(), "").VITE_NATIVE_LIVE_UPDATE_MANIFEST_URL ||
    "https://amahdy59.github.io/Azkarapp/live-updates/manifest.json";
  const audioBaseUrl = (envBaseUrl || "https://media.wa-zaker.com").replace(/\/+$/, "");
  const audioUrlPattern = audioBaseUrl
    ? new RegExp(`^${audioBaseUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/`)
    : undefined;

  return {
    base: appBase,
    define: {
      __ANDROID_BUILD__: JSON.stringify(mode === "android"),
      __APP_RELEASE__: JSON.stringify(currentRelease()),
      __APP_VERSION__: JSON.stringify(JSON.parse(readFileSync("package.json", "utf8")).version),
      __LEARNING_REVIEW__: JSON.stringify(
        command === "serve" || process.env.VITE_CLOUDFLARE_API_URL?.includes("/__browser-test-api") === true,
      ),
      __LEARNING_ASSET_BASE__: JSON.stringify(
        command === "serve" || process.env.VITE_CLOUDFLARE_API_URL?.includes("/__browser-test-api")
          ? "/__learning-assets__/"
          : "https://raw.githubusercontent.com/amahdy59/Azkarapp/main/docs/learning/assets/",
      ),
      __READER_ARTWORK_BASE__: JSON.stringify(
        command === "serve" || process.env.VITE_CLOUDFLARE_API_URL?.includes("/__browser-test-api")
          ? "/__learning-assets__/"
          : "https://media.wa-zaker.com/images/learning/",
      ),
      __TAFSIR_ASSET_BASE__: JSON.stringify(
        command === "serve" || process.env.VITE_CLOUDFLARE_API_URL?.includes("/__browser-test-api")
          ? "/__tafsir-assets__/"
          : "https://media.wa-zaker.com/data/tafsir/",
      ),
      __TAJWEED_ASSET_BASE__: JSON.stringify(
        command === "serve" || process.env.VITE_CLOUDFLARE_API_URL?.includes("/__browser-test-api")
          ? "/__tajweed-assets__/"
          : "https://media.wa-zaker.com/data/tajweed/",
      ),
      __TAJWEED_PAGES_ENABLED__: JSON.stringify(
        command === "serve" ||
          mode === "qf-source-review" ||
          process.env.VITE_CLOUDFLARE_API_URL?.includes("/__browser-test-api") ||
          process.env.VITE_TAJWEED_PAGES_ENABLED === "true",
      ),
      __TAJWEED_PAGE_BASE__: JSON.stringify(
        command === "serve" ||
          mode === "qf-source-review" ||
          process.env.VITE_CLOUDFLARE_API_URL?.includes("/__browser-test-api")
          ? "/__tajweed-pages__"
          : `${process.env.VITE_CLOUDFLARE_API_URL || "https://azkarapp-api.amahdy59.workers.dev"}/v1/mushaf-tajweed`,
      ),
      __TIMING_ASSET_BASE__: JSON.stringify(
        command === "serve" || process.env.VITE_CLOUDFLARE_API_URL?.includes("/__browser-test-api")
          ? "/__timing-assets__/"
          : "https://raw.githubusercontent.com/amahdy59/Azkarapp/main/docs/audio/timing-assets/",
      ),
    },
    plugins: [
      // Both plugins are load-bearing: the app is React, and Tailwind compiles
      // the entire design system. (This previously claimed Tailwind "is not
      // being actively used" — a leftover from the Figma Make scaffold that was
      // actively misleading. DEC-070 / F36.)
      react(),
      learningAssetsPlugin(),
      compactChunkStringsPlugin(),
      tailwindcss(),
      unwrapColorMixGuards(),
      flattenAndroidCascadeLayers(mode === "android"),
      stripCssTrailingSemicolons(),
      compactAudioLiterals(),
      compactLearningCatalogue(),
      compactUmrahReferences(),
      compactRecordingMetadata(),
      compactDailyHadith(),
      packShareArtworkPlugin(),
      packMasbahaArtworkPlugin(),
      packWorshipRuntimePlugin(),
      compactBuildManifest(),
      contentSecurityPolicy(audioBaseUrl, cloudflareApiUrl, liveUpdateManifestUrl),
      VitePWA({
        registerType: "prompt",
        includeAssets: ["**/*.svg"],
        manifest: {
          name: "wa-zaker",
          short_name: "wa-zaker",
          description:
            "A daily Islamic remembrance app for reading, counting, and tracking morning, evening, and before-sleep azkar.",
          theme_color: "#0a1228",
          background_color: "#0a1228",
          display: "standalone",
          id: appBase,
          start_url: appBase,
          scope: appBase,
          shortcuts: [
            {
              name: "Morning Azkar",
              short_name: "Morning",
              description: "Open the morning remembrance collection.",
              url: `${appBase}?category=morning`,
            },
            {
              name: "Evening Azkar",
              short_name: "Evening",
              description: "Open the evening remembrance collection.",
              url: `${appBase}?category=evening`,
            },
            {
              name: "Before Sleep Azkar",
              short_name: "Sleep",
              description: "Open the before-sleep remembrance collection.",
              url: `${appBase}?category=before_sleep`,
            },
          ],
          icons: [
            {
              src: "192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any maskable",
            },
          ],
        },
        workbox: {
          importScripts: ["notification-navigation.js"],
          globPatterns: [
            "**/*.{js,css,html,svg,png,webp,avif,woff2}",
            "**/release-history-*.bin",
            "**/home-reminder-readings-*.bin",
            "audio/reminders/prayer_{now,soon}_{ar,en}.mp3",
            "**/editorialData.runtime-*.bin",
            "**/worshipData.runtime-*.bin",
            "assets/cards/routine-{morning,evening}-*.webp",
            "assets/cards/routine-before_sleep-*.jpg",
            "data/mushaf/{42,49,75,76,207,603,604}.json",
          ],
          // Only real exclusions belong here. The rest of this list used to name
          // uncompressed masters, design sources and superseded imagery that no
          // code path referenced — keeping them out of the precache while still
          // deploying ~24 MB of them. Those files now live in design-sources/ or
          // are gone entirely (DEC-066 / F24), so naming them here would be dead
          // configuration. Do not re-add an asset here to hide its weight; take
          // it out of public/ instead.
          globIgnores: [
            // FridayModeScreen is excluded because it is the heaviest optional
            // route and is only relevant one day a week.
            "**/FridayModeScreen-*.js",
            // The following are low-traffic screens that are never on the
            // critical path. They are served by runtime caching (StaleWhileRevalidate)
            // after first visit, so pulling them into every install payload is
            // wasteful — especially on first-time visitors who may never open them.
            "**/MarketingLanding-*.js",
            "**/AudioContentReviewScreen-*.js",
            "**/QiblaScreen-*.js",
          ],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/media\.wa-zaker\.com\/images\/surah\/[a-z-]+-768\.webp$/,
              handler: "CacheFirst" as const,
              method: "GET" as const,
              options: {
                cacheName: "azkar-surah-art-v1",
                cacheableResponse: { statuses: [0, 200] },
                expiration: { maxEntries: 3, maxAgeSeconds: 365 * 24 * 60 * 60 },
              },
            },
            {
              // The loader owns checksum-verified offline storage. Do not let
              // the broad R2/audio rule cache an unverified response first.
              urlPattern: new RegExp(`^${reminderManifest.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`),
              handler: "NetworkOnly" as const,
              method: "GET" as const,
            },
            {
              urlPattern:
                /(?:\/data\/listening-timings\/(?:(?:listening|quran)-[a-f0-9]{64}-[a-f0-9]{64}\.json|owner-[a-f0-9]{64}\.bin)|(?:\/__timing-assets__\/|\/docs\/audio\/timing-assets\/)[a-f0-9]{64}\.bin)$/,
              handler: "CacheFirst" as const,
              method: "GET" as const,
              options: {
                cacheName: "azkar-listening-timings-v1",
                cacheableResponse: { statuses: [200] },
                expiration: { maxEntries: 800, maxAgeSeconds: 365 * 24 * 60 * 60 },
              },
            },
            // The Mushaf page data now ships with the app, so no api.quran.com
            // route is needed. The QCF page fonts are stored explicitly by
            // src/app/content/qcfMushaf.ts in `azkar-qcf-fonts-v1`, which works
            // before the service worker has ever activated.
            {
              urlPattern: /\/data\/mushaf\/\d+\.json(\?.*)?$/,
              handler: "CacheFirst" as const,
              method: "GET" as const,
              options: {
                cacheName: "azkar-mushaf-v3",
                expiration: { maxEntries: 604, maxAgeSeconds: 365 * 24 * 60 * 60 },
              },
            },
            {
              urlPattern: /\/assets\/.*\.(?:js|css)$/,
              handler: "StaleWhileRevalidate" as const,
              method: "GET" as const,
              options: {
                cacheName: "azkar-routes-v1",
                expiration: { maxEntries: 80, maxAgeSeconds: 30 * 24 * 60 * 60 },
              },
            },
            ...(audioUrlPattern
              ? [
                  {
                    urlPattern: audioUrlPattern,
                    handler: "CacheFirst" as const,
                    method: "GET" as const,
                    options: {
                      cacheName: `azkar-audio-v${AUDIO_MANIFEST_VERSION}`,
                      rangeRequests: true,
                      // Only explicit verified downloads enter this cache.
                      cacheableResponse: { statuses: [418] },
                    },
                  },
                ]
              : []),
          ],
        },
      }),
    ],
    server: {
      watch: { ignored: ignoreGeneratedWatchPath(path.resolve(__dirname)) },
    },
    resolve: {
      alias: {
        ...(process.env.VITE_CLOUDFLARE_API_URL?.includes("/__browser-test-api")
          ? { "./qfTajweedManifestKey.json": path.resolve("e2e/fixtures/tajweed-manifest-test-public.json") }
          : {}),
        "@azkar/native-services": path.resolve(
          isBrowserBuild ? "src/app/hooks/useNativeServices.browser.ts" : "src/app/hooks/useNativeServices.ts",
        ),
        "@azkar/audio-store": path.resolve(
          isBrowserBuild ? "src/app/native/audioStore.browser.ts" : "src/app/native/audioStore.ts",
        ),
        "@azkar/native-audio": path.resolve(
          isBrowserBuild ? "src/app/native/nativeAudio.browser.tsx" : "src/app/native/NativeAudioProvider.tsx",
        ),
        "@capacitor/local-notifications": path.resolve(
          mode === "android"
            ? "node_modules/@capacitor/local-notifications"
            : "src/app/native/localNotifications.browser.ts",
        ),
        "@": path.resolve(__dirname, "./src"),
        "@azkar/native-system-bars": path.resolve(
          isBrowserBuild ? "src/app/native/systemBars.browser.ts" : "src/app/native/systemBars.ts",
        ),
        "@azkar/native-counter": path.resolve(
          isBrowserBuild ? "src/app/hooks/useNativeCounter.browser.ts" : "src/app/hooks/useNativeCounter.ts",
        ),
        "@azkar/native-mushaf-download": path.resolve(
          isGithubPages ? "src/app/content/nativeMushafDownload.browser.ts" : "src/app/content/nativeMushafDownload.ts",
        ),
        [path.resolve("src/app/share/nativeSharing.ts")]: path.resolve(
          isGithubPages ? "src/app/share/nativeSharing.browser.ts" : "src/app/share/nativeSharing.ts",
        ),
        "@azkar/native-reminders": path.resolve(
          isGithubPages
            ? "src/app/hooks/nativeReminderScheduling.browser.ts"
            : "src/app/hooks/nativeReminderScheduling.ts",
        ),
        [path.resolve("src/app/hooks/useNativeServices.ts")]: path.resolve(
          isBrowserBuild ? "src/app/hooks/useNativeServices.browser.ts" : "src/app/hooks/useNativeServices.ts",
        ),
        [path.resolve("src/app/native/platform.ts")]: path.resolve(
          isBrowserBuild ? "src/app/native/platform.browser.ts" : "src/app/native/platform.ts",
        ),
        [path.resolve("src/app/native/reminders.ts")]: path.resolve(
          isBrowserBuild ? "src/app/native/reminders.browser.ts" : "src/app/native/reminders.ts",
        ),
        [path.resolve("src/app/native/capacitorPlatform.ts")]: path.resolve(
          isBrowserBuild ? "src/app/native/capacitorPlatform.browser.ts" : "src/app/native/capacitorPlatform.ts",
        ),
        [path.resolve("src/app/native/haptics.ts")]: path.resolve(
          isBrowserBuild ? "src/app/native/haptics.browser.ts" : "src/app/native/haptics.ts",
        ),
      },
    },
    // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
    assetsInclude: ["**/*.svg", "**/*.csv"],
    build: {
      manifest: true,
      // Vite's supported production minifier recovers headroom without
      // changing source content, public property names or bundle ceilings.
      minify: "terser",
      terserOptions: { maxWorkers: 2, ecma: 2020, compress: { passes: 3 }, format: { wrap_func_args: false } },
      modulePreload: {
        // Vite's default preloads every async chunk it can see from the
        // entry, including ones only ever reached through `loadAudioModule()`
        // — a deliberately deferred, on-demand load (see src/app/audio/lazyAudio.ts).
        // Left alone, the browser fetches its ~480KB before a reader has
        // asked for audio at all, defeating the point of deferring it.
        resolveDependencies: (filename, deps, context) =>
          // The explicitly requested audio owner can discover its JavaScript
          // imports through the module loader. Avoid duplicating that large
          // optional dependency graph in every caller's preload table; keep
          // stylesheet preloads so the first player paint remains styled.
          // Lazy modules discover their static JavaScript imports through the
          // native module loader. Preserve CSS preloads and HTML entry hints;
          // duplicating JS URL graphs in every lazy caller costs installation
          // bytes without changing which modules the browser executes.
          context.hostType === "js" || /\/audio-[^/]+\.js$/.test(filename)
            ? deps.filter((dep) => dep.endsWith(".css") && !/\/index-[^/]+\.css$/.test(dep))
            : deps.filter((dep) => !dep.includes("/audio-")),
      },
      rollupOptions: {
        output: {
          // A function, not the `{ name: [files] }` shorthand: that form
          // forces every dependency those files pull in — including ones
          // shared with unrelated code, like React/Radix internals — into
          // the named chunk too, which then makes other, otherwise-unrelated
          // chunks import from it just to reach that shared code. Naming
          // only the two audio entry points here lets Rollup's own
          // shared-chunk logic place their exclusive dependencies (the
          // manifest, the reducer) alongside them and keep genuinely shared
          // code out.
          // Keep diagnostic names for the deferred application/audio contracts.
          // Other lazy chunk URLs are opaque; short hashed names avoid repeating
          // long component names across imports, preload lists and the offline manifest.
          chunkFileNames: (chunk) =>
            /^(App$|HomeScreen$|baqarah$|audio(?:-|$)|FridayModeScreen$|MarketingLanding$|AudioContentReviewScreen$|QiblaScreen$)/.test(
              chunk.name,
            )
              ? "assets/[name]-[hash].js"
              : "assets/[hash].js",
          // Generated font and lazy stylesheet names repeat in CSS, preload graphs and manifests.
          // Public font paths and the offline-excluded route names above remain stable.
          // Retain the main index role used by the measured stylesheet budget.
          assetFileNames: (asset) => {
            const name = asset.names[0] ?? "";
            return /\.(css|woff2)$/.test(name) && !["index.css", "style.css"].includes(name)
              ? "assets/[hash][extname]"
              : "assets/[name]-[hash][extname]";
          },
          manualChunks(id) {
            // The helper is shared by startup and deferred imports. Folding it
            // into audio makes every entry import the entire audio subsystem.
            if (id.includes("vite/preload-helper")) return "preload-helper";
            // Platform detection is shared with startup. Do not let the lazy
            // audio owner's manual chunk absorb it and pull audio into Home.
            if (id.endsWith("/src/app/native/platform.ts") || id.includes("node_modules/@capacitor/core/"))
              return "native-bridge";
            if (id.includes("node_modules/react-dom") || id.includes("node_modules/react/")) return "vendor";
            /*
             * The corpus is its own chunk because several lazy reading
             * surfaces and the audio planner need it.
             *
             * Unnamed, Rollup folded `content/azkar.ts` into the `audio`
             * chunk below. Naming it here prevents the audio manifest and
             * player from leaking into unrelated routes. Startup validation
             * uses the small, contract-tested azkarIds index instead, so the
             * corpus itself also remains outside the entry graph until the
             * lazy application shell requests a reading surface.
             */
            if (id.endsWith("/src/app/content/azkarCore.ts")) return "content";
            // Surah metadata serves Home/reading as well as the lazy virtual
            // audio queue. Keep Rollup from absorbing that shared index into
            // the audio owner and making Home fetch the entire audio graph.
            if (id.endsWith("/src/app/content/surahInfo.ts")) return "surah-info";
            if (id.endsWith("/src/app/content/mediaOrigin.ts")) return "media-origin";
            if (id.endsWith("/src/app/content/baqarahMetadata.ts")) return "baqarah-metadata";
            if (id.endsWith("/src/app/content/baqarahSurah.ts")) return "baqarah";
            if (id.endsWith("/src/app/content/readerWordDefinitions.en.json")) return "reader-definitions";
            if (id.endsWith("/src/app/learning/weeklyStories.review.json")) return "weekly-stories";
            if (id.includes("node_modules/motion")) return "motion";
            if (id.endsWith("/src/app/audio/audioAssetsCore.ts")) return "audio-core";
            if (id.endsWith("/src/app/audio/audioAssetsDuas.ts")) return "audio-duas";
            if (id.endsWith("/src/app/audio/AudioProvider.tsx") || id.endsWith("/src/app/audio/buildPlaybackPlan.ts")) {
              return "audio";
            }
          },
        },
      },
    },
  };
});
