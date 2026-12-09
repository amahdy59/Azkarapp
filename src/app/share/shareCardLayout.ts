/** Export pixels, shared by both canvas renderers. All layout spacing uses an 8px grid. */
export const SHARE_CARD = {
  unit: 8,
  width: 1080,
  inset: 104,
  textWidth: 872,
  translationWidth: 720,
  panelWidth: 936,
  gap: 32,
  sectionGap: 40,
  sectionLabelHeight: 64,
  footerHeight: 216,
  compactFooterHeight: 192,
  footerPadding: 24,
  footerGap: 32,
  footerClearance: 64,
  qrModule: 4,
  qrQuietModules: 4,
} as const;

export function shareFooterBox(anchor: number, compact = false) {
  const height = compact ? SHARE_CARD.compactFooterHeight : SHARE_CARD.footerHeight;
  return {
    x: SHARE_CARD.inset,
    y: anchor + 24 - height,
    width: SHARE_CARD.textWidth,
    height,
  };
}

export function shareFooterAnchor(format: "story" | "square" | "portrait" | "tall", height: number) {
  return Math.floor((height - (format === "story" ? 224 : format === "tall" ? 112 : 80)) / 8) * 8;
}

export function shareHeaderBox(format: "story" | "square" | "portrait" | "tall") {
  if (format === "square") return { brandTop: 24, titleTop: 128, brandScale: 1.12 };
  const brandTop = format === "story" ? 200 : format === "tall" ? 64 : 40;
  return { brandTop, titleTop: brandTop + 144, brandScale: 1.75 };
}

export function shareLandscapeHeight(format: "story" | "square" | "portrait" | "tall"): number {
  return format === "story" ? 216 : 160;
}

export const SHARE_PALETTES = {
  ivory: {
    background: "#F7F3EA",
    surface: "#FFFDF8",
    text: "#24372F",
    accent: "#835F26",
    secondary: "#42534A",
    border: "#D8CEBA",
    pillSurface: "#EFE7D6",
    divider: "#BCA57D",
  },
  emerald: {
    background: "#102D2A",
    surface: "#153834",
    text: "#F8F4E9",
    accent: "#E3C47E",
    secondary: "#D4E1D7",
    border: "#4B766B",
    pillSurface: "#1B4640",
    divider: "#77A18C",
  },
  midnight: {
    background: "#0B182A",
    surface: "#122338",
    text: "#F8F4E9",
    accent: "#E3C47E",
    secondary: "#C8D3DF",
    border: "#36506A",
    pillSurface: "#162A44",
    divider: "#759FA0",
  },
} as const;

/** Avoid hanging share generation indefinitely if a font request stalls offline. */
export async function waitForShareFonts(requests: Promise<unknown>[], timeoutMs = 2500): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      Promise.allSettled(requests),
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/** Isolates complete references/ranges and Latin runs without reversing or editing source payloads. */
export function isolateShareReference(text: string): string {
  return text.replace(
    /(?:https?:\/\/|www\.)[^\s]+|[A-Za-z][A-Za-z\d .'-]*|[0-9٠-٩۰-۹]+(?:[/:٫٬.\u2013\u2212-][0-9٠-٩۰-۹]+)*/gu,
    "\u2066$&\u2069",
  );
}
