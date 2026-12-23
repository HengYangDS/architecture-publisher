import { presentation } from "../../kinds.mjs";
import { laneOf, layoutView, placementOf } from "../../layout/grid.mjs";
import { lonesMoved } from "../../layout/rows.mjs";
import { Refusal } from "../../refusal.mjs";
import { balanceOf } from "../balance.mjs";
import { justify } from "../justify.mjs";
import { compare, labelPlaceOf, wrappingsOf } from "../plate.mjs";
import { POSTER, figureMetrics, figureStyles } from "../tokens.mjs";

/**
 * A figure's structure: which cards share a row and which column each stands on, chosen from the view's parts and
 * relations, the region the page gives the figure and the type step, and never from a word. Two languages of a work
 * have one graph, so they have one structure; their words are set on it afterwards (`plateOn`, src/poster/plate.mjs).
 *
 * Every candidate is laid out with one card and one label in place of each part's and each relation's own, spans the
 * region's columns from the first to the last and its height from the first row to the last. The best is the one whose
 * wires a reader misreads least and that leaves the smallest blank (`COST`).
 *
 * `arrangement` names the place of every card, its row and its column: structures that share it differ in the ways their wires take alone.
 *
 * @typedef {{ id: string, arrangement: string, rows: import("../../layout/rows.mjs").Row[], limit: number, flat: boolean, moved?: string[],
 *   bounded?: boolean, placement: ReturnType<typeof placementOf>, clearTurns: boolean, trunked: boolean,
 *   height: number, rank: number[] }} Structure
 */

/**
 * What a figure costs a reader, in one unit. Wires that cross are seen first, then a route read as another card's or
 * another wire's. A wire that runs round the outside of the region leaves its page's column for the
 * margin, and is the last resort. The largest blank rectangle costs one for each fiftieth of the region it covers over the share any
 * figure of cards and wires leaves. Rows too few for the region's height are held apart by channels of bare wire,
 * which no rectangle finds, since the wires cut it: each time over `loose` that the channels are drawn out costs as
 * much as two crossings.
 */
const COST = Object.freeze({
  crossing: 3,
  route: 2,
  lane: 16,
  blank: 50,
  left: 0.08,
  stretch: 6,
  loose: 1.6,
});
export const faultsOf = (
  /** @type {{ crossings: number, routes: number }} */ { crossings, routes },
) => COST.crossing * crossings + COST.route * routes;

/** The structures already chosen, by view. */
const chosen = new WeakMap();

/**
 * The region's columns at one type step: the field a figure is laid out in, which reaches `hang` px past the region on
 * each side so a lane or the boundary's edge runs outside the cards while they stand on the region's own edges, and the
 * widest a card may be: `card` ems of its name, so that wires keep a way between the columns, and never more than
 * `columns` of them side by side leave.
 * @param {{ width: number, height: number }} region the box the cards fill, in px
 * @param {number} step
 * @param {any} look the style's figure look
 */
export function columnsIn(region, step, look) {
  const { spacing } = figureMetrics(figureStyles(POSTER.steps[step], look));
  const hang = { x: laneOf(spacing), y: spacing.rowPad };
  const { columns, card } = look.grid;
  return {
    hang,
    field: {
      x: 0,
      y: 0,
      width: region.width + 2 * hang.x,
      height: region.height + 2 * hang.y,
    },
    widest: Math.min(
      Math.round(card * POSTER.steps[step].name),
      Math.floor((region.width - (columns - 1) * spacing.column) / columns),
    ),
  };
}

/**
 * The structures a view can take in a region at one type step, best first; none where no arrangement of its rows fits.
 * @param {any} model
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, height: number }} region
 * @param {number} step
 * @param {any} look the style's figure look, whose `grid.columns` is the most cards a row holds
 * @returns {Structure[]}
 */
export function structuresOf(model, view, region, step, look) {
  if (!chosen.has(view)) chosen.set(view, new Map());
  const known = chosen.get(view);
  const key = JSON.stringify([region.width, region.height, step, look.grid]);
  if (!known.has(key))
    known.set(key, [...candidates(model, view, region, step, look)].sort(byRank));
  return known.get(key);
}

const byRank = (/** @type {Structure} */ a, /** @type {Structure} */ b) => compare(a.rank, b.rank);

/**
 * The sets of rows a region of so many columns holds: those a plate tries (`wrappingsOf`), and each with its lone cards
 * set in a neighbouring row as far as the region's columns go, since a card alone in its row leaves the rest of the
 * row blank. A view that declares tiers has one set, its tiers, each cut only into as many rows as the columns ask.
 */
function rowsWithin(model, view, columns) {
  const held = wrappingsOf(model, view).filter(({ rows }) =>
    rows.every(({ members }) => members.length <= columns),
  );
  // A declared tier is a statement of the author's: its row is cut only where the region has fewer columns.
  if (view.tiers) return held.slice(0, 1);
  const known = new Set(held.map(namesOf));
  const joined = held
    .filter(({ moved }) => !moved)
    .flatMap((set) =>
      lonesMoved(set.rows, view.relations, columns).map(({ rows, moved }) => ({
        ...set,
        rows,
        moved,
      })),
    )
    .filter((set) => !known.has(namesOf(set)) && known.add(namesOf(set)));
  return [...held, ...joined];
}

/** A set of rows by the cards each holds, whatever their order, since placement orders them. */
const namesOf = ({ rows }) => JSON.stringify(rows.map(({ members }) => members.toSorted()));

function* candidates(model, view, region, step, look) {
  const styles = figureStyles(POSTER.steps[step], look);
  const own = figureMetrics(styles);
  const { hang, field, widest } = columnsIn(region, step, look);
  // A relation's words decide which relations share a bus, so here each keeps its own.
  const wordless = {
    ...view,
    relations: view.relations.map((relation) => ({ ...relation, label: relation.id, details: [] })),
  };
  const outside = new Set(
    view.components.filter((part) => presentation(model, part).outside).map(({ id }) => id),
  );
  const height = Math.max(
    own.card.minimumHeight,
    2 * own.card.pad + styles.name.line + own.card.detailGap + styles.detail.line,
  );
  const place = labelPlaceOf(styles, own);
  const label = (/** @type {any} */ _relation, /** @type {number} */ most = place) => ({
    width: Math.min(place, most),
    height: 2 * styles.edge.line + 2 * own.wire.labelPadY,
    lines: [{ text: "", role: /** @type {const} */ ("label") }],
  });
  const { columns } = look.grid;
  /** @type {Array<"all" | "inside" | null>} */
  const centrings = outside.size ? ["all", "inside", null] : ["all", null];
  for (const [order, set] of rowsWithin(model, wordless, columns).entries()) {
    // A tier's name takes no column of the region: every plate of the style keeps the same columns.
    const rows = set.rows.map((row) => ({ ...row, label: null }));
    for (const centring of centrings)
      for (const trunked of set.trunk ? [false, true] : [false])
        for (const clearTurns of [true, false]) {
          const metrics = {
            contentWidth: () => field.width,
            card: {
              minWidth: widest,
              maxWidth: widest,
              natural: () => widest,
              height: () => height,
              rowHeight: () => height,
            },
            label,
            external: (/** @type {{ id: string }} */ { id }) => outside.has(id),
            centring,
            lanes: true,
            clearTurns,
            trunked,
            spans: true,
            arrow: own.wire.arrow,
            spacing: { ...own.spacing, columnSpread: Infinity, inset: hang.x },
          };
          const laid = laidOut(wordless, rows, metrics);
          if (!laid) continue;
          // Every label is given two lines. A structure that stands only where each row of labels takes one is kept
          // behind every other, since the words of one language may take one line where another's take two.
          const lines = laid.layout.channels.reduce(
            (sum, { labelRows }) => sum + labelRows.length,
            0,
          );
          if (laid.layout.height - lines * styles.edge.line > field.height + 1) continue;
          const tight = laid.layout.height > field.height + 1 ? 1 : 0;
          if (trunked && !laid.layout.trunked) continue;
          const { crossings, routes, bends } = laid.layout.measures;
          const spread = justify(laid.layout, field.height, { bound: Infinity });
          const blank = blankOf(spread, field, hang);
          const cost =
            faultsOf({ crossings, routes }) +
            COST.lane * lanesUsed(laid.layout, hang.x, field.width) +
            Math.round(COST.blank * Math.max(0, blank - COST.left)) +
            Math.round(COST.stretch * Math.max(0, spread.stretch - COST.loose));
          yield {
            ...set,
            id: `${order}|${centring}|${trunked}|${clearTurns}`,
            arrangement: JSON.stringify([laid.placement.order, [...laid.placement.position]]),
            rows,
            placement: laid.placement,
            clearTurns,
            trunked,
            height: laid.layout.height,
            rank: [tight, cost, crossings, routes, bends, laid.layout.height, order],
          };
        }
  }
}

/**
 * The share of the region the largest blank rectangle of a figure spread over it covers: its cards, its labels and its
 * wires are the ink.
 */
function blankOf({ cards, labels, paths }, field, hang) {
  const mass = (/** @type {any} */ { x, y, width, height }) => ({
    x,
    y,
    width,
    height,
    kind: /** @type {const} */ ("mass"),
  });
  const wires = paths.flatMap(({ points }) =>
    points.slice(1).map(([x, y], at) => {
      const [fromX, fromY] = points[at];
      return {
        x: Math.min(x, fromX),
        y: Math.min(y, fromY),
        width: Math.abs(x - fromX) + 1,
        height: Math.abs(y - fromY) + 1,
        kind: /** @type {const} */ ("stroke"),
      };
    }),
  );
  const region = {
    x: hang.x,
    y: hang.y,
    width: field.width - 2 * hang.x,
    height: field.height - 2 * hang.y,
  };
  return balanceOf([...[...cards.values()].map(mass), ...labels.map(mass), ...wires], region, field)
    .emptyShare;
}

/** On how many sides a wire runs outside the region's own edges: a lane there leaves the page's column. */
function lanesUsed({ paths }, hang, width) {
  const across = paths.flatMap(({ points }) => points.map(([x]) => x));
  return Number(Math.min(...across) < hang) + Number(Math.max(...across) > width - hang);
}

/** The layout of one set of rows, or null where the engine cannot place or wire them. */
function laidOut(view, rows, metrics) {
  try {
    const placement = placementOf(view, rows, metrics);
    return { placement, layout: layoutView(view, metrics, { rows, placement, settled: true }) };
  } catch (error) {
    if (error instanceof Refusal && error.code.startsWith("layout_")) return null;
    throw error;
  }
}
