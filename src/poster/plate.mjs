import { layoutView, placedOn } from "../layout/grid.mjs";
import { trunkable } from "../layout/placement.mjs";
import { ROW_LIMIT, lonesMoved, viewRows, wrapRows } from "../layout/rows.mjs";
import { presentation } from "../kinds.mjs";
import { wordsOf } from "../locale.mjs";
import { drawFigure } from "./figure.mjs";
import { justify } from "./justify.mjs";
import { partBoxes } from "./part.mjs";
import { POSTER, figureMetrics, figureStyles, ringLabelOf } from "./tokens.mjs";

/**
 * One plate: one view's figure in the region its page gives it, drawn on a structure chosen before its words
 * (compose/structure.mjs), with the channels between its rows deepened to the region's height. No card is stretched to
 * fill it: a card is as large as its content and its type step make it.
 */

/** Row wrappings tried for every view, widest first. */
const LIMITS = Object.freeze([ROW_LIMIT, 5, 4, 3, 2, 1]);

/**
 * Every distinct set of rows a plate tries for a view: its rows wrapped at each
 * limit, and for rows that follow its relations, the flatter rows the row engine
 * draws when a further row costs more, so a chain of single cards can run along
 * a row of a wide plate instead of down a column of its own. Each set keeps the
 * limit and shape that produced it, for the manifest. Rows that follow its
 * relations are also offered as the engine layers them under each narrower limit
 * but one card a row, which wrapping already reaches, a card set at another depth rather than a wide row cut
 * (`bounded`), and every set with its lone cards set in a neighbouring row (`lonesMoved`),
 * naming the cards it `moved`. Each set says whether its rows give a trunk (`trunk`, placement.mjs).
 * @param {any} model
 * @param {import("../plan/views.mjs").View} view
 * @returns {Array<{ rows: import("../layout/rows.mjs").Row[], limit: number, flat: boolean,
 *   moved?: string[], bounded?: boolean, trunk: boolean }>}
 */
export function wrappingsOf(model, view) {
  if (!wrappings.has(view)) wrappings.set(view, wrappingsUnder(model, view, LIMITS));
  return wrappings.get(view);
}

/**
 * The sets of rows of `wrappingsOf` under one list of limits, derived once.
 * @param {any} model
 * @param {import("../plan/views.mjs").View} view
 * @param {readonly number[]} limits
 * @returns {ReturnType<typeof wrappingsOf>}
 */
function wrappingsUnder(model, view, limits) {
  const [widest] = limits;
  const bounds = limits.slice(1).filter((limit) => limit > 1);
  // The row engine asks about components by id, so the predicate answers by id.
  const components = new Map(view.components.map((component) => [component.id, component]));
  const outside = (id) => {
    const component = components.get(id);
    return component === undefined ? false : presentation(model, component).outside;
  };
  const relations = view.relations.filter(({ from, to }) => from !== to);
  const shapes = view.tiers ? [false] : [false, true];
  const seen = new Set();
  // A set a moved card reaches is offered once whatever the order of the cards within a row, since placement orders
  // them; the engine's own sets keep theirs.
  const unordered = new Set();
  /** @type {ReturnType<typeof wrappingsOf>} */
  const out = [];
  const offer = (
    /** @type {import("../layout/rows.mjs").Row[]} */ rows,
    /** @type {number} */ limit,
    /** @type {boolean} */ flat,
    /** @type {{ moved?: string[], bounded?: boolean }} */ further = {},
  ) => {
    const key = JSON.stringify(rows.map(({ members }) => members));
    const sorted = JSON.stringify(rows.map(({ members }) => members.toSorted()));
    if (seen.has(key) || (further.moved && unordered.has(sorted))) return;
    seen.add(key);
    unordered.add(sorted);
    const trunk = trunkable(
      rows.map(({ members }) => members),
      relations,
    );
    out.push({ rows, limit, flat, ...further, trunk });
  };
  for (const flat of shapes) {
    const rows = viewRows(view, widest, outside, { flat });
    for (const limit of limits) offer(wrapRows(rows, limit), limit, flat);
  }
  if (!view.tiers) {
    for (const flat of shapes)
      for (const limit of bounds)
        offer(wrapRows(viewRows(view, limit, outside, { flat }), limit), limit, flat, {
          bounded: true,
        });
    for (const { rows, limit, flat, bounded } of [...out])
      for (const set of lonesMoved(rows, view.relations, limit))
        offer(set.rows, limit, flat, { moved: set.moved, ...(bounded ? { bounded } : {}) });
  }
  return out;
}

/**
 * The code of a layout refusal, or null for any other error: a refusal names a
 * candidate the engine cannot lay out, and every other error is a fault.
 * @param {unknown} error
 * @returns {string | null}
 */
function refusedLayout(error) {
  const code = /** @type {{ code?: unknown }} */ (error)?.code;
  return typeof code === "string" && code.startsWith("layout_") ? code : null;
}

/** Wrappings already derived, per planned view, and layouts, per style and planned view: a style sizes the boxes. */
const wrappings = new WeakMap();
const layouts = new WeakMap();

/**
 * A view's layout on a structure at one type step and card width, or the refusal that says why it has none. It depends
 * on nothing else, so a composition that asks again for the same reuses it.
 * @returns {{ layout?: any, error?: any }}
 */
function layoutFor({ style, view, rows, metrics, key, boundaryName, structure }) {
  if (!layouts.has(style)) layouts.set(style, new WeakMap());
  const styled = layouts.get(style);
  if (!styled.has(view)) styled.set(view, new Map());
  const known = styled.get(view);
  if (!known.has(key)) {
    try {
      const placement = placedOn(view, rows, metrics, structure.placement);
      known.set(key, {
        layout: layoutView(view, metrics, { rows, placement, boundaryName }),
      });
    } catch (error) {
      if (!refusedLayout(error)) throw error;
      known.set(key, { error });
    }
  }
  return known.get(key);
}

/**
 * The layout metrics of one plate. The field bounds the boxes and their regions
 * set their width; every box keeps its content height, so the figure reports
 * how large it really is. Every part is one card, with the regions it has the facts for.
 */
/**
 * A relation's words as a plate sets them, wrapped at `maxWidth`: a drawing sheet sets no relation's words on its
 * figure, only its ring on the wire (tokens.mjs, ringLabelOf).
 */
export function wordedLabel(relation, maxWidth, { typefaces, words, styles, wire, style }) {
  const ringed = ringLabelOf(style, relation);
  if (ringed) return ringed;
  const width = Math.min(maxWidth, wire.maximumLabel);
  const lines = [
    ...typefaces.wrap(relation.label, width, styles.edge).map((text) => ({ text, role: "label" })),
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
  };
}

function candidateMetrics({ model, typefaces, styles, metrics, field, style, trunked }) {
  const { card, wire, spacing } = metrics;
  const words = wordsOf(model.locale);
  const boxes = partBoxes({ model, typefaces, styles, card, style });
  return {
    contentWidth: field.width,
    card: { natural: boxes.width, height: boxes.height, rowHeight: boxes.rowHeight },
    cardText: boxes.text,
    cardRow: boxes.row,
    broken: boxes.broken,
    label: (relation, maxWidth = wire.maximumLabel) =>
      wordedLabel(relation, maxWidth, { typefaces, words, styles, wire, style }),
    external: (component) => presentation(model, component).outside,
    // The poster draws its own wires, so a long relation may run around the cards, and the relations that many wires
    // bring into one card may run on a trunk.
    lanes: true,
    trunked,
    arrow: wire.arrow,
    spacing,
  };
}

/**
 * Lay out and draw one plate; one that cannot be wired or does not fit its field is rejected with the measured reason.
 * @returns {{ made?: any, rejected?: { reason: string, value?: number, bound?: number, outside?: any } }}
 */
function attempt(input) {
  const { rows, field } = input;
  const { layout, error } = layoutFor(input);
  if (error) return { rejected: { reason: error.code } };
  if (layout.width > field.width + 1)
    return { rejected: { reason: "too_wide", value: layout.width, bound: field.width } };
  // Card text never breaks inside a word: a column too narrow for one of its
  // words sets "TransitionPl" over "an", which is not a label a reader can read,
  // and a path or identifier split after a slash or hyphen reads as two names.
  const broken = brokenText(input, layout);
  if (broken)
    return { rejected: { reason: broken.reason, value: broken.width, bound: broken.room } };
  const deepened = justify(layout, field.height);
  if (deepened.height > field.height + 1)
    return { rejected: { reason: "too_tall", value: deepened.height, bound: field.height } };
  const { model, view, styles, icons, typefaces, style, metrics } = input;
  const figure = drawFigure(deepened, {
    model,
    view,
    styles,
    metrics: input.figureMetrics,
    icons,
    typefaces,
    field,
    style,
    cardText: metrics.cardText,
    cardRow: metrics.cardRow,
  });
  if (figure.encloses) return { rejected: { reason: "outside_enclosed" } };
  // Nothing is drawn outside the plate.
  const outside = coverOf(figure).find(
    (rect) =>
      rect.x < field.x - 2 ||
      rect.y < field.y - 2 ||
      rect.x + rect.width > field.x + field.width + 2 ||
      rect.y + rect.height > field.y + field.height + 2,
  );
  if (outside) return { rejected: { reason: "outside_field", outside } };
  return { made: { rows, layout, deepened, figure } };
}

/**
 * What a drawn figure covers on its plate: its rects and, for a boundary, its
 * frame out to the outer edge of its stroke. The frame is kept out of the rects,
 * so the balance measures do not weigh it as ink, but none of it may lie outside.
 * @param {{ rects: Array<{ x: number, y: number, width: number, height: number }>,
 *   stroked?: { x: number, y: number, width: number, height: number } | null }} figure
 */
const coverOf = (figure) => (figure.stroked ? [...figure.rects, figure.stroked] : figure.rects);

/**
 * The first part whose text breaks at the width the layout gives its box, or
 * null when every part's text fits. Text wraps only where its writing system
 * breaks a line, so every atom of a part's text must fit its line.
 * @param {any} input
 * @param {any} layout the layout, with every box's width
 * @returns {{ reason: string, id: string, width: number, room: number } | null}
 */
function brokenText(input, layout) {
  for (const component of input.view.components) {
    const broken = input.metrics.broken(component, textWidth(layout, component.id));
    if (broken) return broken;
  }
  return null;
}

/**
 * The width a laid-out card's text is set in: its own.
 * @param {any} layout
 * @param {string} id
 * @returns {number}
 */
function textWidth(layout, id) {
  return layout.cards.get(id)?.width ?? layout.card.width;
}

/**
 * The place every relation's words are given on a grid, in ems of their type: a verb and its object stand in it on one
 * line or two in either script. A wider place leaves dense views no way for their wires (measured on the six published
 * works, 2026-12-23: at 8 ems one of them no longer stands at the notebook's step, at 11 two).
 */
const LABEL_PLACE = 7;
/** The longest words set on one line rather than two where a figure folds its words, in ems of their type. */
const LABEL_LINE = 10;

/** The width of a relation's place at a type step, in px. */
export const labelPlaceOf = (/** @type {any} */ styles, /** @type {any} */ metrics) =>
  LABEL_PLACE * styles.edge.size + 2 * metrics.wire.labelPadX;

/**
 * The width a part drawn without a box takes for the wires on its fuller side, over or under it, side by side.
 * @param {import("../layout/rows.mjs").Row[]} rows
 * @param {ReadonlyArray<{ from: string, to: string }>} relations
 * @param {{ portMargin: number, separation: number }} spacing
 */
export function wiredWidth(rows, relations, { portMargin, separation }) {
  const rowOf = new Map(rows.flatMap(({ members }, at) => members.map((id) => [id, at])));
  return (/** @type {{ id: string }} */ { id }) => {
    const ways = relations.flatMap(({ from, to }) =>
      from === to || (from !== id && to !== id)
        ? []
        : [Math.sign(Number(rowOf.get(from === id ? to : from)) - Number(rowOf.get(id)))],
    );
    const ports = Math.max(...[-1, 1].map((way) => ways.filter((one) => one === way).length));
    return 2 * portMargin + Math.max(0, ports - 1) * separation;
  };
}

/**
 * One plate drawn on a structure chosen without its words (src/poster/compose/structure.mjs): every card `width` px
 * wide on the column it was given, the columns dividing the field's width and the rows its height; or the reason its
 * words do not fit there.
 * @param {any} input the plate's model, typefaces, icons, style and boundary's name
 * @param {{ view: any, field: { x: number, y: number, width: number, height: number } }} plate
 * @param {import("./compose/structure.mjs").Structure} structure
 * @param {{ step: number, width: number, least: number, inset: number, folds: boolean, shared: boolean, placed: boolean }} set the type step, the cards' width, the least
 *   a part drawn without a box is wide, the
 *   field's inset, and whether words longer than their place are folded where a line would hold them, and
 *   whether relations of one label share a wire, and whether all words take the one place of the structure's
 * @returns {{ made?: any, rejected?: { reason: string, value?: number, bound?: number, outside?: any } }}
 */
export function plateOn(
  input,
  plate,
  structure,
  { step, width, least, inset, folds, shared, placed },
) {
  const styles = figureStyles(POSTER.steps[step], input.style?.tokens?.style?.figure);
  const own = figureMetrics(styles);
  const metrics = { ...own, spacing: { ...own.spacing, inset } };
  const { rows, clearTurns, trunked, around, sides } = structure;
  const candidate = candidateMetrics({
    ...input,
    view: plate.view,
    styles,
    metrics,
    field: plate.field,
    trunked,
  });
  // A style that draws no box round a part gives it its words' own width, flush with its column's line, so a wire
  // starts at the words and not at the edge of a card no reader sees; and no less than the ports on its fuller side,
  // over or under it, take side by side. In a wider box a wire starts on blank paper, and no reader knows from what.
  const boxed = input.style?.tokens?.style?.figure?.box !== false;
  const wired = wiredWidth(rows, plate.view.relations, own.spacing);
  const card = {
    ...candidate.card,
    minWidth: boxed ? width : least,
    maxWidth: width,
    natural: (/** @type {any} */ part) =>
      boxed ? width : Math.max(candidate.card.natural(part), wired(part)),
    ...(boxed ? {} : { flush: true }),
  };
  // A relation's words take their own width, or the one place every line of the structure was routed for.
  const place = labelPlaceOf(styles, metrics);
  const label = (/** @type {any} */ relation, /** @type {number} */ most = Infinity) => {
    const pad = 2 * metrics.wire.labelPadX;
    // One line as wide as the words ask. Where the figure folds its words, one where they nearly fill the place, else
    // two, in a place widened only as far as two lines ask.
    const line = candidate.label(
      relation,
      folds ? Math.min(most, LABEL_LINE * styles.edge.size) : most,
    );
    // A sheet's relation is a ring, drawn at the ring's own size.
    if ("ring" in line) return line;
    let room = Math.min(place, most);
    let own = line.lines.length === 1 ? line : candidate.label(relation, room - pad);
    while (own.lines.length > 2 && room < Math.min(most, metrics.wire.maximumLabel)) {
      room += styles.edge.size;
      own = candidate.label(relation, room - pad);
    }
    return placed ? { ...own, width: Math.max(room, own.width), set: own.width } : own;
  };
  return attempt({
    ...input,
    view: plate.view,
    styles,
    rows,
    structure,
    field: plate.field,
    figureMetrics: metrics,
    key: `structure|${structure.id}|${step}|${width}|${plate.field.width}|${folds}|${shared}|${placed}`,
    metrics: { ...candidate, card, label, centring: null, clearTurns, around, sides, shared },
  });
}

/** The order of two ranks: the first entry that differs decides. */
export const compare = (/** @type {number[]} */ a, /** @type {number[]} */ b) => {
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) return a[index] - b[index];
  }
  return 0;
};
