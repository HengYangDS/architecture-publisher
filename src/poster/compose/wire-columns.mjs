/**
 * The wires of a column figure.
 *
 * A drawing sheet wires by five rules, and this module keeps them:
 *
 * 1. The sheet has tracks, as a drawing sheet's body does: a wire runs across on a track of its own, and two wires never
 *    run along one track where their runs overlap. Tracks are laid one wire's room apart (`spacing.separation`), nearest
 *    the height each wire wants; a track may be shared by two wires whose stretches across do not meet.
 * 2. A wire leaves a card at the middle of the side that faces its target, and enters its target at the middle of the
 *    side that faces its source; several wires on one side share it evenly. Where the two heights differ it turns
 *    once, in a lane of the gap beside its target. No wire enters a card's top or foot, and none runs along a card's
 *    outline, which would read as the card's own edge.
 * 3. The relations that leave one card, or enter one, several at once share one upright trunk in the gap beside that
 *    card, and each branch meets the trunk in a track of its own, as a drafting sheet's bus: the prototype's three
 *    media cards hang from one trunk at 110, 200 and 290 points.
 * 4. A relation that spans more than one column crosses the columns between on one straight line, on a track that
 *    crosses none of their cards; a relation that finds no such track goes round the figure by the corridor above or
 *    below the cards.
 * 5. A relation between two cards of one column runs upright inside the column, between the edges that face each
 *    other, or round the column's side where a card stands between them.
 *
 * Every measure here follows from the boxes, the field and the relations; nothing is a given coordinate.
 */
import { lanePitch } from "../../layout/corridors.mjs";
import { ROUTE, straddlesFrame } from "../../layout/measure.mjs";

const touches = (a, b, pad = 0) =>
  a.x < b.x + b.width + pad &&
  b.x < a.x + a.width + pad &&
  a.y < b.y + b.height + pad &&
  b.y < a.y + a.height + pad;

/**
 * A relation's label at the least width it takes beside its wire: its own width on one line, or, where it breaks between
 * words, the width that sets it on two, as a drafting sheet sets a long callout in two lines rather than widen its
 * gap. A label never breaks inside a word.
 * @param {any} cards
 * @param {any} relation
 */
export const labelSet = (cards, relation) => {
  const whole = cards.label(relation, 1e9);
  const lines = whole.lines.length;
  let low = 0;
  let high = whole.width;
  for (let step = 0; step < 12; step += 1) {
    const mid = (low + high) / 2;
    const set = cards.label(relation, mid);
    if (!set.broken && set.lines.length <= lines + 1) high = mid;
    else low = mid;
  }
  return cards.label(relation, high);
};

/**
 * The wires, arrows and labels of a column placement, or null where a wire finds no way.
 * @param {any} cards
 * @param {{ columns: Array<any>, boxes: Map<string, any>, gaps: number[] }} placement
 * @param {Array<any>} relations
 * @param {{ width: number, height: number }} field
 * @param {string} boundaryName
 * @param {number} widest
 */
export function wireColumns(cards, placement, relations, field, boundaryName, widest) {
  const { columns, boxes, gaps: widths } = placement;
  const { metrics, label: labelOf } = cards;
  const { wire, spacing } = metrics;
  // Two parallel runs that overlap for a lane's length read as one wire below `ROUTE.alongside`, so a track or a
  // lane is laid no nearer its neighbour than the engine's own lane pitch (`corridors.lanePitch`), not the bare
  // wire separation that only keeps two touching wires apart.
  const SEP = Math.max(10, lanePitch(spacing));
  const PAD = 6;
  const columnAt = new Map();
  columns.forEach((column, index) => column.members.forEach(({ id }) => columnAt.set(id, index)));
  const boxOf = (/** @type {string} */ id) => /** @type {any} */ (boxes.get(id));
  const midOf = (/** @type {string} */ id) => {
    const box = boxOf(id);
    return box.y + box.height / 2;
  };
  const cardsTop = Math.min(...[...boxes.values()].map((box) => box.y));
  const cardsBottom = Math.max(...[...boxes.values()].map((box) => box.y + box.height));
  const lastGap = Math.max(0, columns.length - 2);

  // ---------------------------------------------------------------- the plans
  /** @type {Array<any>} */
  const plans = [];
  for (const relation of relations) {
    const a = boxes.get(relation.from);
    const b = boxes.get(relation.to);
    if (!a || !b) continue;
    const ca = /** @type {number} */ (columnAt.get(relation.from));
    const cb = /** @type {number} */ (columnAt.get(relation.to));
    plans.push({
      relation,
      a,
      b,
      ca,
      cb,
      forward: cb > ca,
      same: ca === cb,
      outTrunk: null,
      inTrunk: null,
      row: 0,
    });
  }

  // ---------------------------------------------------------------- the tracks of the sheet
  /**
   * The tracks a wire's run across may take: a height, and the stretch of x it holds. A new wire takes the height
   * nearest its own want that no track already holds over an overlapping stretch, at least one wire's room away.
   * @type {Array<{ y: number, x1: number, x2: number, half: number }>}
   */
  const tracks = [];
  /** The sides of cards a wire leaves and enters by, where it is not a trunk's branch at that end. */
  const sidesOf = (/** @type {any} */ plan) =>
    plan.same
      ? []
      : [
          ...(plan.outTrunk ? [] : [`${plan.relation.from}|${plan.forward ? "right" : "left"}`]),
          ...(plan.inTrunk ? [] : [`${plan.relation.to}|${plan.forward ? "left" : "right"}`]),
        ];
  /**
   * The track nearest `want` over x1 to x2, in the first of `ranges` that has one free: a range a wire would run in
   * without a turn is tried before the clear band it may turn from.
   */
  const trackFor = (
    /** @type {number} */ want,
    /** @type {number} */ x1,
    /** @type {number} */ x2,
    /** @type {Array<[number, number]>} */ ranges,
    /** @type {string | null} */ owner = null,
    /** @type {number} */ half = 0,
    /** @type {string[]} */ sides = [],
  ) => {
    const [lo, hi] = [Math.min(x1, x2), Math.max(x1, x2)];
    // A label stands on its own wire, so a labelled track keeps half its label's height from its neighbours besides a
    // wire's room: from another label a little paper, from another wire the room a label keeps from any wire. Where
    // the labels need it, the tracks stand further apart, as the gaps do across.
    const apart = (/** @type {{ y: number, half?: number }} */ track) => {
      const other = track.half ?? 0;
      if (other && half) return Math.max(SEP, other + half + 8);
      if (other || half) return Math.max(SEP, other + half + ROUTE.label);
      return SEP;
    };
    const free = (/** @type {number} */ y) =>
      ![
        ...tracks,
        ...held.filter((one) => !one.owners.has(owner ?? "") && !sides.includes(one.side)),
      ].some(
        (track) =>
          Math.abs(track.y - y) < apart(track) - 0.5 &&
          Math.min(track.x2, hi) - Math.max(track.x1, lo) > 0.5,
      );
    for (const [low, high] of ranges) {
      if (high < low - 0.5) continue;
      const clamped = Math.min(high, Math.max(low, want));
      for (let away = 0; away <= high - low + SEP; away += SEP)
        for (const y of away ? [clamped + away, clamped - away] : [clamped]) {
          if (y < low - 0.5 || y > high + 0.5 || !free(y)) continue;
          tracks.push({ y, x1: lo, x2: hi, half });
          return y;
        }
    }
    const [low, high] = ranges[ranges.length - 1];
    const y = Math.min(high, Math.max(low, want));
    tracks.push({ y, x1: lo, x2: hi, half });
    return y;
  };
  /** The stretches of height a run from x1 to x2 crosses, clear of every card but those named. */
  const clearBands = (
    /** @type {number} */ x1,
    /** @type {number} */ x2,
    /** @type {Set<string>} */ ignore,
  ) => {
    const [lo, hi] = [Math.min(x1, x2), Math.max(x1, x2)];
    /** @type {Array<[number, number]>} */
    const bands = [];
    // A run keeps clear of every card it passes by more than the room within which it would read as that card's
    // outline; the cards it joins are its own, and it meets them at a side's port.
    const keep = ROUTE.outline + 1;
    for (const [id, box] of boxes) {
      if (ignore.has(id)) continue;
      if (box.x + box.width <= lo + 0.5 || box.x >= hi - 0.5) continue;
      bands.push([box.y - keep, box.y + box.height + keep]);
    }
    bands.sort((one, other) => one[0] - other[0]);
    /** @type {Array<[number, number]>} */
    const free = [];
    let reach = 0;
    for (const [low, high] of bands) {
      if (low > reach) free.push([reach, low]);
      reach = Math.max(reach, high);
    }
    free.push([reach, field.height]);
    // A track is a line, not a lane: any clear stretch can hold one, though a stretch a wire's room tall holds it
    // with air on both sides and is taken first.
    return free.filter(([low, high]) => high - low > 0.5);
  };

  // ---------------------------------------------------------------- the runs across drawn so far
  /** @type {Array<{ relations: any[], points: number[][], trunk?: string, branch?: string }>} */
  const paths = [];
  /**
   * What the ports hold across the gaps once they stand: each port the half of its gap on its own side, at its
   * height, for the leg its wire draws from the card to its turn, and each trunk the stub from its card to its upright.
   * Two cards on one thread give their facing sides one height, so a wire that leaves the one and a wire that enters
   * the other both cross the gap there; each keeps to its own half, and the halves stand a join apart. The ports of
   * one side are siblings: the side's even share sets how far apart their legs stand, and no wire's track or turn can
   * move them, so a wire does not keep from its siblings' halves.
   * @type {Array<{ owners: Set<string>, side: string, y: number, x1: number, x2: number }>}
   */
  const held = [];
  /**
   * Every run across already drawn or standing, but those of the wire `owner` and of the trunk it is a branch of, and
   * the halves its own sides' sibling ports hold.
   */
  const acrossRuns = (/** @type {string | null} */ owner, /** @type {string[]} */ sides = []) => [
    ...paths
      .filter(({ relations: owned }) => !owned.some((one) => one.id === owner))
      .flatMap(({ points }) =>
        points.slice(1).flatMap((point, index) => {
          const before = points[index];
          return Math.abs(point[1] - before[1]) < 0.5 && Math.abs(point[0] - before[0]) > 0.5
            ? [
                {
                  y: point[1],
                  x1: Math.min(point[0], before[0]),
                  x2: Math.max(point[0], before[0]),
                },
              ]
            : [];
        }),
      ),
    ...held.filter(
      (one) => (owner === null || !one.owners.has(owner)) && !sides.includes(one.side),
    ),
  ];

  // ---------------------------------------------------------------- the gaps: lanes for upright runs
  const gaps = new Map();
  const gapAt = (/** @type {number} */ at) => {
    const known = gaps.get(at);
    if (known) return known;
    const width = widths[at] ?? 96;
    const left = at >= 0 ? columns[at].x + columns[at].width : columns[0].x - width;
    const made = {
      left,
      right: left + width,
      lanes: /** @type {Array<{ x: number, low: number, high: number }>} */ ([]),
    };
    gaps.set(at, made);
    return made;
  };
  /** Every lane position of a gap, a wire's room apart, nearest the preferred side first. */
  const lanesIn = (/** @type {number} */ at, /** @type {boolean} */ fromLeft) => {
    const gap = gapAt(at);
    const [low, high] = [gap.left + 2, gap.right - 2];
    if (high - low < 1) return [(gap.left + gap.right) / 2];
    // From the preferred side's clearance outward, one wire's room apart: an upright stands as near the card it
    // serves as a turn may, and leaves the rest of the gap to the runs across and their labels.
    const clear = Math.min(ROUTE.join, Math.max(0, (gap.right - gap.left) / 3));
    const first = fromLeft ? gap.left + clear : gap.right - clear;
    const xs = [];
    for (let x = first; x >= low - 0.5 && x <= high + 0.5; x += fromLeft ? SEP : -SEP) xs.push(x);
    for (
      let x = fromLeft ? first - SEP : first + SEP;
      x >= low - 0.5 && x <= high + 0.5;
      x += fromLeft ? -SEP : SEP
    )
      xs.push(x);
    return xs.length ? xs : [(gap.left + gap.right) / 2];
  };
  /**
   * A lane in a gap for an upright run from `y1` to `y2`, clear of every other upright run there, and of every card
   * it does not connect: a turn within a wire's room of a card's side reads as that card's own corner.
   */
  const laneIn = (
    /** @type {number} */ at,
    /** @type {number} */ y1,
    /** @type {number} */ y2,
    /** @type {boolean} */ fromLeft,
    /** @type {Set<string>} */ exempt,
    /** @type {boolean} */ turnClear,
    /** @type {Array<{ y: number, from: number }>} */ legs = [],
    /** @type {string | null} */ owner = null,
    /** @type {string[]} */ sides = [],
  ) => {
    const gap = gapAt(at);
    const [low, high] = [Math.min(y1, y2), Math.max(y1, y2)];
    const taken = (/** @type {number} */ x) =>
      gap.lanes.some(
        (lane) =>
          Math.abs(lane.x - x) < SEP - 0.5 &&
          Math.min(lane.high, high) - Math.max(lane.low, low) > 0.5,
      );
    // A turn stands at one of the run's two ends; the lane must keep a wire's room from every card at both. A trunk
    // bar turns at each member's row instead, where the measure exempts the cards the members join.
    const beside = (/** @type {number} */ x) =>
      turnClear &&
      [...boxes].some(
        ([id, box]) =>
          !exempt.has(id) &&
          [y1, y2].some(
            (y) =>
              y > box.y + 0.5 &&
              y < box.y + box.height - 0.5 &&
              x > box.x - ROUTE.join &&
              x < box.x + box.width + ROUTE.join,
          ),
      );
    const clear = Math.min(ROUTE.join, Math.max(0, (gap.right - gap.left) / 3));
    const xs = lanesIn(at, fromLeft);
    // The legs a turn draws across the gap, from the lane to a card's side or to the wire's run, keep a wire's room
    // from every run already drawn there: two cards on one thread give their facing sides one height, so a wire that
    // leaves the one and a wire that enters the other both cross the gap at it, and only the order of their turns
    // keeps them apart.
    // Two legs at one height stand a join apart where the gap has room, as the measure reads two runs end to end;
    // where it has not, they only keep from overlapping.
    const legsClear = (/** @type {number} */ x, /** @type {number} */ apart) =>
      legs.every(({ y, from }) => {
        const [x1, x2] = [Math.min(x, from), Math.max(x, from)];
        return !acrossRuns(owner, sides).some((one) =>
          Math.abs(one.y - y) < 0.5
            ? Math.min(one.x2, x2 + apart) - Math.max(one.x1, x1 - apart) > 0.5
            : Math.abs(one.y - y) < SEP - 0.5 && Math.min(one.x2, x2) - Math.max(one.x1, x1) > 0.5,
        );
      });
    // An upright nearer a card's side than the outline, along it, reads as that card's edge.
    const hugs = (/** @type {number} */ x) =>
      [...boxes.values()].some(
        (box) =>
          (Math.abs(x - box.x) < ROUTE.outline ||
            Math.abs(x - box.x - box.width) < ROUTE.outline) &&
          Math.min(high, box.y + box.height) - Math.max(low, box.y) > ROUTE.outline,
      );
    for (const apart of [ROUTE.join, 1])
      for (const inner of [true, false])
        for (const x of xs) {
          if (inner && (x < gap.left + clear || x > gap.right - clear)) continue;
          if (taken(x) || beside(x) || hugs(x) || !legsClear(x, apart)) continue;
          gap.lanes.push({ x, low, high });
          return x;
        }
    for (const x of xs) {
      if (x < gap.left + clear || x > gap.right - clear) continue;
      if (taken(x)) continue;
      if (beside(x)) continue;
      gap.lanes.push({ x, low, high });
      return x;
    }
    for (const x of xs) {
      if (taken(x) || beside(x)) continue;
      gap.lanes.push({ x, low, high });
      return x;
    }
    // No place on the grid keeps a turn clear of the cards; the middle of each x-stretch the cards and the lanes
    // leave open does, because it is what they leave open.
    if (turnClear) {
      const spans = [];
      for (const [id, box] of boxes) {
        if (exempt.has(id)) continue;
        if (![y1, y2].some((y) => y > box.y + 0.5 && y < box.y + box.height - 0.5)) continue;
        spans.push([box.x - ROUTE.join, box.x + box.width + ROUTE.join]);
      }
      for (const lane of gap.lanes) {
        if (Math.min(lane.high, high) - Math.max(lane.low, low) <= 0.5) continue;
        spans.push([lane.x - ROUTE.parallel, lane.x + ROUTE.parallel]);
      }
      spans.sort((one, other) => one[0] - other[0]);
      const free = [];
      let reach = gap.left + 1;
      for (const [a, b] of spans) {
        if (b <= reach) continue;
        if (a > reach) free.push([reach, Math.min(a, gap.right - 1)]);
        reach = Math.max(reach, b);
      }
      if (gap.right - 1 > reach) free.push([reach, gap.right - 1]);
      for (const [a, b] of free) {
        if (b - a <= 0.5) continue;
        const x = (a + b) / 2;
        gap.lanes.push({ x, low, high });
        return x;
      }
    }
    for (const x of xs) {
      if (taken(x)) continue;
      gap.lanes.push({ x, low, high });
      return x;
    }
    const x = beside(fromLeft ? gap.left + 2 : gap.right - 2)
      ? beside(gap.left + 2)
        ? gap.right - 2
        : gap.left + 2
      : fromLeft
        ? gap.left + 2
        : gap.right - 2;
    gap.lanes.push({ x, low, high });
    return x;
  };

  // ---------------------------------------------------------------- wires round a column
  // A wire between two cards of one column with a card between them goes round the column by the side that faces a
  // gap. Its upright is laid before any trunk, nearest the cards it joins, so that a trunk out of either card steps
  // past it rather than running a lane's room beside it.
  for (const plan of plans) {
    if (!plan.same) continue;
    const { a, b, relation } = plan;
    const shared = Math.max(a.x, b.x) + Math.min(a.width, b.width) / 2;
    const [top, foot] = a.y <= b.y ? [a, b] : [b, a];
    plan.between = [...boxes].some(
      ([other, box]) =>
        other !== relation.from &&
        other !== relation.to &&
        box.x < shared + 0.5 &&
        box.x + box.width > shared - 0.5 &&
        box.y < foot.y - 0.5 &&
        box.y + box.height > top.y + top.height + 0.5,
    );
    if (!plan.between) continue;
    plan.roundSide = plan.ca < columns.length - 1 ? "right" : "left";
    const at = Math.max(0, Math.min(lastGap, plan.roundSide === "right" ? plan.ca : plan.ca - 1));
    plan.roundLane = laneIn(
      at,
      top.y + top.height / 2,
      foot.y + foot.height / 2,
      plan.roundSide === "right",
      new Set([relation.from, relation.to]),
      true,
    );
  }

  // ---------------------------------------------------------------- the fans and their trunks
  /** @type {Map<string, any[]>} */
  const outFans = new Map();
  /** @type {Map<string, any[]>} */
  const inFans = new Map();
  for (const plan of plans) {
    if (!plan.forward) continue;
    outFans.set(plan.relation.from, [...(outFans.get(plan.relation.from) ?? []), plan]);
    inFans.set(plan.relation.to, [...(inFans.get(plan.relation.to) ?? []), plan]);
  }
  for (const [id, group] of outFans) if (group.length < 2) outFans.delete(id);
  for (const [id, group] of inFans) if (group.length < 2) inFans.delete(id);
  /** @type {Map<string, { x: number, id: string, side: "out" | "in", plans: any[] }>} */
  const trunks = new Map();
  for (const [id, group] of outFans) {
    const at = /** @type {number} */ (columnAt.get(id));
    if (at > lastGap) continue;
    const card = boxOf(id);
    // A trunk's upright reaches every row its branches may take: each branch runs within its far card's height, so
    // the trunk is booked over all of them, and no other upright takes its lane anywhere it may be drawn.
    const rows = group.flatMap((plan) => {
      const far = boxOf(plan.relation.to);
      return [far.y, far.y + far.height];
    });
    const ends = new Set(group.flatMap((plan) => [plan.relation.from, plan.relation.to]));
    const x = laneIn(
      at,
      Math.min(card.y + PAD, ...rows),
      Math.max(card.y + card.height - PAD, ...rows),
      true,
      ends,
      false,
    );
    const trunk = { x, id, side: /** @type {const} */ ("out"), plans: group };
    trunks.set(`out|${id}`, trunk);
    for (const plan of group) plan.outTrunk = trunk;
  }
  for (const [id, group] of inFans) {
    const at = /** @type {number} */ (columnAt.get(id));
    if (at <= 0) continue;
    const card = boxOf(id);
    // A trunk's upright reaches every row its branches may take: each branch runs within its far card's height, so
    // the trunk is booked over all of them, and no other upright takes its lane anywhere it may be drawn.
    const rows = group.flatMap((plan) => {
      const far = boxOf(plan.relation.from);
      return [far.y, far.y + far.height];
    });
    const ends = new Set(group.flatMap((plan) => [plan.relation.from, plan.relation.to]));
    const x = laneIn(
      at - 1,
      Math.min(card.y + PAD, ...rows),
      Math.max(card.y + card.height - PAD, ...rows),
      false,
      ends,
      false,
    );
    const trunk = { x, id, side: /** @type {const} */ ("in"), plans: group };
    trunks.set(`in|${id}`, trunk);
    for (const plan of group) plan.inTrunk = trunk;
  }

  // ---------------------------------------------------------------- the tracks of every wire
  // Each wire takes one track: its run across. A branch of a trunk takes its track over the stretch from its trunk to
  // its other end, so two branches never share a track where they meet.
  // The longest runs take their tracks first: a run across many columns must find a height clear of every card of
  // those columns, while a short run has the whole field open, so the long one is given the pick and the short one
  // takes what is left — a drafting sheet lays its long datums before the local ones.
  // A wire leaves its relation's `from` and enters its `to`; the column order only decides which sides it uses.
  const spanOf = (/** @type {any} */ plan) => {
    const { forward, a: source, b: target } = plan;
    const exitX = plan.outTrunk ? plan.outTrunk.x : forward ? source.x + source.width : source.x;
    // A wire entering a card's top or bottom edge reaches a port inside that column, so its clear band is taken over
    // the column's whole width, not only up to the edge it would enter by its side.
    const entryX = plan.inTrunk ? plan.inTrunk.x : forward ? target.x + target.width : target.x;
    return [Math.min(exitX, entryX), Math.max(exitX, entryX)];
  };
  const bySpan = [...plans]
    .filter((one) => !one.same)
    .sort((one, other) => {
      const a = spanOf(one);
      const b = spanOf(other);
      return b[1] - b[0] - (a[1] - a[0]);
    });
  /**
   * Give every wire its track. `portsOf`, once the ports stand, answers the heights at which a wire leaves its source
   * and enters its target: a wire takes one of them where it is clear, so that it runs straight out of its port and
   * turns at most once. Before the ports stand, a wire's track only orders the ports of each edge.
   * @param {((plan: any) => number[]) | null} portsOf
   */
  const assignRows = (portsOf) => {
    for (const plan of bySpan) {
      const { relation } = plan;
      const ignore = new Set([relation.from, relation.to]);
      const span = spanOf(plan);
      // Every run across the sheet takes a track that lies in a stretch of height clear of the cards it passes: a wire
      // through a card is no figure. The longest runs take their tracks first, so a run across many columns — which
      // must find one stretch clear of every card of those columns — is given the pick, and a short run takes what is
      // left: a drafting sheet lays its long datums before the local ones.
      const want = plan.inTrunk ? midOf(relation.from) : midOf(relation.to);
      // A wire runs straight where it can: at a height in a clear band that both its ends' sides reach, so that it
      // leaves and enters at its row; else in a band its target's side reaches, turning once by its source; else one
      // its source's side reaches; else the clear band nearest its target, turning by each end. A trunk's branch meets
      // its trunk at its row, so that end reaches any height. Within each kind, the band nearest the wire's want first.
      const clear = clearBands(span[0], span[1], ignore);
      const nearest = (/** @type {[number, number]} */ band) =>
        want < band[0] ? band[0] - want : want > band[1] ? want - band[1] : 0;
      const bands = [...(clear.length ? clear : [[cardsTop + SEP, cardsBottom - SEP]])].sort(
        (one, other) => nearest(/** @type {any} */ (one)) - nearest(/** @type {any} */ (other)),
      );
      const portRange = (/** @type {any} */ box) =>
        /** @type {[number, number]} */ ([box.y + PAD, box.y + box.height - PAD]);
      const within = (/** @type {[number, number][]} */ ...sets) =>
        /** @type {[number, number]} */ ([
          Math.max(...sets.map((one) => one[0])),
          Math.min(...sets.map((one) => one[1])),
        ]);
      const field_ = /** @type {[number, number]} */ ([0, field.height]);
      const source = plan.outTrunk ? field_ : portRange(plan.a);
      const target = plan.inTrunk ? field_ : portRange(plan.b);
      const exact = portsOf ? portsOf(plan) : [];
      plan.row = trackFor(
        want,
        span[0],
        span[1],
        [
          ...exact.flatMap((y) => bands.map((band) => within(/** @type {any} */ (band), [y, y]))),
          ...bands.map((band) => within(/** @type {any} */ (band), source, target)),
          ...bands.map((band) => within(/** @type {any} */ (band), target)),
          ...bands.map((band) => within(/** @type {any} */ (band), source)),
          .../** @type {any} */ (bands),
        ],
        relation.id,
        relation.label ? labelOf(relation, widest).height / 2 : 0,
        sidesOf(plan),
      );
    }
  };
  assignRows(null);

  // ---------------------------------------------------------------- the ports
  /** @type {Map<string, Array<{ relation: string, want: number, fixed?: boolean }>>} */
  const ports = new Map();
  const want = (
    /** @type {string} */ id,
    /** @type {string} */ side,
    /** @type {string} */ relation,
    /** @type {number} */ at,
    /** @type {boolean} */ fixed = false,
  ) => {
    // A trunk is one port of its card however many branches it carries: each branch names it, and it is set once.
    const known = ports.get(`${id}|${side}`) ?? [];
    if (!known.some((entry) => entry.relation === relation))
      ports.set(`${id}|${side}`, [...known, { relation, want: at, fixed }]);
  };
  /**
   * Ports on one edge of a card, `gap` apart within [low, high], as near their wants as they fit. A fixed entry keeps
   * its want exactly and the others spread in the room it leaves: a wire that runs upright through one column has one
   * x, and both of its edges must give it that x, so its place is not one more want to spread.
   */
  function portsOn(entries, gap, low, high) {
    const at = entries.map(({ want }) => Math.min(high, Math.max(low, want)));
    const fixed = entries.map((entry) => entry.fixed === true);
    let start = 0;
    for (let index = 0; index <= at.length; index += 1) {
      if (index < at.length && !fixed[index]) continue;
      const roomLow = start === 0 ? low : at[start - 1] + gap;
      const roomHigh = index === at.length ? high : at[index] - gap;
      const count = index - start;
      if (count > 0 && roomHigh - roomLow < (count - 1) * gap - 0.5) {
        fixed.fill(false);
        break;
      }
      if (count > 0) {
        const run = at.slice(start, index).map((x) => Math.min(roomHigh, Math.max(roomLow, x)));
        for (let k = 1; k < count; k += 1) run[k] = Math.max(run[k], run[k - 1] + gap);
        for (let k = count - 2; k >= 0; k -= 1) run[k] = Math.min(run[k], run[k + 1] - gap);
        for (let k = 0; k < count; k += 1) at[start + k] = run[k];
      }
      start = index + 1;
    }
    if (fixed.some(Boolean)) {
      const fits = at.every(
        (x, index) =>
          x >= low - 0.5 && x <= high + 0.5 && (!index || x - at[index - 1] >= gap - 0.5),
      );
      if (fits) return at;
    }
    if (fixed.some(Boolean)) fixed.fill(false);
    for (let index = 1; index < at.length; index += 1)
      at[index] = Math.max(at[index], at[index - 1] + gap);
    for (let index = at.length - 2; index >= 0; index -= 1)
      at[index] = Math.min(at[index], at[index + 1] - gap);
    const fits = at.every(
      (x, index) => x >= low - 0.5 && x <= high + 0.5 && (!index || x - at[index - 1] >= gap - 0.5),
    );
    return fits
      ? at
      : entries.map((_, index) => low + ((high - low) * (index + 1)) / (entries.length + 1));
  }
  /** The side a wire enters its target by, and the height there: the side that faces its source, at its row. */
  for (const plan of plans) {
    if (plan.same) continue;
    plan.entrySide = plan.forward ? "left" : "right";
    plan.entryY = plan.row;
  }
  for (const plan of plans) {
    const { relation, a, b, forward } = plan;
    if (plan.same) {
      const upper = a.y <= b.y ? relation.from : relation.to;
      const lower = a.y <= b.y ? relation.to : relation.from;
      plan.upper = upper;
      plan.lower = lower;
      const shared = Math.max(a.x, b.x) + Math.min(a.width, b.width) / 2;
      if (plan.between) {
        // Round the column by the side that faces a gap: each end at its own side's middle, so that no leg runs
        // along a card's top or foot.
        want(upper, plan.roundSide, relation.id, midOf(upper));
        want(lower, plan.roundSide, relation.id, midOf(lower));
        continue;
      }
      want(upper, "bottom", relation.id, shared, true);
      want(lower, "top", relation.id, shared, true);
      continue;
    }
    if (plan.outTrunk)
      want(relation.from, "right", `trunk|out|${relation.from}`, midOf(relation.from));
    else
      want(
        relation.from,
        forward ? "right" : "left",
        relation.id,
        Math.min(
          boxOf(relation.from).y + boxOf(relation.from).height - PAD,
          Math.max(boxOf(relation.from).y + PAD, plan.row),
        ),
      );
    if (plan.inTrunk) want(relation.to, "left", `trunk|in|${relation.to}`, midOf(relation.to));
    else {
      const box = boxOf(relation.to);
      const at = Math.min(box.y + box.height - PAD, Math.max(box.y + PAD, plan.entryY));
      want(relation.to, plan.entrySide, relation.id, at);
    }
  }
  const portAt = (
    /** @type {string} */ id,
    /** @type {string} */ side,
    /** @type {string} */ relation,
  ) => {
    const box = boxOf(id);
    const order = [...(ports.get(`${id}|${side}`) ?? [])].sort((p, q) => p.want - q.want);
    const across = side === "left" || side === "right";
    const index = order.findIndex((entry) => entry.relation === relation);
    // A side a wire leaves or enters by is shared evenly: one wire at its middle, n wires at its n+1 parts, in the
    // order of the heights they run to, so that no two cross at the card. A top or foot is entered only by an upright
    // within one column, whose x both its edges must give it, so there the ports stand as near their wants as fit.
    const value = across
      ? box.y + (box.height * (index + 1)) / (order.length + 1)
      : (() => {
          const [low, high] = [box.x + PAD, box.x + box.width - PAD];
          const at = portsOn(order, SEP, low, high);
          return index >= 0 ? at[index] : (low + high) / 2;
        })();
    if (side === "left") return { x: box.x, y: value };
    if (side === "right") return { x: box.x + box.width, y: value };
    if (side === "top") return { x: value, y: box.y };
    return { x: value, y: box.y + box.height };
  };
  // The ports stand: each holds its half of its gap, and each trunk its stub.
  const ownersOf = (/** @type {string} */ name) => {
    const trunk = trunks.get(name.replace(/^trunk\|/, ""));
    return new Set(trunk ? trunk.plans.map((plan) => plan.relation.id) : [name]);
  };
  for (const [key, entries] of ports) {
    const [id, side] = key.split("|");
    if (side !== "left" && side !== "right") continue;
    const at = /** @type {number} */ (columnAt.get(id)) - (side === "left" ? 1 : 0);
    const gap = gapAt(at);
    const middle = (gap.left + gap.right) / 2;
    for (const { relation } of entries) {
      const port = portAt(id, side, relation);
      const reach =
        side === "right"
          ? Math.max(port.x, middle - ROUTE.join / 2)
          : Math.min(port.x, middle + ROUTE.join / 2);
      held.push({
        owners: ownersOf(relation),
        side: key,
        y: port.y,
        x1: Math.min(port.x, reach),
        x2: Math.max(port.x, reach),
      });
    }
  }
  for (const trunk of trunks.values()) {
    const name = `trunk|${trunk.side}|${trunk.id}`;
    const port = portAt(trunk.id, trunk.side === "out" ? "right" : "left", name);
    held.push({
      owners: ownersOf(name),
      side: `${trunk.id}|${trunk.side === "out" ? "right" : "left"}`,
      y: port.y,
      x1: Math.min(port.x, trunk.x),
      x2: Math.max(port.x, trunk.x),
    });
  }
  // Every wire takes its track again, out of its own port where that height is clear.
  tracks.length = 0;
  assignRows((plan) => [
    ...(plan.outTrunk
      ? []
      : [portAt(plan.relation.from, plan.forward ? "right" : "left", plan.relation.id).y]),
    ...(plan.inTrunk ? [] : [portAt(plan.relation.to, plan.entrySide, plan.relation.id).y]),
  ]);

  // ---------------------------------------------------------------- the boundary
  // The boundary separates the package's parts from the parts outside it, so it is drawn only where the view draws
  // both. It encloses every inside card and the room the placement keeps above them, and stops short of the strip
  // the outside parts stand in.
  const insideCards = [...boxes].filter(([id]) => !cards.outside(id)).map(([, box]) => box);
  const outsideCards = [...boxes].filter(([id]) => cards.outside(id)).map(([, box]) => box);
  const insideLeft = Math.min(...insideCards.map((box) => box.x));
  const insideRight = Math.max(...insideCards.map((box) => box.x + box.width));
  // The outside cards below the frame: those that stand within its width, in the strip the placement keeps.
  const below = outsideCards.filter((box) => box.x + box.width > insideLeft && box.x < insideRight);
  const boundary =
    insideCards.length && outsideCards.length
      ? (() => {
          const pad = spacing.boundaryPad;
          const x = Math.max(0, insideLeft - pad);
          const y = Math.max(
            0,
            Math.min(...insideCards.map((box) => box.y)) - pad - spacing.boundaryHead,
          );
          const foot = Math.min(
            below.length ? Math.min(...below.map((box) => box.y)) - pad : Infinity,
            Math.max(...insideCards.map((box) => box.y + box.height)) + pad,
          );
          return {
            x,
            y,
            width: Math.min(field.width, insideRight + pad) - x,
            height: foot - y,
            name: boundaryName,
            // The parts the figure draws beyond the boundary, which the figure's drawing leaves outside its region.
            outside: [...boxes.keys()].filter((id) => cards.outside(id)),
          };
        })()
      : null;

  // ---------------------------------------------------------------- the wires
  /** @type {any[]} */
  const arrows = [];
  const arrowTo = (/** @type {number[]} */ from, /** @type {number[]} */ to) =>
    Math.abs(to[0] - from[0]) > 0.5
      ? to[0] > from[0]
        ? "right"
        : "left"
      : to[1] > from[1]
        ? "down"
        : "up";
  /** @type {Array<{ plan: any, points: number[][] }>} */
  const wires = [];

  /** Draws one wire: its path, its arrow, and its record for the labels. */
  const drawWire = (/** @type {any} */ plan) => {
    const { relation, ca, cb, forward } = plan;
    const id = relation.id;
    if (plan.same && plan.between) {
      const side = plan.roundSide;
      const upper = portAt(plan.upper, side, id);
      const lower = portAt(plan.lower, side, id);
      const down = relation.from === plan.upper;
      const [start, end] = down ? [upper, lower] : [lower, upper];
      const lane = plan.roundLane;
      const points = [
        [start.x, start.y],
        [lane, start.y],
        [lane, end.y],
        [end.x, end.y],
      ];
      paths.push({ relations: [relation], points });
      arrows.push({
        relations: [relation],
        x: end.x,
        y: end.y,
        direction: side === "right" ? "left" : "right",
      });
      wires.push({ plan, points });
      return;
    }
    if (plan.same) {
      const upper = portAt(plan.upper, "bottom", id);
      const lower = portAt(plan.lower, "top", id);
      const down = relation.from === plan.upper;
      const [start, end] = down ? [upper, lower] : [lower, upper];
      // `portAt` answers a place, `{ x, y }`. Reading it as a pair made every comparison here false, so a wire
      // that stood on a card's middle ran straight through it, and the gate never saw the card it crossed.
      // Each port is its own place: where the two edges did not give this wire the same x, the wire steps between
      // them in the clear space between the cards rather than running at an x that is neither port.
      const blocked = [...boxes].some(
        ([other, box]) =>
          other !== relation.from &&
          other !== relation.to &&
          box.x < Math.max(start.x, end.x) + 0.5 &&
          box.x + box.width > Math.min(start.x, end.x) - 0.5 &&
          box.y < Math.max(start.y, end.y) - 0.5 &&
          box.y + box.height > Math.min(start.y, end.y) + 0.5,
      );
      if (!blocked) {
        const mid = (start.y + end.y) / 2;
        const points =
          Math.abs(start.x - end.x) < 0.5
            ? [
                [start.x, start.y],
                [start.x, end.y],
              ]
            : [
                [start.x, start.y],
                [start.x, mid],
                [end.x, mid],
                [end.x, end.y],
              ];
        paths.push({ relations: [relation], points });
        arrows.push({ relations: [relation], x: end.x, y: end.y, direction: down ? "down" : "up" });
        wires.push({ plan, points });
        return;
      }
      const at = Math.max(0, Math.min(lastGap, ca < columns.length - 1 ? ca : ca - 1));
      const lane = laneIn(
        at,
        start.y,
        end.y,
        ca < columns.length - 1,
        new Set([relation.from, relation.to]),
        true,
      );
      const outX =
        ca < columns.length - 1 ? Math.max(upper.x, lower.x) : Math.min(upper.x, lower.x);
      const points = [
        [outX, start.y],
        [lane, start.y],
        [lane, end.y],
        [outX, end.y],
      ];
      paths.push({ relations: [relation], points });
      arrows.push({ relations: [relation], x: outX, y: end.y, direction: "left" });
      wires.push({ plan, points });
      return;
    }
    const sourceSide = forward ? "right" : "left";
    const exit = plan.outTrunk
      ? { x: plan.outTrunk.x, y: plan.row }
      : portAt(relation.from, sourceSide, id);
    const entry = plan.inTrunk
      ? { x: plan.inTrunk.x, y: plan.row }
      : portAt(relation.to, plan.entrySide, id);
    const start = /** @type {number[]} */ ([exit.x, exit.y]);
    const end = /** @type {number[]} */ ([entry.x, entry.y]);
    /** @type {number[][]} */
    let points;
    const branchName = plan.outTrunk
      ? `trunk|out|${plan.outTrunk.id}`
      : plan.inTrunk
        ? `trunk|in|${plan.inTrunk.id}`
        : null;
    // Two ports at one x are not the same as a clear line: a card of the columns between may stand across it, so an
    // upright wire is drawn straight only where nothing stands in its way.
    const blockedBetween = (
      /** @type {number} */ x,
      /** @type {number} */ y1,
      /** @type {number} */ y2,
    ) =>
      [...boxes].some(
        ([other, box]) =>
          other !== relation.from &&
          other !== relation.to &&
          box.x < x - 0.5 &&
          box.x + box.width > x + 0.5 &&
          box.y < Math.max(y1, y2) - 0.5 &&
          box.y + box.height > Math.min(y1, y2) + 0.5,
      );
    if (Math.abs(start[0] - end[0]) < 0.5 && !blockedBetween(start[0], start[1], end[1])) {
      points = [start, end];
    } else if (Math.abs(start[1] - end[1]) < 0.5) {
      points = [start, end];
    } else {
      // The wire runs across at its row. An end whose port is not at that height turns to it once, in the gap beside
      // that end: the source's gap where the source's side does not reach the row, the target's where the target's
      // does not. A branch meets its trunk at its row, so only its other end can turn.
      const exempt = new Set([relation.from, relation.to]);
      const sourceGap = Math.max(0, Math.min(lastGap, forward ? ca : ca - 1));
      const targetGap = Math.max(0, Math.min(lastGap, forward ? cb - 1 : cb));
      const row = plan.row;
      /** @type {number[][]} */
      const run = [start];
      if (Math.abs(start[1] - row) > 0.5) {
        const far = forward ? gapAt(sourceGap).right : gapAt(sourceGap).left;
        const lane = laneIn(
          sourceGap,
          start[1],
          row,
          !forward,
          exempt,
          true,
          [
            { y: start[1], from: start[0] },
            { y: row, from: far },
          ],
          id,
          sidesOf(plan),
        );
        run.push([lane, start[1]], [lane, row]);
      }
      if (Math.abs(end[1] - row) > 0.5) {
        const lane = laneIn(
          targetGap,
          row,
          end[1],
          forward,
          exempt,
          true,
          [
            { y: row, from: run[run.length - 1][0] },
            { y: end[1], from: end[0] },
          ],
          id,
          sidesOf(plan),
        );
        run.push([lane, row], [lane, end[1]]);
      }
      run.push(end);
      points = run.filter(
        (point, index) =>
          index === 0 ||
          Math.abs(point[0] - run[index - 1][0]) > 0.5 ||
          Math.abs(point[1] - run[index - 1][1]) > 0.5,
      );
    }
    paths.push(
      branchName
        ? { relations: [relation], points, branch: branchName }
        : { relations: [relation], points },
    );
    if (!plan.inTrunk)
      arrows.push({
        relations: [relation],
        x: end[0],
        y: end[1],
        direction: arrowTo(points[points.length - 2], end),
      });
    wires.push({ plan, points });
  };
  for (const plan of plans) drawWire(plan);

  // ---------------------------------------------------------------- the trunks themselves
  /** The height a wire met its trunk at, where its own path reaches that trunk. */
  const metAt = (/** @type {any} */ plan, /** @type {string} */ side) => {
    const wirePath = wires.find((one) => one.plan === plan);
    if (!wirePath) return plan.row;
    const points = wirePath.points;
    return side === "out" ? points[0][1] : points[points.length - 1][1];
  };
  for (const trunk of trunks.values()) {
    const { x, id, side, plans: group } = trunk;
    const name = `trunk|${side}|${id}`;
    const owns = group.map((plan) => plan.relation);
    const rows = group.map((plan) => metAt(plan, side));
    if (side === "out") {
      const stub = portAt(id, "right", name);
      const low = Math.min(stub.y, ...rows);
      const high = Math.max(stub.y, ...rows);
      // The trunk runs out of the card's side, turns up in the gap and meets every branch on one upright: the stub
      // itself is not dropped when a branch meets it at the card's own height.
      /** @type {number[][]} */
      const points = [
        [stub.x, stub.y],
        [x, stub.y],
      ];
      for (const y of [high, low])
        if (Math.abs(points[points.length - 1][1] - y) > 0.5) points.push([x, y]);
      if (Math.abs(low - stub.y) > 0.5 && Math.abs(high - stub.y) > 0.5) points.push([x, low]);
      paths.push({ relations: owns, points, trunk: name });
    } else {
      const stem = portAt(id, "left", name);
      const low = Math.min(stem.y, ...rows);
      const high = Math.max(stem.y, ...rows);
      if (high - low > 0.5)
        paths.push({
          relations: owns,
          points: [
            [x, low],
            [x, high],
          ],
          trunk: name,
        });
      paths.push({
        relations: owns,
        points: [
          [x, stem.y],
          [stem.x, stem.y],
        ],
        trunk: name,
      });
      arrows.push({ relations: owns, x: stem.x, y: stem.y, direction: "right" });
    }
  }

  // ---------------------------------------------------------------- the labels
  /** @type {Array<{ relation: string, trunk?: string, x: number, y: number, width: number, height: number }>} */
  const stretches = paths.flatMap(({ relations: owned, points, trunk }) =>
    points.slice(1).map((point, index) => ({
      relation: owned.map((one) => one.id).join(","),
      trunk,
      x: Math.min(points[index][0], point[0]) - 0.5,
      y: Math.min(points[index][1], point[1]) - 0.5,
      width: Math.abs(point[0] - points[index][0]) + 1,
      height: Math.abs(point[1] - points[index][1]) + 1,
    })),
  );
  /** @type {any[]} */
  const labels = [];
  /** @type {string[]} */
  const unplaced = [];
  const obstacles = [...boxes.values()];
  // A label beside another wire reads as that wire's own mark; one set beside another wire's corner reads as a name
  // for the corner, so a turn keeps the label's room off, the way the measure reads it. Only a label that already
  // stands on its own wire's run is read that way — beside a run it is not the corner's name but the wire's.
  const turnClear = (/** @type {any} */ box, /** @type {any} */ relation) => {
    const own = stretches.some(
      (one) =>
        one.relation === relation.id &&
        one.height < 1.5 &&
        one.y > box.y &&
        one.y < box.y + box.height &&
        one.x < box.x + box.width &&
        one.x + one.width > box.x,
    );
    if (!own) return true;
    return !paths.some(
      ({ relations: owned, points }) =>
        owned.map((one) => one.id).join(",") !== relation.id &&
        points
          .slice(1, -1)
          .some(
            ([x, y]) =>
              x > box.x - ROUTE.label &&
              x < box.x + box.width + ROUTE.label &&
              Math.max(box.y - y, y - box.y - box.height) > 0 &&
              Math.max(box.y - y, y - box.y - box.height) < ROUTE.join,
          ),
    );
  };
  const planOf = new Map(plans.map((plan) => [plan.relation.id, plan]));
  const branchOf = (/** @type {any} */ plan) =>
    plan.outTrunk
      ? `trunk|out|${plan.outTrunk.id}`
      : plan.inTrunk
        ? `trunk|in|${plan.inTrunk.id}`
        : null;
  // `room` is the clearance a label keeps from another relation's wire: a label's own room first, and, where a crowded
  // gap leaves none, only clear of covering it, which the measure ranks as a near wire rather than refuses — a label
  // beside a neighbour's wire still names its own, one moved away from its wire names nothing.
  const free = (
    /** @type {any} */ box,
    /** @type {any} */ relation,
    /** @type {number} */ room = ROUTE.label,
  ) =>
    box.y >= 0 &&
    box.y + box.height <= field.height &&
    box.x >= 0 &&
    box.x + box.width <= field.width &&
    !obstacles.some((one) => touches(box, one, 3)) &&
    !labels.some((one) => touches(box, one, 4)) &&
    // A label may stand by its own wire and by the trunk its wire is a branch of, as the measure reads them as one
    // relation's marks; any other relation's wire keeps the label's room.
    !stretches.some(
      (one) =>
        one.relation !== relation.id &&
        !(one.trunk !== undefined && one.trunk === branchOf(planOf.get(relation.id))) &&
        touches(box, one, room),
    ) &&
    turnClear(box, relation) &&
    (!boundary || !straddlesFrame(box, boundary));
  /** Sets one wire's label by its wire; false where no width sets it without breaking a word. */
  const placeLabel = (/** @type {any} */ plan, /** @type {number[][]} */ points) => {
    const relation = plan.relation;
    if (!relation.label) return true;
    // A label stands in the gap its wire turns in, set no wider than that gap leaves beside the cards: a long one
    // breaks between its words onto a second line rather than reach over a card or away from its wire.
    // The room is the longest run of its own wire, less the room a label keeps from the wires and cards at its ends.
    let longest = 0;
    for (let index = 1; index < points.length; index += 1)
      longest = Math.max(
        longest,
        Math.hypot(
          points[index][0] - points[index - 1][0],
          points[index][1] - points[index - 1][1],
        ),
      );
    const room = Math.max(64, Math.min(widest, longest - ROUTE.label));
    const fitted = labelOf(relation, room);
    const sized = fitted.broken ? labelSet(cards, relation) : fitted;
    if (sized.broken) return false;
    /** The runs of its wire, longest first. */
    const runs = [];
    for (let index = 1; index < points.length; index += 1) {
      const [ax, ay] = points[index - 1];
      const [bx, by] = points[index];
      const length = Math.hypot(bx - ax, by - ay);
      if (length < 1) continue;
      runs.push({ ax, ay, bx, by, length, across: Math.abs(ay - by) < 0.5 });
    }
    runs.sort((one, other) => other.length - one.length);
    /** @type {any} */
    let placedBox = null;
    const above = sized.height / 2 + wire.labelPadY;
    for (const room of [ROUTE.label, 1])
      for (const run of runs) {
        if (placedBox) break;
        const steps = [0];
        for (let d = 12; d <= Math.max(run.length / 2, 12); d += 12) steps.push(d, -d);
        // The label is looked for at every four points away from its wire: a sheet's frame and its neighbours leave
        // strips narrower than a ladder of twenty points can land in, and the strip is still a place it may stand.
        // A label stands on its own wire, as a drafting sheet sets a callout in the line it names, the line broken
        // behind it: on an across run it is centred on the run; on an upright one it stands across the line. Where
        // that place is taken it stands beside the run, above or below, left or right, never further from it than a
        // reader still takes it for that wire's name (`ROUTE.reach`). One that finds no place within that reach is left
        // unplaced, and the figure is not drawn: a label set away from its wire names nothing.
        /** @type {Array<{ out: number, side: number }>} */
        const places = [{ out: -1, side: 0 }];
        for (let d = 0; d <= ROUTE.reach - wire.labelPadY; d += 4)
          places.push({ out: d, side: 1 }, { out: d, side: -1 });
        for (const { out, side } of places) {
          if (placedBox) break;
          for (const along of steps) {
            // `along` moves the label along its run: across for an across run, down for an upright one.
            const cx = run.ax + (run.bx - run.ax) * 0.5 + (run.across ? along : 0);
            const cy = run.ay + (run.by - run.ay) * 0.5 + (run.across ? 0 : along);
            const box =
              side === 0
                ? {
                    x: cx - sized.width / 2,
                    y: cy - sized.height / 2,
                    width: sized.width,
                    height: sized.height,
                  }
                : run.across
                  ? {
                      x: cx - sized.width / 2,
                      y: side > 0 ? cy - above - out - sized.height / 2 : cy + wire.labelPadY + out,
                      width: sized.width,
                      height: sized.height,
                    }
                  : {
                      x:
                        side > 0
                          ? cx + wire.labelPadX + out
                          : cx - wire.labelPadX - out - sized.width,
                      y: cy - sized.height / 2,
                      width: sized.width,
                      height: sized.height,
                    };
            // A label on its run keeps clear of the run's own ends, where the wire meets a card or turns.
            if (
              side === 0 &&
              run.across &&
              (box.x < Math.min(run.ax, run.bx) + ROUTE.label ||
                box.x + box.width > Math.max(run.ax, run.bx) - ROUTE.label)
            )
              continue;
            if (
              side === 0 &&
              !run.across &&
              (box.y < Math.min(run.ay, run.by) + ROUTE.label ||
                box.y + box.height > Math.max(run.ay, run.by) - ROUTE.label)
            )
              continue;
            if (!free(box, relation, room)) continue;
            placedBox = box;
            break;
          }
        }
      }
    if (!placedBox) {
      unplaced.push(relation.id);
      return true;
    }
    const branch = branchOf(plan);
    labels.push({
      relations: [relation],
      ...placedBox,
      lines: sized.lines,
      // The room the sheet rings a relation's mark in, at the label's left, set before the text (figure.mjs).
      ...(sized.lead ? { lead: sized.lead } : {}),
      ...(branch === null ? {} : { branch }),
    });
    return true;
  };
  for (const { plan, points } of wires) if (!placeLabel(plan, points)) return null;
  return { cards: boxes, paths, arrows, labels, boundary, arrow: wire.arrow, unplaced };
}
