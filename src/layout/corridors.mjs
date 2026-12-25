import { refuse } from "../refusal.mjs";
import { effortFor } from "./arrange.mjs";

/**
 * The way every relation takes that no bus and no straight arrow draws: which side of each card it leaves and enters
 * by, and where it runs past the rows between (channels.mjs builds the wires that follow).
 * @typedef {import("./channels.mjs").Channel} Channel
 * @typedef {import("./channels.mjs").Wire} Wire
 * @typedef {{ row: number, card: string, x: number, from: number }} Side a stretch across a row, from the side of a
 *   card at `from` to the way's own `x`
 * @typedef {{ x: number | null, top: "face" | "side", bottom: "face" | "side", through: Array<{ channel: number,
 *   ends: [number, number], turned?: "down" | "up" }>, passes: Array<{ row: number, x: number }>, sides: Side[],
 *   crossings: number, cost: number }} Way `through` are the channels it runs in, by its ends above and below, or its
 *   two ends on one row where it is `turned` back; `passes` are the rows it runs past
 */

/** How far a way keeps from a card it passes, and the step between the places a gap offers one. */
const BESIDE = 12;
/** The most times every relation is led again among the others. */
const LEADS = 4;
/** The fewest ways a wire is offered, however many wires a view has. */
const LEAST = 16;
/** What two ways cost that would run in one place, over any crossing. */
const CLASH = 1000;
/** What a way's length counts it for leaving or entering a card by its side: a turn and a half, so that a wire does so
 * where its way is plainer by it. */
const SIDE = 200;

/**
 * The way of every relation between rows, and of every one within a row that no straight arrow draws. A card has four
 * sides: a wire leaves by its foot or its head, or by a side into the gap or the lane beside it, runs past the rows
 * between in a gap, an empty cell or a lane beyond the outermost cards, and turns back over or under its own row where
 * it joins two cards of one. All are led together, for the fewest wires that cross and then the plainest and shortest
 * way: each takes the best among the wires there are, and is then taken up and led again among all the others, a
 * neighbour moving over where it asks, until none finds a better one.
 * @param {any} input
 * @param {Channel[]} channels the wires of the buses
 * @returns {{ ways: Map<any, { way: Way, down: boolean, top: string, bottom: string, first: number, last: number }>,
 *   crossings: number }} the way of each relation, and how many wires cross by them
 */
export function leadsOf(input, channels) {
  const { classes, spacing, straights } = input;
  const straight = new Set(straights.map(({ relation }) => relation));
  const relations = [
    ...classes.singles,
    ...classes.long,
    ...classes.sameRow.filter((/** @type {any} */ relation) => !straight.has(relation)),
  ];
  const led = relations.map((relation) => {
    const [from, to] = [classes.rowOf.get(relation.from), classes.rowOf.get(relation.to)];
    const down = from <= to;
    const [top, bottom] = down ? [relation.from, relation.to] : [relation.to, relation.from];
    const wire = {
      relation,
      down,
      top,
      bottom,
      first: Math.min(from, to),
      last: Math.max(from, to),
    };
    const ways = waysOf(input, wire, channels);
    if (!ways.length)
      refuse(
        "layout_channel_unroutable",
        `A relation from row ${wire.first + 1} to row ${wire.last + 1} has no free way inside the figure. ` +
          "Reorder the tiers or split the view.",
      );
    // Of many wires each is offered its plainest ways alone: every way of each is weighed against all of every other.
    const offered = Math.max(LEAST, Math.ceil(ways.length * effortFor(relations.length)));
    return { ...wire, ways: ways.slice(0, offered), way: ways[0] };
  });
  /** What two ways cost each other, asked once. */
  /** @type {Map<Way, Map<Way, number>>} */
  const asked = new Map();
  const against = (/** @type {Way} */ a, /** @type {Way} */ b) => {
    let known = asked.get(b);
    if (!known) asked.set(b, (known = new Map()));
    let value = known.get(a);
    if (value === undefined) known.set(a, (value = cost(a, b, spacing.separation)));
    return value;
  };
  const among = (/** @type {Way} */ way, /** @type {any[]} */ others) =>
    others.reduce((sum, other) => sum + against(way, other.way), way.crossings);
  for (let turn = 0; turn < LEADS; turn += 1) {
    let moved = false;
    for (const [index, wire] of led.entries()) {
      // The first turn leads each among those already led.
      const others = led.filter((_, at) => at !== index && (turn > 0 || at < index));
      /** @type {{ value: [number, number], way: Way, over: any } | null} */
      let best = turn
        ? { value: [among(wire.way, others), wire.way.cost], way: wire.way, over: null }
        : null;
      const offer = (value, way, over) => {
        if (
          !best ||
          value[0] < best.value[0] ||
          (value[0] === best.value[0] && value[1] < best.value[1] - 0.01)
        )
          best = { value, way, over };
      };
      for (const way of wire.ways) {
        // No way crosses fewer wires than it does the fixed ones; the ways are in that order.
        if (best && way.crossings > best.value[0]) break;
        const near = [];
        let value = way.crossings;
        for (const other of others) {
          const one = against(way, other.way);
          value += one;
          if (one >= CLASH) near.push(other);
          // Two neighbours do not both move over.
          if (near.length > 1) break;
        }
        if (near.length > 1) {
          if (!best) offer([value, way.cost], way, null);
          continue;
        }
        offer([value, way.cost], way, null);
        // A neighbour in the way's place moves over to another beside it.
        if (!near.length) continue;
        const [other] = near;
        const alone = value - against(way, other.way);
        const rest = others.filter((one) => one !== other);
        const was = among(other.way, rest);
        // However the neighbour moves, the two cross no fewer than this.
        if (best && alone - was > best.value[0]) continue;
        for (const over of other.ways) {
          if (over.x === null || over.top !== other.way.top || over.bottom !== other.way.bottom)
            continue;
          if (Math.abs(over.x - other.way.x) > 2 * spacing.separation) continue;
          offer(
            [
              alone + against(way, over) + among(over, rest) - was,
              way.cost + over.cost - other.way.cost,
            ],
            way,
            { other, over },
          );
        }
      }
      const { way, over } = /** @type {any} */ (best);
      if (way !== wire.way || over) moved = true;
      wire.way = way;
      if (over) over.other.way = over.over;
    }
    if (turn && !moved) break;
  }
  for (const [index, { way, first, last }] of led.entries())
    if (led.some((other, at) => at < index && against(way, other.way) >= CLASH))
      refuse(
        "layout_channel_unroutable",
        `A relation from row ${first + 1} to row ${last + 1} has no free way inside the figure. ` +
          "Reorder the tiers or split the view.",
      );
  const crossings = led.reduce((sum, { way }, index) => sum + among(way, led.slice(0, index)), 0);
  const ways = new Map(
    led.map(({ relation, way, down, top, bottom, first, last }) => [
      relation,
      { way, down, top, bottom, first, last },
    ]),
  );
  return { ways, crossings };
}

/** What two ways cost each other: each place they cross, and a clash where they would run in one place. */
function cost(/** @type {Way} */ a, /** @type {Way} */ b, /** @type {number} */ apart) {
  let count = 0;
  for (const one of a.through)
    for (const other of b.through)
      if (one.channel === other.channel && parted(one, other)) count += 1;
  for (const { row, x } of a.passes) {
    for (const other of b.passes)
      if (other.row === row && Math.abs(other.x - x) < apart - 0.01) count += CLASH;
    for (const side of b.sides) if (side.row === row) count += passed(side, x, apart);
  }
  for (const side of a.sides) {
    for (const { row, x } of b.passes) if (side.row === row) count += passed(side, x, apart);
    for (const other of b.sides)
      if (other.row === side.row && together(side, other, apart)) count += CLASH;
  }
  return count;
}

/** Whether two stretches across one row run into each other. */
const together = (/** @type {Side} */ a, /** @type {Side} */ b, /** @type {number} */ apart) =>
  Math.min(Math.max(a.from, a.x), Math.max(b.from, b.x)) + apart >
  Math.max(Math.min(a.from, a.x), Math.min(b.from, b.x));

/** A wire past a row beside a stretch across it: crossed, too near its turn, or clear. */
const passed = (
  /** @type {Side} */ { from, x },
  /** @type {number} */ at,
  /** @type {number} */ apart,
) => {
  if (Math.abs(at - x) < apart - 0.01) return CLASH;
  return at > Math.min(from, x) && at < Math.max(from, x) ? 1 : 0;
};

/** Whether two wires of one channel must cross there, by their ends. */
function parted(one, other) {
  const [a, b] = one.ends;
  const [c, d] = other.ends;
  if (!one.turned && !other.turned) return (a - c) * (b - d) < 0;
  if (one.turned && other.turned)
    return (
      one.turned === other.turned &&
      between(c, a, b) !== between(d, a, b) &&
      a !== c &&
      a !== d &&
      b !== c &&
      b !== d
    );
  return one.turned
    ? between(one.turned === "down" ? c : d, a, b)
    : between(other.turned === "down" ? a : b, c, d);
}

/** Whether a place stands between two others. */
const between = (/** @type {number} */ x, /** @type {number} */ a, /** @type {number} */ b) =>
  x > Math.min(a, b) + 0.5 && x < Math.max(a, b) - 0.5;

/**
 * The ways free for one relation, those that cross fewest of the buses and straight arrows first, then the plainest.
 * @param {any} input
 * @param {{ relation: any, top: string, bottom: string, first: number, last: number }} wire
 * @param {Channel[]} channels
 * @returns {Way[]}
 */
function waysOf(input, { relation, top, bottom, first, last }, channels) {
  const { box, order, frame, spacing, straights } = input;
  const enclosed = Boolean(input.lanes && input.enclosed?.(relation));
  const cards = [...box.values()];
  const [least, most] =
    input.around === false
      ? [Math.min(...cards.map(({ x }) => x)), Math.max(...cards.map(({ x, width }) => x + width))]
      : [spacing.clear, input.contentWidth - spacing.clear];
  // Within the boundary a wire keeps one separation from its edge. Beyond
  // it, a wire the medium draws keeps the lane's two, or it reads as a second
  // edge; where Archify draws the routes, the corridor only reserves a gap. A
  // wire between two parts inside never stands beyond it: the boundary is drawn
  // round the wire, so there the wire keeps its distance from the cards alone.
  const beyond = input.lanes ? 2 : 1;
  // A ring stands centred on its wire and cannot slide along the row as words can, so a lane beyond the frame is
  // offered only where the ring keeps clear of the content's edge; a lane with no room for it sends the wire inside.
  const mark = input.label?.(relation);
  const half = mark?.ring ? mark.width / 2 : 0;
  const outer = (/** @type {number} */ x) => Boolean(frame) && (x < frame[0] || x > frame[1]);
  const inside = (/** @type {number} */ x) =>
    x >= least &&
    x <= most &&
    (!frame ||
      (enclosed && outer(x)) ||
      (frame.every(
        (/** @type {number} */ edge) =>
          Math.abs(edge - x) >= (outer(x) ? beyond : 1) * spacing.separation,
      ) &&
        (!outer(x) || half === 0 || (x - half >= least && x + half <= most))));
  /** Whether a wire may run past a row: clear of its cards and of the label in a straight arrow's middle. */
  const clear = (/** @type {number} */ x, /** @type {number} */ row) =>
    order[row].every((/** @type {string} */ id) => {
      const card = box.get(id);
      return x < card.x - BESIDE || x > card.x + card.width + BESIDE;
    }) &&
    (input.lanes ? straights : []).every(
      ({ row: at, left, right, label }) =>
        at !== row ||
        Math.abs(x - (left.x + left.width + right.x) / 2) >= label.width / 2 + spacing.labelClear,
    );
  /** The stretch from a card's side to a way beside it, or null where another card or an arrow stands between. */
  const sideTo = (/** @type {string} */ id, /** @type {number} */ row, /** @type {number} */ x) => {
    if (!input.sides || !clear(x, row)) return null;
    const card = box.get(id);
    const right = x > card.x;
    const from = right ? card.x + card.width : card.x;
    if (Math.abs(x - from) < spacing.separation - 0.01) return null;
    const [low, high] = [Math.min(from, x), Math.max(from, x)];
    const barred =
      order[row].some((/** @type {string} */ other) => {
        const { x: left, width } = box.get(other);
        return other !== id && left < high && left + width > low;
      }) ||
      straights.some(
        ({ row: at, left, right: far }) => at === row && left.x + left.width < high && far.x > low,
      );
    return barred ? null : { row, card: id, x, from };
  };
  const rows = Array.from({ length: Math.max(0, last - first - 1) }, (_, at) => first + 1 + at);
  const [start, stop] = [box.get(top).cx, box.get(bottom).cx];
  /** @type {Way[]} */
  const ways = [];
  const add = (
    /** @type {Omit<Way, "crossings" | "cost">} */ way,
    /** @type {number} */ length,
  ) => {
    let crossings = 0;
    for (const { channel, ends, turned } of way.through)
      for (const made of channels[channel]?.wires ?? [])
        if (turned ? crossesTurned(made, ends, turned) : crosses(made, ...ends)) crossings += 1;
    for (const { row, x } of way.passes)
      for (const { row: at, left, right } of straights)
        if (at === row && x > left.x + left.width && x < right.x) crossings += 1;
    ways.push({ ...way, crossings, cost: length + SIDE * way.sides.length });
  };
  if (first === last) {
    // Two cards of one row that others part: the wire turns back under the row, or over it.
    const ends = /** @type {[number, number]} */ ([
      box.get(relation.from).cx,
      box.get(relation.to).cx,
    ]);
    const none = {
      x: null,
      top: /** @type {const} */ ("face"),
      bottom: /** @type {const} */ ("face"),
      passes: [],
      sides: [],
    };
    const single = order.length === 1;
    if (first < order.length - 1 || single)
      add({ ...none, through: [{ channel: first, ends, turned: "down" }] }, 0);
    if (first > 0 && (input.lanes || first === order.length - 1))
      add(
        { ...none, through: [{ channel: first - 1, ends, turned: "up" }] },
        first < order.length - 1 ? 1 : 0,
      );
  } else {
    const jog = (/** @type {number} */ a, /** @type {number} */ b) =>
      Math.abs(a - b) + (Math.abs(a - b) > 0.5 ? 120 : 0);
    if (!rows.length)
      add(
        {
          x: null,
          top: "face",
          bottom: "face",
          through: [{ channel: first, ends: [start, stop] }],
          passes: [],
          sides: [],
        },
        jog(start, stop),
      );
    // Where the medium draws the wire, of ways that cross as few and run as
    // short, the one with the most paper beside the cards of the rows it passes
    // comes first: a wire close to one card's side reads as that card's edge.
    const beside = rows.flatMap((row) => order[row]).map((id) => box.get(id));
    const paper = (/** @type {number} */ x) =>
      input.lanes && beside.length
        ? Math.min(100, ...beside.map((card) => Math.max(card.x - x, x - card.x - card.width))) /
          1000
        : 0;
    for (const x of new Set([
      ...corridors(input, enclosed),
      ...(input.lanes ? [start, stop] : []),
    ])) {
      if (!inside(x) || !rows.every((row) => clear(x, row))) continue;
      const [out, into] = [sideTo(top, first, x), sideTo(bottom, last, x)];
      for (const [leaving, entering] of [
        [null, null],
        ...(out ? [[out, null]] : []),
        ...(into ? [[null, into]] : []),
        ...(out && into ? [[out, into]] : []),
      ]) {
        // Between neighbouring rows a wire from face to face has no place of its own; one that ends at one face stands
        // over that card's middle.
        if (!rows.length && !leaving && Math.abs(x - start) > 0.5) continue;
        if (!rows.length && !entering && Math.abs(x - stop) > 0.5) continue;
        if (!rows.length && !leaving && !entering) continue;
        const above = leaving ? x : start;
        const below = entering ? x : stop;
        const through = Array.from({ length: last - first }, (_, at) => ({
          channel: first + at,
          ends: /** @type {[number, number]} */ ([
            at ? x : above,
            at === last - first - 1 ? below : x,
          ]),
        }));
        const sides = [leaving, entering].filter((side) => side !== null);
        add(
          {
            x,
            top: leaving ? "side" : "face",
            bottom: entering ? "side" : "face",
            through,
            passes: rows.map((row) => ({ row, x })),
            sides: /** @type {Side[]} */ (sides),
          },
          jog(above, x) +
            jog(x, below) +
            sides.reduce((sum, side) => sum + Math.abs(side.x - side.from), 0) -
            paper(x),
        );
      }
    }
  }
  return ways.sort(
    (a, b) => a.crossings - b.crossings || a.cost - b.cost || Number(a.x) - Number(b.x),
  );
}

/**
 * The places a wire may run past a row at: each column gap and its sides, each slot's middle, and a lane beyond the
 * outermost cards on each side. A lane beyond the boundary stands twice as far from it as two parallel wires, since at
 * one separation it read as a second, solid edge; a wire the boundary takes in runs one separation round the cards.
 * @param {any} input
 * @param {boolean} enclosed
 */
function corridors(input, enclosed) {
  const { gridLeft, pitch, columns, slots, cardWidth, box, frame, spacing } = input;
  const gap = pitch - cardWidth;
  const candidates = [];
  const steps = Math.max(1, Math.floor(gap / 2 / BESIDE) - 1);
  for (let column = -1; column <= columns; column += 1)
    for (let step = -steps; step <= steps; step += 1)
      candidates.push(gridLeft + column * pitch - gap / 2 + step * BESIDE);
  for (let position = 0; position < slots; position += 1)
    candidates.push(gridLeft + (position / 2) * pitch + cardWidth / 2);
  const cards = [...box.values()];
  const outer = [
    Math.min(...cards.map((card) => card.x)),
    Math.max(...cards.map((card) => card.x + card.width)),
  ];
  const [left, right] = (enclosed ? null : frame) ?? outer;
  // A lane inside the boundary keeps twice the least distance from the cards alone; the boundary takes it in.
  const lane = (frame ? 2 : 1) * spacing.separation;
  for (const turn of [1, 2]) candidates.push(left - turn * lane, right + turn * lane);
  return candidates;
}

/**
 * Whether a wire running from x `top` to x `bottom` through a channel must
 * cross wire `made` there: a U wire whose span holds the wire's end on its
 * side, or any other wire with a pair of ends the wire separates.
 * @param {Wire} made
 * @param {number} top
 * @param {number} bottom
 */
function crosses(made, top, bottom) {
  return made.top.some(({ x: p }) => made.bottom.some(({ x: q }) => (top - p) * (bottom - q) < 0));
}

/** Whether a wire turned back in a channel must cross one of its buses: an end of the bus stands under its span. */
function crossesTurned(
  /** @type {Wire} */ made,
  /** @type {[number, number]} */ ends,
  /** @type {"down" | "up"} */ turned,
) {
  const [a, b] = ends.toSorted((p, q) => p - q);
  return (turned === "down" ? made.top : made.bottom).some(({ x }) => x > a + 0.5 && x < b - 0.5);
}
