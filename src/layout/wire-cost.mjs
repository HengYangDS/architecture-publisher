/**
 * The cost of a placement's wires: the bends, bus spans and crossings between two rows, a corridor's pull on a relation
 * that skips rows, and the pass that weighs such a relation against every row it passes.
 */

export const WEIGHT = Object.freeze({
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

export const bend = (distance) => (distance === 0 ? 0 : distance === 1 ? 2.5 : 5 + 0.6 * distance);

export const positionsOf = (chosen) => new Map(chosen.flatMap((state) => [...state.position]));

/**
 * The wires between rows `row` and `row + 1`: the single relations between them and the buses whose hub and leaves
 * stand in them.
 * @param {any} relations
 * @param {number} row
 */
export function wiresBetween(relations, row) {
  const top = (/** @type {any} */ relation) =>
    Math.min(relations.rowOf.get(relation.from), relations.rowOf.get(relation.to));
  return {
    singles: relations.singles.filter((relation) => top(relation) === row),
    buses: relations.buses.filter((bus) => top({ from: bus.hub, to: bus.leaves[0] }) === row),
  };
}

/**
 * The cost of the states of rows `row` and `row + 1`: the bends, bus spans and crossings of the wires between them.
 * @param {any} relations
 * @param {number} row
 * @param {ReturnType<typeof wiresBetween>} between
 * @param {Array<{ group: any, top: number, bottom: number, topId: string, bottomId: string }>} [through] the long
 *   relations crossing the slab
 */
export function pairCost(relations, row, between, through = []) {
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

export function corridorPull(relations, row, state, first) {
  let cost = 0;
  for (const relation of relations.long)
    for (const id of [relation.from, relation.to])
      if (relations.rowOf.get(id) === row) {
        const other = id === relation.from ? relation.to : relation.from;
        cost += WEIGHT.corridor * Math.abs(state.position.get(id) - first.get(other));
      }
  return cost;
}

/**
 * The cheapest states of every row through a lattice of neighbouring rows' pairs, or null when none is allowed; a
 * state's extra cost comes from `extra`.
 * @param {any} states
 * @param {number[][]} unary
 * @param {Float64Array[]} pairs
 * @param {boolean[][]} allowed
 * @param {(row: number, state: any) => number} extra
 */
export function viterbi(states, unary, pairs, allowed, extra) {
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
 * The placement chosen with the long relations of `relations` priced against every row they pass. Each round builds
 * the long wires from the candidate's own positions, prices it, and steps to the next candidate; the cheapest priced
 * placement among the plain one and up to three rounds stands, and the round stops when the positions repeat.
 * @param {any} relations
 * @param {any} states
 * @param {number[][]} unaries
 * @param {Float64Array[]} pairs
 * @param {boolean[][]} allowed
 * @param {any[]} plain the plain pass's chosen states
 */
export function refineLongWires(relations, states, unaries, pairs, allowed, plain) {
  const spread = (pos, row) =>
    relations.long.flatMap((relation) => {
      const swap = relations.rowOf.get(relation.from) > relations.rowOf.get(relation.to);
      const [topId, bottomId] = swap ? [relation.to, relation.from] : [relation.from, relation.to];
      const [topRow, bottomRow] = [relations.rowOf.get(topId), relations.rowOf.get(bottomId)];
      if (topRow > row || bottomRow < row + 1) return [];
      const [xTop, xBottom] = [
        /** @type {number} */ (pos.get(topId)),
        /** @type {number} */ (pos.get(bottomId)),
      ];
      const at = (r) => xTop + ((xBottom - xTop) * (r - topRow)) / (bottomRow - topRow);
      return [{ group: relation, top: at(row), bottom: at(row + 1), topId, bottomId }];
    });
  const weigh = (pos) =>
    pairs.map((_, row) => {
      const matrix = new Float64Array(states[row].length * states[row + 1].length);
      const pair = pairCost(relations, row, wiresBetween(relations, row), spread(pos, row));
      for (const [i, a] of states[row].entries())
        for (const [j, b] of states[row + 1].entries())
          matrix[i * states[row + 1].length + j] = pair(a, b);
      return matrix;
    });
  const pathCost = (chosen, matrices, pos) => {
    let sum = 0;
    for (let row = 0; row < states.length; row += 1) {
      const idx = chosen[row];
      if (!allowed[row][idx]) return Infinity;
      sum += unaries[row][idx] + corridorPull(relations, row, states[row][idx], pos);
      if (row + 1 < states.length)
        sum += matrices[row][idx * states[row + 1].length + chosen[row + 1]];
    }
    return sum;
  };
  const samePos = (a, b) => {
    for (const [id, x] of a) if (b.get(id) !== x) return false;
    return true;
  };
  let candidate = plain;
  let pos = positionsOf(candidate);
  let pick = candidate;
  let low = Infinity;
  for (let round = 0; round < 3; round += 1) {
    const matrices = weigh(pos);
    const value = pathCost(candidate, matrices, pos);
    if (value < low) {
      low = value;
      pick = candidate;
    }
    const next = viterbi(states, unaries, matrices, allowed, (row, state) =>
      corridorPull(relations, row, state, pos),
    );
    if (!next) break;
    const moved = positionsOf(next.chosen);
    if (samePos(moved, pos)) {
      const v = pathCost(next.chosen, matrices, pos);
      if (v < low) {
        low = v;
        pick = next.chosen;
      }
      break;
    }
    candidate = next.chosen;
    pos = moved;
  }
  return { chosen: pick, cost: low };
}
