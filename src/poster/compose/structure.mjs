import { HOUSE } from "../../house.mjs";
import { presentation } from "../../kinds.mjs";
import { laneOf, layoutView, placementOf } from "../../layout/grid.mjs";
import { lonesMoved } from "../../layout/rows.mjs";
import { Refusal } from "../../refusal.mjs";
import { balanceOf } from "../balance.mjs";
import { justify } from "../justify.mjs";
import { STRIP, factsFor } from "../strip.mjs";
import { compare, labelPlaceOf, wrappingsOf } from "../plate.mjs";
import { POSTER, figureMetrics, figureStyles, ringLabelOf } from "../tokens.mjs";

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
 *   bounded?: boolean, placement: ReturnType<typeof placementOf>, clearTurns: boolean, trunked: boolean, around: boolean,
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
/**
 * What a layout's wires cost a reader: those that cross, those misread, and those run round the outside.
 * @param {any} layout laid out in its field
 * @param {{ x: number }} hang
 * @param {number} width the field's width
 */
export function faultsOf({ measures, paths }, hang, width) {
  const { crossings, routes } = measures;
  // On how many sides a wire runs outside the region's own edges: a lane there leaves the page's column.
  const across = paths.flatMap(({ points }) => points.map(([x]) => x));
  const lanes = Number(Math.min(...across) < hang.x) + Number(Math.max(...across) > width - hang.x);
  return {
    lanes,
    cost: COST.crossing * crossings + COST.route * routes + COST.lane * lanes,
  };
}

/**
 * Whether a figure may run a wire outside its region at a type step: where the page leaves a lane's room beside it, and
 * elsewhere at the least step alone, where no smaller type is left to hold the wire between the cards.
 * @param {{ aside?: number }} region
 * @param {{ x: number }} hang
 * @param {number} step
 */
export const mayLeave = ({ aside = 0 }, hang, step) =>
  aside >= hang.x || step === HOUSE.plates.grid.steps.at(-1);

/** The structures already chosen, by view. */
const chosen = new WeakMap();

/** The letters a name's width is counted in: each once, as a face's own average. */
const LETTERS = "abcdefghijklmnopqrstuvwxyz";

/**
 * The region's columns at one type step: the field a figure is laid out in, which reaches `hang` px past the region on
 * each side so a lane or the boundary's edge runs outside the cards while they stand on the region's own edges, and the
 * widest a card may be. A card holds a name of `letters` letters in the style's own face, and `way` ems of a name lie
 * between each two for the wires (`plates.grid`, src/house.json); the region takes the number of columns whose cards
 * come nearest to that, and the ways keep their width.
 * @param {{ typefaces: any, style: any }} scene
 * @param {{ width: number, height: number }} region the box the cards fill, in px
 * @param {number} step
 */
export function columnsIn({ typefaces, style }, region, step) {
  const styles = figureStyles(POSTER.steps[step], style.tokens.style?.figure);
  const { spacing, card } = figureMetrics(styles);
  const hang = { x: laneOf(spacing), y: spacing.rowPad };
  const { letters } = HOUSE.plates.grid;
  const way = HOUSE.plates.grid.way * styles.name.size;
  const asked = (letters / LETTERS.length) * typefaces.measure(LETTERS, styles.name) + 2 * card.pad;
  const columns = Math.max(1, Math.round((region.width + way) / (asked + way)));
  return {
    hang,
    columns,
    field: {
      x: 0,
      y: 0,
      width: region.width + 2 * hang.x,
      height: region.height + 2 * hang.y,
    },
    widest: Math.floor(Math.min(asked, (region.width - (columns - 1) * way) / columns)),
  };
}

/**
 * The structures a view can take in a region at one type step, best first; none where no arrangement of its rows fits.
 * @param {{ model: any, typefaces: any, style: any }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, height: number, aside?: number }} region
 * @param {number} step
 * @returns {Structure[]}
 */
export function structuresOf(scene, view, region, step) {
  if (!chosen.has(view)) chosen.set(view, new Map());
  const known = chosen.get(view);
  const { style } = scene;
  const strips = factsFor(style, "strip") !== null;
  const { width, height, aside } = region;
  const key = JSON.stringify([width, height, aside, step, style.tokens.style?.name, strips]);
  if (!known.has(key)) known.set(key, [...candidates(scene, view, region, step)].sort(byRank));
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

/** The views stood in for, by view: placement keeps what it derives from a view's rows, so each step asks one object. */
const stoodIn = new WeakMap();

/** A view without its words. A relation's words decide which relations share a bus, so here each keeps its own. */
function wordlessOf(view) {
  if (!stoodIn.has(view))
    stoodIn.set(view, {
      ...view,
      relations: view.relations.map((one) => ({ ...one, label: one.id, details: [] })),
    });
  return stoodIn.get(view);
}

function* candidates(scene, view, region, step) {
  const { model, style } = scene;
  const styles = figureStyles(POSTER.steps[step], style.tokens.style?.figure);
  const own = figureMetrics(styles);
  const { hang, columns, field, widest } = columnsIn(scene, region, step);
  const wordless = wordlessOf(view);
  const outside = new Set(
    view.components.filter((part) => presentation(model, part).outside).map(({ id }) => id),
  );
  const height =
    2 * own.card.margin +
    styles.name.line +
    (factsFor(style, "strip") ? 2 * own.card.stripGap + STRIP.thickness : own.card.detailGap) +
    styles.detail.line;
  const place = labelPlaceOf(styles, own);
  const label = (/** @type {any} */ relation, /** @type {number} */ most = place) =>
    // A sheet's relation is a ring in every language, so its own ring is its place.
    ringLabelOf(style, relation) ?? {
      width: Math.min(place, most),
      height: 2 * styles.edge.line + 2 * own.wire.labelPadY,
      lines: [{ text: "", role: /** @type {const} */ ("label") }],
    };
  for (const placed of placements())
    for (const clearTurns of [true, false])
      // The layout runs a wire round the outermost cards wherever that crosses one wire less. A figure that does so is
      // laid out again with its wires kept between them, and the two are weighed as figures.
      for (const around of [true, false]) {
        const { order, set, rows, metrics, trunked, placement, arrangement } = placed;
        const layout = refusable(() =>
          layoutView(wordless, { ...metrics, clearTurns, around }, { rows, placement }),
        );
        if (!layout) continue;
        const faults = faultsOf(layout, hang, field.width);
        if (faults.lanes && !mayLeave(region, hang, step)) continue;
        // A layout that split its trunk is the plain figure on a placement costed for a trunk.
        const made = trunked && !layout.trunked ? null : weighed(layout, faults.cost);
        if (made)
          yield {
            ...set,
            id: `${order}|${arrangement}|${trunked}|${clearTurns}|${around}`,
            arrangement,
            rows,
            placement,
            clearTurns,
            trunked,
            around,
            height: layout.height,
            rank: [placement.spans ? 0 : 1, ...made, order],
          };
        if (around && !faults.lanes) break;
      }

  /** Every placement of the view's cards the region offers, each arrangement once with and without a trunk. */
  function* placements() {
    /** @type {Array<"all" | "inside" | null>} */
    const centrings = outside.size ? ["all", "inside", null] : ["all", null];
    const seen = new Set();
    for (const [order, set] of rowsWithin(model, wordless, columns).entries()) {
      const { rows } = set;
      const ways = centrings.flatMap((centring) =>
        (set.trunk ? [false, true] : [false]).map((trunked) => ({ centring, trunked })),
      );
      for (const { centring, trunked } of ways) {
        const metrics = metricsOf(centring, trunked);
        const placed = refusable(() => placementOf(wordless, rows, metrics));
        for (const placement of placed ? [placed, ...spreadOut(placed, outside)] : []) {
          // Two centrings often give one placement, which is laid out once.
          const arrangement = JSON.stringify([placement.order, [...placement.position]]);
          if (seen.has(`${arrangement}|${trunked}`)) continue;
          seen.add(`${arrangement}|${trunked}`);
          yield { order, set, rows, metrics, trunked, placement, arrangement };
        }
      }
    }
  }

  /** The metrics of cards alike and labels alike on the region's columns. */
  function metricsOf(
    /** @type {"all" | "inside" | null} */ centring,
    /** @type {boolean} */ trunked,
  ) {
    return {
      contentWidth: field.width,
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
      trunked,
      spans: true,
      arrow: own.wire.arrow,
      spacing: { ...own.spacing, inset: hang.x },
    };
  }

  /** A layout's rank as a figure of the region, or null where it does not stand there. */
  function weighed(layout, faults) {
    // Every label is given two lines. A structure that stands only where each row of labels takes one is kept behind
    // every other, since the words of one language may take one line where another's take two.
    const lines = layout.channels.reduce((sum, { labelRows }) => sum + labelRows.length, 0);
    if (layout.height - lines * styles.edge.line > field.height + 1) return null;
    const { crossings, routes, bends } = layout.measures;
    const spread = justify(layout, field.height);
    const cost =
      faults +
      Math.round(COST.blank * Math.max(0, blankOf(spread, field, hang) - COST.left)) +
      Math.round(COST.stretch * Math.max(0, spread.stretch - COST.loose));
    return [
      layout.height > field.height + 1 ? 1 : 0,
      cost,
      crossings,
      routes,
      bends,
      layout.height,
    ];
  }
}

/**
 * A placement with each row of several cards spread evenly over the region's columns, in the row's own order. Placement
 * keeps a row's cards near the cards they relate to, which leaves a row of two in the middle of a region of four; spread,
 * the row takes its sides. None where a row holds parts inside the repository and outside, which one boundary keeps
 * apart, nor where a row of parts outside stands between two of parts inside, which the boundary spread would take in.
 * @param {ReturnType<typeof placementOf>} placed
 * @param {Set<string>} outside
 */
function spreadOut(placed, outside) {
  const { order, position, slots } = placed;
  const kinds = order.map((row) => new Set(row.map((id) => outside.has(id))));
  const inside = kinds.flatMap((kind, at) => (kind.has(false) ? [at] : []));
  const parted = kinds.some(
    (kind, at) => kind.has(true) && at >= inside[0] && at <= /** @type {number} */ (inside.at(-1)),
  );
  const wide = order.filter((row) => row.length > 1);
  if (parted || !wide.length) return [];
  const spread = new Map(position);
  for (const row of wide)
    for (const [at, id] of row.entries())
      spread.set(id, Math.round((at * (slots - 1)) / (row.length - 1)));
  return [{ ...placed, position: spread, spans: true }];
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

/** What the engine makes of a set of rows, or null where it cannot place or wire them. */
function refusable(make) {
  try {
    return make();
  } catch (error) {
    if (error instanceof Refusal && error.code.startsWith("layout_")) return null;
    throw error;
  }
}
