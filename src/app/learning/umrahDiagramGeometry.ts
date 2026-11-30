export type UmrahDiagramKind = "tawaf-landmarks" | "sai-route";
type Shape = { tag: "path" | "circle" | "text" | "rect"; attributes: Record<string, string | number>; text?: string };
export interface UmrahDiagramDrawing {
  viewBox: string;
  shapes: Shape[];
}

/** Each callout terminates on the source feature; badges never cover it. */
export const UMRAH_LANDMARK_CALLOUTS = [
  { key: 1, badge: [236, 48], target: [234, 80] },
  { key: 2, badge: [159, 43], target: [200, 70] },
  { key: 3, badge: [301, 73], target: [268, 100] },
  { key: 4, badge: [94, 194], target: [132, 185] },
  { key: 5, badge: [350, 139], target: [309, 141] },
  { key: 6, badge: [287, 186], target: [243, 172] },
  { key: 7, badge: [251, 235], target: [220, 203] },
  { key: 8, badge: [355, 269], target: [333, 246] },
  { key: 9, badge: [128, 245], target: [158, 199] },
  { key: 10, badge: [193, 265], target: [200, 218] },
] as const;

/** Source PDF p7. Fixed physical directions; UI direction never mirrors these diagrams. */
export function umrahDiagramDrawing(kind: UmrahDiagramKind): UmrahDiagramDrawing {
  if (kind === "sai-route") {
    return {
      viewBox: "0 0 400 330",
      shapes: [
        { tag: "rect", attributes: { x: 145, y: 15, width: 110, height: 292, rx: 12, class: "diagram-middle" } },
        ...[145, 255].map((x): Shape => ({
          tag: "path",
          attributes: { d: `M${x} 0V330`, class: "diagram-marker", "data-marker-x": x },
        })),
        ...Array.from({ length: 7 }, (_, index): Shape[] => {
          const y = 35 + index * 42,
            forward = index % 2 === 0;
          return [
            {
              tag: "path",
              attributes: {
                d: `M${forward ? 55 : 345} ${y}H${forward ? 345 : 55}`,
                class: "diagram-route",
                "data-passage": index + 1,
                "data-arrow": "true",
              },
            },
            { tag: "circle", attributes: { cx: 200, cy: y, r: 17, class: "diagram-key" } },
            {
              tag: "text",
              attributes: { x: 200, y: y + 7, "text-anchor": "middle", class: "diagram-key-number" },
              text: String(index + 1),
            },
          ];
        }).flat(),
      ],
    };
  }
  return {
    viewBox: "0 0 400 320",
    shapes: [
      {
        tag: "path",
        attributes: {
          d: "M220 282C330 280 359 192 323 112C299 55 242 30 174 47C93 66 62 147 93 216C117 266 169 286 220 282",
          class: "diagram-route",
          "data-arrow": "true",
          "data-tawaf-direction": "anticlockwise",
        },
      },
      { tag: "path", attributes: { d: "M200 70 268 100 200 130 132 100Z", class: "diagram-roof" } },
      { tag: "path", attributes: { d: "M132 100 200 130 200 218 132 185Z", class: "diagram-wall" } },
      { tag: "path", attributes: { d: "M200 130 268 100 268 185 200 218Z", class: "diagram-wall" } },
      { tag: "path", attributes: { d: "M132 125 200 156 268 125", class: "diagram-band" } },
      { tag: "path", attributes: { d: "M132 185 200 218 268 185", class: "diagram-base" } },
      { tag: "path", attributes: { d: "M235 156 250 149 250 183 235 190Z", class: "diagram-door" } },
      { tag: "path", attributes: { d: "M274 120C317 109 326 154 279 169", class: "diagram-landmark" } },
      { tag: "path", attributes: { d: "M231 81 239 77", class: "diagram-landmark" } },
      { tag: "circle", attributes: { cx: 333, cy: 246, r: 18, class: "diagram-landmark" } },
      { tag: "path", attributes: { d: "M200 218V282", class: "diagram-start", "data-source-start": "black-stone" } },
      ...UMRAH_LANDMARK_CALLOUTS.flatMap(({ key, badge: [x, y], target: [tx, ty] }): Shape[] => [
        {
          tag: "path",
          attributes: { d: `M${x} ${y}L${tx} ${ty}`, class: "diagram-callout", "data-landmark-key": key },
        },
        { tag: "circle", attributes: { cx: tx, cy: ty, r: 2.5, class: "diagram-callout-target" } },
        { tag: "circle", attributes: { cx: x, cy: y, r: 17, class: "diagram-key" } },
        {
          tag: "text",
          attributes: { x, y: y + 7, "text-anchor": "middle", class: "diagram-key-number" },
          text: String(key),
        },
      ]),
    ],
  };
}
