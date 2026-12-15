import { wordsOf } from "../../locale.mjs";
import { HOUSE } from "../../house.mjs";
import { ROUTE } from "../../layout/measure.mjs";
import { viewRows } from "../../layout/rows.mjs";
import { POSTER } from "../tokens.mjs";
import { FAULTS, cardsAt, compareRanks, drawnRelations, drawFree, measureFree } from "./free.mjs";
import { labelSet, wireColumns } from "./wire-columns.mjs";

/**
 * The column figure: a view drawn as a drafting sheet reads it, its parts in columns from left to right, every part
 * a column right of the parts that lead into it, the cards of a column stacked one above another.
 *
 * The placement is the engine's own, not a hand-set one: the view's rows (`viewRows`) give the columns, two
 * neighbouring rows sharing one where the field cannot hold them all side by side (`groupings`), each card is as
 * large as its text at the type step (`cardsAt`), the columns are as wide as the widest card in them and spread over
 * the field with one gap between each two, and each column is centred down the field. Wires are routed upright and
 * across: out of a card's side into the gap beside its column, along a lane of that gap, and into the next column's
 * side, with every port spread along the card's edge so that no two wires leave or enter at one point. A relation
 * that spans more than one column, or runs back, goes round the figure by the corridor above or below the cards,
 * whichever leaves the room. Labels stand in the gaps beside their wires, moved along the wire where they would
 * touch a card or another label. Every layout is measured by the engine's own wiring measure (`measureFree`) and
 * drawn by its own figure (`drawFree`); a layout either gate refuses is not drawn, and the plate falls back as a
 * matrix does. Nothing here is a given coordinate: the figure follows from the view, the type step and the field.
 */

const COLUMNS = Object.freeze({
  /** The card counts a row of the view may hold, the widest first: each gives one way of reading the flow. */
  limits: Object.freeze([6, 5, 4, 3, 2]),
  /** The share of the field's width a gap takes, within the bounds below. */
  gapShare: 0.1,
  leastGap: 96,
  mostGap: 320,
  /** The room each side of the labels takes for its lanes, in wire separations. */
  band: 3,
  /** The least room above and below a column, where the column is centred: the frame's name stands above it. */
  edge: 36,
  /** The search's budget where a figure's wires try other side pairs: the rounds of held-pair runs, and the runs one
   *  step may make; and how many of the step's cheapest figures then have their cards slid along the free rows of
   *  their columns (`few`). */
  search: Object.freeze({ rounds: 3, trials: 12, few: 8 }),
  /** How far a label may move along its wire, and in what steps, before it is left unplaced. */
  shifts: Object.freeze([
    0, 12, -12, 24, -24, 36, -36, 48, -48, 60, -60, 72, -72, 84, -84, 96, -96, 108, -108, 120, -120,
  ]),
});

/** The widest label the view sets, at the type step: a label is set at its own width, and never broken. */
const widestLabelOf = (/** @type {any} */ cards, /** @type {Array<any>} */ relations) =>
  Math.max(
    0,
    ...relations.map((relation) => (relation.label ? cards.label(relation, 1e9).width : 0)),
  );

/**
 * The part each two columns stand apart by, taken from what stands in it: a wire from one column to the next turns in
 * the gap between them and needs a lane there, and its label stands beside it in that gap, so a gap holds a lane for
 * each wire that turns in it and the field's air once more, and at least the widest label of the wires it joins with
 * the room a label keeps from a lane and from the cards. A wire that spans several columns crosses the columns between
 * on one straight line; one that joins two parts of one column runs between them.
 * @param {any} cards
 * @param {string[][]} rows
 * @param {Array<{ from: string, to: string, label?: string }>} relations
 * @param {number | null} [airOf] the air each gap keeps beside its lanes, or none for the style's own
 */
const gapsOf = (cards, rows, relations, airOf = null) => {
  const columnAt = new Map();
  rows.forEach((members, index) => members.forEach((id) => columnAt.set(id, index)));
  // The style states its air in points of its sheet; the figure is drawn in px at its own step.
  const stated = cards.styles.card?.bandLines?.gap ?? null;
  const perPoint = cards.styles.card?.type ? cards.styles.name.size / cards.styles.card.type : 1;
  const air = airOf ?? (stated === null ? COLUMNS.leastGap : stated * perPoint);
  const turns = rows.slice(0, -1).map(() => 0);
  const labels = rows.slice(0, -1).map(() => 0);
  for (const relation of relations) {
    const a = columnAt.get(relation.from);
    const b = columnAt.get(relation.to);
    if (a === undefined || b === undefined) continue;
    if (Math.abs(a - b) !== 1) continue;
    const at = Math.min(a, b);
    turns[at] += 1;
    if (relation.label) labels[at] = Math.max(labels[at], labelSet(cards, relation).width);
  }
  return turns.map((lanes, index) =>
    // A label stands on the run between a card's side and the lane its wire turns in, so the gap holds the label, the
    // label's room at the card, and the room a turn keeps from the card at the lane's side.
    Math.max(air * (1 + lanes), labels[index] ? labels[index] + ROUTE.label + ROUTE.join : 0),
  );
};

/**
 * The columns of one view at one type step: each column's cards and width, and every card's box in the field.
 *
 * The view is drawn as the prototype's sheet draws it: in threads. A part no earlier column reaches begins a thread,
 * one thread for each relation that leaves it; a part that one thread reaches stands on it; a part that several
 * threads reach is a junction and stands at their middle; and the relations that leave a junction carry its threads
 * on, in order, so a thread runs from the left edge to the right without crossing another. A column may hold several
 * cards on one thread: they stand in a fan about the thread's middle, as the prototype's plate composer, print
 * edition and explainer page do.
 *
 * Down the sheet the threads stand one below another, each with the room its tallest run in any one column needs;
 * the room left over is shared equally between them, so the field's air falls as wide horizontal bands between
 * threads, as the prototype's sheet has. Nothing is hand-set: the threads, their extents and their places follow
 * from the view's relations and the field, as every other measure does.
 * @param {any} cards the cards of `cardsAt`
 * @param {string[][]} rows the view's rows, each the members of one column
 * @param {{ width: number, height: number }} field
 * @param {(part: any, width: number | null) => ({ width: number, height: number } | null)} sizeOf a card's size,
 *   or null where its text cannot set in the width
 * @param {Map<string, any>} component the view's parts by id
 * @param {Array<{ id: string, from: string, to: string }>} relations the relations drawn between the view's parts
 * @param {number[] | null} [fixedX] the columns' x, where they are already set
 * @param {number[] | null} [fixedGaps] the gaps, where they are already set
 * @param {boolean} [aligned] whether the cards stand on the sheet's shared rows (`onRows`)
 * @param {Map<string, number> | null} [held] the row some cards are held to, by id (`onRows`)
 */
function placedColumns(
  cards,
  rows,
  field,
  sizeOf,
  component,
  relations,
  fixedX = null,
  fixedGaps = null,
  aligned = false,
  held = null,
) {
  const flat = placedFlat(cards, rows, field, sizeOf, component, relations, fixedX, fixedGaps);
  if (!flat) return null;
  const { bottom, top, ...placement } = flat;
  const grid = aligned
    ? onRows(placement.columns, placement.boxes, top, bottom, leastAirOf(cards), held)
    : null;
  if (aligned && !grid) return null;
  return outsideBelow({ ...placement, grid }, bottom, {
    cards,
    rows,
    field,
    sizeOf,
    component,
    relations,
    aligned,
    held,
  });
}

/**
 * The columns of `placedColumns` with every part in its thread's place, outside parts too, and the top and foot of
 * the room the cards stand in.
 * @param {any} cards
 * @param {string[][]} rows
 * @param {{ width: number, height: number }} field
 * @param {(part: any, width: number | null) => ({ width: number, height: number } | null)} sizeOf
 * @param {Map<string, any>} component
 * @param {Array<{ id: string, from: string, to: string }>} relations
 * @param {number[] | null} [fixedX] the columns' x, where they are already set
 * @param {number[] | null} [fixedGaps] the gaps, where they are already set
 */
function placedFlat(
  cards,
  rows,
  field,
  sizeOf,
  component,
  relations,
  fixedX = null,
  fixedGaps = null,
) {
  const { spacing, wire } = cards.metrics;
  // The room between the figure's outermost column and the body's edge: a drawing style states it in points of its
  // sheet (`bandLines.side`); another style keeps the figure's own inset.
  const insetStated = cards.styles.card?.bandLines?.side ?? null;
  const perPoint = cards.styles.card?.type ? cards.styles.name.size / cards.styles.card.type : 1;
  const inset =
    insetStated === null
      ? spacing.inset
      : Math.max(spacing.inset, Math.round(insetStated * perPoint));
  /** @type {Array<{ x: number, width: number, members: Array<{ id: string, box: any }> }>} */
  const columns = [];
  for (const members of rows) {
    const sizes = members.map((id) => sizeOf(component.get(id), null));
    if (sizes.some((size) => !size)) return null;
    const width = sizes.length
      ? Math.max(...sizes.map((size) => /** @type {any} */ (size).width))
      : 0;
    columns.push({
      x: 0,
      width,
      members: members.map((id, index) => ({ id, box: sizes[index] })),
    });
  }
  const widths = columns.reduce((sum, column) => sum + column.width, 0);
  // Each gap takes its own width from the labels that cross it; the room left over is shared among them in
  // proportion to what each needs, so a wide gap stays the wider one and the figure still fills its body.
  const gaps = gapsOf(cards, rows, relations);
  const needed = gaps.reduce((sum, one) => sum + one, 0);
  let spare = field.width - 2 * inset - widths - needed;
  // A field too narrow for the gaps their air gives up the air before the lanes: each gap keeps the lane for every
  // wire that turns in it, and loses first the room it keeps beside them, as a drawing sheet closes its parts up
  // where its body is short rather than setting its type smaller.
  let spread = gaps;
  if (spare < 0) {
    const stated = cards.styles.card?.bandLines?.gap ?? null;
    const perPoint = cards.styles.card?.type ? cards.styles.name.size / cards.styles.card.type : 1;
    const air = stated === null ? COLUMNS.leastGap : stated * perPoint;
    // Each gap gives up its air down to the room its own label needs, never past it: a label set away from its wire
    // names nothing.
    const floors = gapsOf(cards, rows, relations, 0);
    const give = gaps.map((one, index) => Math.max(0, Math.min(air, one - floors[index])));
    const can = give.reduce((sum, one) => sum + one, 0);
    const room = Math.min(-spare, can);
    spread = gaps.map((one, index) => one - (can ? (room * give[index]) / can : 0));
    spare += room;
  }
  if (spare < 0) return null;
  // The outermost columns stand the style's side inset from the body's edges, and the room the gaps leave over is
  // shared equally among them, so that the figure spans the field from one side to the other and no blank is left at
  // its right.
  if (spread.length) spread = spread.map((one) => one + spare / spread.length);
  if (fixedGaps) spread = fixedGaps;
  let x = inset;
  columns.forEach((column, index) => {
    column.x = fixedX ? fixedX[index] : x;
    x += column.width + (spread[index] ?? 0);
  });
  // The room between two cards of a column: a relation's label stands beside its wire between them, so they part far
  // enough for a label to lie clear of the wires above and below it. A drawing style states the air it keeps between
  // two cards of one column in points of its sheet (`bandLines.stack`), as the prototype's three media cards stand 38
  // points apart; the label's room is the floor under it.
  const stackDistance = cards.styles.card?.bandLines?.stack ?? null;
  let vgap =
    stackDistance === null
      ? Math.max(spacing.stub * 2, Math.round(wire.labelPadY * 2 + cards.styles.edge.line * 2 + 16))
      : Math.max(spacing.stub * 2, Math.round(stackDistance * perPoint));
  // The field's own margins: a drawing style states them as multiples of its card's type, as the prototype's sheet
  // sets its first card three names below the field's top and its last four above the foot; another style keeps the
  // one edge the columns have always used.
  const edgeOf = cards.styles.card?.bandLines ?? null;
  const typeOf = /** @type {number} */ (cards.styles.name.size);
  const top = edgeOf ? edgeOf.edge * typeOf : COLUMNS.edge;
  const bottom = field.height - (edgeOf ? edgeOf.foot * typeOf : COLUMNS.edge);
  /** The column each card stands in. */
  const at = new Map();
  columns.forEach((column, index) => column.members.forEach(({ id }) => at.set(id, index)));
  /** Each card's own size at this step. */
  /** @type {Map<string, { width: number, height: number }>} */
  const size = new Map();
  columns.forEach((column) =>
    column.members.forEach(({ id, box }) => size.set(id, { width: box.width, height: box.height })),
  );
  // The threads: each relation that leaves one part for a later column carries a thread, and a part's own thread is
  // the thread it receives or, at a junction, the mean of the threads it receives.
  /** @type {Map<string, number>} */
  const carried = new Map();
  /** @type {Map<string, number | { mean: number[] }>} */
  const threadOf = new Map();
  /** @type {number[]} */
  const threads = [];
  const fresh = () => {
    threads.push(threads.length);
    return threads.length - 1;
  };
  for (const [index, column] of columns.entries()) {
    for (const { id } of column.members) {
      const into = relations.filter(
        (relation) => relation.to === id && (at.get(relation.from) ?? index) < index,
      );
      const out = relations.filter(
        (relation) => relation.from === id && (at.get(relation.to) ?? index) > index,
      );
      if (!into.length) {
        // A part no earlier column reaches: one thread for each relation that leaves it, so its successors stand on
        // threads of their own, and the first of them shares the part's own.
        const start = fresh();
        threadOf.set(id, start);
        out.forEach((relation, k) => carried.set(relation.id, k === 0 ? start : fresh()));
        continue;
      }
      const received = into
        .map((relation) => carried.get(relation.id))
        .filter((thread) => thread !== undefined);
      const distinct = [...new Set(received)];
      if (distinct.length === 1) {
        threadOf.set(id, distinct[0]);
        out.forEach((relation) => carried.set(relation.id, distinct[0]));
        continue;
      }
      threadOf.set(id, { mean: distinct });
      out.forEach((relation, k) =>
        carried.set(relation.id, distinct[Math.min(k, distinct.length - 1)]),
      );
    }
  }
  /** The thread a card stands on, or null where it is a junction between several. */
  const onThread = (/** @type {string} */ id) => {
    const thread = threadOf.get(id);
    return typeof thread === "number" ? thread : null;
  };
  /** Each thread's extent: the tallest run of its cards in any one column. */
  /** @type {Map<number, number>} */
  const extent = new Map(threads.map((thread) => [thread, 0]));
  for (const column of columns) {
    /** @type {Map<number, string[]>} */
    const runs = new Map();
    for (const { id } of column.members) {
      const thread = onThread(id);
      if (thread === null) continue;
      runs.set(thread, [...(runs.get(thread) ?? []), id]);
    }
    for (const [thread, ids] of runs) {
      const height = ids.reduce((sum, id) => sum + /** @type {any} */ (size.get(id)).height, 0);
      extent.set(thread, Math.max(extent.get(thread) ?? 0, height + vgap * (ids.length - 1)));
    }
  }
  const standing = threads.filter((thread) => (extent.get(thread) ?? 0) > 0);
  if (!standing.length) return null;
  // The lines down the sheet. Two threads that never meet may share one line: they stand in different columns, and
  // the wires on them lie in different gaps, so nothing at one height collides with anything else at that height.
  // Threads that share a column, or whose wires share a gap, keep their own lines. The lines then fill the field from
  // its top margin to its foot: the first line's runs reach the top margin, the last line's the foot, and the air
  // left over is shared equally between the lines, so that no band of the field is left blank. A run stands on its
  // line by its middle, so that the wires between its cards and the next column's run level, at the middle of the
  // sides they leave and enter.
  /** @type {Map<number, number>} */
  const middle = new Map();
  const runOf = (/** @type {number} */ thread) => /** @type {number} */ (extent.get(thread));
  const spanOf = (/** @type {number} */ a, /** @type {number} */ b) => {
    const set = new Set();
    for (let g = Math.min(a, b); g < Math.max(a, b); g += 1) set.add(g);
    return set;
  };
  const colsOn = new Map();
  const gapsOn = new Map();
  for (const thread of standing) {
    const cols = new Set();
    const gapsSet = new Set();
    for (const [id] of threadOf) {
      if (onThread(id) !== thread) continue;
      const mine = /** @type {number} */ (at.get(id));
      cols.add(mine);
      for (const relation of relations) {
        if (relation.from !== id && relation.to !== id) continue;
        const other = /** @type {number} */ (
          at.get(relation.from === id ? relation.to : relation.from) ?? mine + 1
        );
        for (const g of spanOf(mine, other)) gapsSet.add(g);
      }
    }
    colsOn.set(thread, cols);
    gapsOn.set(thread, gapsSet);
  }
  /** @type {number[][]} */
  const lines = [];
  for (const thread of standing) {
    const own = /** @type {Set<number>} */ (colsOn.get(thread));
    const gapsHeld = /** @type {Set<number>} */ (gapsOn.get(thread));
    const line = lines.find((group) =>
      group.every((other) => {
        for (const c of own)
          if (/** @type {Set<number>} */ (colsOn.get(other)).has(c)) return false;
        for (const g of gapsHeld)
          if (/** @type {Set<number>} */ (gapsOn.get(other)).has(g)) return false;
        return true;
      }),
    );
    if (line) line.push(thread);
    else lines.push([thread]);
  }
  // A figure of one line has no air between lines to give: the field's air goes between the cards its columns stack,
  // as far as the column that stacks the most allows, so that the figure still reaches the top margin and the foot.
  if (lines.length === 1) {
    const room = bottom - top;
    const fills = columns
      .filter((column) => column.members.length > 1)
      .map((column) => {
        const cardsTall = column.members.reduce(
          (sum, { id }) => sum + /** @type {any} */ (size.get(id)).height,
          0,
        );
        return (room - cardsTall) / (column.members.length - 1);
      });
    if (fills.length) vgap = Math.max(vgap, Math.floor(Math.min(...fills)));
    for (const thread of standing) {
      let tallest = 0;
      for (const column of columns) {
        const ids = column.members.filter(({ id }) => onThread(id) === thread);
        if (!ids.length) continue;
        const cardsTall = ids.reduce(
          (sum, { id }) => sum + /** @type {any} */ (size.get(id)).height,
          0,
        );
        tallest = Math.max(tallest, cardsTall + vgap * (ids.length - 1));
      }
      extent.set(thread, tallest);
    }
  }
  const heights = lines.map((group) => Math.max(...group.map((thread) => runOf(thread))));
  const stacked = heights.reduce((sum, one) => sum + one, 0);
  const between = lines.length > 1 ? (bottom - top - stacked) / (lines.length - 1) : 0;
  let cursor = lines.length > 1 ? top : (top + bottom - stacked) / 2;
  lines.forEach((group, index) => {
    for (const thread of group) middle.set(thread, cursor + heights[index] / 2);
    cursor += heights[index] + between;
  });
  // A thread no card of its own stands on carries relations only; it takes the place between the threads that stand
  // before and after it, so that a junction's middle, which is the middle of the threads it joins, is a place.
  const reachedThreads = threads.filter((thread) => (extent.get(thread) ?? 0) > 0);
  for (const thread of threads) {
    if (middle.has(thread)) continue;
    const before = reachedThreads.filter((one) => one < thread).at(-1);
    const after = reachedThreads.find((one) => one > thread);
    const [low, high] = [
      before === undefined ? top : /** @type {number} */ (middle.get(before)),
      after === undefined ? bottom : /** @type {number} */ (middle.get(after)),
    ];
    middle.set(thread, (low + high) / 2);
  }
  /** @type {Map<string, { x: number, y: number, width: number, height: number }>} */
  const boxes = new Map();
  for (const column of columns) {
    /** The cards of this column that stand on one thread, in the view's own order. */
    /** @type {Map<string, string[]>} */
    const runs = new Map();
    const order = column.members.map(({ id }) => id);
    for (const id of order) {
      const thread = onThread(id);
      const key = thread === null ? `~${id}` : `${thread}`;
      runs.set(key, [...(runs.get(key) ?? []), id]);
    }
    /**
     * Each run of the column takes the height its thread asks for; two runs whose heights overlap part, in the view's
     * order, so that no two cards of one column stand on one another — a junction's mean and another junction's may be
     * the same place, and a sheet sets them one under the other all the same.
     * @type {Array<{ centre: number, whole: number, ids: string[] }>}
     */
    const placed = [...runs.entries()].map(([key, ids]) => {
      const thread = key.startsWith("~") ? null : Number(key);
      let centre;
      if (thread !== null) centre = /** @type {number} */ (middle.get(thread));
      else {
        const junction = /** @type {{ mean: number[] }} */ (threadOf.get(ids[0]));
        centre =
          junction.mean.reduce((sum, one) => sum + /** @type {number} */ (middle.get(one)), 0) /
          junction.mean.length;
      }
      const room = ids.reduce((sum, id) => sum + /** @type {any} */ (size.get(id)).height, 0);
      return { centre, whole: room + vgap * (ids.length - 1), ids };
    });
    placed.sort((one, other) => one.centre - other.centre);
    // A column whose runs do not fit the field at the style's air closes them up first, down to the least room two
    // stacked cards need — a wire's arrowhead and its line — as a drafting sheet closes its parts where its body is
    // short; a column that does not fit even closed is a reading of the flow the plate does not draw.
    const least = Math.max(8, Math.round(wire.arrow + 4));
    /** The height a run takes with no air between its own cards. */
    const bare = (/** @type {{ whole: number, ids: string[] }} */ run) =>
      run.whole - vgap * (run.ids.length - 1);
    const cards_ = placed.reduce((sum, run) => sum + bare(run), 0);
    const gapsCount =
      placed.reduce((sum, run) => sum + run.ids.length - 1, 0) + (placed.length - 1);
    const room = bottom - top;
    let air = vgap;
    if (cards_ + air * gapsCount > room)
      air = Math.max(least, Math.floor((room - cards_) / Math.max(1, gapsCount)));
    if (cards_ + air * gapsCount > room + 0.5) return null;
    /** A run's height at this air. */
    const tall = (/** @type {{ whole: number, ids: string[] }} */ run) =>
      bare(run) + air * (run.ids.length - 1);
    // Each run as near its own centre as the runs above it allow, in the view's order; the runs never come nearer than
    // the air between them. The whole column then moves by one offset, so that no run's air closes and the column sits
    // inside the field: a column that exactly fills the field keeps its runs at their threads' places, and one that
    // does not is moved bodily rather than squeezed.
    const tops = placed.map((run) =>
      Math.min(Math.max(run.centre - tall(run) / 2, top), bottom - tall(run)),
    );
    for (let index = 1; index < tops.length; index += 1)
      tops[index] = Math.max(tops[index], tops[index - 1] + tall(placed[index - 1]) + air);
    const first = placed.length ? tops[0] : 0;
    const lastRun = placed.length ? placed[placed.length - 1] : null;
    const end = lastRun ? tops[tops.length - 1] + tall(lastRun) : 0;
    const shift =
      placed.length === 0
        ? 0
        : end - first > room + 0.5
          ? 0
          : Math.max(top - first, Math.min(0, bottom - end));
    for (let index = 0; index < tops.length; index += 1) tops[index] += shift;
    if (
      tops.some((value, index) => value < top - 0.5 || value + tall(placed[index]) > bottom + 0.5)
    )
      return null;
    placed.forEach((run, index) => {
      let y = tops[index];
      for (const id of run.ids) {
        const own = /** @type {any} */ (size.get(id));
        boxes.set(id, { x: column.x, y, width: own.width, height: own.height });
        y += own.height + air;
      }
    });
  }
  if (boxes.size !== at.size) return null;
  return { columns, boxes, gaps: spread, inset, top, bottom };
}

/** The least air two cards stacked on the sheet's rows keep: an arrowhead and a little paper. */
const leastAirOf = (/** @type {any} */ cards) =>
  Math.max(8, Math.round(cards.metrics.wire.arrow + 4));

/**
 * The cards set on the sheet's rows, as a drafting sheet sets its parts on one grid: every column shares one set of
 * rows, as many as the column that stacks the most cards holds and spread from the top margin to the foot as that
 * column is, and each card stands on the row nearest the place its thread gave it, centred on it, in its column's
 * order. Two cards of neighbouring columns at about one height then stand at exactly one, and the wire between them
 * runs level. Where the rows are too close for the tallest card and the least air under it, there are no rows to
 * stand on, and the boxes are left as they were.
 * @param {Array<{ members: Array<{ id: string }> }>} columns
 * @param {Map<string, { x: number, y: number, width: number, height: number }>} boxes
 * @param {number} top the field's top margin
 * @param {number} bottom the field's foot
 * @param {number} least the least air two stacked cards keep
 * @param {Map<string, number> | null} [held] the row some cards are held to, by id (`settled`)
 * @returns {{ count: number, rowOf: Map<string, number> } | null} the count of rows and each card's own, or null
 *   where there are no rows to stand on
 */
function onRows(columns, boxes, top, bottom, least, held = null) {
  const count = Math.max(...columns.map((column) => column.members.length));
  const tallest = Math.max(...[...boxes.values()].map((box) => box.height));
  const pitch = count > 1 ? (bottom - top - tallest) / (count - 1) : 0;
  if (count > 1 && pitch < tallest + least) return null;
  const centre = (/** @type {number} */ row) =>
    count > 1 ? top + tallest / 2 + row * pitch : (top + bottom) / 2;
  /** @type {Map<string, number>} */
  const rowOf = new Map();
  for (const column of columns) {
    const own = column.members
      .map(({ id }) => ({ id, box: /** @type {{ y: number, height: number }} */ (boxes.get(id)) }))
      .sort((a, b) => a.box.y - b.box.y);
    let previous = -1;
    own.forEach(({ id, box }, index) => {
      const wanted =
        held?.get(id) ?? (count > 1 ? Math.round((box.y + box.height / 2 - centre(0)) / pitch) : 0);
      const row = Math.min(Math.max(wanted, previous + 1), count - own.length + index);
      box.y = Math.round(centre(row) - box.height / 2);
      rowOf.set(id, row);
      previous = row;
    });
  }
  return { count, rowOf };
}

/**
 * A placement with the parts outside the package moved below its boundary, where the view also draws parts inside it.
 * @param {{ columns: any[], boxes: Map<string, any>, gaps: number[], inset: number, grid: any }} placement
 * @param {number} bottom the foot of the room the cards stand in
 * @param {{ cards: any, rows: string[][], field: { width: number, height: number }, sizeOf: any,
 *   component: Map<string, any>, relations: Array<{ id: string, from: string, to: string }>, aligned: boolean,
 *   held: Map<string, number> | null }} scene
 */
function outsideBelow(placement, bottom, scene) {
  // The package's boundary encloses the parts inside it and no other. Where the view also draws parts outside the
  // package, they stand at the foot of the field, below the boundary, and the inside parts are set again in the field
  // above that strip: the boundary is then a frame with something outside it, and a wire between two parts inside
  // never has to leave it.
  // An outside part in a column of its own stands beside the frame, left or right of it, as the prototype's author,
  // reviewer and publication root do; only one that shares a column with inside parts stands in the strip below.
  const { columns, boxes } = placement;
  const { cards, rows, field, sizeOf, component, relations, aligned, held } = scene;
  /** @type {Map<string, number>} */
  const at = new Map();
  columns.forEach((column, index) => column.members.forEach(({ id }) => at.set(id, index)));
  const holdsInside = columns.map((column) => column.members.some(({ id }) => !cards.outside(id)));
  const firstIn = holdsInside.indexOf(true);
  const lastIn = holdsInside.lastIndexOf(true);
  const outside = [...boxes.keys()].filter(
    (id) =>
      cards.outside(id) &&
      /** @type {number} */ (at.get(id)) >= firstIn &&
      /** @type {number} */ (at.get(id)) <= lastIn,
  );
  if (firstIn >= 0 && outside.length) {
    for (const column of columns.slice(firstIn, lastIn + 1))
      if (column.members.filter(({ id }) => cards.outside(id)).length > 1) return null;
    const pad = cards.metrics.spacing.boundaryPad;
    const strip =
      Math.max(...outside.map((id) => /** @type {any} */ (boxes.get(id)).height)) + 2 * pad;
    const insideIds = new Set([...boxes.keys()].filter((id) => !cards.outside(id)));
    const inner = placedColumns(
      { ...cards, outside: () => false },
      rows.map((members) => members.filter((id) => insideIds.has(id))),
      { width: field.width, height: field.height - strip },
      sizeOf,
      component,
      relations.filter(({ from, to }) => insideIds.has(from) && insideIds.has(to)),
      columns.map((column) => column.x),
      placement.gaps,
      aligned,
      held,
    );
    if (!inner) return null;
    for (const [id, box] of inner.boxes) boxes.set(id, box);
    // The inside parts stand on the rows of the field above the strip, and those are the figure's rows.
    placement.grid = inner.grid;
    for (const id of outside) {
      const box = /** @type {any} */ (boxes.get(id));
      box.y = bottom - box.height;
    }
  }
  return placement;
}

/**
 * The ways a view's rows may stand in columns, the most columns first: each row its own column, then every way two
 * neighbouring rows share one, then every way of two such shares, and so on down to two columns. A shared column holds
 * its rows' cards in their order, the earlier row's above.
 * @param {string[][]} layers the view's rows, each the members it holds
 * @returns {Generator<string[][][]>} for each count of columns, every grouping into that many
 */
function* groupings(layers) {
  const count = layers.length;
  for (let columns = count; columns >= 2; columns -= 1) {
    /** @type {string[][][]} */
    const all = [];
    /** Every choice of `left` cut points after row `from`, as the rows each column takes. */
    const cuts = (
      /** @type {number} */ from,
      /** @type {number} */ left,
      /** @type {number[]} */ chosen,
    ) => {
      if (left === 0) {
        const ends = [...chosen, count];
        all.push(ends.map((end, index) => layers.slice(index ? ends[index - 1] : 0, end).flat()));
        return;
      }
      for (let at = from; at <= count - left; at += 1) cuts(at + 1, left - 1, [...chosen, at]);
    };
    cuts(1, columns - 1, []);
    yield all;
  }
}

/**
 * The figures a view draws in columns, or the reason none is drawn: the type step the style's card type asks for and
 * the scales its plate offers, weighed as the engine weighs every figure. A style that states the size its card's name
 * prints at (`styles.<name>.figure.cardType`) has the nearest step at or above it taken first, so a drawing sheet keeps its
 * prototype's 12 pt names instead of filling its body with the largest type it admits; a style that states none takes
 * the largest step, as before. Ties go the larger step, then to the scales from the plate's own outwards.
 * @param {{ model: any, typefaces: any, icons: any, style: any, scale?: number }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, height: number }} field
 */
export function columnsOf(scene, view, field) {
  const relations = drawnRelations(view);
  const component = new Map(view.components.map((one) => [one.id, one]));
  const named = scene.model.repository?.name ?? scene.model.title;
  const boundaryName =
    scene.style?.tokens?.style?.figure?.boundaryMono === true
      ? `${wordsOf(scene.model.locale).packageTag}  ${named}`
      : named;
  const declared = scene.style?.tokens?.style?.figure?.cardType ?? null;
  const scale = scene.scale ?? 1;
  /** A step's name as the plate prints it, in points of the sheet. */
  const printed = (/** @type {{ name: number }} */ step) =>
    step.name / scale / HOUSE.plate.pixelsPerPoint;
  let furthest = -1;
  const reached = (/** @type {string} */ fault) => {
    furthest = Math.max(furthest, FAULTS.indexOf(fault));
  };
  /** @type {any[]} */
  const figures = [];
  // The steps in the order the figures are ranked by (`awayOf`): a step ranked after one that drew a figure can never
  // come first, so the steps after it are not drawn at all.
  const steps = [...POSTER.steps.keys()].sort(
    (a, b) =>
      awayOf(printed(POSTER.steps[a]), declared) - awayOf(printed(POSTER.steps[b]), declared) ||
      b - a,
  );
  for (const index of steps) {
    if (figures.length) break;
    const cards = cardsAt(scene, view, index, false);
    if (!cards) {
      reached("cards");
      continue;
    }
    // The figure fills its body as the prototype's does: the cards stand side by side in columns, each as wide as its
    // text, and the room left over goes to the gaps and the two sides. A card's own width is never narrowed for the
    // field; a set of columns that does not fit is a reading of the flow the plate does not draw.
    const sizeOf = (/** @type {any} */ part) => {
      if (!part) return null;
      const own = cards.sizes.get(part.id);
      if (own === undefined || own === null) return null;
      if (cards.boxes.broken(part, own.width)) return null;
      return { width: own.width, height: cards.boxes.height(part, own.width) };
    };
    /** The figure one grouping of the view's rows draws, on the shared rows or off them, or null where it is refused. */
    const drawnAt = (
      /** @type {string[][]} */ rows,
      /** @type {boolean} */ aligned,
      /** @type {number} */ limit,
      /** @type {{ [id: string]: [string, string] } | null} */ forced = null,
      /** @type {Map<string, number> | null} */ held = null,
    ) => {
      const placement = placedColumns(
        cards,
        rows,
        field,
        sizeOf,
        component,
        relations,
        null,
        null,
        aligned,
        held,
      );
      if (!placement) return null;
      // A wire that reaches its target in one turn is drawn so, and where a figure cannot place a label on the shorter
      // lines, it is drawn again with every wire free to turn twice: the label is what names the relation, and a figure
      // without it says nothing.
      // The wires' ports and lanes are then traded where that crosses fewer lines (`settleOrders`); where the traded
      // wires leave a label no room, the figure is drawn untraded before its wires are let turn twice.
      const draw = (
        /** @type {boolean} */ oneTurn,
        /** @type {boolean} */ settle,
        /** @type {{ [id: string]: [string, string] } | null} */ forced = null,
      ) =>
        wireColumns(
          cards,
          placement,
          relations,
          field,
          boundaryName,
          widestLabelOf(cards, relations),
          oneTurn,
          settle,
          forced,
        );
      /** @type {any} */
      let layout = null;
      /** @type {any} */
      let combo = null;
      for (const [oneTurn, settle] of [
        [true, true],
        [true, false],
        [false, true],
        [false, false],
      ]) {
        const next = draw(oneTurn, settle, forced);
        if (next) {
          layout = next;
          combo = [oneTurn, settle];
        }
        if (next && !next.unplaced.length) break;
      }
      if (!layout) return null;
      const measured = measureFree(layout, field, (id) => !cards.outside(id));
      if (measured.fault) {
        reached(measured.fault);
        return null;
      }
      const drawn = drawFree(scene, view, cards, layout, field);
      if (drawn.fault) {
        reached(drawn.fault);
        return null;
      }
      return {
        cards,
        limit,
        layout,
        measured,
        drawn,
        aligned,
        placement,
        combo,
        forced,
        sides: layout.sides ?? [],
      };
    };
    /**
     * A grouping's crossings as a number, without drawing it: over each gap between two columns, a wire crosses another
     * where their ends stand in one order on the near side and the other order on the far side, so the count for the gap
     * is the number of inversions between the two orders, and the figure's is the sum over its gaps. Nothing of the
     * drawing enters it — no lanes, no rows, no glyphs — only the cards' places in their columns and which relations run
     * between them, which is why an order can be searched for by arithmetic alone.
     * @param {string[][]} rows
     * @param {Array<{ from: string, to: string }>} links
     */
    const crossingScore = (rows, links) => {
      const place = new Map();
      rows.forEach((members, column) =>
        members.forEach((id, index) => place.set(id, { column, index })),
      );
      const wires = links
        .map(({ from, to }) => [place.get(from), place.get(to)])
        .filter(([a, b]) => a && b && a.column !== b.column);
      let score = 0;
      const last = Math.max(0, rows.length - 2);
      for (let gap = 0; gap <= last; gap += 1) {
        const near = [];
        for (const [a, b] of wires) {
          const [left, right] = a.column < b.column ? [a, b] : [b, a];
          if (left.column > gap || right.column <= gap) continue;
          near.push([left.index, right.index]);
        }
        for (let i = 0; i < near.length; i += 1)
          for (let j = i + 1; j < near.length; j += 1)
            if (near[i][0] < near[j][0] !== near[i][1] < near[j][1]) score += 1;
      }
      return score;
    };
    /**
     * A grouping's figure sifted by that score: two cards of a column trade places, the crossings are counted again, and
     * the change is kept only where the count falls. A round takes every pair of every column; a round that finds nothing
     * moves nothing. The figure is drawn once, at the end, on the order the arithmetic settled on.
     * @param {string[][]} rows
     */
    const sifted = (rows) => {
      let order = rows;
      let best = crossingScore(order, relations);
      for (let round = 0; round < 3; round += 1) {
        let moved = false;
        for (let column = 0; column < order.length; column += 1)
          for (let one = 0; one < order[column].length; one += 1)
            for (let other = one + 1; other < order[column].length; other += 1) {
              const next = order.map((members) => [...members]);
              [next[column][one], next[column][other]] = [next[column][other], next[column][one]];
              const score = crossingScore(next, relations);
              if (score >= best) continue;
              best = score;
              order = next;
              moved = true;
            }
        if (!moved) break;
      }
      return { rows: order, score: best };
    };

    /**
     * A grouping's figure with every part offered every other column: a part that acts on many others may stand nearer
     * them, and a part that nothing joins may stand out of the way. A move is kept where the drawing costs less, and the
     * rounds stop when a round moves nothing. A grouping that cannot be drawn at all still stands one move from figures
     * that can: the cheapest of them is where its rounds start, so a figure is not lost because the grouping it is
     * reached from is refused. On `surfaces` the owner's own arrangement is such a figure: `mcp-server` moved out of
     * the refused column `cli`, `mcp-server`, `operation-catalog`.
     * @param {any} figure the grouping's figure, or null where it draws none
     * @param {string[][]} rows
     * @param {number} limit
     * @param {{ [id: string]: [string, string] } | null} forced
     */
    const moved = (figure, rows, limit, forced) => {
      const cost = (/** @type {any} */ one) =>
        one ? /** @type {number[]} */ (rank(one, declared, printed))[2] : Infinity;
      /** The columns with one part moved to the foot of another column; a column a move empties is dropped. */
      const after = (
        /** @type {string[][]} */ columns,
        /** @type {string} */ id,
        /** @type {number} */ from,
        /** @type {number} */ to,
      ) =>
        columns
          .map((members, index) =>
            index === from
              ? members.filter((member) => member !== id)
              : index === to
                ? [...members, id]
                : members,
          )
          .filter((members) => members.length);
      const drawnOf = (/** @type {string[][]} */ columns) =>
        drawnAt(columns, true, limit, forced) ?? drawnAt(columns, false, limit, forced);
      let best = figure;
      let order = rows;
      if (!best) {
        for (let from = 0; from < rows.length; from += 1)
          for (const id of rows[from])
            for (let to = 0; to < rows.length; to += 1) {
              if (to === from) continue;
              const next = after(rows, id, from, to);
              const drawn = drawnOf(next);
              if (!drawn || cost(drawn) >= cost(best)) continue;
              best = drawn;
              order = next;
            }
        if (!best) return null;
      }
      const tryMove = (
        /** @type {string} */ id,
        /** @type {number} */ from,
        /** @type {number} */ to,
      ) => {
        // A kept move may empty a column and shift the ones after it, so the round's places are read afresh.
        if (from >= order.length || to >= order.length || !order[from].includes(id)) return false;
        const next = after(order, id, from, to);
        const drawn = drawnOf(next);
        if (!drawn || cost(drawn) >= cost(best)) return false;
        best = drawn;
        order = next;
        return true;
      };
      for (let round = 0; round < 2; round += 1) {
        let changed = false;
        for (let from = 0; from < order.length; from += 1)
          for (const id of [...order[from]])
            for (let to = 0; to < order.length; to += 1)
              if (to !== from && tryMove(id, from, to)) changed = true;
        if (!changed) break;
      }
      return best;
    };

    /**
     * The candidates of one grouping: the figure as given, where it draws one, and the figure with parts moved between
     * columns. The ranking, not the search, decides which the sheet draws.
     * @param {string[][]} order
     * @param {number} limit
     * @param {{ [id: string]: [string, string] } | null} forced
     */
    const candidatesOf = (order, limit, forced) => {
      const figure = drawnAt(order, true, limit, forced) ?? drawnAt(order, false, limit, forced);
      return [...new Set([figure, moved(figure, order, limit, forced)])].filter(Boolean);
    };

    // The columns of each limit, grouped once: the arithmetic order of a column does not depend on the sides the wires
    // take, so every run of the search below starts from the same orders. Each grouping is drawn in the view's own
    // order and in the order the arithmetic sorts it to: the count of inversions is only a cheap guess at the ink, and
    // the wires' own measure decides between the two (`rank`), so an order the guess dislikes but the router draws
    // cleanly is never lost.
    /** @type {{ limit: number, groups: string[][][][][] }[]} */
    const prepared = [];
    for (const limit of COLUMNS.limits) {
      const layers = viewRows(view, limit)
        .map((row) => row.members.filter((id) => component.has(id)))
        .filter((members) => members.length > 0);
      if (layers.length < 2) continue;
      // Each row of the view may be a column, and two rows next to each other may share one, the later row's cards
      // under the earlier's (`groupings`), a relation between them running upright inside the column. The most columns
      // that draw a figure are drawn, and every grouping one column narrower: a figure whose cards stand right only where
      // a lone card is stacked over the next row's is one move from the grouping that stacks them, and no single move
      // reaches it from the figure that gives every row its own column. The ranking decides between the two counts.
      /** @type {string[][][][][]} */
      const groups = [];
      for (const all of groupings(layers))
        groups.push(
          all.map((group) => {
            const sorted = sifted(group).rows;
            return JSON.stringify(sorted) === JSON.stringify(group) ? [group] : [group, sorted];
          }),
        );
      prepared.push({ limit, groups });
    }
    /**
     * The step's candidates under one set of held side pairs. The cards stand on the sheet's shared rows where the
     * wires can be drawn so (`onRows`), and keep their threads' own places where they cannot.
     * @param {{ [id: string]: [string, string] } | null} [forced]
     */
    const search = (forced = null) => {
      /** @type {any[]} */
      const found = [];
      for (const { limit, groups } of prepared) {
        let drew = false;
        for (const count of groups) {
          const before = found.length;
          for (const orders of count)
            for (const order of orders) found.push(...candidatesOf(order, limit, forced));
          if (drew) break;
          drew = found.length > before;
        }
      }
      return found;
    };
    /** The cheapest of a run's candidates by the house's rank. */
    const championOf = (/** @type {any[]} */ list) => {
      let at = 0;
      for (let index = 1; index < list.length; index += 1)
        if (
          compareRanks(rank(list[index], declared, printed), rank(list[at], declared, printed)) < 0
        )
          at = index;
      return list[at];
    };
    // A side pair is priced inside `wireColumns` before any lane stands, by the turns its route needs, and the
    // placement that costs least depends on that price: a pair priced only by its turns can hide the cheaper
    // placement. The search is therefore run again with one wire's side pair held — the pairs its own figure priced —
    // and the cheapest figure among the runs is kept, so that a side is held for the lines it clears and not only for
    // the turns it saves. The whole search is run again, not the groupings of the cheapest figures alone: on `proof`
    // and `lanes` the figure a held pair wins with comes from a grouping that ranked below the cheapest thirty-two.
    // The rounds stop when no held pair draws a cheaper figure, and the runs are bounded by the house's budget
    // (`COLUMNS.search`).
    /** The cheapest figure a step's search draws with one wire's side pair held per round. */
    const heldSearch = (/** @type {any} */ start) => {
      let best = start;
      /** @type {{ [id: string]: [string, string] }} */
      let forced = {};
      let made = 0;
      for (
        let round = 0;
        round < COLUMNS.search.rounds && made < COLUMNS.search.trials;
        round += 1
      ) {
        /** @type {any} */
        let move = null;
        // A pair is held for the lines it clears, so only a wire that crosses another, or that a route defect names, is
        // tried: a figure with neither has nothing for a held pair to clear, and its search is not run again.
        const troubled = new Set(
          [
            ...best.measured.crossed,
            ...best.measured.routeDefects.flatMap((/** @type {any} */ defect) =>
              defect.relations.split(" "),
            ),
          ].flatMap((/** @type {string} */ owner) => owner.split(",")),
        );
        for (const entry of best.sides) {
          if (!troubled.has(entry.id)) continue;
          const { picks, chosen } = entry;
          const now = forced[entry.id] ?? [picks[chosen].out, picks[chosen].in];
          for (const pick of picks) {
            if (pick.out === now[0] && pick.in === now[1]) continue;
            if (made >= COLUMNS.search.trials) break;
            made += 1;
            const next = { ...forced, [entry.id]: [pick.out, pick.in] };
            const found = search(next);
            const got = found.length ? championOf(found) : null;
            if (!got) continue;
            const target = move ? move.got : best;
            if (compareRanks(rank(got, declared, printed), rank(target, declared, printed)) < 0)
              move = { forced: next, got };
          }
        }
        if (!move) break;
        best = move.got;
        forced = move.forced;
      }
      return best;
    };
    // A column with fewer cards than the sheet has rows may stand them on any of its rows. The threads give each card
    // its first row; the sheet's balance is then a matter of cost like every other: each card is slid to every other row
    // of its column, the cards under or over it giving way, and a slide is kept where the figure it draws is cheaper.
    // Only the step's cheapest few are settled (`COLUMNS.search.few`), so the search above is not widened.
    /** The figure with its cards slid along the free rows of their columns wherever that draws a cheaper sheet. */
    const settled = (/** @type {any} */ start) => {
      if (!start.placement.grid) return start;
      let best = start;
      const order = start.placement.columns.map((/** @type {any} */ column) =>
        column.members.map((/** @type {any} */ member) => member.id),
      );
      const { count } = start.placement.grid;
      /** @type {Map<string, number>} */
      let held = new Map();
      for (let pass = 0; pass < count; pass += 1) {
        let changed = false;
        for (const column of order) {
          const ids = column.filter((/** @type {string} */ id) =>
            best.placement.grid.rowOf.has(id),
          );
          if (ids.length === count) continue;
          for (const id of ids)
            for (let row = 0; row < count; row += 1) {
              const { rowOf } = best.placement.grid;
              if (row === rowOf.get(id)) continue;
              // Every card of the column is held where it stands, and the one slid to its new row: the cards it
              // meets give way in their order (`onRows`), so a slide never changes which card stands above which.
              const next = new Map([
                ...held,
                ...ids.map((/** @type {string} */ other) => [other, rowOf.get(other)]),
                [id, row],
              ]);
              const drawn = drawnAt(order, true, start.limit, start.forced, next);
              if (!drawn) continue;
              if (compareRanks(rank(drawn, declared, printed), rank(best, declared, printed)) >= 0)
                continue;
              best = drawn;
              held = next;
              changed = true;
            }
        }
        if (!changed) break;
      }
      return best;
    };
    figures.push(...search());
    const byRank = (/** @type {any} */ a, /** @type {any} */ b) =>
      compareRanks(rank(a, declared, printed), rank(b, declared, printed));
    const few = () => [...figures].sort(byRank).slice(0, COLUMNS.search.few);
    const first = few()[0] ?? null;
    if (first) {
      const best = heldSearch(first);
      if (best !== first) figures[figures.indexOf(first)] = best;
      // The rows are settled last, and for more than the one cheapest figure: a figure whose only fault is a card a
      // row from where its wires run clear is cheaper settled than the cheapest is unsettled.
      for (const figure of few()) figures[figures.indexOf(figure)] = settled(figure);
    }
  }
  if (!figures.length) return { figures: [], fault: FAULTS[Math.max(0, furthest)] };
  figures.sort((a, b) => compareRanks(rank(a, declared, printed), rank(b, declared, printed)));
  return {
    figures: figures.map(({ cards, limit, layout, measured, drawn }) => ({
      one: {
        step: cards.index,
        limit,
        flat: false,
        details: cards.details,
        layout: {
          measures: {
            crossings: measured.crossings,
            routes: measured.routes,
            routeDefects: measured.routeDefects,
            bends: measured.bends,
          },
          // The cards, wires, labels and boundary as drawn, in the field's px, for what reads the figure as a sheet.
          wiring: layout,
        },
        figure: drawn.figure,
      },
      columns: true,
      balance: drawn.balance,
      width: field.width,
      height: field.height,
    })),
    fault: null,
  };
}

/**
 * How far a step's printed size stands from the size a style states, as the figures are ranked by it. A sheet's names
 * never print under the size its style states: the steps at or above it come first, the nearest of them first, and a
 * step under it only where none at or above it is drawn. A chooser that took the nearest from either side would take a
 * step a hair under the size, which the plate's scale then refuses, and leave the plate a scale whose type prints far
 * over it. A style that states no size ranks the larger step first.
 * @param {number} size the step's name as the plate prints it, in points
 * @param {number | null} declared
 */
const awayOf = (size, declared) =>
  declared === null ? -size : size >= declared - 1e-9 ? size - declared : 1e6 + declared - size;

/**
 * The order of column figures: the type step nearest the style's card type from above first (`awayOf`), ties to the
 * larger step, then a figure whose cards stand on the sheet's shared rows (`onRows`), then the fewest crossings and
 * route defects, then the gates. A style that states no card type takes the
 * largest step, as the prototype sets its whole sheet at one size.
 * @param {{ cards: any, layout: any, measured: any, drawn: any, aligned: boolean }} candidate
 * @param {number | null} declared the size the style prints a card's name at, in points
 * @param {(step: { name: number }) => number} printed a step's name as the plate prints it
 */
const rank = (candidate, declared, printed) => {
  const away = awayOf(printed(POSTER.steps[candidate.cards.index]), declared);
  // The cost of a figure's ink, as one number: a crossing is a figure a sheet may carry, a route defect makes a line
  // read as something else, a bend is the ordinary price of routing, a gate missed is a defect of the plate, and blank
  // paper counts least. The weights are the house's (`rank` in house.json), so the trade between them is declared once
  // and can be read, rather than fixed by the order the keys happen to stand in.
  // A sheet reads as a grid where its cards share few heights: every height beyond the most cards one column holds is
  // a card standing off the rows the others keep.
  const cards = [...candidate.layout.cards.values()];
  const heights = new Set(cards.map((box) => Math.round(box.y + box.height / 2))).size;
  const perColumn = new Map();
  for (const box of cards)
    perColumn.set(Math.round(box.x), (perColumn.get(Math.round(box.x)) ?? 0) + 1);
  const offRows = Math.max(0, heights - Math.max(0, ...perColumn.values()));
  const cost =
    offRows * HOUSE.rank.align +
    candidate.measured.crossings * HOUSE.rank.crossing +
    (candidate.measured.routeDefects.length +
      candidate.measured.outline +
      candidate.measured.returns) *
      HOUSE.rank.route +
    candidate.measured.bends * HOUSE.rank.bend +
    candidate.drawn.misses.length * HOUSE.rank.miss +
    (candidate.drawn.balance.emptyShare + candidate.drawn.balance.holes) * HOUSE.rank.air;
  // Of two figures at one type size, the cheaper wins. Standing on shared rows is one term of that cost (`offRows`),
  // not a gate before it: a gate would let a figure on rows with many crossings beat one a height off the rows with
  // few, and the search that moves parts between columns, which weighs cost alone, would chase a different sheet.
  return [away, -candidate.cards.index, cost];
};
