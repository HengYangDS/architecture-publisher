import { atoms } from "../../breaks.mjs";
import { presentation } from "../../kinds.mjs";
import { wordsOf } from "../../locale.mjs";
import { MARK } from "../part.mjs";
import { factsFor, stripOf } from "../strip.mjs";
import { POSTER, cased, figureMetrics, figureStyles } from "../tokens.mjs";
import { flowOrder } from "./flow.mjs";
import {
  KEY_SIDE,
  MATRIX,
  insideRuns,
  labelOf,
  marksOf,
  pairsOf,
  phrasesOf,
  setLines,
  widest,
} from "./matrix.mjs";
import { JOINED, drawMatrix } from "./matrix-draw.mjs";

/**
 * The matrix of a narrow frame (portrait-figure.mjs): the matrix of matrix.mjs, its width a number's, not a name's.
 * Each column is headed by its part's number alone, so the columns share what the frame leaves beside the rows'
 * heads, however long the parts' names. Each row is headed by a compact card: the part's number, its kind's icon and
 * its name on at most the matrix's lines, its strip under the name; the kind is named once at the left of each run of
 * rows of one kind, as the matrix names it, or where that column leaves the cells too little room, under the strip
 * in each head, as a narrow card names it (`below`). A column is as wide as the widest word of its cells needs, and the room
 * left over is shared out among the columns alike (`columnWidths`); a cell sets its relations' label within its
 * column on as many lines as `NARROW.labelLines`, and each row is as tall as its tallest cell or its head: rows grow
 * tall for their words where the columns cannot grow wide. No label is said once in a head, since a column a number wide has no room
 * for one. It is drawn as the matrix is (`drawMatrix`), and stands in the middle of its field.
 */

/** The narrow matrix's own measures, which neither the house's tokens nor the matrix's state. */
const NARROW = Object.freeze({
  /** A cell sets its label on at most this many lines: twice the matrix's own, for a column a third as wide. */
  labelLines: 2 * MATRIX.labelLines,
  /**
   * The measures, in ems of the name's size, a row's head may set its name in, narrowest first: the narrowest at
   * which every name stands on its lines leaves the cells the most room. The widest is a card's own name measure.
   */
  measures: Object.freeze([8, 12, POSTER.cardMeasure.name]),
});

/**
 * The heads of the rows at one step and one measure: each part's number, its name in its lines and its strip under
 * the name, and with `below` its kind under the strip; the widest number and name, every head's width, and each
 * head's height for its own name's lines (`heights`) and the tallest (`height`); null when a name does not set on its
 * lines there.
 * @param {{ model: any, typefaces: any, style: import("../strip.mjs").Style }} scene
 * @param {any[]} parts
 * @param {ReturnType<typeof figureStyles>} styles
 * @param {ReturnType<typeof figureMetrics>["card"]} card
 * @param {number} measure
 * @param {boolean} below
 */
function headsOf({ model, typefaces, style }, parts, styles, card, measure, below) {
  const names = parts.map((part) =>
    setLines(typefaces, cased(part.label, styles.name), measure, styles.name, MATRIX.nameLines),
  );
  if (names.some((lines) => !lines)) return null;
  const set = /** @type {string[][]} */ (names);
  const numbers = parts.map((_, at) => String(at + 1));
  const number = Math.ceil(widest(typefaces, numbers, styles.name)) + MARK.gap;
  const icon = styles.name.size + MARK.gap;
  const strips = parts.map((part) => stripOf(style, part));
  const thickness = Math.max(0, ...strips.map((strip) => strip?.thickness ?? 0));
  const longest = Math.max(0, ...strips.map((strip) => strip?.length ?? 0));
  const kinds = below ? parts.map((part) => presentation(model, part).label) : null;
  const nameWidth = Math.ceil(
    Math.max(
      widest(typefaces, set.flat(), styles.name),
      longest,
      kinds ? widest(typefaces, kinds, styles.detail) : 0,
    ),
  );
  const lines = Math.max(...set.map((name) => name.length));
  const heightOf = (/** @type {number} */ count) =>
    2 * card.detailGap +
    count * styles.name.line +
    (thickness ? card.detailGap + thickness : 0) +
    (kinds ? card.detailGap + styles.detail.line : 0);
  return {
    kinds,
    names: set,
    strips,
    numbers,
    number,
    nameWidth,
    icon,
    lines,
    width: Math.ceil(2 * card.pad + number + icon + nameWidth),
    heights: set.map((name) => heightOf(name.length)),
    height: heightOf(lines),
  };
}

/**
 * The width of each column, by its part's place: as wide as the widest word of each of its cells, with the count of
 * cited files after it, or as its number, within the label's padding; and, as far as an equal share of `room` allows,
 * as wide as its widest phrase (`phrasesOf`), so that a label written without spaces breaks after its punctuation
 * rather than inside a run of characters. The room the columns leave is shared out alike. Where the phrases' widths
 * leave too little room, each column takes its words' alone; null when even those need more than the room.
 * @param {any} typefaces
 * @param {ReturnType<typeof figureStyles>} styles
 * @param {ReturnType<typeof figureMetrics>["wire"]} wire
 * @param {{ pairs: Map<string, any[]>, order: Map<string, number>, counted: (relations: any[]) => number,
 *   number: number, room: number }} matrix
 */
function columnWidths(typefaces, styles, wire, { pairs, order, counted, number, room }) {
  const words = [...order.keys()].map(() => number);
  const phrases = [...words];
  const fair = Math.floor(room / words.length);
  const widestOf = (/** @type {string[]} */ texts) =>
    Math.max(0, ...texts.map((text) => typefaces.measure(text, styles.edge)));
  for (const relations of pairs.values()) {
    const column = /** @type {number} */ (order.get(relations[0].to));
    const count = counted(relations);
    const tail = count
      ? typefaces.measure(JOINED, styles.edge) + typefaces.measure(String(count), styles.count)
      : 0;
    const label = labelOf(relations);
    const need = (/** @type {number} */ width) => Math.ceil(width + tail + 2 * wire.labelPadX);
    words[column] = Math.max(words[column], need(widestOf(atoms(label).map(({ text }) => text))));
    phrases[column] = Math.max(phrases[column], Math.min(fair, need(widestOf(phrasesOf(label)))));
  }
  for (const wanted of [phrases.map((width, column) => Math.max(width, words[column])), words]) {
    const spare = room - wanted.reduce((sum, one) => sum + one, 0);
    if (spare < 0) continue;
    const share = Math.floor(spare / wanted.length);
    return wanted.map((width) => width + share);
  }
  return null;
}

/**
 * The narrow matrix of a view at one type step within a field, measured and set out as `drawMatrix` draws a matrix,
 * or null when its heads, cells or the boundary's name do not fit there.
 * @param {{ model: any, typefaces: any, icons: any, style: import("../strip.mjs").Style }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ x: number, y: number, width: number, height: number }} field
 * @param {number} index the type step
 * @param {number} stretch the most a row grows toward the field's height, as a multiple of its own
 */
function plan(scene, view, field, index, stretch) {
  const { model, typefaces, style } = scene;
  const styles = figureStyles(POSTER.steps[index], style?.tokens?.style?.figure);
  const metrics = figureMetrics(styles);
  const { card, spacing, wire } = metrics;
  const parts = flowOrder(view);
  const kindOf = (part) => presentation(model, part).label;
  const outside = parts.map((part) => presentation(model, part).outside);
  const bounded = outside.includes(true) && outside.includes(false);
  const runs = bounded ? insideRuns(outside) : [];
  const bracket = bounded ? spacing.boundaryPad : 0;
  const [tick, clear] = [bracket / 2, spacing.labelRowGap / 2];
  const name = model.repository?.name ?? model.title;
  const above = bounded ? styles.boundary.line + spacing.labelRowGap : 0;
  const below = spacing.labelRowGap;
  const top = above + styles.name.line + below;
  // The hub's cells and the counts are drawn where the form draws them (`factsFor`): each reads its own facts.
  const seen = factsFor(style, "emphasis")?.view(view) ?? null;
  const cites = factsFor(style, "citations")?.view(view) ?? null;
  const counted = (relations) =>
    cites ? relations.reduce((sum, relation) => sum + (cites.cited(relation) ?? 0), 0) : 0;
  const corner = wordsOf(model.locale).matrix.corner;
  const pairs = pairsOf(view);
  const gap = card.pad;
  const steps = [false, true].flatMap((one) =>
    NARROW.measures.map((each) => /** @type {[boolean, number]} */ ([one, each])),
  );
  for (const [under, ems] of steps) {
    const measure = ems * styles.name.size;
    const heads = headsOf(scene, parts, styles, card, measure, under);
    if (!heads) continue;
    const kinds = parts.map((part, at) =>
      under || (at && kindOf(parts[at - 1]) === kindOf(part))
        ? []
        : setLines(typefaces, kindOf(part), measure, styles.detail, MATRIX.labelLines),
    );
    if (kinds.some((lines) => !lines)) continue;
    const set = /** @type {string[][]} */ (kinds);
    const kindWidth = Math.ceil(widest(typefaces, set.flat(), styles.detail));
    const left = bracket + kindWidth + gap + heads.width + gap;
    if (typefaces.measure(corner, styles.detail) > left - bracket - gap) continue;
    const order = new Map(parts.map(({ id }, at) => [id, at]));
    const widths = columnWidths(typefaces, styles, wire, {
      pairs,
      order,
      counted,
      number: heads.number + 2 * wire.labelPadX,
      room: field.width - left,
    });
    if (!widths) continue;
    // Each column's cells are set in its own width.
    const marks = new Map();
    for (const [column, width] of widths.entries()) {
      const own = new Map(
        [...pairs].filter(([, relations]) => order.get(relations[0].to) === column),
      );
      const cells = marksOf({
        typefaces,
        styles,
        metrics,
        pairs: own,
        said: { covered: new Set() },
        counted,
        cell: { width, height: Infinity },
        most: NARROW.labelLines,
      });
      if (!cells) break;
      for (const [key, mark] of cells) marks.set(key, mark);
    }
    if (marks.size < pairs.size) continue;
    // Each row is as tall as its own head, or its kind's lines, and the gap between rows.
    const rowHeights = parts.map(
      (_, at) => Math.max(heads.heights[at], set[at].length * styles.detail.line) + below,
    );
    for (const mark of marks.values()) {
      const row = /** @type {number} */ (order.get(mark.relations[0].from));
      rowHeights[row] = Math.max(rowHeights[row], mark.height + 2 * wire.labelPadY);
    }
    const natural = top + rowHeights.reduce((sum, one) => sum + one, 0);
    if (natural > field.height) continue;
    // The rows take the height the field leaves them, each as much more as the others, up to `stretch` times their own.
    const grow = Math.min(stretch, (field.height - top) / (natural - top));
    for (const [row, tall] of rowHeights.entries()) rowHeights[row] = Math.floor(tall * grow);
    const height = top + rowHeights.reduce((sum, one) => sum + one, 0);
    const width = left + widths.reduce((sum, one) => sum + one, 0);
    const x = Math.round(field.x + (field.width - width) / 2);
    const named = bounded
      ? nameOver({
          typefaces,
          styles,
          name,
          field,
          run: runs[0],
          lefts: widths,
          grid: x + left,
          tick,
          clear,
        })
      : null;
    if (bounded && named === null) continue;
    return {
      index,
      styles,
      metrics,
      parts,
      heads,
      kinds: set,
      // A column's head is its part's number, on one line.
      names: heads.numbers.map((number) => [number]),
      columnLabels: new Map(),
      rowLabels: new Map(),
      marks,
      seen,
      cell: { width: Math.max(...widths), height: Math.max(...rowHeights) },
      columnWidths: widths,
      rowHeights,
      bounded,
      runs,
      bracket,
      tick,
      clear,
      name,
      named,
      gap,
      corner,
      side: KEY_SIDE,
      above,
      labelLines: 0,
      below,
      kindWidth,
      rowLabelWidth: 0,
      left,
      top,
      width,
      height,
      natural,
      x,
      y: Math.round(field.y + (field.height - height) / 2),
    };
  }
  return null;
}

/**
 * Where the boundary's name starts on the bracket over the columns of the first run of parts inside, as the matrix
 * sets it (`nameAt`, matrix.mjs) over columns of their own widths: a tick from the run's left, or a tick short of its
 * right end where it would end past the field; or null when it stands within the field neither way.
 * @param {{ typefaces: any, styles: any, name: string, field: { x: number, width: number }, run: [number, number],
 *   lefts: number[], grid: number, tick: number, clear: number }} place `lefts` the columns' widths
 */
function nameOver({
  typefaces,
  styles,
  name,
  field,
  run: [first, last],
  lefts,
  grid,
  tick,
  clear,
}) {
  const at = (/** @type {number} */ index) =>
    grid + lefts.slice(0, index).reduce((sum, one) => sum + one, 0);
  const width = typefaces.measure(name, styles.boundary);
  const from = at(first) + clear + tick;
  if (from + width <= field.x + field.width) return from;
  const start = at(last + 1) - clear - tick - width;
  return start >= field.x ? start : null;
}

/**
 * The narrow matrix of a view in a field at the largest type step it fits at, its rows as tall as the field lets
 * them up to `stretch` times their own height, as the grid's `platesOf` hands a composition back, with no crossing,
 * route or bend, and its natural size; or null where it fits at none.
 * @param {{ model: any, typefaces: any, icons: any, style: import("../strip.mjs").Style }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ x: number, y: number, width: number, height: number }} field
 */
export function narrowMatrix(scene, view, field, stretch) {
  for (let index = POSTER.steps.length - 1; index >= 0; index -= 1) {
    const planned = plan(scene, view, field, index, stretch);
    if (!planned) continue;
    return {
      step: index,
      layout: { measures: { crossings: 0, routes: 0, bends: 0 } },
      natural: { width: planned.width, height: planned.natural },
      figure: drawMatrix(planned, scene),
    };
  }
  return null;
}
