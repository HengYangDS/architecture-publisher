/**
 * Where the cards of a column figure stand (columns.mjs): the columns as wide as their widest card and spread over the
 * field with a gap between each two, each gap as wide as the lanes and the label it holds; the cards of a column
 * stacked down it, or set on the sheet's rows where the figure is drawn aligned; and the parts outside the package
 * in a strip of their own below.
 */
import { ROUTE } from "../../../layout/measure.mjs";
import { labelSet } from "../wire-columns.mjs";

const COLUMNS = Object.freeze({
  /** The air a gap keeps where the style states none. */
  leastGap: 96,
  /** The least room above and below a column, where the column is centred: the frame's name stands above it. */
  edge: 36,
});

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
export function placedColumns(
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
  if (count > 1 && pitch < tallest + least - 1e-9) return null;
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
export function* groupings(layers) {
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
