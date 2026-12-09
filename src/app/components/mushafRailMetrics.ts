/** Shared by rail layout, page fitting and docked settings. */
export const MUSHAF_RAIL_WIDTH = { regular: 152, compact: 136 } as const;
/** Outside the unchanged controls: room for a floating surface and its focus ring. */
export const MUSHAF_RAIL_MARGIN = 12;
/** Additional breathing room around unchanged floating tool faces. */
export const MUSHAF_FLOATING_RAIL_INSET = 4;
export const mushafRailSpace = (compact: boolean) =>
  (compact ? MUSHAF_RAIL_WIDTH.compact : MUSHAF_RAIL_WIDTH.regular) + MUSHAF_RAIL_MARGIN * 2;
