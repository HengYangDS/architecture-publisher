import { lineLook } from "../lines.mjs";
import { fixed } from "../tokens.mjs";
import { dashOf, headOf, headShapes, strokeShapes } from "./pen.mjs";
import { strokes } from "./strokes.mjs";

/** A relation that is drawn in each row of the table a line alone can show. */
const SHOWN = Object.freeze({
  relation: Object.freeze({ to: "part" }),
  emphasis: Object.freeze({ to: "hub" }),
  implied: Object.freeze({ to: "part", implied: true }),
  planned: Object.freeze({ to: "part", status: "planned" }),
  retired: Object.freeze({ to: "part", status: "retired" }),
});

/**
 * A row of the table of lines drawn alone in a box, with the pen, the weight, the colour and the arrowhead a figure
 * draws it with, for a key: a relation's line with its head, a joint with its dot, a crossing on its bridge, or the
 * boundary's edge.
 * @param {string} row
 * @param {{ x: number, y: number, width: number, height: number }} box
 * @param {{ colors: any, lines: ReturnType<typeof import("../tokens.mjs").linesOf>, arrow: number }} pen
 * @returns {string[]}
 */
export function lineSample(row, { x, y, width, height }, { colors: C, lines, arrow }) {
  const middle = y + height / 2;
  const straight = (
    /** @type {number[][]} */ points,
    /** @type {any} */ look,
    seed = 100,
    /** @type {import("./strokes.mjs").Meeting[]} */ meetings = [],
  ) =>
    strokes(points, 0, meetings).flatMap((run) =>
      strokeShapes(run, { ...look, dash: dashOf(look.dash), seed }, C),
    );
  if (row === "boundary") {
    const edge = lines.boundary();
    return [
      `<rect x="${fixed(x)}" y="${fixed(y)}" width="${fixed(width)}" height="${fixed(height)}" ` +
        `rx="${C.look ? C.look.radius : 6}" fill="none" stroke="${C.boundary}" stroke-width="${edge.stroke}" ` +
        `stroke-dasharray="${edge.dash}"/>`,
    ];
  }
  const shown = SHOWN[/** @type {keyof typeof SHOWN} */ (row)] ?? SHOWN.relation;
  const look = lineLook([shown], "hub", lines, C);
  const [left, right, centre] = [x, x + width, x + width / 2];
  if (row === "joint")
    return [
      ...straight(
        [
          [left, middle],
          [right, middle],
        ],
        look,
      ),
      ...straight(
        [
          [centre, y],
          [centre, middle],
        ],
        look,
        113,
      ),
      `<circle cx="${fixed(centre)}" cy="${fixed(middle)}" r="${fixed(lines.meet().dot * look.weight)}" fill="${look.color}"/>`,
    ];
  if (row === "crossing") {
    const { arch, gap } = lines.meet();
    return [
      ...straight(
        [
          [left, middle],
          [right, middle],
        ],
        look,
        100,
        [{ at: [centre, middle], half: arch, over: true }],
      ),
      ...straight(
        [
          [centre, y],
          [centre, y + height],
        ],
        look,
        113,
        [{ at: [centre, middle - arch], half: gap * look.weight }],
      ),
    ];
  }
  const size = arrow * lines.arrow(look.heavy);
  return [
    ...straight(
      [
        [left, middle],
        [look.heavy ? right - size / 2 : right, middle],
      ],
      look,
    ),
    ...headShapes(headOf({ x: right, y: middle, direction: "right" }, size), look.color, 500, C),
  ];
}
