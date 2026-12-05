/** Export pixels, shared by both canvas renderers. All layout spacing uses an 8px grid. */
export const SHARE_CARD = {
  unit: 8,
  width: 1080,
  inset: 104,
  textWidth: 872,
  panelWidth: 936,
  gap: 32,
  sectionGap: 40,
  sectionLabelHeight: 64,
  footerHeight: 256,
  footerPadding: 24,
  footerGap: 32,
  footerClearance: 64,
  qrModule: 5,
  qrQuietModules: 4,
} as const;

export function shareFooterBox(anchor: number) {
  return {
    x: SHARE_CARD.inset,
    y: anchor + 24 - SHARE_CARD.footerHeight,
    width: SHARE_CARD.textWidth,
    height: SHARE_CARD.footerHeight,
  };
}

export function shareFooterAnchor(format: "story" | "square" | "portrait" | "tall", height: number) {
  return Math.floor((height - (format === "story" ? 224 : format === "tall" ? 112 : 80)) / 8) * 8;
}

export function shareHeaderBox(format: "story" | "square" | "portrait" | "tall") {
  const brandTop = format === "story" ? 232 : format === "tall" ? 64 : 24;
  return { brandTop, titleTop: brandTop + 104 };
}

/** Isolates complete references/ranges and Latin runs without reversing or editing source payloads. */
export function isolateShareReference(text: string): string {
  return text.replace(
    /(?:https?:\/\/|www\.)[^\s]+|[A-Za-z][A-Za-z\d .'-]*|[0-9٠-٩۰-۹]+(?:[/:٫٬.\u2013\u2212-][0-9٠-٩۰-۹]+)*/gu,
    "\u2066$&\u2069",
  );
}
