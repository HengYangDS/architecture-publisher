import { Refusal, refuse } from "../refusal.mjs";
import { MAXIMUM_LABEL_ROWS, solveChannel } from "./channel-solver/search.mjs";
import {
  buildWires,
  channelGeometry,
  spreadPorts,
  straightArrows,
  straighten,
} from "./channels.mjs";
import { measureLayout, ROUTE } from "./measure.mjs";
import { classifyRelations, placeRows, splitCrossedBuses } from "./placement.mjs";
import { ROW_LIMIT, viewRows } from "./rows.mjs";

/**
 * Lay out one view on the grid with one medium's metrics. Coordinates are local:
 * x runs from 0 to the content width, y from 0 to the returned height.
 *
 * @typedef {{ width: number, height: number, set?: number,
 *   lines: Array<{ text: string, role: "label" | "detail" }> }} LabelBox
 *   `set`, where a medium gives every label one place whatever its words, is the width its own words take of it
 * @typedef {{
 *   contentWidth: number,
 *   card: { minWidth: number, maxWidth: number,
 *     natural?: (component: any) => number, flush?: boolean,
 *     height: (component: any, width: number) => number,
 *     rowHeight?: (cards: Array<{ component: any, width: number }>) => number },
 *   label: (relation: any, maxWidth?: number) => LabelBox,
 *   external: (component: any) => boolean,
 *   centring?: "all" | "inside" | null,
 *   lanes?: boolean, around?: boolean, sides?: boolean,
 *   clearTurns?: boolean,
 *   trunked?: boolean,
 *   spans?: boolean, ordered?: boolean, shared?: boolean,
 *   arrow?: number,
 *   spacing: { column: number, columnSpread?: number, inset: number, stub: number, track: number, bandGap: number,
 *     arrowStub: number, labelGap: number, labelRowGap: number, portSpacing: number, portMargin: number,
 *     separation: number, labelClear: number, minJog: number, clear: number, minChannel: number,
 *     rowPad: number, boundaryPad: number, boundaryBottom: number, boundaryHead: number, join?: number,
 *     turnClear?: number }
 * }} Metrics
 */

/** Port spacings tried for a channel, smallest first. */
const PORT_GAPS = [null, 64, 96, 140];
/** A crossing outranks any difference in channel height or routing score. */
const CROSSING_RANK = 1e6;
/**
 * A wire that turns beside another card than its own reads as that card's, and
 * two wires a reader takes for one read as neither, so each outranks any
 * difference in channel height as well, though not a crossing.
 */
const BORROWED_RANK = 1e4;
/** Row states and pair costs already derived, per planned view. */
const lattices = new WeakMap();

/**
 * Whether a card of the view lies outside the described system, by its id: asked of the medium once a card, since
 * placement asks it in its inner loops.
 * @param {import("../plan/views.mjs").View} view
 * @param {Metrics} metrics
 */
function outsideOf(view, metrics) {
  const outside = new Set(
    view.components.filter((component) => metrics.external(component)).map(({ id }) => id),
  );
  return (/** @type {string} */ id) => outside.has(id);
}

/**
 * Placement of one set of rows on the grid: the expensive half of a layout, and
 * the half that does not depend on card height or channel depth, so a
 * composition that tries several card heights pays for it once.
 * @param {import("../plan/views.mjs").View} view
 * @param {import("./rows.mjs").Row[]} rows
 * @param {Metrics} metrics
 */
export function placementOf(view, rows, metrics) {
  const { spacing } = metrics;
  const external = outsideOf(view, metrics);
  const { contentWidth } = metrics;
  if (!lattices.has(view)) lattices.set(view, new Map());
  const placement = placeRows({
    rows: rows.map(({ members }) => members),
    relations: view.relations.filter(({ from, to }) => from !== to),
    order: new Map(view.components.map(({ id }, index) => [id, index])),
    external,
    rowLimit: ROW_LIMIT,
    contentWidth,
    card: metrics.card,
    columnGap: spacing.column,
    spread: spacing.columnSpread ?? 1,
    inset: spacing.inset,
    clearance: spacing.clear,
    labelWidth: (relation, maxWidth) => metrics.label(relation, maxWidth).width,
    centring: metrics.centring ?? null,
    lattices: lattices.get(view),
    trunks: metrics.trunked === true,
    spans: metrics.spans === true,
    ordered: metrics.ordered === true,
  });
  return { ...placement, contentWidth };
}

/**
 * The room a lane keeps beyond the outermost card or boundary: twice two wires' separation from it and its clearance
 * from the content's edge.
 * @param {Metrics["spacing"]} spacing
 */
export const laneOf = (spacing) => spacing.clear + 2 * spacing.separation + spacing.boundaryPad;

/**
 * A placement drawn in by `margins`, the room its outermost wires take beside its cards on each side: the columns stand
 * so much nearer each other, and the wires in the field the cards had.
 * @template {{ columns: number, pitch: number, margins?: [number, number] }} P
 * @param {P} placement
 * @param {[number, number]} margins beside those it has
 */
export const drawnIn = (placement, [left, right]) => ({
  ...placement,
  pitch: placement.pitch - (left + right) / Math.max(1, placement.columns - 1),
  margins: /** @type {[number, number]} */ ([
    left + (placement.margins?.[0] ?? 0),
    right + (placement.margins?.[1] ?? 0),
  ]),
});

/**
 * A placement chosen for these rows without their words (src/poster/compose/structure.mjs), set in this medium's own
 * metrics: every card keeps the column it was given, the columns divide the content's width between them, and the
 * relations are sorted by the labels they carry.
 * @param {import("../plan/views.mjs").View} view
 * @param {import("./rows.mjs").Row[]} rows
 * @param {Metrics} metrics
 * @param {ReturnType<typeof placementOf>} chosen
 */
export function placedOn(view, rows, metrics, chosen) {
  const { contentWidth } = metrics;
  const width = metrics.card.maxWidth;
  const [left, right] = /** @type {any} */ (chosen).margins ?? [0, 0];
  const room = contentWidth - 2 * metrics.spacing.inset - width - left - right;
  return {
    ...chosen,
    contentWidth,
    width,
    pitch: chosen.columns > 1 ? room / (chosen.columns - 1) : width,
    relations: classifyRelations(
      rows.map(({ members }) => members),
      view.relations.filter(({ from, to }) => from !== to),
      metrics.trunked === true,
      metrics.shared !== false,
    ),
  };
}

/**
 * @param {import("../plan/views.mjs").View} view
 * @param {Metrics} metrics `lanes` lets a medium that draws its own wires run a long relation in a lane beyond the
 *   cards, where every corridor between them crosses a wire; `trunked` runs relations that many wires bring into one card on a trunk
 *   (placement.mjs), and the layout says `trunked` where it draws one
 * @param {{ boundaryName?: string | null, rows?: import("./rows.mjs").Row[],
 *   placement?: ReturnType<typeof placementOf> }} [options]
 */
export function layoutView(view, metrics, options = {}) {
  const rows = options.rows ?? viewRows(view, ROW_LIMIT, outsideOf(view, metrics));
  const placement = options.placement ?? placementOf(view, rows, metrics);
  return drawLayout(view, metrics, rows, placement, options.boundaryName);
}

/**
 * The view's cards on one placement and the wires between them, before any channel is routed: every card as large as its
 * text, on the lattice.
 * @param {import("../plan/views.mjs").View} view
 * @param {Metrics} metrics
 * @param {import("./rows.mjs").Row[]} rows
 * @param {ReturnType<typeof placementOf>} placement
 */
function wiredOn(view, metrics, rows, placement) {
  const { spacing } = metrics;
  const components = new Map(view.components.map((component) => [component.id, component]));
  const external = outsideOf(view, metrics);
  const { contentWidth } = placement;
  const { width: cardWidth, pitch, interval } = placement;
  const order = placement.order;
  // A card is as wide as its own text needs, within its lattice slot, and the
  // cards one column holds take the widest of them, so every column keeps one
  // left and one right edge from row to row and its centre on the lattice. A
  // short card is not a panel of paper around one line; the gap beside it grows
  // instead. A part drawn without a box has no edges to align beyond its column's
  // left, so it keeps its own width.
  const natural = (id) =>
    Math.min(
      cardWidth,
      Math.max(metrics.card.minWidth, metrics.card.natural?.(components.get(id)) ?? cardWidth),
    );
  /** @type {Map<number, number>} */
  const columnWidths = new Map();
  for (const [id, position] of placement.position)
    columnWidths.set(position, Math.max(columnWidths.get(position) ?? 0, natural(id)));
  const widthOf = (id) =>
    metrics.card.flush
      ? natural(id)
      : /** @type {number} */ (
          columnWidths.get(/** @type {number} */ (placement.position.get(id)))
        );
  // Every card of a row is as tall as the row's tallest text, so a row reads on
  // one line; rows differ, so a row of names is not as tall as the row with the
  // most detail. Where the cards' regions stand on shared lines across a row,
  // the row is as tall as its tallest region of each kind together.
  const { rowHeight } = metrics.card;
  const rowHeights = order.map((members) =>
    rowHeight
      ? rowHeight(members.map((id) => ({ component: components.get(id), width: widthOf(id) })))
      : Math.max(0, ...members.map((id) => metrics.card.height(components.get(id), widthOf(id)))),
  );
  const used = [...placement.position.values()];
  const usedSpan = ((Math.max(...used) - Math.min(...used)) / 2) * pitch + cardWidth;
  const [left, right] = /** @type {any} */ (placement).margins ?? [0, 0];
  const gridLeft = (contentWidth - usedSpan + left - right) / 2 - (Math.min(...used) / 2) * pitch;
  const columnX = (position) => gridLeft + (position / 2) * pitch;
  const box = new Map(
    [...placement.position].map(([id, position]) => {
      const width = widthOf(id);
      return [
        id,
        {
          x: columnX(position) + (metrics.card.flush ? 0 : (cardWidth - width) / 2),
          cx: columnX(position) + (metrics.card.flush ? width : cardWidth) / 2,
          width,
        },
      ];
    }),
  );
  const internal = rows.map((_, index) => order[index].some((id) => !external(id)));
  const first = internal.indexOf(true);
  const last = internal.lastIndexOf(true);
  const bounded = first >= 0 && interval !== null;
  const insiders = bounded
    ? order
        .slice(first, last + 1)
        .flat()
        .filter((id) => !external(id))
    : [];
  const frame = bounded
    ? /** @type {[number, number]} */ ([
        Math.min(...insiders.map((id) => /** @type {any} */ (box.get(id)).x)) - spacing.boundaryPad,
        Math.max(
          ...insiders.map(
            (id) => /** @type {any} */ (box.get(id)).x + /** @type {any} */ (box.get(id)).width,
          ),
        ) + spacing.boundaryPad,
      ])
    : null;
  // A straight arrow stays in its row, so it neither crosses a bus nor takes a channel.
  const straights = straightArrows({
    order,
    classes: placement.relations,
    box,
    rowHeights,
    spacing,
    label: metrics.label,
  });
  const classes = splitCrossedBuses(
    placement.relations,
    (id) => /** @type {any} */ (box.get(id)).cx,
    rows.length,
    new Set(straights.map(({ relation }) => relation)),
  );
  const wiring = buildWires({
    order,
    classes,
    box,
    cardWidth,
    rowHeights,
    contentWidth,
    columns: placement.columns,
    pitch,
    gridLeft,
    slots: placement.slots,
    frame,
    spacing,
    label: metrics.label,
    straights,
    lanes: metrics.lanes,
    around: metrics.around,
    sides: metrics.sides === true,
    enclosed: ({ from, to }) => bounded && !external(from) && !external(to),
  });
  return {
    spacing,
    external,
    contentWidth,
    cardWidth,
    order,
    rowHeights,
    box,
    first,
    last,
    bounded,
    frame,
    classes,
    wiring,
  };
}

/**
 * How many wires a layout of these rows on this placement would cross, by the ways they take (corridors.mjs): what the
 * search for rows asks of many sets, where a whole layout is asked of few. Infinity where some wire has no way.
 * @param {import("../plan/views.mjs").View} view
 * @param {Metrics} metrics
 * @param {{ rows: import("./rows.mjs").Row[], placement: ReturnType<typeof placementOf> }} on
 */
export function crossingsOn(view, metrics, { rows, placement }) {
  try {
    return wiredOn(view, metrics, rows, placement).wiring.crossings;
  } catch (error) {
    if (error instanceof Refusal) return Infinity;
    throw error;
  }
}

/**
 * One layout of the view's rows on one placement: every card as large as its text, on the lattice.
 * @param {import("../plan/views.mjs").View} view
 * @param {Metrics} metrics
 * @param {import("./rows.mjs").Row[]} rows
 * @param {ReturnType<typeof placementOf>} placement
 * @param {string | null | undefined} boundaryName
 */
function drawLayout(view, metrics, rows, placement, boundaryName) {
  const {
    spacing,
    external,
    contentWidth,
    cardWidth,
    order,
    rowHeights,
    box,
    first,
    last,
    bounded,
    frame,
    classes,
    wiring,
  } = wiredOn(view, metrics, rows, placement);
  // A one-row view's U wires run in a trailing channel below the row, inside the boundary.
  const trailing = wiring.channels.length === rows.length;
  const cardsOf = (index) =>
    (order[index] ?? []).map((id) => ({ id, .../** @type {any} */ (box.get(id)) }));
  for (const channel of wiring.channels) {
    channel.edges =
      frame && ((channel.index >= first && channel.index < last) || trailing) ? frame : [];
    channel.beside = { upper: cardsOf(channel.index), lower: cardsOf(channel.index + 1) };
  }
  spreadPorts(wiring.sides, box, spacing, spacing.portSpacing);
  straighten(wiring.wires, wiring.sides, box, spacing);
  const solutions = wiring.channels.map((channel) =>
    routeChannel(
      channel,
      wiring,
      box,
      cardWidth,
      spacing,
      Boolean(metrics.clearTurns),
      Boolean(metrics.lanes),
    ),
  );

  // Rows and channels from top to bottom; the boundary edge adds its padding to the channel it crosses.
  const head = bounded ? spacing.boundaryPad + spacing.boundaryHead : 0;
  const rowTop = [];
  const offsets = [];
  let cursor = spacing.rowPad + (bounded && first === 0 ? head : 0);
  for (let index = 0; index < rows.length; index += 1) {
    rowTop[index] = cursor;
    if (index < rows.length - 1) {
      const above = bounded && index === last ? spacing.boundaryBottom + 8 : 0;
      const below = bounded && index + 1 === first ? head + 8 : 0;
      offsets.push(above);
      cursor += rowHeights[index] + above + solutions[index].height + below;
    }
  }
  const below = trailing ? solutions[rows.length - 1].height : 0;
  let height =
    rowTop[rows.length - 1] +
    rowHeights[rows.length - 1] +
    below +
    spacing.rowPad +
    (bounded && last === rows.length - 1 ? spacing.boundaryBottom : 0);
  const cards = new Map(
    [...box].map(([id, { x, width }]) => {
      const row = /** @type {number} */ (classes.rowOf.get(id));
      return [id, { x, y: rowTop[row], width, height: rowHeights[row] }];
    }),
  );

  /**
   * A label as it is drawn: as wide as its words within the place its line was routed for. One on a line at the edge of
   * the cards' own field would reach past it, or past the content's where its line runs outside, and moves in along its
   * row until it stands inside, its line still under it.
   */
  const settled = (label) => {
    const width = label.set ?? label.width;
    const middle = label.x + label.width / 2;
    const { inset } = spacing;
    const edge = metrics.lanes && middle >= inset && middle <= contentWidth - inset ? inset : 0;
    const x = Math.max(edge, Math.min(contentWidth - edge - width, middle - width / 2));
    return { ...label, width, x };
  };
  const paths = [];
  const labels = [];
  const arrows = [];
  const channels = [];
  wiring.channels.forEach((channel, index) => {
    const top = rowTop[index] + rowHeights[index];
    const bottom = rowTop[index + 1] ?? top + solutions[index].height;
    const geometry = channelGeometry(
      channel,
      solutions[index],
      top,
      bottom,
      offsets[index] ?? 0,
      spacing,
    );
    paths.push(...geometry.paths);
    labels.push(...geometry.labels.map(settled));
    arrows.push(...geometry.arrows);
    channels.push({
      index,
      top,
      bottom,
      labelRows: geometry.labelRows,
      crossings: solutions[index].crossings,
    });
  });
  for (const {
    relation,
    x,
    rows: [from, to],
  } of wiring.passages)
    for (let row = from; row <= to; row += 1)
      paths.push({
        relations: [relation],
        points: [
          [x, rowTop[row]],
          [x, rowTop[row] + rowHeights[row]],
        ],
      });
  for (const { relation, card, row, from, x, upper } of wiring.sidesteps) {
    const y = rowTop[row] + rowHeights[row] / 2;
    paths.push({
      relations: [relation],
      points: [
        [from, y],
        [x, y],
        [x, upper ? rowTop[row] + rowHeights[row] : rowTop[row]],
      ],
    });
    if (card === relation.to)
      arrows.push({ relations: [relation], x: from, y, direction: x > from ? "left" : "right" });
  }
  for (const { relation, left, right, label, fromLeft, row } of wiring.straights) {
    const y = rowTop[row] + rowHeights[row] / 2;
    paths.push({
      relations: [relation],
      points: [
        [left.x + left.width, y],
        [right.x, y],
      ],
    });
    arrows.push(
      fromLeft
        ? { relations: [relation], x: right.x, y, direction: "right" }
        : { relations: [relation], x: left.x + left.width, y, direction: "left" },
    );
    let center = (left.x + left.width + right.x) / 2;
    // A label in a gap that the boundary crosses moves to the side of the gap away from the edge.
    if (frame)
      for (const edge of frame)
        if (Math.abs(center - edge) < label.width / 2 + 8)
          center =
            edge < center
              ? Math.max(center, edge + label.width / 2 + 10)
              : Math.min(center, edge - label.width / 2 - 10);
    // A label set over another relation's turn reads as that relation's label, so it moves along its wire clear of it.
    const top = y - label.height / 2;
    for (const { relations: others, points } of paths)
      for (const [x, turn] of points.slice(1, -1)) {
        if (others.some(({ id }) => id === relation.id)) continue;
        const across = Math.max(top - turn, turn - top - label.height);
        if (!(across > 0 && across < ROUTE.join)) continue;
        if (!(
          x > center - label.width / 2 - ROUTE.label && x < center + label.width / 2 + ROUTE.label
        ))
          continue;
        const [low, high] = [left.x + left.width + label.width / 2, right.x - label.width / 2];
        const [before, after] = [
          x - ROUTE.label - label.width / 2 - 1,
          x + ROUTE.label + label.width / 2 + 1,
        ];
        center =
          before >= low && (after > high || center - before <= after - center)
            ? before
            : after <= high
              ? after
              : Math.max(low, Math.min(high, center));
      }
    labels.push(
      settled({
        relations: [relation],
        x: center - label.width / 2,
        y: y - label.height / 2,
        width: label.width,
        height: label.height,
        lines: label.lines,
        ...(label.set ? { set: label.set } : {}),
        ...(label.lead ? { lead: label.lead } : {}),
        row,
      }),
    );
  }
  /** @type {{ x: number, y: number, width: number, height: number, outside: string[], name: string | null } | null} */
  let boundary = null;
  if (frame) {
    // The boundary is the region around the parts inside: every inside card's frame with one padding, its first tier
    // free to open a notch. The drawing takes the bands from the cards as drawn (figure.mjs), so here only the
    // region's extent and which cards stand outside it are settled.
    const y = rowTop[first] - head;
    boundary = {
      x: frame[0],
      y,
      width: frame[1] - frame[0],
      height: rowTop[last] + rowHeights[last] + below + spacing.boundaryBottom - y,
      outside: order.flat().filter((id) => external(id)),
      name: boundaryName ?? null,
    };
    // The field holds the whole boundary, its own padding at the foot.
    height = Math.max(height, y + boundary.height + spacing.rowPad);
  }
  const geometry = {
    width: contentWidth,
    height,
    card: { width: cardWidth, height: Math.max(...rowHeights) },
    rows: rows.map((row, index) => ({
      ...row,
      members: order[index],
      top: rowTop[index],
      height: rowHeights[index],
    })),
    cards,
    paths,
    labels,
    arrows,
    arrow: metrics.arrow ?? spacing.arrowStub,
    channels,
    boundary,
  };
  // Paths are relative to the view; the plan names the view the refusal belongs to.
  const measures = measureLayout(geometry);
  if (measures.defects.length)
    refuse(
      "layout_untidy",
      "The view cannot be drawn without overlaps. Reorder its tiers or split the view.",
      measures.defects.map((defect) => ({
        code: defect.code,
        path: "",
        message: `${defect.message} (${defect.relations ?? defect.card})`,
      })),
    );
  return {
    ...geometry,
    // A layout that draws a trunk says so: the plate drops a layout laid out for one that draws none (plate.mjs).
    ...(wiring.wires.some((made) => made.trunk) ? { trunked: true } : {}),
    measures: {
      crossings: measures.crossings,
      bends: measures.bends,
      routes: measures.routes.length,
      routeDefects: measures.routes,
    },
  };
}

/**
 * Solve one channel, widening port spacing only when the default leaves no
 * clean routing. Where the medium draws the wires, `lanes`, the channel's own
 * route defects count with its borrowed ends. With `clearTurns` the channel
 * also takes more label rows to turn no wire beside another card than its own
 * and to part wires that run together; a page that cannot hold the taller
 * channel takes the channel without them.
 */
function routeChannel(channel, wiring, box, cardWidth, spacing, clearTurns, lanes) {
  const keys = [
    ...new Set(
      channel.wires.flatMap((made) => [
        ...made.top.filter((point) => point.id).map((point) => `${point.id}:bottom`),
        ...made.bottom.filter((point) => point.id).map((point) => `${point.id}:top`),
      ]),
    ),
  ];
  /** @type {{ rank: number, gap: number | null, rows: number, clean: boolean,
   *   solution: NonNullable<ReturnType<typeof solveChannel>> } | null} */
  let best = null;
  for (const gap of [...PORT_GAPS, cardWidth]) {
    spreadPorts(wiring.sides, box, spacing, gap ?? spacing.portSpacing, keys);
    straighten(channel.wires, wiring.sides, box, spacing);
    // Wires that cross are the fault a reader sees first, so a spacing that
    // uncrosses them wins whatever height it costs, and a spacing that turns
    // no wire beside another card than its own comes next. While the best
    // still has either, a wider spacing may take more label rows; once one
    // routes clean, a wider spacing is worth searching only for no more rows.
    const solution = solveChannel(
      channel,
      spacing,
      best?.clean ? best.rows : undefined,
      undefined,
      lanes,
    );
    if (!solution) continue;
    const rank =
      solution.crossings * CROSSING_RANK +
      (solution.borrowed + solution.routes) * BORROWED_RANK +
      solution.height * 10 +
      solution.score +
      (gap ?? 0) / 100;
    if (!best || rank < best.rank)
      best = {
        rank,
        gap,
        rows: solution.labelHeights.length,
        clean: !solution.crossings && !solution.borrowed && !solution.routes,
        solution,
      };
  }
  if (!best)
    refuse(
      "layout_channel_unroutable",
      `The relations between rows ${channel.index + 1} and ${channel.index + 2} cannot be wired without overlaps. ` +
        "Reorder the tiers or split the view.",
      channel.wires.map((made) => ({
        code: "layout_channel_unroutable",
        path: `/channels/${channel.index}`,
        message: made.relations.map(({ id }) => id).join(", "),
      })),
    );
  // The ports return to the chosen spacing, where the kept solution was found.
  spreadPorts(wiring.sides, box, spacing, best.gap ?? spacing.portSpacing, keys);
  straighten(channel.wires, wiring.sides, box, spacing);
  // Wires that still cross may uncross with their labels on another row, as
  // two relations into one card can when their labels do not fit side by
  // side, and a wire that turns beside another card may turn on a label row
  // instead, and wires that run together may part on another row: more label
  // rows are tried while each removes some of what fewer rows left. A taller
  // channel costs less than any of them.
  let solution = best.solution;
  const faults = ({ crossings, borrowed, routes }) =>
    crossings * CROSSING_RANK + (clearTurns ? borrowed + routes : 0);
  for (
    let rows = solution.labelHeights.length + 1;
    faults(solution) > 0 && rows <= MAXIMUM_LABEL_ROWS;
    rows += 1
  ) {
    const more = solveChannel(channel, spacing, rows, rows, lanes);
    if (!more || faults(more) >= faults(solution)) break;
    solution = more;
  }
  return solution;
}
