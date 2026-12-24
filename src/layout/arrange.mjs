/**
 * Rows of a view chosen for the wires that cross. Rows that follow the relations' direction (rows.mjs) fix which wires
 * cross before any card has a place: two parts that both lead to the same four cross six times from one side of them,
 * and not at all from both. Here a part's row and its place in it are chosen together, over the graph alone, and the
 * layout engine then weighs the best sets of rows as it draws them.
 */

/**
 * What an arrangement costs a reader, in the unit of a figure's cost (`COST`, src/poster/compose/structure.mjs): each
 * crossing; a relation drawn upward; each row a wire passes; a wire between two cards of a row that others part; a card
 * alone in its row; an outside part between two inside, which no one boundary parts; and a row the region has no height
 * for.
 */
const COST = Object.freeze({
  crossing: 8,
  up: 1,
  pass: 1,
  parted: 2,
  lone: 1,
  lane: 2,
  enclosed: 6,
  over: 60,
});

/**
 * How many times the search starts again from its best arrangement and by how many moves it is stirred each time; the
 * most it weighs, an arrangement counted once for each pair of its wires, since each is held against every other; and
 * the wires of a view whose other searches are given their full share. The search is bounded by what it counts and not
 * by a clock, so that it finds the same on every host.
 */
const SEARCH = Object.freeze({ starts: 240, stir: 3, most: 4e7, wires: 20 });

/** The share of a search a view of so many wires is given. */
export const effortFor = (/** @type {number} */ wires) =>
  Math.min(1, (SEARCH.wires / Math.max(1, wires)) ** 2);

/**
 * Sets of rows with few crossings, best first, each once whatever the order of its cards, since placement orders them.
 * The same graph gives the same sets on every host and in every language.
 * @param {readonly string[]} ids the view's parts
 * @param {ReadonlyArray<{ from: string, to: string }>} relations
 * @param {{ starts: ReadonlyArray<readonly string[][]>, columns: number, most: number, outside: (id: string) => boolean, sets: number }} room
 *   `starts` are the sets of rows to search from; a row holds `columns` cards and the region `most` rows
 * @returns {string[][][]}
 */
export function arrangedRows(ids, relations, { starts, columns, most, outside, sets }) {
  const index = new Map(ids.map((id, at) => [id, at]));
  const wires = relations
    .filter(({ from, to }) => from !== to)
    .map(({ from, to }) => [
      /** @type {number} */ (index.get(from)),
      /** @type {number} */ (index.get(to)),
    ]);
  const beyond = ids.map(outside);
  let weighed = 0;
  const weigh = costOf(wires, beyond, columns, most);
  const cost = (/** @type {number[][]} */ rows) => {
    weighed += Math.max(1, wires.length) ** 2;
    return weigh(rows);
  };
  const spent = () => weighed >= SEARCH.most;
  /** @type {Map<string, { rows: number[][], value: number }>} */
  const found = new Map();
  let seed = 1;
  const next = (/** @type {number} */ bound) => {
    seed = (seed * 48271) % 2147483647;
    return seed % bound;
  };
  // The first starts are settled with half the work, so that even the densest view keeps sets it reached and has room
  // to search from them.
  const first = [];
  for (const rows of starts) {
    if (weighed >= SEARCH.most / 2 && first.length) break;
    first.push(
      settled(
        rows.map((row) => row.map((id) => /** @type {number} */ (index.get(id)))),
        cost,
        columns,
        spent,
      ),
    );
  }
  for (const one of first) {
    const key = one.rows.map((row) => row.toSorted((a, b) => a - b).join(",")).join("|");
    if (one.value < (found.get(key)?.value ?? Infinity)) found.set(key, one);
  }
  let [best] = [...first].sort((a, b) => a.value - b.value);
  for (let turn = 0; turn < SEARCH.starts && !spent(); turn += 1) {
    let rows = best.rows;
    for (let move = 0; move < SEARCH.stir; move += 1) {
      const ways = [...moves(rows, columns)];
      // A part alone has no other place.
      if (!ways.length) break;
      rows = ways[next(ways.length)];
    }
    const local = settled(rows, cost, columns, spent);
    for (const one of [best, local]) {
      const key = one.rows.map((row) => row.toSorted((a, b) => a - b).join(",")).join("|");
      if (one.value < (found.get(key)?.value ?? Infinity)) found.set(key, one);
    }
    if (local.value < best.value) best = local;
  }
  return [...found.values()]
    .sort((a, b) => a.value - b.value)
    .slice(0, sets)
    .map(({ rows }) => rows.map((row) => row.map((at) => ids[at])));
}

/** An arrangement no single move betters, reached from another by the first move that does, or as far as `spent` lets. */
function settled(rows, cost, columns, spent) {
  let at = { rows, value: cost(rows) };
  for (let moved = true; moved;) {
    moved = false;
    for (const candidate of moves(at.rows, columns)) {
      if (spent()) return at;
      const value = cost(candidate);
      if (value >= at.value) continue;
      at = { rows: candidate, value };
      moved = true;
      break;
    }
  }
  return at;
}

/** Every arrangement one card's move or two cards' exchange away. */
function* moves(rows, columns) {
  for (const [from, row] of rows.entries())
    for (const [place, card] of row.entries()) {
      const left = rows.map((one, at) => (at === from ? one.toSpliced(place, 1) : one));
      for (const [to, one] of left.entries()) {
        if (one.length >= columns) continue;
        for (let into = 0; into <= one.length; into += 1)
          if (to !== from || into !== place)
            yield left
              .map((cards, at) => (at === to ? cards.toSpliced(into, 0, card) : cards))
              .filter(({ length }) => length);
      }
      if (row.length > 1)
        for (let into = 0; into <= rows.length; into += 1) yield left.toSpliced(into, 0, [card]);
      for (let other = from; other < rows.length; other += 1)
        for (let swap = other === from ? place + 1 : 0; swap < rows[other].length; swap += 1) {
          const changed = rows.map((cards) => [...cards]);
          [changed[from][place], changed[other][swap]] = [rows[other][swap], card];
          yield changed;
        }
    }
}

/**
 * The cost of an arrangement of parts in rows. Places are counted in halves: card `n` of a row stands at `2n`, and the
 * gap before it at `2n - 1`. A wire that passes a row takes the gaps that cross fewest of the wires already led.
 * @param {number[][]} wires
 * @param {boolean[]} beyond whether each part stands outside the boundary
 * @param {number} most
 * @returns {(rows: number[][]) => number}
 */
function costOf(wires, beyond, columns, most) {
  const rowOf = new Int32Array(beyond.length);
  const placeOf = new Int32Array(beyond.length);
  return (rows) => {
    let value = Math.max(0, rows.length - most) * COST.over;
    // One boundary holds the parts inside from their first row to their last, so a part outside in any of these stands
    // past the widest row's.
    const inner = rows.map((row) => row.filter((card) => !beyond[card]).length);
    const widest = Math.max(...inner);
    const [upper, lower] = [inner.findIndex(Boolean), inner.findLastIndex(Boolean)];
    for (const [at, row] of rows.entries()) {
      if (row.length === 1) value += COST.lone;
      const others = row.filter((card) => beyond[card]).length;
      if (at >= upper && at <= lower) value += Math.max(0, others - (columns - widest)) * COST.over;
      const inside = row.flatMap((card, place) => (beyond[card] ? [] : [place]));
      for (const [place, card] of row.entries()) {
        rowOf[card] = at;
        placeOf[card] = 2 * place;
        if (beyond[card] && place > inside[0] && place < /** @type {number} */ (inside.at(-1)))
          value += COST.enclosed;
      }
    }
    /** The wires led through the channel under each row, by their places in the row above and in the row below. */
    /** @type {Array<Array<[number, number]>>} */
    const channels = rows.map(() => []);
    /** How many of a channel's wires one between two places crosses. */
    const crossed = (
      /** @type {number} */ channel,
      /** @type {number} */ a,
      /** @type {number} */ b,
    ) => {
      let count = 0;
      for (const [c, d] of channels[channel]) if ((a - c) * (b - d) < 0) count += 1;
      return count;
    };
    let crossings = 0;
    /** @type {number[][]} */
    const long = [];
    /** @type {number[][]} */
    const level = [];
    for (const [from, to] of wires) {
      const span = rowOf[to] - rowOf[from];
      if (span < 0) value += COST.up;
      const [upper, lower] = span < 0 ? [to, from] : [from, to];
      if (span === 0) level.push([from, to]);
      else if (Math.abs(span) > 1) long.push([upper, lower]);
      else {
        crossings += crossed(rowOf[upper], placeOf[upper], placeOf[lower]);
        channels[rowOf[upper]].push([placeOf[upper], placeOf[lower]]);
      }
    }
    for (const [upper, lower] of long) {
      const [first, last] = [rowOf[upper], rowOf[lower]];
      value += (last - first - 1) * COST.pass;
      // The fewest crossings that reach each gap of the row led to, and the places passed on the way.
      let reached = [{ count: 0, places: [placeOf[upper]] }];
      for (let row = first + 1; row <= last; row += 1) {
        const ends =
          row === last
            ? [placeOf[lower]]
            : Array.from({ length: rows[row].length + 1 }, (_, gap) => 2 * gap - 1);
        reached = ends.map((end) =>
          reached
            .map(({ count, places }) => ({
              count:
                count +
                crossed(row - 1, /** @type {number} */ (places.at(-1)), end) +
                (row < last && rows[row].length === columns && (end < 0 || end > 2 * columns - 2)
                  ? COST.lane / COST.crossing
                  : 0),
              places: [...places, end],
            }))
            .reduce((a, b) => (b.count < a.count ? b : a)),
        );
      }
      const [{ count, places }] = reached;
      crossings += count;
      for (let step = 1; step < places.length; step += 1)
        channels[first + step - 1].push([places[step - 1], places[step]]);
    }
    // A straight arrow between neighbours takes half a column more than the gap between two columns, for its words.
    const slack = rows.map((row) => 2 * (columns - row.length));
    for (const [a, b] of level) {
      const [low, high] = [Math.min(placeOf[a], placeOf[b]), Math.max(placeOf[a], placeOf[b])];
      if (high - low === 2 && (slack[rowOf[a]] -= 1) >= 0) continue;
      value += COST.parted;
      // It turns through the channel under its row, or over the last row.
      const row = rowOf[a];
      const under = row < rows.length - 1;
      for (const [above, below] of channels[under ? row : row - 1] ?? []) {
        const place = under ? above : below;
        if (place > low && place < high) crossings += 1;
      }
    }
    return value + crossings * COST.crossing;
  };
}
