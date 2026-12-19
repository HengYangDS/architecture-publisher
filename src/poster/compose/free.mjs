import { atoms } from "../../breaks.mjs";
import { presentation } from "../../kinds.mjs";
import { HOUSE } from "../../house.mjs";
import { insideLength, measureLayout, measureSheet } from "../../layout/measure.mjs";
import { wordsOf } from "../../locale.mjs";
import { drawFigure } from "../figure.mjs";
import { partBoxes } from "../part.mjs";
import { POSTER, cased, figureMetrics, figureStyles, ringLabelOf } from "../tokens.mjs";
import { balanceOfPlate, gateFailures } from "./gates.mjs";

/**
 * A figure drawn off the grid: what a composition that places its own cards and lines (the radial figure,
 * `radial.mjs`, and the spine, `spine.mjs`) needs to size, place, measure and draw them as every plate is drawn. Its
 * cards are the parts' own boxes at one type step, as wide as their text, which `partBoxes` gives a plate in tiers
 * too; its relation labels are set as the grid sets them, each where `labelClearance` admits it; its lines run from
 * card to card at any slant. It is measured by the layout's measure (`src/layout/measure.mjs`), which reads a line at
 * a slant along its own line, so its crossings and route defects and those of a figure in tiers count alike; and it
 * is drawn by the grid's figure drawing (`drawFigure`) from a layout of the grid's shape, so cards, strips, lines,
 * arrowheads, counts, labels and the boundary look as on every plate.
 */

/**
 * Why a figure off the grid is not drawn, in the order its layout meets them: its cards do not stand apart in the
 * box or a card's word is wider than its card; its boundary cannot hold its own parts and no other; a line would pass
 * through a card or run along another relation's line, or finds no way its composition draws; a label finds no place
 * clear of the cards, the other labels and the other lines. Where no layout is drawn, the plate records the furthest
 * any of them came.
 */
export const FAULTS = Object.freeze(["cards", "boundary", "lines", "labels"]);

/**
 * The pairs of wires whose runs lie on one line: their ink reads as one line, and neither relation on it can be told
 * apart, so a figure that draws one is not the figure a sheet takes. Two runs count only where they lie level with each
 * other over more than a point; two wires that meet at a right angle cross, and a crossing is drawn at a hop.
 * @param {Array<{ points: number[][] }>} paths
 */
const sharedRuns = (paths) => {
  const runs = paths.map(({ points }) => {
    const out = [];
    for (let index = 1; index < points.length; index += 1) {
      const [p, q] = [points[index - 1], points[index]];
      if (Math.abs(p[1] - q[1]) < 0.5)
        out.push({ level: true, at: p[1], from: Math.min(p[0], q[0]), to: Math.max(p[0], q[0]) });
      else if (Math.abs(p[0] - q[0]) < 0.5)
        out.push({ level: false, at: p[0], from: Math.min(p[1], q[1]), to: Math.max(p[1], q[1]) });
    }
    return out;
  });
  let shared = 0;
  for (let one = 0; one < runs.length; one += 1)
    for (let other = one + 1; other < runs.length; other += 1)
      if (
        runs[one].some((a) =>
          runs[other].some(
            (b) =>
              a.level === b.level &&
              Math.abs(a.at - b.at) < 0.5 &&
              Math.min(a.to, b.to) - Math.max(a.from, b.from) > 0.5,
          ),
        )
      )
        shared += 1;
  return shared;
};

/**
 * A free layout's wiring by the layout's measure, and its first fault (`FAULTS`), or null where it may be drawn: the
 * measure's defects are lines through a card or along another line, and labels over a card, another label, another
 * relation's line or the boundary's edge; a label its composition found no place for is one too.
 * @param {{ cards: Map<string, { x: number, y: number, width: number, height: number }>,
 *   paths: Array<{ relations: Array<{ id: string }>, points: number[][] }>,
 *   labels: Array<{ relations: Array<{ id: string }>, x: number, y: number, width: number, height: number }>,
 *   arrows: Array<{ relations: Array<{ id: string }>, x: number, y: number }>, arrow: number,
 *   boundary: { x: number, y: number, width: number, height: number } | null, unplaced: string[] }} layout
 * @param {{ width: number, height: number } | null} [field] the field the figure is drawn in, for the sheet's measure
 * @param {((id: string) => boolean) | null} [inside] whether a part is inside the package, for the boundary's measure
 */
export function measureFree(layout, field = null, inside = null) {
  // A figure measured on its sheet is the drawing sheet's column figure, whose card sides share their length evenly
  // among their wires (rule 1 of the sheet); a radial figure or a spine is measured without one.
  const { crossings, bends, defects, routes, crossed } = measureLayout(layout, {
    slanting: true,
    evenSides: field !== null,
  });
  /** @type {Set<string>} */
  const faults = new Set(
    defects.map(({ code }) => (code === "layout_label_collision" ? "labels" : "lines")),
  );
  if (layout.unplaced.length) faults.add("labels");
  // What the route measure does not see: a wire along a card's outline reads as the card's edge, a label away from
  // its wire names nothing, and a wire between two parts inside the boundary that leaves it says they are not. A
  // figure that draws any of them is not drawn.
  const sheet = field ? measureSheet(layout, field, inside ? { inside } : {}) : null;
  if (sheet && sheet.away.length) faults.add("labels");
  if (sheet && sheet.leaving) faults.add("boundary");
  return {
    crossings,
    shared: sharedRuns(layout.paths),
    bends,
    routes: routes.length,
    routeDefects: routes,
    outline: sheet ? sheet.outline : 0,
    returns: sheet ? sheet.returns : 0,
    crossed,
    fault: FAULTS.find((fault) => faults.has(fault)) ?? null,
  };
}

/**
 * The cards of a view's parts at one type step, each as large as its text: its width as the grid gives a card its
 * natural width, its height as its text sets at that width; with `details`, the details its part states. Null when a
 * word of a card's text is wider than its card.
 * @param {{ model: any, typefaces: any, style: any }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {number} index the type step
 * @param {boolean} details
 */
export function cardsAt(scene, view, index, details) {
  const { model, typefaces, style } = scene;
  const styles = figureStyles(POSTER.steps[index], style?.tokens?.style?.figure);
  const metrics = figureMetrics(styles);
  const boxes = partBoxes({
    model,
    typefaces,
    styles,
    card: metrics.card,
    style,
    details,
    caption: "fit",
  });
  /** @type {Map<string, { width: number, height: number }>} */
  const sizes = new Map();
  for (const component of view.components) {
    const width = Math.min(metrics.card.maximumWidth, boxes.width(component));
    if (boxes.broken(component, width)) return null;
    sizes.set(component.id, { width, height: boxes.height(component, width) });
  }
  const words = wordsOf(model.locale);
  const { wire } = metrics;
  /**
   * A relation's label box, as the grid sets it: its label and its details wrapped within the widest label, or
   * within a narrower `most` where its line has less room. `broken` where a word of the label is wider than that.
   */
  const label = (relation, most = wire.maximumLabel) => {
    // A drawing sheet sets no relation's words on its figure, only its ring on the wire (tokens.mjs, ringLabelOf).
    const ringed = ringLabelOf(style, relation);
    if (ringed) return ringed;
    const width = Math.min(most, wire.maximumLabel);
    // The label as it is set: a style that sets labels in capitals breaks them at the capitals' widths.
    const text = cased(relation.label, styles.edge);
    const lines = [
      ...typefaces.wrap(text, width, styles.edge).map((text) => ({ text, role: "label" })),
      ...relation.details.flatMap(([key, values]) =>
        typefaces
          .detailLines(words, key, values, width, styles.edgeDetail)
          .map((text) => ({ text, role: "detail" })),
      ),
    ];
    const measured = Math.max(
      ...lines.map(({ text, role }) =>
        typefaces.measure(text, role === "label" ? styles.edge : styles.edgeDetail),
      ),
    );
    return {
      width: Math.ceil(measured) + 2 * wire.labelPadX,
      height: lines.length * styles.edge.line + 2 * wire.labelPadY,
      lines,
      broken: atoms(text).some(({ text }) => typefaces.measure(text, styles.edge) > width),
    };
  };
  const outside = (id) =>
    presentation(model, /** @type {any} */ (view.components.find((one) => one.id === id))).outside;
  return { index, details, styles, metrics, boxes, sizes, label, outside };
}

/**
 * The relations of a view a figure off the grid draws: each between two different parts of the view.
 * @param {import("../../plan/views.mjs").View} view
 */
export const drawnRelations = (view) => {
  const ids = new Set(view.components.map(({ id }) => id));
  const drawn = view.relations.filter(
    ({ from, to }) => from !== to && ids.has(from) && ids.has(to),
  );
  // A relation a reader already reaches through other lines of the view — `A → X → B` beside `A → B` — is marked
  // `implied`, and drawn at a relation's weight in its own short dashes: the sheet keeps saying that A acts on B,
  // and says so by pattern where another line already leads there, so the main chain reads out of it. The path looked
  // for is one of two steps or more, and it never uses the relation itself, so a two-part cycle marks neither of its
  // relations.
  const out = new Map();
  for (const { from, to } of drawn) out.set(from, [...(out.get(from) ?? []), to]);
  const reached = (/** @type {string} */ from, /** @type {string} */ to) => {
    const seen = new Set([from]);
    const queue = [[from, 0]];
    while (queue.length) {
      const [at, depth] = /** @type {[string, number]} */ (queue.shift());
      for (const next of out.get(at) ?? []) {
        if (at === from && next === to) continue;
        if (next === to && depth + 1 >= 2) return true;
        if (seen.has(next)) continue;
        seen.add(next);
        queue.push([next, depth + 1]);
      }
    }
    return false;
  };
  return drawn.map((relation) =>
    reached(relation.from, relation.to) ? { ...relation, implied: true } : relation,
  );
};

/**
 * How many relations join each part of a view to each other part, whichever way they run.
 * @param {string[]} ids
 * @param {ReadonlyArray<{ from: string, to: string }>} relations
 */
export function tiesOf(ids, relations) {
  /** @type {Map<string, Map<string, number>>} */
  const ties = new Map(ids.map((id) => [id, new Map()]));
  const of = (/** @type {string} */ id) => /** @type {Map<string, number>} */ (ties.get(id));
  for (const { from, to } of relations) {
    of(from).set(to, (of(from).get(to) ?? 0) + 1);
    of(to).set(from, (of(to).get(from) ?? 0) + 1);
  }
  return ties;
}

/** The key of the pair of parts a relation joins, whichever way it runs. */
export const pairOf = (/** @type {{ from: string, to: string }} */ relation) =>
  [relation.from, relation.to].sort().join("\u0000");

/**
 * A view's relations by the pair of parts each joins (`pairOf`), so that two relations of one pair are drawn side by
 * side.
 * @template {{ from: string, to: string }} R
 * @param {R[]} relations
 */
export function pairsOf(relations) {
  /** @type {Map<string, R[]>} */
  const pairs = new Map();
  for (const relation of relations)
    pairs.set(pairOf(relation), [...(pairs.get(pairOf(relation)) ?? []), relation]);
  return pairs;
}

/** Whether two boxes overlap by more than half a px on both axes, grown first by `by` px. */
export const near = (a, b, by = 0) =>
  a.x - by < b.x + b.width - 0.5 &&
  b.x < a.x + a.width + by - 0.5 &&
  a.y - by < b.y + b.height - 0.5 &&
  b.y < a.y + a.height + by - 0.5;

/** The centre of a box. */
export const middleOf = (box) => [box.x + box.width / 2, box.y + box.height / 2];

/**
 * Where the line from a box's centre toward a point leaves the box, shifted across the line by `offset` px for two
 * relations between one pair of parts.
 * @param {{ x: number, y: number, width: number, height: number }} box
 * @param {number[]} toward
 * @param {number} [offset]
 */
export function borderToward(box, toward, offset = 0) {
  const [cx, cy] = middleOf(box);
  const [dx, dy] = [toward[0] - cx, toward[1] - cy];
  const length = Math.hypot(dx, dy) || 1;
  const [px, py] = [(-dy / length) * offset, (dx / length) * offset];
  const scale = Math.min(
    dx ? (box.width / 2 - Math.sign(dx) * px) / Math.abs(dx) : Infinity,
    dy ? (box.height / 2 - Math.sign(dy) * py) / Math.abs(dy) : Infinity,
  );
  return [cx + px + dx * scale, cy + py + dy * scale];
}

/**
 * Where a free figure may set a relation's label, as a test of one place for it: on its own line, which shows past
 * the label at both ends by an arrowhead's stub at least, so the line reads past it; within the field; `labelGap`
 * from the cards and any other mark the figure names and from the labels set before it; and `labelClear` from every
 * other relation's line and from the boundary's edges, the distance below which the route measure reads a label as
 * that line's.
 * @param {{ width: number, height: number }} field
 * @param {{ arrowStub: number, labelGap: number, labelClear: number }} spacing the figure's, at its type step
 * @param {{ marks: Array<{ x: number, y: number, width: number, height: number }>,
 *   lines: Array<{ relation: { id: string }, points: number[][] }>,
 *   boundary: { x: number, y: number, width: number, height: number } | null,
 *   labels: Array<{ x: number, y: number, width: number, height: number }> }} figure its marks, its lines, its
 *   boundary, and the labels set so far, which the test reads as they grow
 */
export function labelClearance(field, spacing, { marks, lines, boundary, labels }) {
  const stretches = lines.flatMap(({ relation, points }) =>
    points.slice(1).map((point, index) => ({ id: relation.id, p: points[index], q: point })),
  );
  const frame = boundary
    ? [
        [boundary.x, boundary.y, boundary.x + boundary.width, boundary.y],
        [
          boundary.x,
          boundary.y + boundary.height,
          boundary.x + boundary.width,
          boundary.y + boundary.height,
        ],
        [boundary.x, boundary.y, boundary.x, boundary.y + boundary.height],
        [
          boundary.x + boundary.width,
          boundary.y,
          boundary.x + boundary.width,
          boundary.y + boundary.height,
        ],
      ].map(([x0, y0, x1, y1]) => ({ p: [x0, y0], q: [x1, y1] }))
    : [];
  const shows = (
    /** @type {{ x: number, y: number, width: number, height: number }} */ box,
    /** @type {number[]} */ [x, y],
  ) =>
    x < box.x - spacing.arrowStub ||
    x > box.x + box.width + spacing.arrowStub ||
    y < box.y - spacing.arrowStub ||
    y > box.y + box.height + spacing.arrowStub;
  return (
    /** @type {{ x: number, y: number, width: number, height: number }} */ box,
    /** @type {{ id: string }} */ relation,
    /** @type {number[][]} */ points,
  ) => {
    const clear = {
      x: box.x - spacing.labelClear,
      y: box.y - spacing.labelClear,
      width: box.width + 2 * spacing.labelClear,
      height: box.height + 2 * spacing.labelClear,
    };
    return (
      shows(box, points[0]) &&
      shows(box, points[points.length - 1]) &&
      box.x >= 0 &&
      box.y >= 0 &&
      box.x + box.width <= field.width &&
      box.y + box.height <= field.height &&
      !marks.some((mark) => near(box, mark, spacing.labelGap)) &&
      !labels.some((other) => near(box, other, spacing.labelGap)) &&
      !stretches.some(({ id, p, q }) => id !== relation.id && insideLength(p, q, clear) > 0) &&
      !frame.some(({ p, q }) => insideLength(p, q, clear) > 0)
    );
  };
}

/** The direction an arrowhead at the end of a stretch points: a word across or down, its unit step at a slant. */
export function headingOf(from, to) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  if (Math.abs(dx) < 0.5) return dy > 0 ? "down" : "up";
  if (Math.abs(dy) < 0.5) return dx > 0 ? "right" : "left";
  const length = Math.hypot(dx, dy);
  return [dx / length, dy / length];
}

/**
 * Draw a free layout as a plate's figure, in a field at the body's origin, by the grid's figure drawing; with its
 * balance on the body as a plate's (`balanceOfPlate`), the gates it misses, and a fault where anything it draws, its
 * boundary's stroke included, reaches past the plate's edge.
 * @param {{ model: any, typefaces: any, icons: any, style: any }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {NonNullable<ReturnType<typeof cardsAt>>} cards
 * @param {any} layout
 * @param {{ width: number, height: number }} field
 */
export function drawFree(scene, view, cards, layout, field) {
  const { model, typefaces, icons, style } = scene;
  const { width, height } = field;
  const figure = drawFigure(
    { ...layout, labelled: false, rows: [], width, height },
    {
      model,
      view,
      styles: cards.styles,
      metrics: cards.metrics,
      icons,
      typefaces,
      field: { x: 0, y: 0, width, height },
      labelColumn: null,
      style,
      cardText: cards.boxes.text,
    },
  );
  const balance = balanceOfPlate({ figure }, typefaces, width, height, style.tokens.palette.paper);
  const past = (/** @type {{ x: number, y: number, width: number, height: number }} */ rect) =>
    rect.x < -2 ||
    rect.y < -2 ||
    rect.x + rect.width > width + 2 ||
    rect.y + rect.height > height + 2;
  const fault =
    figure.stroked && past(figure.stroked) ? "boundary" : figure.rects.some(past) ? "cards" : null;
  return { figure, balance, misses: gateFailures(balance), fault };
}

/**
 * The order of a figure's candidates, as the grid orders its own: the fewest crossings, then the fewest route
 * defects, then the largest type step; then the fewest gates missed, the least blank, and compact cards before
 * detailed ones.
 */
export const rankFree = (candidate) => [
  candidate.measured.crossings * HOUSE.rank.crossing +
    candidate.measured.routes * HOUSE.rank.route +
    candidate.measured.bends * HOUSE.rank.bend +
    candidate.drawn.misses.length * HOUSE.rank.miss +
    (candidate.drawn.balance.emptyShare + candidate.drawn.balance.holes) * HOUSE.rank.air,
  -candidate.cards.index,
  candidate.cards.details ? 1 : 0,
];

/** Two ranks compared in order, as numbers. */
export const compareRanks = (a, b) => {
  for (let index = 0; index < a.length; index += 1)
    // Terms of one rank that differ only by rounding noise are equal, as `exchange` treats them.
    if (Math.abs(a[index] - b[index]) > 1e-9) return a[index] - b[index];
  return 0;
};
