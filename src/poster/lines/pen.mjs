import { handArrow, handStroke } from "../hand.mjs";
import { fixed } from "../tokens.mjs";

/**
 * The pen a figure's lines are drawn with: a run of a line and an arrowhead, each by hand where the style draws by hand.
 * The figure draws its wires with it (lines.mjs) and a page's key its samples (sample.mjs).
 */

/** The three corners of an arrowhead of one size, its tip first. */
export function headOf({ x, y, direction }, size) {
  const a = size;
  // An arrowhead on a line at a slant points along its line: `direction` is then the unit step of its last stretch.
  if (Array.isArray(direction)) {
    const [ux, uy] = direction;
    const [bx, by] = [x - ux * a, y - uy * a];
    return [
      [x, y],
      [bx + uy * (a / 2), by - ux * (a / 2)],
      [bx - uy * (a / 2), by + ux * (a / 2)],
    ];
  }
  const shapes = {
    down: [
      [x, y],
      [x - a / 2, y - a],
      [x + a / 2, y - a],
    ],
    up: [
      [x, y],
      [x - a / 2, y + a],
      [x + a / 2, y + a],
    ],
    right: [
      [x, y],
      [x - a, y - a / 2],
      [x - a, y + a / 2],
    ],
    left: [
      [x, y],
      [x + a, y - a / 2],
      [x + a, y + a / 2],
    ],
  };
  return shapes[/** @type {keyof typeof shapes} */ (direction)];
}

export const dashOf = (/** @type {string | null} */ pattern) =>
  pattern ? ` stroke-dasharray="${pattern}"` : "";

/** One run of a line as the style's pen draws it: by hand in two passes, or as the path it is. A hand-drawn pen
 * wobbles each stretch and draws an arch as the exact arc it is (`strokes`, lines/strokes.mjs): a bridge is a mark of
 * the drawing, like the dot of a joint, not a stretch the hand shakes.
 * @param {{ d: string, points?: number[][], parts?: Array<{ d?: string, points?: number[][] }> }} run
 */
export function strokeShapes({ d, points, parts }, { color, weight, dash, seed }, C) {
  // A style whose wires are mitered (`wireJoin: "miter"`) ends them square; every other style keeps the round pen.
  const join = C.look?.wireJoin ?? "round";
  const cap = join === "miter" ? "square" : "round";
  const ends = `stroke-linejoin="${join}" stroke-linecap="${cap}"${dash}/>`;
  if (!C.look?.hand)
    return [`<path d="${d}" fill="none" stroke="${color}" stroke-width="${weight}" ${ends}`];
  const hand = C.look.hand;
  const drawn = parts ?? [{ points }];
  return drawn.flatMap((part, at) => {
    if (!part.points)
      return [`<path d="${part.d}" fill="none" stroke="${color}" stroke-width="${weight}" ${ends}`];
    return handStroke(/** @type {[number, number][]} */ (part.points), seed + at * 31, hand).map(
      (pass) =>
        `<path d="${pass.d}" fill="none" stroke="${color}" stroke-width="${fixed(weight * pass.share)}" ${ends}`,
    );
  });
}

/**
 * An arrowhead as the style's pen draws it: two strokes by hand, or a filled triangle.
 * @param {any[]} corners the tip and the two corners of its base
 */
export function headShapes(corners, color, seed, C) {
  const [p, q, r] = corners;
  if (C.look?.hand)
    return handArrow(p, q, r, seed, C.look.hand).map(
      (pass) =>
        `<path d="${pass.d}" fill="none" stroke="${color}" stroke-width="${fixed(C.look.hand.weight * pass.share)}" ` +
        `stroke-linejoin="round" stroke-linecap="round"/>`,
    );
  return [
    `<path d="M${fixed(p[0])},${fixed(p[1])} L${fixed(q[0])},${fixed(q[1])} L${fixed(r[0])},${fixed(r[1])} Z" ` +
      `fill="${color}"/>`,
  ];
}
