import { refuse } from "../refusal.mjs";
import { permutations } from "./permutations.mjs";

/**
 * Exact placement of rows on one column lattice. Positions are half columns:
 * position p puts a card's left edge at p / 2 pitches, so odd positions center
 * a card between two columns.
 */

const MAXIMUM_SPARE_COLUMNS = 2;
const PAIR_BUDGET = 3_000_000;
const WEIGHT = Object.freeze({
  crossing: 25,
  bus: 1.2,
  halfColumn: 0.6,
  order: 0.05,
  sameRowFits: 0.002,
  sameRowBlocked: 14,
  spareColumn: 1.5,
  /**
   * A card narrower than the width its text asks for, per card and per whole
   * width short: a spare column that squeezes every card wraps their text into
   * more lines, which costs more than the alignment it buys.
   */
  narrowCard: 4,
  boundarySpan: 0.05,
  corridor: 0.6,
  /**
   * A row sits nearer the lattice's centre. Without this a short row is free to
   * take the leftmost slot that wires well, so a figure of 3/1/2/2/4 rows leaves
   * its ink mass left of centre even though it fills the field edge to edge.
   * It outweighs one bend (2.5) and stays under one crossing (25): a row moves
   * to the centre rather than bend a wire, but not rather than cross one.
   */
  rowCentre: 4,
});
/**
 * The fewest relations that no bus takes entering one card from one side for those of them from its adjacent row to
 * join a trunk (`classifyRelations`). With two, a card that two relations of different labels enter took a trunk and
 * wired worse than with its two wires; a trunk is for a card that many wires crowd.
 */
const TRUNK = 3;
const bend = (distance) => (distance === 0 ? 0 : distance === 1 ? 2.5 : 5 + 0.6 * distance);

/**
 * Sort a view's relations by how they cross rows. Relations between neighbouring rows that share a hub, a row at the
 * other end, a label, details and a status run on one bus. With `trunks`, a card that at least `TRUNK` relations no
 * bus takes enter from one side takes those of them from its adjacent row, two or more of one status, on a trunk: a
 * bus marked `branches`, whose relations differ in label and each label its own branch. Relations from rows further
 * on that side join it where they reach it (channels.mjs).
 * @param {string[][]} rows component ids per row
 * @param {Array<{ id: string, from: string, to: string, label: string,
 *   details: Array<[string, string[]]>, status: string | null }>} relations
 * @param {boolean} [trunks]
 * @param {boolean} [shared] whether relations of one label share a bus, or each keeps a wire of its own
 */
export function classifyRelations(rows, relations, trunks = false, shared = true) {
  const rowOf = new Map();
  rows.forEach((members, index) => members.forEach((id) => rowOf.set(id, index)));
  const span = (relation) => rowOf.get(relation.to) - rowOf.get(relation.from);
  const adjacent = relations.filter((relation) => Math.abs(span(relation)) === 1);
  const sameRow = relations.filter((relation) => span(relation) === 0);
  const long = relations.filter((relation) => Math.abs(span(relation)) > 1);
  const buses = [];
  const inBus = new Set();
  /** The relations between neighbouring rows that no bus takes yet, by hub, the other end's row and `keyOf`. */
  const groups = (hubEnd, leafEnd, keyOf) => {
    const grouped = new Map();
    for (const relation of adjacent) {
      if (inBus.has(relation)) continue;
      const key = JSON.stringify([
        relation[hubEnd],
        rowOf.get(relation[leafEnd]),
        ...keyOf(relation),
      ]);
      grouped.set(key, [...(grouped.get(key) ?? []), relation]);
    }
    return [...grouped.values()].filter((group) => {
      const leaves = group.map((relation) => relation[leafEnd]);
      return group.length >= 2 && new Set(leaves).size === leaves.length;
    });
  };
  const join = (type, hubEnd, leafEnd, group, more = {}) => {
    buses.push({
      type,
      hub: group[0][hubEnd],
      leaves: group.map((relation) => relation[leafEnd]),
      relations: group,
      ...more,
    });
    group.forEach((relation) => inBus.add(relation));
  };
  for (const [hubEnd, leafEnd, type] of [
    ["from", "to", "out"],
    ["to", "from", "in"],
  ])
    for (const group of shared ? groups(hubEnd, leafEnd, labelKey) : [])
      join(type, hubEnd, leafEnd, group);
  if (trunks) {
    const side = (relation) => `${relation.to}|${Math.sign(-span(relation))}`;
    const entering = new Map();
    for (const relation of relations)
      if (span(relation) && !inBus.has(relation))
        entering.set(side(relation), (entering.get(side(relation)) ?? 0) + 1);
    for (const group of groups("to", "from", (relation) => [relation.status ?? ""]))
      if (entering.get(side(group[0])) >= TRUNK)
        join("in", "to", "from", group, { branches: true });
  }
  const singles = adjacent.filter((relation) => !inBus.has(relation));
  return { rowOf, adjacent, sameRow, long, buses, singles };
}

/**
 * Whether a view's rows give a trunk (`classifyRelations`).
 * @param {string[][]} rows component ids per row
 * @param {any[]} relations
 */
export function trunkable(rows, relations) {
  return classifyRelations(rows, relations, true).buses.some((bus) => bus.branches);
}

/**
 * Whether any set of a view's rows may give a trunk: some card is entered by at least `TRUNK` relations.
 * @param {Array<{ from: string, to: string }>} relations
 */
export function mayTrunk(relations) {
  const into = new Map();
  for (const { from, to } of relations) if (from !== to) into.set(to, (into.get(to) ?? 0) + 1);
  return [...into.values()].some((count) => count >= TRUNK);
}

/**
 * Split each bus whose span would pass another wire leaving its hub on the same
 * side; its relations become single wires. `center` gives a card's center x,
 * and `straight` the relations drawn as straight arrows within their row,
 * which leave the hub on no side.
 * @param {ReturnType<typeof classifyRelations>} classes
 * @param {(id: string) => number} center
 * @param {number} rowCount
 * @param {Set<any>} straight
 */
export function splitCrossedBuses(classes, center, rowCount, straight) {
  const { rowOf } = classes;
  const all = [
    ...classes.singles,
    ...classes.sameRow.filter((relation) => !straight.has(relation)),
    ...classes.long,
    ...classes.buses.flatMap((bus) => bus.relations),
  ];
  const kept = [];
  const singles = [...classes.singles];
  for (const bus of classes.buses) {
    const hubRow = rowOf.get(bus.hub);
    const direction = Math.sign(rowOf.get(bus.leaves[0]) - hubRow);
    const xs = bus.leaves.map(center);
    const [low, high] = [Math.min(...xs), Math.max(...xs)];
    const crossed = all.some((relation) => {
      if (
        bus.relations.includes(relation) ||
        (relation.from !== bus.hub && relation.to !== bus.hub)
      )
        return false;
      const other = relation.from === bus.hub ? relation.to : relation.from;
      const offset = rowOf.get(other) - hubRow;
      // A same-row relation turns through the channel below, or above in the last row.
      const sameSide =
        offset * direction > 0 || (offset === 0 && direction > 0 === hubRow < rowCount - 1);
      return sameSide && center(other) > low + 1 && center(other) < high - 1;
    });
    if (crossed) singles.push(...bus.relations);
    else kept.push(bus);
  }
  return { ...classes, buses: kept, singles };
}

/** Relations with one label, details and status share a bus and one label. */
function labelKey(relation) {
  return [relation.label, JSON.stringify(relation.details), relation.status ?? ""];
}

/** Increasing positions in [0, slots) at least two apart; contiguous when `compact`. */
function placements(count, slots, compact) {
  if (compact) {
    const out = [];
    for (let start = 0; start + 2 * (count - 1) < slots; start += 1)
      out.push(Array.from({ length: count }, (_, index) => start + 2 * index));
    return count ? out : [[]];
  }
  const out = [];
  const walk = (index, start, positions) => {
    if (index === count) return void out.push(positions.slice());
    for (let position = start; position <= slots - 1 - 2 * (count - index - 1); position += 1) {
      positions.push(position);
      walk(index + 1, position + 2, positions);
      positions.pop();
    }
  };
  walk(0, 0, []);
  return out;
}

/**
 * Choose row orders and positions with the minimum cost.
 * @param {{ rows: string[][], relations: any[], order: Map<string, number>,
 *   external: (id: string) => boolean, rowLimit: number, contentWidth: number,
 *   card: { minWidth: number, maxWidth: number }, columnGap: number, spread?: number,
 *   inset: number,
 *   clearance: number, labelWidth: (relation: any, maxWidth: number) => number,
 *   centring?: "all" | "inside" | null, lattices?: Map<string, any>, trunks?: boolean,
 *   spans?: boolean, ordered?: boolean }} input
 *   `centring` takes a row's centre over all its cards, or over only those inside
 *   the boundary. `lattices` keeps what placement derives from these rows and
 *   relations on each lattice: the row states and pair costs, which no other
 *   input changes, and each placement found, by everything else it depends on.
 *   `trunks` runs relations that many wires bring into one card on a trunk
 *   (`classifyRelations`). `spans` keeps only a placement whose cards stand on the lattice's first and last column,
 *   so a figure whose columns divide its field reaches both its sides. `ordered` keeps the order each row is given in.
 */
export function placeRows(input) {
  const { rows } = input;
  const wide = rows.findIndex((members) => members.length > input.rowLimit);
  if (wide >= 0)
    refuse(
      "layout_row_too_wide",
      `Row ${wide + 1} holds ${rows[wide].length} components; a row holds at most ${input.rowLimit}. ` +
        "Declare more tiers or split the view.",
      [{ code: "layout_row_too_wide", path: `/rows/${wide}`, message: rows[wide].join(", ") }],
    );
  const relations = classifyRelations(rows, input.relations, input.trunks === true);
  const minimum = Math.max(1, ...rows.map((members) => members.length));
  /** @type {any} */
  let best = null;
  const cards = rows.reduce((sum, members) => sum + members.length, 0);
  for (let columns = minimum; columns <= minimum + MAXIMUM_SPARE_COLUMNS; columns += 1) {
    const result = placeOnLattice(input, relations, columns, columns > minimum);
    if (!result) continue;
    // Asked to span its field, a placement that reaches neither side gives way to any that reaches both.
    const spans = !input.spans || spansLattice(result);
    if (best?.spans && !spans) continue;
    const short = Math.max(0, input.card.maxWidth - result.width) / input.card.maxWidth;
    const cost =
      result.cost + WEIGHT.spareColumn * (columns - minimum) + WEIGHT.narrowCard * cards * short;
    if (!best || (spans && !best.spans) || cost < best.total)
      best = { ...result, total: cost, spans };
  }
  if (!best && cardWidth(input, minimum) >= input.card.minWidth) {
    // The cards fit; only keeping outside components outside one boundary does not.
    /** @type {Array<import("../refusal.mjs").Problem>} */
    const mixed = rows.flatMap((members, row) =>
      members.some(input.external) && members.some((id) => !input.external(id))
        ? [{ code: "layout_boundary_unplaced", path: `/rows/${row}`, message: members.join(", ") }]
        : [],
    );
    refuse(
      "layout_boundary_unplaced",
      "Outside components share rows with the system's own components, and one boundary around " +
        `the system needs more columns than ${input.contentWidth} px holds. ` +
        "Give the outside components their own tier or split the view.",
      mixed,
    );
  }
  if (!best)
    refuse(
      "layout_row_too_wide",
      `A row of ${minimum} cards does not fit ${input.contentWidth} px at the minimum card width. ` +
        "Declare more tiers or split the view.",
    );
  return { ...best, relations };
}

/**
 * Whether a placement's cards stand on its lattice's first and last column. One column of several cards reaches
 * neither side of its field; a card alone has no other place.
 */
function spansLattice({ position, slots }) {
  const used = [...position.values()];
  if (slots === 1) return used.length === 1;
  return Math.min(...used) === 0 && Math.max(...used) === slots - 1;
}

function cardWidth(input, columns) {
  const free = input.contentWidth - 2 * input.inset - (columns - 1) * input.columnGap;
  return Math.min(input.card.maxWidth, Math.floor(free / columns));
}

/**
 * The gap between columns of cards `width` wide: the token gap, widened up to
 * `spread` times it when the cards are narrower than the field divides into,
 * so a figure of compact cards spans more of its field than its middle.
 */
function columnGap(input, columns, width) {
  if (columns < 2) return input.columnGap;
  const free = input.contentWidth - 2 * input.inset - columns * width;
  const widest = input.columnGap * (input.spread ?? 1);
  return Math.max(input.columnGap, Math.min(widest, Math.floor(free / (columns - 1))));
}

/**
 * The states of each row on a lattice of `slots` half columns and the cost of
 * each pair of states in neighbouring rows, or null when the rows have too many
 * states and the lattice is `optional`. Neither depends on the cards' width or
 * the field, so placements of the same rows on the same lattice share them. A
 * pair's costs depend on the wires between its two rows alone, so a lattice
 * with a trunk shares those of every pair of rows the trunk does not join.
 */
function latticeOf(input, relations, slots, optional) {
  const key = JSON.stringify([input.rows, slots, input.trunks === true, input.ordered === true]);
  const known = input.lattices?.get(key);
  if (known !== undefined) return known;
  let states = statesFor(input.rows, slots, false, input.ordered);
  /** @type {{ states: any[][], pairs: Float64Array[] } | null} */
  let lattice = null;
  if (withinBudget(states) || !optional) {
    if (!withinBudget(states)) states = statesFor(input.rows, slots, true, input.ordered);
    const pairs = [];
    for (let row = 0; row + 1 < states.length; row += 1) {
      const wires = wiresBetween(relations, row);
      const named = JSON.stringify([
        "pairs",
        input.rows,
        input.ordered === true,
        slots,
        row,
        wires.singles.map(({ id }) => id),
        wires.buses.map((bus) => [bus.type, bus.relations.map(({ id }) => id)]),
      ]);
      let matrix = input.lattices?.get(named);
      if (!matrix) {
        const pair = pairCost(relations, row, wires);
        const upper = states[row];
        const lower = states[row + 1];
        matrix = new Float64Array(upper.length * lower.length);
        for (const [i, a] of upper.entries())
          for (const [j, b] of lower.entries()) matrix[i * lower.length + j] = pair(a, b);
        input.lattices?.set(named, matrix);
      }
      pairs.push(matrix);
    }
    lattice = { states, pairs };
  }
  input.lattices?.set(key, lattice);
  return lattice;
}

function placeOnLattice(input, relations, columns, optional) {
  const width = cardWidth(input, columns);
  if (width < input.card.minWidth) return null;
  const pitch = width + columnGap(input, columns, width);
  const slots = 2 * columns - 1;
  const lattice = latticeOf(input, relations, slots, optional);
  if (!lattice) return null;
  const unary = unaryCost(input, relations, width, pitch, slots);
  // Besides the lattice, a placement depends on its unary costs: the centring,
  // which cards are outside, and the room each same-row label has. Card width
  // and pitch reach it only through that room, so the same rows placed in a
  // field of another width reuse it.
  const key = JSON.stringify([
    "placement",
    input.ordered === true,
    input.rows,
    input.trunks === true,
    slots,
    input.centring ?? null,
    input.rows.map((members) => members.map((id) => input.external(id))),
    unary.rooms,
  ]);
  let placed = input.lattices?.get(key);
  if (placed === undefined) {
    placed = bestPlacement(input, relations, lattice, unary.cost, slots);
    input.lattices?.set(key, placed);
  }
  if (!placed) return null;
  return { columns, width, pitch, slots, ...placed, position: new Map(placed.position) };
}

/** The cheapest placement of the rows on a lattice, or null when none is allowed. */
function bestPlacement(input, relations, lattice, unary, slots) {
  const { states, pairs } = lattice;
  const unaries = states.map((list, row) => list.map((state) => unary(row, state)));
  const internalRows = input.rows
    .map((members, row) => (members.some((id) => !input.external(id)) ? row : -1))
    .filter((row) => row >= 0);
  const bounded =
    internalRows.length > 0 && input.rows.some((members) => members.some(input.external));
  const intervals = bounded ? boundaryIntervals(input, internalRows, slots) : [null];
  const everywhere = states.map((list) => list.map(() => true));
  // No interval's placement costs less than the best with no interval at all,
  // and the corridor pass only adds to its first pass. An interval whose bound
  // cannot beat the best so far is skipped, which leaves the choice unchanged.
  const unbounded = bounded ? viterbi(states, unaries, pairs, everywhere, () => 0) : null;
  /** @type {any} */
  let best = null;
  for (const interval of intervals) {
    const span = interval ? WEIGHT.boundarySpan * (interval[1] - interval[0]) : 0;
    if (best && unbounded && unbounded.cost + span >= best.cost) continue;
    const allowed = states.map((list, row) =>
      list.map(
        (state) =>
          !interval ||
          row < internalRows[0] ||
          row > internalRows.at(-1) ||
          inside(input, state, interval),
      ),
    );
    /** @type {any} */
    let result = viterbi(states, unaries, pairs, allowed, () => 0);
    if (!result || (best && result.cost + span >= best.cost)) continue;
    if (relations.long.length) {
      const first = positionsOf(result.chosen);
      const spanned = pairs.map((_, row) => {
        const through = relations.long.flatMap((relation) => {
          const swap = relations.rowOf.get(relation.from) > relations.rowOf.get(relation.to);
          const [topId, bottomId] = swap
            ? [relation.to, relation.from]
            : [relation.from, relation.to];
          const [topRow, bottomRow] = [relations.rowOf.get(topId), relations.rowOf.get(bottomId)];
          if (topRow > row || bottomRow < row + 1) return [];
          const [xTop, xBottom] = [
            /** @type {number} */ (first.get(topId)),
            /** @type {number} */ (first.get(bottomId)),
          ];
          const at = (r) => xTop + ((xBottom - xTop) * (r - topRow)) / (bottomRow - topRow);
          return [{ group: relation, top: at(row), bottom: at(row + 1), topId, bottomId }];
        });
        const matrix = new Float64Array(states[row].length * states[row + 1].length);
        const pair = pairCost(relations, row, wiresBetween(relations, row), through);
        for (const [i, a] of states[row].entries())
          for (const [j, b] of states[row + 1].entries())
            matrix[i * states[row + 1].length + j] = pair(a, b);
        return matrix;
      });
      result = /** @type {any} */ (
        viterbi(states, unaries, spanned, allowed, (row, state) =>
          corridorPull(relations, row, state, first),
        )
      );
    }
    const total = result.cost + span;
    if (!best || total < best.cost) best = { chosen: result.chosen, cost: total, interval };
  }
  if (!best) return null;
  return {
    order: best.chosen.map((state) => state.order),
    position: positionsOf(best.chosen),
    interval: best.interval,
    cost: best.cost,
  };
}

function statesFor(rows, slots, compact, ordered = false) {
  return rows.map((members) => {
    const orders = members.length <= 6 && !ordered ? permutations(members) : [members];
    const spots = placements(members.length, slots, compact);
    return orders.flatMap((order) =>
      spots.map((spot) => ({
        order,
        position: new Map(order.map((id, index) => [id, spot[index]])),
      })),
    );
  });
}

function withinBudget(states) {
  for (let row = 0; row + 1 < states.length; row += 1)
    if (states[row].length * states[row + 1].length > PAIR_BUDGET) return false;
  return true;
}

const positionsOf = (chosen) => new Map(chosen.flatMap((state) => [...state.position]));

/** Column intervals wide enough for the widest internal row. */
function boundaryIntervals(input, internalRows, slots) {
  const widest = Math.max(
    ...internalRows.map((row) => input.rows[row].filter((id) => !input.external(id)).length),
  );
  const out = [];
  for (let start = 0; start < slots; start += 1)
    for (let end = start + 2 * (widest - 1); end < slots; end += 1) out.push([start, end]);
  return out;
}

function inside(input, state, [start, end]) {
  return state.order.every((id) => {
    const position = state.position.get(id);
    return input.external(id)
      ? position <= start - 2 || position >= end + 2
      : position >= start && position <= end;
  });
}

function corridorPull(relations, row, state, first) {
  let cost = 0;
  for (const relation of relations.long)
    for (const id of [relation.from, relation.to])
      if (relations.rowOf.get(id) === row) {
        const other = id === relation.from ? relation.to : relation.from;
        cost += WEIGHT.corridor * Math.abs(state.position.get(id) - first.get(other));
      }
  return cost;
}

function viterbi(states, unary, pairs, allowed, extra) {
  const rows = states.length;
  let cost = states[0].map((state, i) =>
    allowed[0][i] ? unary[0][i] + extra(0, state) : Infinity,
  );
  const back = [];
  for (let row = 1; row < rows; row += 1) {
    const matrix = pairs[row - 1];
    const width = states[row].length;
    const next = new Float64Array(width).fill(Infinity);
    const from = new Int32Array(width).fill(-1);
    // A state the rows above cannot reach adds an infinite cost and is never
    // chosen, so only reachable states are weighed, in order, as before.
    const reachable = [];
    for (let i = 0; i < cost.length; i += 1) if (cost[i] < Infinity) reachable.push(i);
    for (let j = 0; j < width; j += 1) {
      if (!allowed[row][j]) continue;
      let low = Infinity;
      let arg = -1;
      for (const i of reachable) {
        const value = cost[i] + matrix[i * width + j];
        if (value < low) {
          low = value;
          arg = i;
        }
      }
      next[j] = low + unary[row][j] + extra(row, states[row][j]);
      from[j] = arg;
    }
    back.push(from);
    cost = Array.from(next);
  }
  let index = -1;
  for (let i = 0; i < cost.length; i += 1)
    if (cost[i] < (index < 0 ? Infinity : cost[index])) index = i;
  if (index < 0 || !Number.isFinite(cost[index])) return null;
  const total = cost[index];
  const chosen = [];
  for (let row = rows - 1; row >= 0; row -= 1) {
    chosen[row] = states[row][index];
    if (row > 0) index = back[row - 1][index];
  }
  return { chosen, cost: total };
}

/**
 * The cost of one row's state: its order, half columns, centre and same-row
 * relations. `rooms` holds what each same-row relation costs when its cards
 * are neighbours, by how many half columns apart they stand: the gap between
 * them when its label fits there, or the cost of a blocked label.
 */
function unaryCost(input, relations, width, pitch, slots) {
  const sameByRow = new Map();
  // Half-column positions run 0..slots-1, so the lattice's centre is their mean.
  const centre = (slots - 1) / 2;
  const rooms = relations.sameRow.map((relation) =>
    Array.from({ length: slots }, (_, apart) => {
      const gap = (apart / 2) * pitch - width;
      const need =
        input.labelWidth(relation, Math.max(80, gap - 2 * input.clearance)) + 2 * input.clearance;
      return gap >= need ? WEIGHT.sameRowFits * gap : WEIGHT.sameRowBlocked;
    }),
  );
  relations.sameRow.forEach((relation, index) => {
    const row = relations.rowOf.get(relation.from);
    sameByRow.set(row, [...(sameByRow.get(row) ?? []), index]);
  });
  const cost = (row, state) => {
    let cost = 0;
    const { order, position } = state;
    for (let i = 0; i < order.length; i += 1)
      for (let j = i + 1; j < order.length; j += 1)
        if (input.order.get(order[i]) > input.order.get(order[j])) cost += WEIGHT.order;
    for (const value of position.values()) if (value % 2) cost += WEIGHT.halfColumn;
    // A row's span centres on the lattice, so the figure's mass sits where the
    // field's centre is rather than at its left edge. `centring` names which of
    // the row's cards the span is taken over: all of them, or only those inside
    // the boundary, which leaves an outside card where the boundary puts it. A
    // medium that does not ask for centring — the map, whose own renderer
    // composes the page — keeps the placement that wires best.
    if (input.centring) {
      const inside =
        input.centring === "inside" ? order.filter((id) => !input.external(id)) : order;
      const values = (inside.length ? inside : order).map((id) => position.get(id));
      cost += WEIGHT.rowCentre * Math.abs((Math.min(...values) + Math.max(...values)) / 2 - centre);
    }
    for (const index of sameByRow.get(row) ?? []) {
      const relation = relations.sameRow[index];
      const neighbors = Math.abs(order.indexOf(relation.from) - order.indexOf(relation.to)) === 1;
      const apart = Math.abs(position.get(relation.from) - position.get(relation.to));
      cost += neighbors ? rooms[index][apart] : WEIGHT.sameRowBlocked;
    }
    return cost;
  };
  return { cost, rooms };
}

/**
 * The wires between rows `row` and `row + 1`: the single relations between them and the buses whose hub and leaves
 * stand in them.
 * @param {ReturnType<typeof classifyRelations>} relations
 * @param {number} row
 */
function wiresBetween(relations, row) {
  const top = (/** @type {any} */ relation) =>
    Math.min(relations.rowOf.get(relation.from), relations.rowOf.get(relation.to));
  return {
    singles: relations.singles.filter((relation) => top(relation) === row),
    buses: relations.buses.filter((bus) => top({ from: bus.hub, to: bus.leaves[0] }) === row),
  };
}

/**
 * The cost of the states of rows `row` and `row + 1`: the bends, bus spans and crossings of the wires between them.
 * @param {ReturnType<typeof classifyRelations>} relations
 * @param {number} row
 * @param {ReturnType<typeof wiresBetween>} between
 * @param {Array<{ group: any, top: number, bottom: number, topId: string, bottomId: string }>} [through] the long
 *   relations crossing the slab
 */
function pairCost(relations, row, between, through = []) {
  return (upper, lower) => {
    const at = (id) =>
      relations.rowOf.get(id) === row ? upper.position.get(id) : lower.position.get(id);
    let cost = 0;
    const wires = [];
    for (const relation of between.singles) {
      const top = relations.rowOf.get(relation.from) === row ? relation.from : relation.to;
      const bottom = top === relation.from ? relation.to : relation.from;
      cost += bend(Math.abs(at(top) - at(bottom)));
      wires.push({
        group: relation,
        top: at(top),
        bottom: at(bottom),
        topId: top,
        bottomId: bottom,
      });
    }
    for (const wire of through) wires.push(wire);
    for (const bus of between.buses) {
      const hubRow = relations.rowOf.get(bus.hub);
      const leaves = bus.leaves.map(at);
      cost += WEIGHT.bus * Math.abs(at(bus.hub) - (Math.min(...leaves) + Math.max(...leaves)) / 2);
      for (const leaf of bus.leaves) {
        const [top, bottom] = hubRow === row ? [bus.hub, leaf] : [leaf, bus.hub];
        wires.push({ group: bus, top: at(top), bottom: at(bottom), topId: top, bottomId: bottom });
      }
    }
    for (let i = 0; i < wires.length; i += 1)
      for (let j = i + 1; j < wires.length; j += 1) {
        const [a, b] = [wires[i], wires[j]];
        if (a.group === b.group || a.topId === b.topId || a.bottomId === b.bottomId) continue;
        if ((a.top - b.top) * (a.bottom - b.bottom) < 0) cost += WEIGHT.crossing;
      }
    return cost;
  };
}
