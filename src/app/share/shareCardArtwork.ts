import { defaultShareDesign, type ShareAppearance, type ShareDesign, type ShareFormat } from "./shareLayout";
import { shareFooterBox, shareLandscapeHeight } from "./shareCardLayout";
import { RESERVED_SHARE_ARTWORK } from "./shareCardReservedArtwork";
import { drawPolishedFrame } from "./shareCardOrnaments";

import ivoryGeometricCorner from "../../assets/share-card/ivory/svg/geometric-corner.svg?raw";
import ivoryPointedArchFrame from "../../assets/share-card/ivory/svg/pointed-arch-frame.svg?raw";
import ivoryMinimalDivider from "../../assets/share-card/ivory/svg/minimal-divider.svg?raw";
import ivoryRosette from "../../assets/share-card/ivory/svg/rosette.svg?raw";
import ivoryLayeredHills from "../../assets/share-card/ivory/svg/layered-hills.svg?raw";
import ivoryMosqueSilhouette from "../../assets/share-card/ivory/svg/mosque-silhouette.svg?raw";
import ivorySunGlow from "../../assets/share-card/ivory/svg/sun-glow.svg?raw";

import emeraldGeometricCorner from "../../assets/share-card/emerald/svg/geometric-corner.svg?raw";
import emeraldPointedArchFrame from "../../assets/share-card/emerald/svg/pointed-arch-frame.svg?raw";
import emeraldMinimalDivider from "../../assets/share-card/emerald/svg/minimal-divider.svg?raw";
import emeraldRosette from "../../assets/share-card/emerald/svg/rosette.svg?raw";
import emeraldLayeredHills from "../../assets/share-card/emerald/svg/layered-hills.svg?raw";
import emeraldMosqueSilhouette from "../../assets/share-card/emerald/svg/mosque-silhouette.svg?raw";

import midnightGeometricCorner from "../../assets/share-card/midnight/svg/geometric-corner.svg?raw";
import midnightPointedArchFrame from "../../assets/share-card/midnight/svg/pointed-arch-frame.svg?raw";
import midnightMinimalDivider from "../../assets/share-card/midnight/svg/minimal-divider.svg?raw";
import midnightRosette from "../../assets/share-card/midnight/svg/rosette.svg?raw";
import midnightLayeredHills from "../../assets/share-card/midnight/svg/layered-hills.svg?raw";
import midnightMosqueSilhouette from "../../assets/share-card/midnight/svg/mosque-silhouette.svg?raw";
import midnightSunGlow from "../../assets/share-card/midnight/svg/sun-glow.svg?raw";
import midnightStarfield from "../../assets/share-card/midnight/svg/starfield.svg?raw";

export interface ShareCardArtwork {
  readonly crescentStar: CanvasImageSource | null;
  readonly geometricCorner: CanvasImageSource | null;
  readonly pointedArchFrame: CanvasImageSource | null;
  readonly ornamentalContentFrame: CanvasImageSource | null;
  readonly ornamentalDivider: CanvasImageSource | null;
  readonly minimalDivider: CanvasImageSource | null;
  readonly rosette: CanvasImageSource | null;
  readonly layeredHills: CanvasImageSource | null;
  readonly mosqueSilhouette: CanvasImageSource | null;
  readonly sunGlow: CanvasImageSource | null;
  readonly starfield: CanvasImageSource | null;
  readonly botanicalSprig: CanvasImageSource | null;
}

export type SvgDataUrlLoader = (dataUrl: string) => Promise<CanvasImageSource | null>;

type ThemeSvgSources = Record<keyof ShareCardArtwork, string | null>;
type ActiveThemeSvgSources = Omit<
  ThemeSvgSources,
  "crescentStar" | "ornamentalContentFrame" | "ornamentalDivider" | "botanicalSprig"
>;

const THEME_SVG_SOURCES: Record<ShareAppearance, ActiveThemeSvgSources> = {
  ivory: {
    geometricCorner: ivoryGeometricCorner,
    pointedArchFrame: ivoryPointedArchFrame,
    minimalDivider: ivoryMinimalDivider,
    rosette: ivoryRosette,
    layeredHills: ivoryLayeredHills,
    mosqueSilhouette: ivoryMosqueSilhouette,
    sunGlow: ivorySunGlow,
    starfield: null,
  },
  emerald: {
    geometricCorner: emeraldGeometricCorner,
    pointedArchFrame: emeraldPointedArchFrame,
    minimalDivider: emeraldMinimalDivider,
    rosette: emeraldRosette,
    layeredHills: emeraldLayeredHills,
    mosqueSilhouette: emeraldMosqueSilhouette,
    sunGlow: null,
    starfield: null,
  },
  midnight: {
    geometricCorner: midnightGeometricCorner,
    pointedArchFrame: midnightPointedArchFrame,
    minimalDivider: midnightMinimalDivider,
    rosette: midnightRosette,
    layeredHills: midnightLayeredHills,
    mosqueSilhouette: midnightMosqueSilhouette,
    sunGlow: midnightSunGlow,
    starfield: midnightStarfield,
  },
};

const artworkCache = new Map<ShareAppearance, Promise<ShareCardArtwork>>();
let packedSources: Promise<Record<ShareAppearance, ActiveThemeSvgSources>> | undefined;

function loadPackedSources() {
  return (packedSources ??= import("./shareArtworkPack")
    .then(async ({ default: encoded }) => {
      const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      return new Response(stream).json() as Promise<Record<ShareAppearance, ActiveThemeSvgSources>>;
    })
    .catch((error) => {
      packedSources = undefined;
      throw error;
    }));
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function isJsdomEnvironment(): boolean {
  return typeof navigator !== "undefined" && /\bjsdom\b/i.test(navigator.userAgent);
}

function bakeImageToCanvas(img: HTMLImageElement): CanvasImageSource {
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (typeof document === "undefined" || !width || !height) return img;
  try {
    const surface = document.createElement("canvas");
    surface.width = width;
    surface.height = height;
    const ctx = surface.getContext("2d");
    if (!ctx) return img;
    ctx.drawImage(img, 0, 0, width, height);
    return surface;
  } catch {
    return img;
  }
}

function loadSvgDataUrlInBrowser(dataUrl: string): Promise<CanvasImageSource | null> {
  if (typeof Image === "undefined" || isJsdomEnvironment()) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (result: CanvasImageSource | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      resolve(result);
    };
    const timer = setTimeout(() => finish(null), 2500);
    img.onload = () => finish(bakeImageToCanvas(img));
    img.onerror = () => finish(null);
    img.decoding = "async";
    img.src = dataUrl;
  });
}

async function resolveArtworkForTheme(
  appearance: ShareAppearance,
  loader: SvgDataUrlLoader,
): Promise<ShareCardArtwork> {
  // Build-time branching removes raw SVG literals from production chunks.
  // Existing asynchronous export preparation owns decompression and decoding.
  const sources = import.meta.env.PROD
    ? await loadPackedSources()
        .then((themes) => themes[appearance])
        .catch(() => ({}) as ActiveThemeSvgSources)
    : THEME_SVG_SOURCES[appearance];
  const entries = await Promise.all(
    (Object.keys(sources) as Array<keyof ActiveThemeSvgSources>).map(async (key) => {
      const raw = sources[key];
      if (!raw) return [key, null] as const;
      try {
        const decoded = await loader(svgToDataUrl(raw));
        return [key, decoded] as const;
      } catch {
        return [key, null] as const;
      }
    }),
  );
  return {
    crescentStar: null,
    geometricCorner: null,
    pointedArchFrame: null,
    ornamentalContentFrame: null,
    ornamentalDivider: null,
    minimalDivider: null,
    rosette: null,
    layeredHills: null,
    mosqueSilhouette: null,
    sunGlow: null,
    starfield: null,
    botanicalSprig: null,
    ...Object.fromEntries(entries),
  } as unknown as ShareCardArtwork;
}

export function getShareArtworkSources(appearance: ShareAppearance): Readonly<ThemeSvgSources> {
  // Source inspection retains the full kit; production renderers import only
  // the used fields above, so reserved SVGs can be removed from the bundle.
  return { ...THEME_SVG_SOURCES[appearance], ...RESERVED_SHARE_ARTWORK[appearance] };
}

export function loadShareCardArtwork(
  appearance: ShareAppearance,
  loader?: SvgDataUrlLoader,
): Promise<ShareCardArtwork> {
  if (loader) {
    return resolveArtworkForTheme(appearance, loader);
  }
  const existing = artworkCache.get(appearance);
  if (existing) return existing;
  const pending = resolveArtworkForTheme(appearance, loadSvgDataUrlInBrowser).then((artwork) => {
    // Optional decoration failure keeps the text export usable and retryable.
    if (Object.values(artwork).every((image) => image === null)) artworkCache.delete(appearance);
    return artwork;
  });
  artworkCache.set(appearance, pending);
  return pending;
}

export interface ShareCardThemePalette {
  readonly background: string;
  readonly surface: string;
  readonly text: string;
  readonly accent: string;
  readonly secondary: string;
  readonly border: string;
  readonly divider: string;
}

/** Paint edge-to-edge card background, quiet corner ornaments, and perimeter framing outside text bounds. */
export function drawShareCardBackdrop(
  ctx: CanvasRenderingContext2D,
  options: {
    width: number;
    height: number;
    format: ShareFormat;
    appearance: ShareAppearance;
    design?: ShareDesign;
    palette: ShareCardThemePalette;
    single: boolean;
    topBoundary: number;
    footerTop: number;
    artwork?: ShareCardArtwork | null;
    /** Bottom of the reading ink; when set, the mosque landscape is painted as the lowest artwork layer. */
    landscapeContentBottom?: number;
    hasPageNumber?: boolean;
  },
): void {
  const {
    width,
    height,
    format,
    appearance,
    palette,
    single,
    footerTop,
    artwork,
    landscapeContentBottom,
    hasPageNumber,
  } = options;
  const design = options.design ?? defaultShareDesign(appearance);
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, width, height);

  const wash = typeof ctx.createLinearGradient === "function" ? ctx.createLinearGradient(0, 0, width, height) : null;
  if (wash && typeof wash.addColorStop === "function") {
    wash.addColorStop(0, palette.background);
    wash.addColorStop(0.55, palette.surface);
    wash.addColorStop(1, palette.background);
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  if (single && landscapeContentBottom !== undefined && design === "editorial") {
    drawShareCardLowerLandscape(ctx, {
      width,
      contentBottom: landscapeContentBottom,
      footerTop,
      format,
      appearance,
      palette,
      artwork,
      clipX: 30,
      hasPageNumber,
    });
  }
  drawPolishedFrame(ctx, { width, height, format, appearance, design });
}

function imageSourceSize(
  source: CanvasImageSource,
  fallbackWidth: number,
  fallbackHeight: number,
): { width: number; height: number } {
  const candidate = source as {
    naturalWidth?: unknown;
    naturalHeight?: unknown;
    width?: unknown;
    height?: unknown;
  };
  const width =
    typeof candidate.naturalWidth === "number" && candidate.naturalWidth > 0
      ? candidate.naturalWidth
      : typeof candidate.width === "number" && candidate.width > 0
        ? candidate.width
        : fallbackWidth;
  const height =
    typeof candidate.naturalHeight === "number" && candidate.naturalHeight > 0
      ? candidate.naturalHeight
      : typeof candidate.height === "number" && candidate.height > 0
        ? candidate.height
        : fallbackHeight;
  return { width, height };
}

/** Paint subdued hill/mosque scenery strictly below reading ink and clear of the footer band. */
export function drawShareCardLowerLandscape(
  ctx: CanvasRenderingContext2D,
  options: {
    width: number;
    contentBottom: number;
    footerTop: number;
    format: ShareFormat;
    appearance: ShareAppearance;
    palette: Pick<ShareCardThemePalette, "background">;
    artwork?: ShareCardArtwork | null;
    /** Horizontal inset to clip the scene to, so it stays inside the frame. */
    clipX?: number;
    hasPageNumber?: boolean;
  },
): void {
  const { width, contentBottom, footerTop, format, appearance, palette, artwork, clipX, hasPageNumber } = options;
  if (!artwork || typeof ctx.drawImage !== "function") return;
  // Sit clear of both the Play Store QR block (top = footerTop + 24 - size) and the divider above footer.
  const landscapeBottom = shareFooterBox(footerTop).y - (hasPageNumber ? 56 : 32);
  const landscapeHeight = shareLandscapeHeight(format);
  const landscapeTop = landscapeBottom - landscapeHeight;
  if (landscapeTop < contentBottom + 24) return;
  const maxWidth = clipX !== undefined ? Math.max(0, width - clipX * 2) : width;

  ctx.save();
  if (clipX !== undefined && typeof ctx.clip === "function" && typeof ctx.rect === "function") {
    ctx.beginPath();
    ctx.rect(
      clipX,
      landscapeTop - landscapeHeight,
      width - clipX * 2,
      landscapeBottom - landscapeTop + landscapeHeight + 2,
    );
    ctx.clip();
  }
  if (artwork.sunGlow && appearance !== "emerald") {
    ctx.globalAlpha = appearance === "midnight" ? 0.36 : 0.3;
    const glowSource = imageSourceSize(artwork.sunGlow, width, 350);
    const glowHeight = Math.round(landscapeHeight * 1.15);
    const glowWidth = Math.min(maxWidth, Math.round(glowHeight * (glowSource.width / glowSource.height)));
    const glowX = Math.round((width - glowWidth) / 2);
    ctx.drawImage(
      artwork.sunGlow,
      glowX,
      landscapeBottom - glowHeight + Math.round(glowHeight * 0.14),
      glowWidth,
      glowHeight,
    );
  }
  if (artwork.mosqueSilhouette) {
    // Preserve natural architectural proportions instead of stretching horizontally across the card width.
    ctx.globalAlpha = appearance === "ivory" ? 0.3 : 0.44;
    const mosqueSource = imageSourceSize(artwork.mosqueSilhouette, width, 320);
    const mosqueHeight = landscapeHeight - 8;
    const mosqueWidth = Math.min(maxWidth, Math.round(mosqueHeight * (mosqueSource.width / mosqueSource.height)));
    const mosqueX = Math.round((width - mosqueWidth) / 2);
    ctx.drawImage(artwork.mosqueSilhouette, mosqueX, landscapeBottom - mosqueHeight, mosqueWidth, mosqueHeight);
  }
  if (artwork.layeredHills) {
    ctx.globalAlpha = appearance === "ivory" ? 0.28 : 0.44;
    const hillsHeight = Math.round(landscapeHeight * 0.58);
    ctx.drawImage(artwork.layeredHills, 0, landscapeBottom - hillsHeight, width, hillsHeight);
  }
  const fadeTop = Math.max(landscapeTop, landscapeBottom - 44);
  const fade =
    typeof ctx.createLinearGradient === "function" ? ctx.createLinearGradient(0, fadeTop, 0, landscapeBottom) : null;
  if (fade && typeof fade.addColorStop === "function") {
    fade.addColorStop(0, `${palette.background}00`);
    fade.addColorStop(1, palette.background);
    ctx.globalAlpha = 1;
    ctx.fillStyle = fade;
    ctx.fillRect(0, fadeTop, width, landscapeBottom - fadeTop + 2);
  }
  ctx.restore();
}

/** Paint section or footer separation using the kit minimal diamond rule on single cards. */
export function drawShareSectionDivider(
  ctx: CanvasRenderingContext2D,
  options: {
    xLeft: number;
    xRight: number;
    y: number;
    palette: Pick<ShareCardThemePalette, "border" | "divider" | "accent">;
    single: boolean;
    artwork?: ShareCardArtwork | null;
  },
): void {
  const { xLeft, xRight, y, palette, single, artwork } = options;
  if (single && artwork?.minimalDivider && typeof ctx.drawImage === "function") {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.drawImage(artwork.minimalDivider, xLeft, y - 12, xRight - xLeft, 24);
    ctx.restore();
    return;
  }
  ctx.beginPath();
  ctx.strokeStyle = single ? palette.divider : palette.border;
  ctx.lineWidth = 1;
  ctx.moveTo(xLeft, y);
  ctx.lineTo(xRight, y);
  ctx.stroke();
}
