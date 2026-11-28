import { Refusal, refuse } from "../refusal.mjs";
import { MAXIMUM_LABEL_ROWS, solveChannel } from "./channel-solver/search.mjs";
import {
  buildWires,
  channelGeometry,
  spreadPorts,
  straightArrows,
  straighten,
} from "./channels.mjs";
import {
  bandsOf,
  fillRows,
  keepOutsideOut,
  keptFill,
  sidesOf,
  standSides,
  unbusFill,
} from "./fill.mjs";
import { measureLayout } from "./measure.mjs";
import { placeRows, splitCrossedBuses } from "./placement.mjs";
import { LABELLED_ROW_LIMIT, ROW_LIMIT, viewRows } from "./rows.mjs";

/**
 * Lay out one view on the grid with one medium's metrics. Coordinates are local:
 * x runs from 0 to the content width, y from 0 to the returned height.
 *
 * @typedef {{ width: number, height: number, lines: Array<{ text: string, role: "label" | "detail" }> }} LabelBox
 * @typedef {{
 *   contentWidth: (labelled: boolean) => number,
 *   card: { minWidth: number, maxWidth: number,
 *     natural?: (component: any) => number,
 *     height: (component: any, width: number) => number,
 *     rowHeight?: (cards: Array<{ component: any, width: number }>) => number },
 *   label: (relation: any, maxWidth?: number) => LabelBox,
 *   external: (component: any) => boolean,
 *   centring?: "all" | "inside" | null,
 *   lanes?: boolean,
 *   spans?: (component: any) => boolean,
 *   justify?: boolean,
 *   sides?: boolean,
 *   clearTurns?: boolean,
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
 * Placement of one set of rows on the grid: the expensive half of a layout, and
 * the half that does not depend on card height or channel depth, so a
 * composition that tries several card heights pays for it once.
 * @param {import("../plan/views.mjs").View} view
 * @param {import("./rows.mjs").Row[]} rows
 * @param {Metrics} metrics
 */
export function placementOf(view, rows, metrics) {
  const { spacing } = metrics;
  const components = new Map(view.components.map((component) => [component.id, component]));
  const external = (id) => metrics.external(components.get(id));
  const labelled = rows.some(({ label }) => label);
  const contentWidth = metrics.contentWidth(labelled);
  if (!lattices.has(view)) lattices.set(view, new Map());
  const placement = placeRows({
    rows: rows.map(({ members }) => members),
    relations: view.relations.filter(({ from, to }) => from !== to),
    order: new Map(view.components.map(({ id }, index) => [id, index])),
    external,
    rowLimit: labelled ? LABELLED_ROW_LIMIT : ROW_LIMIT,
    contentWidth,
    card: metrics.card,
    columnGap: spacing.column,
    spread: spacing.columnSpread ?? 1,
    inset: spacing.inset,
    clearance: spacing.clear,
    labelWidth: (relation, maxWidth) => metrics.label(relation, maxWidth).width,
    centring: metrics.centring ?? null,
    lattices: lattices.get(view),
  });
  return { ...placement, labelled, contentWidth };
}

/**
 * @param {import("../plan/views.mjs").View} view
 * @param {Metrics} metrics `lanes` lets a medium that draws its own wires give
 *   up lattice width for a lane beyond the cards on each side, where a long
 *   relation runs when every corridor between them crosses a wire; `spans`, where
 *   the medium draws the tiers figure's band, says whether a part's kind may span
 *   the figure; `sides`, with `spans`, stands a side card where the rule takes one;
 *   `justify` spreads each row across the width (src/layout/fill.mjs)
 * @param {{ boundaryName?: string | null, rows?: import("./rows.mjs").Row[],
 *   placement?: ReturnType<typeof placementOf> }} [options]
 */
export function layoutView(view, metrics, options = {}) {
  const components = new Map(view.components.map((component) => [component.id, component]));
  const external = (id) => metrics.external(components.get(id));
  const rows = options.rows ?? viewRows(view, ROW_LIMIT, external);
  const placement = options.placement ?? placementOf(view, rows, metrics);
  const drawn = guarded(view, metrics, rows, placement, options.boundaryName);
  if (!metrics.lanes || !drawn.measures.crossings || !placement.relations.long.length) return drawn;
  const { spacing } = metrics;
  // A lane keeps twice two wires' separation from the outermost card or
  // boundary and its clearance from the content's edge.
  const lane = spacing.clear + 2 * spacing.separation + spacing.boundaryPad;
  const laned = { ...metrics, spacing: { ...spacing, inset: Math.max(spacing.inset, lane) } };
  try {
    const around = guarded(view, laned, rows, placementOf(view, rows, laned), options.boundaryName);
    return around.measures.crossings < drawn.measures.crossings ? around : drawn;
  } catch (error) {
    if (error instanceof Refusal) return drawn;
    throw error;
  }
}

/**
 * One layout of the view's rows on one placement, with the bands and side cards the tiers figure's fill keeps
 * (src/layout/fill.mjs).
 * @param {import("../plan/views.mjs").View} view
 * @param {Metrics} metrics
 * @param {import("./rows.mjs").Row[]} rows
 * @param {ReturnType<typeof placementOf>} placement
 * @param {string | null | undefined} boundaryName
 */
function guarded(view, metrics, rows, placement, boundaryName) {
  const { spans } = metrics;
  const components = new Map(view.components.map((component) => [component.id, component]));
  const spanning = (/** @type {string} */ id) => Boolean(spans?.(components.get(id)));
  const bands = spans ? bandsOf(placement.order, view.relations, spanning) : [];
  const kinds = {
    outside: (/** @type {string} */ id) => metrics.external(components.get(id)),
    spans: spanning,
  };
  const sides =
    spans && metrics.sides
      ? sidesOf(placement.order, placement.position, view.relations, kinds, bands)
      : [];
  return keptFill(
    (fill) => drawLayout(view, metrics, rows, placement, boundaryName, fill),
    { bands, sides },
    Boolean(metrics.justify),
  );
}

/**
 * One layout of the view's rows on one placement, with the cards the band's rule takes drawn as bands and the cards
 * the side card's rule takes standing the figure's height.
 * @param {import("../plan/views.mjs").View} view
 * @param {Metrics} metrics
 * @param {import("./rows.mjs").Row[]} rows
 * @param {ReturnType<typeof placementOf>} placement
 * @param {string | null | undefined} boundaryName
 * @param {{ bands: string[], sides: string[] }} fill
 */
function drawLayout(view, metrics, rows, placement, boundaryName, { bands, sides }) {
  const { spacing } = metrics;
  const components = new Map(view.components.map((component) => [component.id, component]));
  const external = (id) => metrics.external(components.get(id));
  const { labelled, contentWidth } = placement;
  const { width: cardWidth, pitch, interval } = placement;
  const order = placement.order;
  // A card is as wide as its own text needs, within its lattice slot, and the
  // cards one column holds take the widest of them, so every column keeps one
  // left and one right edge from row to row and its centre on the lattice. A
  // short card is not a panel of paper around one line; the gap beside it grows
  // instead.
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
    /** @type {number} */ (columnWidths.get(/** @type {number} */ (placement.position.get(id))));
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
  const gridLeft = (contentWidth - usedSpan) / 2 - (Math.min(...used) / 2) * pitch;
  const columnX = (position) => gridLeft + (position / 2) * pitch;
  const box = new Map(
    [...placement.position].map(([id, position]) => {
      const width = widthOf(id);
      return [
        id,
        {
          x: columnX(position) + (cardWidth - width) / 2,
          cx: columnX(position) + cardWidth / 2,
          width,
        },
      ];
    }),
  );
  // The fill moves the cards off the lattice before anything is wired to them.
  const justified = Boolean(metrics.justify);
  const banded =
    bands.length || justified
      ? fillRows({
          order,
          box,
          external,
          bands,
          justify: justified,
          contentWidth,
          inset: spacing.inset,
        })
      : [];
  // Each side card stands from the top of the first row that is not a band to the foot of the last; a figure whose
  // other rows are bands has no height for one, and is not drawn with it, so that its guard records it upright.
  const spanned = order.flatMap((members, index) =>
    members.length === 1 && banded.includes(members[0]) ? [] : [index],
  );
  if (sides.length && spanned.length < 2)
    refuse(
      "layout_untidy",
      "A side card has no rows to stand beside: the figure's other rows are bands.",
      [{ code: "layout_untidy", path: "", message: sides.join(", ") }],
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
  // A fill keeps every outside card outside the boundary, or the figure is not drawn.
  if (frame && (banded.length || justified))
    keepOutsideOut(order, [first, last], box, external, frame);
  // A straight arrow stays in its row, so it neither crosses a bus nor takes a channel.
  const straights = straightArrows({
    order,
    classes: placement.relations,
    box,
    rowHeights,
    spacing,
    label: metrics.label,
  });
  const classes = unbusFill(
    splitCrossedBuses(
      placement.relations,
      (id) => /** @type {any} */ (box.get(id)).cx,
      rows.length,
      new Set(straights.map(({ relation }) => relation)),
    ),
    [...banded, ...sides],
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
    justified,
  });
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
  const height =
    rowTop[rows.length - 1] +
    rowHeights[rows.length - 1] +
    below +
    spacing.rowPad +
    (bounded && last === rows.length - 1 ? spacing.boundaryBottom : 0);
  const cards = new Map(
    [...box].map(([id, card]) => {
      const { x, width, content } = /** @type {{ x: number, width: number, content?: number }} */ (
        card
      );
      const row = /** @type {number} */ (classes.rowOf.get(id));
      // A card drawn as a band carries the narrower width its text is set in.
      const set = content === undefined ? {} : { content };
      return [id, { x, y: rowTop[row], width, height: rowHeights[row], ...set }];
    }),
  );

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
    labels.push(...geometry.labels);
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
    labels.push({
      relations: [relation],
      x: center - label.width / 2,
      y: y - label.height / 2,
      width: label.width,
      height: label.height,
      lines: label.lines,
      row,
    });
  }
  const [upper, lower] = [spanned[0], /** @type {number} */ (spanned.at(-1))];
  if (sides.length)
    standSides(sides, {
      cards,
      paths,
      arrows,
      top: rowTop[upper],
      bottom: rowTop[lower] + rowHeights[lower],
      frame,
    });
  /** @type {{ x: number, y: number, width: number, height: number, name: string | null } | null} */
  let boundary = null;
  if (frame) {
    const y = rowTop[first] - head;
    boundary = {
      x: frame[0],
      y,
      width: frame[1] - frame[0],
      height: rowTop[last] + rowHeights[last] + below + spacing.boundaryBottom - y,
      name: boundaryName ?? null,
    };
  }
  const geometry = {
    width: contentWidth,
    height,
    labelled,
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
    // The cards drawn as bands and the side cards, for the plate's record and for drawing a side card through the
    // channels it spans; a figure without any carries none.
    ...(banded.length ? { bands: banded } : {}),
    ...(sides.length ? { sides } : {}),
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
