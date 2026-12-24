import { HOUSE } from "../../house.mjs";
import { presentation } from "../../kinds.mjs";
import { crossingsOn, drawnIn, laneOf, layoutView, placementOf } from "../../layout/grid.mjs";
import { arrangedRows, effortFor } from "../../layout/arrange.mjs";
import { trunkable } from "../../layout/placement.mjs";
import { lonesMoved } from "../../layout/rows.mjs";
import { Refusal } from "../../refusal.mjs";
import { balanceOf } from "../balance.mjs";
import { boundaryOf } from "../boundary.mjs";
import { justify } from "../justify.mjs";
import { STRIP, factsFor } from "../strip.mjs";
import { compare, labelPlaceOf, wiredWidth, wordedLabel, wrappingsOf } from "../plate.mjs";
import { wordsOf } from "../../locale.mjs";
import { POSTER, figureMetrics, figureStyles, linesOf, ringLabelOf } from "../tokens.mjs";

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
 *   bounded?: boolean, arranged?: true, ordered?: boolean, placement: ReturnType<typeof placementOf>, clearTurns: boolean, trunked: boolean, around: boolean, sides: boolean,
 *   height: number, crossings: number, rank: number[] }} Structure
 */

/**
 * What a figure costs a reader, in one unit. Wires that cross are seen first, then a route read as another card's or
 * another wire's. A wire that runs round the outside of the region costs less than a crossing, and more than a way
 * between the cards that crosses as few. The largest blank rectangle costs one for each fiftieth of the region it covers over the share any
 * figure of cards and wires leaves. Rows too few for the region's height are held apart by channels of bare wire,
 * which no rectangle finds, since the wires cut it: each time over `loose` that the channels are drawn out costs as
 * much as two crossings.
 */
const COST = Object.freeze({
  crossing: 8,
  route: 2,
  lane: 2,
  bend: 0.5,
  blank: 50,
  left: 0.08,
  stretch: 6,
  loose: 1.6,
});
/**
 * What a layout's wires cost a reader: those that cross, those misread, and those run round the outside.
 * `reach` is how far the furthest, or its words, run past the region.
 * @param {any} layout laid out in its field
 * @param {{ x: number }} hang
 * @param {number} width the field's width
 */
export function faultsOf({ measures, paths, labels }, hang, width) {
  const { crossings, routes, bends } = measures;
  // On how many sides a wire runs outside the region's own edges: a lane there leaves the page's column.
  const across = [
    ...paths.flatMap(({ points }) => points.map(([x]) => x)),
    ...labels.flatMap(({ x, width: words }) => [x, x + words]),
  ];
  const past = [hang.x - Math.min(...across), Math.max(...across) - (width - hang.x)];
  const lanes = past.filter((reach) => reach > 0).length;
  return {
    lanes,
    reach: Math.max(0, ...past),
    margins: /** @type {[number, number]} */ (past.map((reach) => Math.max(0, Math.ceil(reach)))),
    cost: COST.crossing * crossings + COST.route * routes + COST.lane * lanes + COST.bend * bends,
  };
}

/**
 * Whether a figure may run a wire `reach` px outside its region at a type step: where the page leaves a lane's room
 * beside it, and elsewhere at the least step alone, where no smaller type is left to hold the wire between the cards.
 * @param {{ aside?: number }} region
 * @param {{ x: number }} hang
 * @param {number} reach
 * @param {number} step
 */
export const mayLeave = ({ aside = 0 }, hang, reach, step) =>
  reach <= 0 || aside >= hang.x || step === HOUSE.plates.grid.steps.at(-1);

/** The room between two rows that holds a relation's words in two lines. */
const channelOf = (/** @type {any} */ metrics, /** @type {any} */ styles) =>
  metrics.spacing.minChannel + 2 * styles.edge.line + 2 * metrics.wire.labelPadY;

/** The ways a figure's wires may be led: with the cards' sides open to them or not, and round the outermost or not. */
const LED = Object.freeze([
  { sides: false, around: true },
  { sides: false, around: false },
  { sides: true, around: true },
  { sides: true, around: false },
]);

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
  const widest = Math.floor(Math.min(asked, (region.width - (columns - 1) * way) / columns));
  return {
    hang,
    columns,
    field: {
      x: 0,
      y: 0,
      width: region.width + 2 * hang.x,
      height: region.height + 2 * hang.y,
    },
    widest,
    // A part drawn without a box is no narrower than half a card, in any words, so that its wires have the same room.
    least: Math.round(widest / 2),
  };
}

/**
 * The structures a view can take in a region at one type step, best first; none where no arrangement of its rows fits.
 * @param {{ model: any, typefaces: any, style: any }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, height: number, aside?: number }} region
 * @param {number} step
 * @param {boolean} [wide] whether to lay out more of them than the first that cross fewest
 * @returns {Structure[]}
 */
export function structuresOf(scene, view, region, step, wide = false) {
  if (!chosen.has(view)) chosen.set(view, new Map());
  const known = chosen.get(view);
  const { style } = scene;
  const strips = factsFor(style, "strip") !== null;
  const { width, height, aside } = region;
  const key = JSON.stringify([width, height, aside, step, style.tokens.style?.name, strips, wide]);
  if (!known.has(key)) {
    const found = new Map(
      [...candidates(scene, view, region, step, wide)].map((one) => [one.id, one]),
    );
    known.set(key, [...found.values()].sort(byRank));
  }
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

/**
 * How many sets of rows are sought for their few crossings, how many of all are laid out at a time and how many at
 * least where the words of a view stand on none of the first, how many are
 * tried before a view is held too dense, and how many are weighed in every way.
 */
const SETS = Object.freeze({ arranged: 120, laid: 10, wide: 60, tried: 150, weighed: 2 });

/**
 * The sets of rows whose graph crosses least (src/layout/arrange.mjs), each in the order it was found and in whatever
 * order placement gives it. The rows above follow the relations' direction, which settles most crossings before a card
 * has its place.
 */
function rowsArranged(view, sets, room) {
  const relations = view.relations.filter(({ from, to }) => from !== to);
  return arrangedRows(
    view.components.map(({ id }) => id),
    relations,
    {
      ...room,
      starts: sets.map(({ rows }) => rows.map(({ members }) => members)),
      sets: Math.ceil(SETS.arranged * effortFor(relations.length)),
    },
  ).flatMap((members, at) => {
    const rows = members.map((ids, at) => ({ id: `row-${at + 1}`, label: null, members: ids }));
    const set = {
      rows,
      limit: room.columns,
      flat: false,
      arranged: true,
      trunk: trunkable(members, relations),
    };
    // The order is the search's own; placement tries every other for the first few alone, since it asks them all.
    return at < SETS.laid ? [{ ...set, ordered: true }, set] : [{ ...set, ordered: true }];
  });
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

function* candidates(scene, view, region, step, wide) {
  const { model, style } = scene;
  const styles = figureStyles(POSTER.steps[step], style.tokens.style?.figure);
  const own = figureMetrics(styles);
  const { hang, columns, field, widest, least } = columnsIn(scene, region, step);
  const wordless = wordlessOf(view);
  const outside = new Set(
    view.components.filter((part) => presentation(model, part).outside).map(({ id }) => id),
  );
  const height =
    2 * own.card.margin +
    styles.name.line +
    (factsFor(style, "strip") ? 2 * own.card.stripGap + STRIP.thickness : own.card.detailGap) +
    styles.detail.line;
  const boxed = style.tokens.style?.figure?.box !== false;
  const place = labelPlaceOf(styles, own);
  const words = wordsOf(model.locale);
  const pad = 2 * own.wire.labelPadX;
  /** The width `plateOn` sets on this relation's label with its words. */
  const wordedWidth = (/** @type {any} */ relation) => {
    const line = wordedLabel(relation, Infinity, {
      typefaces: scene.typefaces,
      words,
      styles,
      wire: own.wire,
      style,
    });
    if ("ring" in line) return line.width;
    let room = place;
    let set =
      line.lines.length === 1
        ? line
        : wordedLabel(relation, room - pad, {
            typefaces: scene.typefaces,
            words,
            styles,
            wire: own.wire,
            style,
          });
    while (set.lines.length > 2 && room < own.wire.maximumLabel) {
      room += styles.edge.size;
      set = wordedLabel(relation, room - pad, {
        typefaces: scene.typefaces,
        words,
        styles,
        wire: own.wire,
        style,
      });
    }
    return Math.max(room, set.width);
  };
  const label = (/** @type {any} */ relation, /** @type {number} */ most = place) =>
    // A sheet's relation is a ring in every language, so its own ring is its place. Words keep their place between two
    // cards of a row too: a gap that is narrower sends them round by another way, which crosses what a straight arrow
    // does not. The rows an author declares stand as they are, so there the words take what the gap leaves.
    ringLabelOf(style, relation) ?? {
      width: view.tiers ? Math.min(wordedWidth(relation), most) : wordedWidth(relation),
      height: 2 * styles.edge.line + 2 * own.wire.labelPadY,
      lines: [{ text: "", role: /** @type {const} */ ("label") }],
    };
  const held = rowsWithin(model, wordless, columns);
  const room = {
    columns,
    // The rows the region holds with a relation's words between each two.
    most: Math.floor((field.height + channelOf(own, styles)) / (height + channelOf(own, styles))),
    outside: (/** @type {string} */ id) => outside.has(id),
  };
  const sets = [
    ...held,
    ...(view.tiers || !held.length ? [] : rowsArranged(wordless, held, room)),
  ].map((set, order) => ({ ...set, order }));
  // Every set is asked first how many wires its ways cross, which takes no routing; those that cross fewest are laid out
  // in one way, a few at a time, for as long as the best figure crosses more than the next may; and the best of these in
  // every way.
  const asked = sets
    .map((set) => ({
      set,
      crossings: Math.min(
        Infinity,
        ...[...placements(set, true)].map(({ rows, metrics, placement }) =>
          crossingsOn(wordless, { ...metrics, around: true }, { rows, placement }),
        ),
      ),
    }))
    .sort((a, b) => a.crossings - b.crossings || a.set.order - b.set.order);
  // A view of many wires is laid out on fewer sets, each of which takes the longer.
  const effort = effortFor(wordless.relations.length);
  const laid = Math.max(SETS.weighed, Math.ceil(SETS.laid * effort));
  const tried = Math.ceil(SETS.tried * effort);
  /** @type {Array<{ set: any, best: any }>} */
  const once = [];
  const floor = wide ? Math.ceil(SETS.wide * effort) : 0;
  for (
    let from = 0;
    from < asked.length && (from < floor || crossed(asked[from].crossings));
    from += laid
  ) {
    // A view none of whose first sets stands is too dense for the region at this type step.
    if (from >= tried && !once.length) break;
    for (const { set } of asked.slice(from, from + laid)) {
      const made = [...drawnWith(set, true)].sort(byRank);
      yield* made;
      if (made.length) once.push({ set, best: made[0] });
    }
    once.sort((a, b) => byRank(a.best, b.best));
  }
  for (const { set } of once.slice(0, SETS.weighed)) yield* drawnWith(set, false);
  // Where none stands in that one way, any way of the first will do.
  if (!once.length)
    for (const { set } of asked.slice(0, SETS.weighed)) yield* drawnWith(set, false);

  /** Whether the best figure so far crosses more wires than one that is asked for so many may. */
  function crossed(/** @type {number} */ least) {
    return least < Infinity && (!once.length || once[0].best.crossings > least);
  }

  /** The structures of one set of rows: in every way its wires can be led, or in the one tried first. */
  function* drawnWith(/** @type {any} */ set, /** @type {boolean} */ quick) {
    for (const placed of placements(set, quick))
      for (const clearTurns of quick ? [true] : [true, false]) {
        /** Whether a figure ran a wire round the outermost cards, by whether the sides were open to it. */
        const lanesOf = new Set();
        // A figure is laid out with its wires at the heads and feet of its cards alone, and with their sides open to them;
        // and one that runs a wire round the outermost cards again with its wires kept between them. All are weighed as
        // figures.
        for (const { sides, around } of LED) {
          if (!around && !lanesOf.has(sides)) continue;
          if (quick && !around) continue;
          const { order, rows, metrics, trunked, arrangement } = placed;
          const laid = (/** @type {any} */ placement) =>
            refusable(() =>
              layoutView(wordless, { ...metrics, clearTurns, around, sides }, { rows, placement }),
            );
          let { placement } = placed;
          let layout = laid(placement);
          if (!layout) continue;
          let faults = faultsOf(layout, hang, field.width);
          const { lanes, margins } = faults;
          if (lanes) lanesOf.add(sides);
          // Where the page leaves an outer wire no paper beside the region, the columns draw in and it runs within.
          if (!mayLeave(region, hang, faults.reach, step)) {
            placement = drawnIn(placement, margins);
            layout = laid(placement);
            if (!layout) continue;
            faults = faultsOf(layout, hang, field.width);
            if (faults.reach > 0) continue;
            faults.cost += COST.lane * lanes;
          }
          // A wire the boundary takes in may bring a part outside in with it: that figure is never drawn.
          if (boundaryOf(layout, own.spacing, linesOf().boundary().stroke / 2)?.encloses) continue;
          // A layout that split its trunk is the plain figure on a placement costed for a trunk.
          const made = trunked && !layout.trunked ? null : weighed(layout, faults.cost);
          if (made)
            yield {
              ...set,
              id: `${order}|${arrangement}|${trunked}|${clearTurns}|${around}|${sides}|${placement === placed.placement ? "" : margins}`,
              arrangement,
              rows,
              placement,
              clearTurns,
              trunked,
              around,
              sides,
              height: layout.height,
              crossings: layout.measures.crossings,
              rank: [placement.spans ? 0 : 1, ...made, order],
            };
        }
      }
  }

  /** Every placement of a set's cards the region offers, each arrangement once with and without a trunk. */
  function* placements(/** @type {any} */ set, /** @type {boolean} */ quick) {
    /** @type {Array<"all" | "inside" | null>} */
    const centrings = quick ? ["all"] : outside.size ? ["all", "inside", null] : ["all", null];
    const seen = new Set();
    const { order, rows } = set;
    const ways = centrings.flatMap((centring) =>
      (set.trunk && !quick ? [false, true] : [false]).map((trunked) => ({ centring, trunked })),
    );
    for (const { centring, trunked } of ways) {
      const metrics = { ...metricsOf(rows, centring, trunked), ordered: set.ordered === true };
      const placed = refusable(() => placementOf(wordless, rows, metrics));
      for (const placement of placed ? [placed, ...spreadOut(placed, outside)] : []) {
        // Two centrings often give one placement, which is laid out once.
        const arrangement = JSON.stringify([placement.order, [...placement.position]]);
        if (seen.has(`${arrangement}|${trunked}`)) continue;
        seen.add(`${arrangement}|${trunked}`);
        yield { order, rows, metrics, trunked, placement, arrangement };
      }
    }
  }

  /** The metrics of cards alike and labels alike on the region's columns. */
  function metricsOf(
    /** @type {import("../../layout/rows.mjs").Row[]} */ rows,
    /** @type {"all" | "inside" | null} */ centring,
    /** @type {boolean} */ trunked,
  ) {
    return {
      contentWidth: field.width,
      card: {
        minWidth: boxed ? widest : least,
        maxWidth: widest,
        // A part without a box is as wide as its words (`plateOn`): here as its wires alone ask, since a figure that
        // stands on the narrowest parts stands in any words.
        natural: boxed ? () => widest : wiredWidth(rows, wordless.relations, own.spacing),
        ...(boxed ? {} : { flush: true }),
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
