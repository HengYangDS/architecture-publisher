/**
 * Rows of a view. Tiers keep their declared order; otherwise rows follow the
 * relations, which are drawn downward or within one row after the relations
 * that close cycles are reversed.
 * @typedef {{ id: string, label: string | null, members: string[], tier?: string }} Row
 */

/** The most cards one row may hold. */
export const ROW_LIMIT = 6;
/**
 * The most cards a row beside the row-label column holds, as a view's tiers
 * are drawn: the column takes one card's room.
 */
export const LABELLED_ROW_LIMIT = ROW_LIMIT - 1;

/**
 * What derived rows cost, in order of weight: a row over its limit, or an
 * outside component with no free column beside the boundary; each row a
 * relation passes; a card with more than two neighbours in its row, or
 * relations closing a ring within one row, which no row order keeps adjacent;
 * a relation within one row, cheaper between peers that share a caller; and
 * each further row.
 */
const COST = Object.freeze({
  overflow: 1000,
  skip: 10,
  crowded: 10,
  flat: 6,
  peers: 4,
  row: 1,
});

/**
 * What each further row costs when a medium asks for a flat figure. It weighs
 * more than a relation within one row, so a chain of single cards is drawn
 * along one row instead of down a column of its own, and less than a card
 * with a third neighbour in its row, so a hub keeps its fan below it.
 */
const FLAT_ROW = 8;

/**
 * @param {{ tiers: Array<{ id: string, label: string, members: string[] }> | null,
 *   components: Array<{ id: string }>, relations: Array<{ from: string, to: string }> }} view
 * @param {number} [limit] the most components one derived row holds
 * @param {(id: string) => boolean} [outside] components drawn outside the system boundary
 * @param {{ flat?: boolean }} [options] `flat` asks for fewer, fuller rows: a
 *   wide page fills better with a chain drawn along a row than down a column
 * @returns {Row[]}
 */
export function viewRows(view, limit = ROW_LIMIT, outside = () => false, options = {}) {
  const shown = new Set(view.components.map(({ id }) => id));
  if (view.tiers)
    return view.tiers.map(({ id, label, members }) => ({
      id,
      label,
      members: members.filter((m) => shown.has(m)),
    }));
  const members = view.components.map(({ id }) => id);
  const level = layers(members, view.relations, limit, outside, options.flat ? FLAT_ROW : COST.row);
  const depth = Math.max(...level.values()) + 1;
  return Array.from({ length: depth }, (_, index) => ({
    id: `row-${index + 1}`,
    label: null,
    members: members.filter((id) => level.get(id) === index),
  }));
}

/**
 * Split every row wider than `limit` into consecutive rows of near-equal size,
 * for a medium that must show a whole model at a fixed width.
 * @param {Row[]} rows
 * @param {number} limit
 * @returns {Row[]}
 */
export function wrapRows(rows, limit) {
  return rows.flatMap((row) => {
    const parts = Math.ceil(row.members.length / limit);
    if (parts <= 1) return [row];
    const size = Math.ceil(row.members.length / parts);
    // The parts keep the tier they were wrapped from, so its label can stand
    // beside all of them.
    return Array.from({ length: parts }, (_, index) => ({
      id: `${row.id}-${index + 1}`,
      tier: row.tier ?? row.id,
      label: index ? null : row.label,
      members: row.members.slice(index * size, (index + 1) * size),
    }));
  });
}

/**
 * The rows with their lone cards set in a neighbouring row: a card alone in its row joins the row above or below it,
 * where that row then holds no more than `limit` cards, first the one it relates to more, the row it leaves dropped;
 * one card, then another of what that leaves, fewest moves first, each set of rows once whatever the order of the
 * cards within a row, since placement orders them, and at most `LONES.sets` sets, each with the cards it `moved`, in
 * the order they moved; a lone card that another joins stays where it was and is not among them. A lone card shares its row with no
 * card it relates to, so each of its relations, which ran down or within a row, still does in the row beside. A
 * figure whose rows differ much in width leaves a bay beside a lone card; set among its neighbours, the card adds no
 * row and the rows come nearer one width.
 * @param {Row[]} rows
 * @param {ReadonlyArray<{ from: string, to: string }>} relations
 * @param {number} limit
 * @returns {Array<{ rows: Row[], moved: string[] }>}
 */
export function lonesMoved(rows, relations, limit) {
  /** How many of a row's cards a card relates to, either way. */
  const relating = (/** @type {string} */ id, /** @type {readonly string[]} */ members) =>
    members.filter((other) =>
      relations.some(
        ({ from, to }) => (from === id && to === other) || (from === other && to === id),
      ),
    ).length;
  /** The rows with the lone card of one row set in another, the emptied row dropped. */
  const moved = (
    /** @type {Row[]} */ set,
    /** @type {number} */ index,
    /** @type {number} */ target,
  ) =>
    set.flatMap((row, at) =>
      at === index
        ? []
        : at === target
          ? [{ ...row, members: [...row.members, set[index].members[0]] }]
          : [row],
    );
  /** The rows a lone card of one row may join, the one it relates to more first. */
  const targets = (/** @type {Row[]} */ set, /** @type {number} */ index) => {
    if (set[index].members.length !== 1) return [];
    const [id] = set[index].members;
    return [index - 1, index + 1]
      .filter((target) => target >= 0 && target < set.length && set[target].members.length < limit)
      .toSorted((a, b) => relating(id, set[b].members) - relating(id, set[a].members));
  };
  const keyOf = (/** @type {Row[]} */ set) =>
    JSON.stringify(set.map(({ members }) => members.toSorted()));
  const seen = new Set([keyOf(rows)]);
  /** @type {Array<{ rows: Row[], moved: string[] }>} */
  const out = [];
  for (
    let queue = [{ rows, moved: /** @type {string[]} */ ([]) }];
    queue.length && out.length < LONES.sets;
  ) {
    /** @type {typeof out} */
    const next = [];
    for (const set of queue)
      for (const index of set.rows.keys())
        for (const target of targets(set.rows, index)) {
          const reached = {
            rows: moved(set.rows, index, target),
            moved: [...set.moved, set.rows[index].members[0]],
          };
          const key = keyOf(reached.rows);
          if (seen.has(key) || out.length >= LONES.sets) continue;
          seen.add(key);
          out.push(reached);
          next.push(reached);
        }
    queue = next;
  }
  return out;
}

/**
 * The rows with each part outside the system that shares a row with parts inside it set in a row of its own beside
 * that row, so one boundary holds the parts inside without a column beside them for the parts outside: below it where
 * more of the row's relations with them run into them, else above it. A narrow figure has no spare column for that;
 * a tall one has rows to spare. Null where no row mixes them.
 * @param {Row[]} rows
 * @param {ReadonlyArray<{ from: string, to: string }>} relations
 * @param {(id: string) => boolean} outside
 * @returns {{ rows: Row[], moved: string[] } | null}
 */
export function outsideApart(rows, relations, outside) {
  /** @type {string[]} */
  const moved = [];
  const apart = rows.flatMap((row) => {
    const out = row.members.filter(outside);
    if (!out.length || out.length === row.members.length) return [row];
    moved.push(...out);
    const inside = row.members.filter((id) => !outside(id));
    const into = relations.filter(
      ({ from, to }) => out.includes(to) && inside.includes(from),
    ).length;
    const from = relations.filter(
      ({ from: source, to }) => out.includes(source) && inside.includes(to),
    ).length;
    const own = { ...row, members: inside };
    const theirs = { id: `${row.id}-outside`, label: null, members: out };
    return into >= from ? [own, theirs] : [theirs, own];
  });
  return moved.length ? { rows: apart, moved } : null;
}

/** The most sets of rows `lonesMoved` offers for one set: each is laid out at every type step a plate weighs. */
const LONES = Object.freeze({ sets: 6 });

/** Relations that close a cycle, found by depth-first search in member order. */
function backRelations(members, relations) {
  const out = new Map(members.map((id) => [id, []]));
  for (const relation of relations) out.get(relation.from).push(relation);
  const state = new Map();
  const back = new Set();
  const visit = (id) => {
    state.set(id, "open");
    for (const relation of out.get(id)) {
      const next = state.get(relation.to);
      if (next === "open") back.add(relation);
      else if (!next) visit(relation.to);
    }
    state.set(id, "done");
  };
  for (const id of members) if (!state.has(id)) visit(id);
  return back;
}

/**
 * Levels with the least cost found by steepest descent from longest-path
 * levels, over the moves `moves` lists. Ties keep the first move in member
 * order, so the result is deterministic.
 * @returns {Map<string, number>}
 */
function layers(members, relations, limit, outside, rowCost) {
  const local = relations.filter(({ from, to }) => from !== to);
  const back = backRelations(members, local);
  // Each relation as an edge from the component drawn above to the one below or beside it.
  const edges = local.map((relation) =>
    back.has(relation)
      ? { from: relation.to, to: relation.from }
      : { from: relation.from, to: relation.to },
  );
  const above = new Map(members.map((id) => [id, /** @type {string[]} */ ([])]));
  const below = new Map(members.map((id) => [id, /** @type {string[]} */ ([])]));
  const up = (id) => /** @type {string[]} */ (above.get(id));
  const down = (id) => /** @type {string[]} */ (below.get(id));
  for (const { from, to } of edges) {
    down(from).push(to);
    up(to).push(from);
  }
  const at = (level, id) => /** @type {number} */ (level.get(id));
  const peers = (a, b) => up(a).some((id) => up(b).includes(id));
  /** A component and every component below it through its relations. */
  const reach = (id, seen = new Set()) => {
    if (seen.has(id)) return seen;
    seen.add(id);
    for (const next of down(id)) reach(next, seen);
    return seen;
  };
  const longest = new Map();
  const depthOf = (id) => {
    if (!longest.has(id)) longest.set(id, Math.max(-1, ...up(id).map(depthOf)) + 1);
    return longest.get(id);
  };
  let level = new Map(members.map((id) => [id, depthOf(id)]));
  let score = cost(level);
  for (;;) {
    /** @type {{ level: Map<string, number>, value: number } | null} */
    let best = null;
    for (const candidate of moves(level)) {
      const value = cost(candidate);
      if (value < (best?.value ?? score)) best = { level: candidate, value };
    }
    if (!best) return level;
    ({ level, value: score } = best);
  }

  /**
   * Every level change that keeps each relation downward or within one row,
   * with empty levels removed: one component to another allowed level, one
   * component pushed down with the components it would otherwise rise above,
   * and one component moved a level up or down with everything below it.
   */
  function* moves(level) {
    const depth = Math.max(...level.values()) + 1;
    for (const id of members) {
      const from = Math.max(0, ...up(id).map((other) => at(level, other)));
      const to = Math.min(depth, ...down(id).map((other) => at(level, other)));
      for (let target = from; target <= to; target += 1)
        if (target !== at(level, id)) yield compact(new Map(level).set(id, target));
      const pushed = new Map(level);
      const push = (current) => {
        pushed.set(current, at(level, current) + 1);
        for (const next of down(current)) if (at(pushed, next) < at(pushed, current)) push(next);
      };
      push(id);
      yield compact(pushed);
      const group = reach(id);
      for (const step of [-1, 1]) {
        const shifted = new Map(level);
        for (const member of group) shifted.set(member, at(level, member) + step);
        const valid = [...group].every(
          (member) =>
            at(shifted, member) >= 0 &&
            up(member).every((other) => at(shifted, other) <= at(shifted, member)),
        );
        if (valid) yield compact(shifted);
      }
    }
  }

  function cost(level) {
    const depth = Math.max(...level.values()) + 1;
    const rows = Array.from({ length: depth }, () => ({ inside: 0, outside: 0 }));
    for (const id of members) rows[at(level, id)][outside(id) ? "outside" : "inside"] += 1;
    const widest = Math.max(...rows.map(({ inside }) => inside));
    let total = (depth - 1) * rowCost;
    for (const row of rows) {
      total += Math.max(0, row.inside + row.outside - limit) * COST.overflow;
      if (row.inside && row.outside)
        total += Math.max(0, row.outside - (limit - widest)) * COST.overflow;
    }
    const neighbours = new Map();
    const ring = new Map(members.map((id) => [id, id]));
    const find = (id) => (ring.get(id) === id ? id : find(ring.get(id)));
    for (const { from, to } of edges) {
      const span = at(level, to) - at(level, from);
      if (span > 1) total += (span - 1) * COST.skip;
      if (span !== 0) continue;
      total += peers(from, to) ? COST.peers : COST.flat;
      for (const id of [from, to]) neighbours.set(id, (neighbours.get(id) ?? 0) + 1);
      if (find(from) === find(to)) total += COST.crowded;
      else ring.set(find(from), find(to));
    }
    for (const count of neighbours.values()) total += Math.max(0, count - 2) * COST.crowded;
    return total;
  }
}

/** Renumber levels so that none is empty, keeping their order. */
function compact(level) {
  const used = [...new Set(level.values())].sort((a, b) => a - b);
  if (used.length === used.at(-1) + 1) return level;
  const index = new Map(used.map((value, position) => [value, position]));
  return new Map([...level].map(([id, value]) => [id, /** @type {number} */ (index.get(value))]));
}
