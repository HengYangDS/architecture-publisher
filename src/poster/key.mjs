import { presentation } from "../kinds.mjs";
import { wordsOf } from "../locale.mjs";
import { lineSample } from "./lines/sample.mjs";
import { drawCard } from "./part.mjs";
import { POSTER, colorsOf, figureMetrics, figureStyles, linesOf } from "./tokens.mjs";

/**
 * The key of a plate whose page draws its whole figure: a sample of every mark the figure draws and of no other, each
 * drawn by the pen that drew the figure (`drawCard`, `lineSample`) at the figure's own scale, so that a sample cannot
 * differ from what it stands for. Parts whose cards are drawn alike share one sample, with the kinds they are.
 *
 * @typedef {{ svg: string, width: number, height: number, kinds?: Array<{ label: string, count: number }>,
 *   label?: string }} Sample
 */

/** A sample's box, and the paper its pen may stray over around it, in the figure's px. */
const BOX = Object.freeze({ x: 6, y: 6, width: 60, height: 36 });

/** The rows of the table of lines a key samples, by the shape its legend's entry names. */
const ROWS = Object.freeze({
  hub: "emphasis",
  implied: "implied",
  joint: "joint",
  crossing: "crossing",
  boundary: "boundary",
  planned: "planned",
  retired: "retired",
});

/** The statuses a part or a relation is drawn in its own pattern for. */
const STATUSES = Object.freeze(["planned", "retired"]);

/**
 * @param {{ model: any, style: import("./strip.mjs").Style }} scene
 * @param {import("../plan/views.mjs").View} view
 * @param {number} step the figure's type step
 * @param {Array<{ id: string }>} parts the parts the figure reports it drew
 * @param {Array<{ shape: string, label: string }>} legend what the figure's lines are called
 * @returns {Sample[]}
 */
export function keyOf({ model, style }, view, step, parts, legend) {
  const { card, wire } = figureMetrics(
    figureStyles(POSTER.steps[step], style.tokens.style?.figure),
  );
  const colors = colorsOf(style.tokens);
  const lines = linesOf(style.lines);
  const words = wordsOf(model.locale);
  const sample = (/** @type {string[]} */ shapes) => {
    const [width, height] = [BOX.width + 2 * BOX.x, BOX.height + 2 * BOX.y];
    return {
      svg:
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" ` +
        `viewBox="0 0 ${width} ${height}">${shapes.join("")}</svg>`,
      width,
      height,
    };
  };
  /** @type {Map<string, Map<string, number>>} */
  const drawn = new Map();
  for (const { id } of parts) {
    const component = /** @type {import("../plan/views.mjs").ViewComponent} */ (
      view.components.find((one) => one.id === id)
    );
    /** @type {string[]} */
    const shapes = [];
    drawCard({ ...BOX, model, component, card, colors, lines }, 0, { shapes, rects: [] });
    const { svg } = sample(shapes);
    const kinds = drawn.get(svg) ?? new Map();
    const { label: kind } = presentation(model, component);
    const status = component.status && component.status !== "implemented" ? component.status : null;
    const label = status
      ? `${kind} (${words[/** @type {"planned" | "retired"} */ (status)]})`
      : kind;
    drawn.set(svg, kinds.set(label, (kinds.get(label) ?? 0) + 1));
  }
  const cards = [...drawn].map(([svg, kinds]) => ({
    ...sample([]),
    svg,
    kinds: [...kinds].map(([label, count]) => ({ label, count })),
  }));
  const marks = legend.flatMap(({ shape, label }) => {
    const row = ROWS[/** @type {keyof typeof ROWS} */ (shape)];
    // A planned or retired part adds its status to the figure's rows too; its own card is that sample.
    const lined =
      !STATUSES.includes(shape) || view.relations.some(({ status }) => status === shape);
    return row && lined
      ? [{ ...sample(lineSample(row, BOX, { colors, lines, arrow: wire.arrow })), label }]
      : [];
  });
  return [...cards, ...marks];
}
