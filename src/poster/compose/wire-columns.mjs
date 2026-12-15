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
import { HOUSE } from "../../house.mjs";
import { ROUTE, straddlesFrame, turnsBack } from "../../layout/measure.mjs";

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
 * @param {boolean} [oneTurn]
 * @param {boolean} [settle]
 * @param {{ [id: string]: [string, string] } | null} [forced] the side pair some wires are held to, by relation id,
 *   where the composer draws the figure again to compare one exchange (`refined`, columns.mjs)
 */
export function wireColumns(
  cards,
  placement,
  relations,
  field,
  boundaryName,
  widest,
  oneTurn = true,
  settle = true,
  forced = null,
) {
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
  /** The side a wire leaves its source by: the one chosen for it (below), or before that the side the flow gives. */
  const exitOf = (/** @type {any} */ plan) => plan.exitSide ?? (plan.forward ? "right" : "left");
  /** The sides of cards a wire leaves and enters by, where it is not a trunk's branch at that end. */
  const sidesOf = (/** @type {any} */ plan) =>
    plan.same
      ? []
      : [
          ...(plan.outTrunk ? [] : [`${plan.relation.from}|${exitOf(plan)}`]),
          ...(plan.inTrunk
            ? []
            : [`${plan.relation.to}|${plan.entrySide ?? (plan.forward ? "left" : "right")}`]),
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
   * it does not connect: a turn within a wire's room of a card's side reads as that card's own corner. A turn into or
   * out of a trunk stands on the trunk's own side of it (`within`): one beyond the trunk would carry its wire past it
   * and back.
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
    /** @type {{ low: number, high: number } | null} */ within = null,
  ) => {
    const gap = gapAt(at);
    const inside = (/** @type {number} */ x) =>
      within === null || (x > within.low - 0.5 && x < within.high + 0.5);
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
    const xs = lanesIn(at, fromLeft).filter(inside);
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
        if (!inside(x)) continue;
        gap.lanes.push({ x, low, high });
        return x;
      }
    }
    for (const x of xs) {
      if (taken(x)) continue;
      gap.lanes.push({ x, low, high });
      return x;
    }
    const [edgeLeft, edgeRight] = within
      ? [Math.max(gap.left + 2, within.low), Math.min(gap.right - 2, within.high)]
      : [gap.left + 2, gap.right - 2];
    const x = beside(fromLeft ? edgeLeft : edgeRight)
      ? beside(edgeLeft)
        ? edgeRight
        : edgeLeft
      : fromLeft
        ? edgeLeft
        : edgeRight;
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
    // Choose the side whose corridor a round-wire upright crosses fewer forward-wire horizontal runs through.
    // A forward wire whose column span brackets the gap index has a horizontal run through that gap. On a tie,
    // prefer the wider corridor. Fall back to the right when neither side has a gap.
    const crossingsOnSide = (/** @type {"right" | "left"} */ side) => {
      const gapIndex = side === "right" ? plan.ca : plan.ca - 1;
      if (gapIndex < 0 || gapIndex > lastGap) return Infinity;
      let count = 0;
      for (const other of plans) {
        if (other === plan || other.same || !other.forward) continue;
        // A forward wire crosses gap gapIndex when both its source column and target column bracket it.
        const fromCol = /** @type {number} */ (columnAt.get(other.relation.from));
        const toCol = /** @type {number} */ (columnAt.get(other.relation.to));
        const lo = Math.min(fromCol, toCol);
        const hi = Math.max(fromCol, toCol);
        if (lo <= gapIndex && gapIndex < hi) count += 1;
      }
      return count;
    };
    const widthOfSide = (/** @type {"right" | "left"} */ side) => {
      const gapIndex = side === "right" ? plan.ca : plan.ca - 1;
      if (gapIndex < 0 || gapIndex > lastGap) return -1;
      const g = gapAt(gapIndex);
      return g.right - g.left;
    };
    const hasRight = plan.ca <= lastGap;
    const hasLeft = plan.ca > 0;
    if (!hasRight && !hasLeft) {
      plan.roundSide = "right";
    } else if (!hasRight) {
      plan.roundSide = "left";
    } else if (!hasLeft) {
      plan.roundSide = "right";
    } else {
      const cr = crossingsOnSide("right");
      const cl = crossingsOnSide("left");
      plan.roundSide =
        cl < cr
          ? "left"
          : cr < cl
            ? "right"
            : widthOfSide("left") >= widthOfSide("right")
              ? "left"
              : "right";
    }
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
  // No relation shares a port with another: a card's side is divided among the relations that leave or enter by it,
  // each at its own height with its own arrowhead, so a reader follows any one of them from the card it starts at to
  // the card it ends at. A bus drawn for a group would put several relations on one point of the card's side, and the
  // run they had in common would read as one line where the sheet means several.
  outFans.clear();
  inFans.clear();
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
    // The run across stops at the side the wire enters by: the face of the target's column where it enters across, and
    // the column's far width where it enters a top or a foot — the port stands inside that column, and the run reaches
    // it. A run that stops at the face need not clear the cards standing behind it in that column.
    const into = plan.inTrunk ? "left" : (plan.entrySide ?? (forward ? "left" : "right"));
    const entryX = plan.inTrunk
      ? plan.inTrunk.x
      : into === "left"
        ? target.x
        : into === "right"
          ? target.x + target.width
          : forward
            ? target.x + target.width
            : target.x;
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
      // A wire runs across at the height of its own port where it can: it leaves the card straight and turns once, at
      // the far end, where a wire that first steps to its target's middle turns at both ends and, turning, crosses the
      // wires whose ports stand between its own height and that middle. The ports stand before this pass runs again,
      // so the first of them is the wire's own height.
      const own = portsOf ? portsOf(plan)[0] : undefined;
      const want = own ?? (plan.inTrunk ? midOf(relation.from) : midOf(relation.to));
      // A wire whose row lies beyond one of its cards leaves that card's top or foot, up or down within the card's own
      // column: a card stacked over or under it there shuts that way, and the wire would have to climb in a gap and
      // cross its siblings instead. So the row stands between the wire's card and its nearest stacked neighbour, a join
      // clear of the neighbour's edge — the same room `route_turn_by_card` reads a turn as the card's own by. Where the
      // stretch between the two holds no clear band, the way is shut, the wire climbs in a gap, and the row is free.
      const window = (/** @type {any} */ box, /** @type {number} */ at) => {
        const stacks = [...boxes.values()].filter(
          (one) =>
            one !== box && one.x + one.width > box.x + 0.5 && one.x < box.x + box.width - 0.5,
        );
        if (at < box.y) {
          const low = Math.max(
            -Infinity,
            ...stacks
              .filter((one) => one.y + one.height <= box.y + 0.5)
              .map((one) => one.y + one.height + ROUTE.join + 1),
          );
          return /** @type {[number, number]} */ ([low, box.y]);
        }
        if (at > box.y + box.height) {
          const high = Math.min(
            Infinity,
            ...stacks
              .filter((one) => one.y >= box.y + box.height - 0.5)
              .map((one) => one.y - ROUTE.join - 1),
          );
          return /** @type {[number, number]} */ ([box.y + box.height, high]);
        }
        return /** @type {[number, number]} */ ([-Infinity, Infinity]);
      };
      const [wlo, whi] = [plan.a, plan.b]
        .map((box) => window(box, want))
        .reduce((one, other) => [Math.max(one[0], other[0]), Math.min(one[1], other[1])]);
      // A wire runs straight where it can: at a height in a clear band that both its ends' sides reach, so that it
      // leaves and enters at its row; else in a band its target's side reaches, turning once by its source; else one
      // its source's side reaches; else the clear band nearest its target, turning by each end. A trunk's branch meets
      // its trunk at its row, so that end reaches any height. Within each kind, the band nearest the wire's want first.
      let clear = clearBands(span[0], span[1], ignore);
      if (wlo < whi - 0.5) {
        const cut = clear
          .map(
            (band) =>
              /** @type {[number, number]} */ ([Math.max(band[0], wlo), Math.min(band[1], whi)]),
          )
          .filter(([low, high]) => high - low > 0.5);
        if (cut.length) clear = cut;
      }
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
        // A label set along its wire keeps half its height from the tracks beside it, all the run's length. A sheet's
        // ring stands at one point of its run, which its placement finds clear of the other wires (`placeLabel`), so a
        // ringed track keeps only a wire's room: reserving the ring's height along the whole run would push a wire off
        // its own port's height and make it step.
        relation.label && !labelOf(relation, widest).ring
          ? labelOf(relation, widest).height / 2
          : 0,
        sidesOf(plan),
      );
    }
  };
  assignRows(null);

  // ---------------------------------------------------------------- the ports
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
    // A side a wire leaves or enters by is divided among its wires at the heights they run to: a wire whose port stands
    // at its own row runs straight out of the card, where one spread evenly over the side first steps to its row in the
    // gap. A side with one wire keeps the wire at its middle, as the rule for a line's end asks.
    const value = across
      ? (() => {
          // A side's wires stand evenly along it: one at its middle, n at its n+1 parts. Even spacing is what a reader
          // sees as order, and it keeps every port a part's length off the corners.
          if (index < 0) return box.y + box.height / 2;
          return box.y + (box.height * (index + 1)) / (order.length + 1);
        })()
      : (() => {
          if (index < 0) return box.x + box.width / 2;
          // An upright that runs within one column has one x, which both its edges must give it; every other top or
          // foot is shared as a side is, at its n+1 parts.
          if (!order.some((entry) => entry.fixed))
            return box.x + (box.width * (index + 1)) / (order.length + 1);
          // An upright keeps its x. The wires beside it share the room it leaves as a whole edge is shared: at the
          // even parts between the upright, or the corner, on either hand, so none stands at a corner.
          if (order[index].fixed) return order[index].want;
          const stops = order.flatMap((entry, at) => (entry.fixed ? [at] : []));
          const before = stops.findLast((at) => at < index) ?? -1;
          const after = stops.find((at) => at > index) ?? order.length;
          const low = before < 0 ? box.x : order[before].want;
          const high = after === order.length ? box.x + box.width : order[after].want;
          return low + ((high - low) * (index - before)) / (after - before);
        })();
    if (side === "left") return { x: box.x, y: value };
    if (side === "right") return { x: box.x + box.width, y: value };
    if (side === "top") return { x: value, y: box.y };
    return { x: value, y: box.y + box.height };
  };
  // The ports and the rows settle together: a port stands at the height its wire runs at, and a wire runs at the
  // height of its own port, so one pass cannot settle them. The passes are repeated until they agree — the barycentre
  // iteration of a layered sheet — with the ports kept above the loop, since the drawing reads them after it.
  /** @type {Map<string, Array<{ relation: string, want: number, fixed?: boolean }>>} */
  const ports = new Map();
  held.length = 0;
  ports.clear();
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
  // A side carries its wires at its own even share, one at each n+1 part: the wires of one fan run out of the side
  // toward their rows, and two of them nearer than a wire's room read as one line, so the share must keep that room.
  // A 90px side carries two wires; a 288px edge five or more.
  const capacity = (/** @type {string} */ key) => {
    const [id, side] = key.split("|");
    const box = boxOf(id);
    const length = side === "left" || side === "right" ? box.height : box.width;
    return Math.max(1, Math.floor(length / ROUTE.parallel) - 1);
  };
  /** The side of a card that faces the other card, at the end of a wire. */
  const acrossSide = (/** @type {any} */ plan, /** @type {"out" | "in"} */ end) => {
    const rightward = plan.b.x + plan.b.width / 2 > plan.a.x + plan.a.width / 2;
    if (end === "out") return rightward ? "right" : "left";
    return rightward ? "left" : "right";
  };
  /**
   * The top or the foot that faces a wire's row, where the row lies beyond the card's facing edge: the wire leaves
   * (enters) square to it after one turn. Where the row lies inside the card's own extent, no upright from a top or a
   * foot reaches it — the run would pass through the card itself — and only the across side serves. An upright leaves
   * the card's own width, so a card stacked over or under it within that width shuts the side as a wall would: the
   * side is offered only where no card stands between the facing edge and the row.
   */
  const corridor = (
    /** @type {any} */ box,
    /** @type {number} */ row,
    /** @type {"top" | "bottom"} */ side,
  ) => {
    const [from, to] = side === "top" ? [row, box.y] : [box.y + box.height, row];
    if (to - from < 0.5) return false;
    for (const other of boxes.values()) {
      if (other === box) continue;
      if (other.x + other.width <= box.x + 0.5 || other.x >= box.x + box.width - 0.5) continue;
      if (other.y < to - 0.5 && other.y + other.height > from + 0.5) return false;
    }
    return true;
  };
  const verticalSide = (/** @type {any} */ plan, /** @type {"out" | "in"} */ end) => {
    const box = end === "out" ? plan.a : plan.b;
    if (plan.row < box.y + 0.5) return corridor(box, plan.row, "top") ? "top" : null;
    if (plan.row > box.y + box.height - 0.5)
      return corridor(box, plan.row, "bottom") ? "bottom" : null;
    return null;
  };
  /** Whether a wire's cards share a band of height, so that a run at its row leaves and enters square at both ends. */
  const level = (/** @type {any} */ plan) => {
    const { a, b } = plan;
    return Math.max(a.y, b.y) < Math.min(a.y + a.height, b.y + b.height) - 0.5;
  };
  /**
   * The side pairs a wire may take, each with the turns its route needs: the sides that face the other card (a straight
   * run none, a step across a gap two), a top or a foot that faces its row in place of one of them (one), and both
   * (two). The composer exchanges these pairs on the drawn figure (`sides`, below).
   * @param {any} plan
   * @returns {Array<{ out: string, in: string, turns: number }>}
   */
  const pairsOf = (plan) => {
    const out = acrossSide(plan, "out");
    const into = acrossSide(plan, "in");
    const vent = verticalSide(plan, "out");
    const ventIn = verticalSide(plan, "in");
    return [
      { out, in: into, turns: level(plan) ? 0 : 2 },
      ...(vent ? [{ out: vent, in: into, turns: 1 }] : []),
      ...(ventIn ? [{ out, in: ventIn, turns: 1 }] : []),
      ...(vent && ventIn ? [{ out: vent, in: ventIn, turns: 2 }] : []),
    ];
  };
  /** @type {Map<string, number>} */
  const load = new Map();
  const add = (/** @type {string} */ key, /** @type {number} */ by) =>
    load.set(key, (load.get(key) ?? 0) + by);
  for (const plan of plans) {
    if (!plan.same) continue;
    const upper = plan.a.y <= plan.b.y ? plan.relation.from : plan.relation.to;
    const lower = upper === plan.relation.from ? plan.relation.to : plan.relation.from;
    if (plan.between) {
      add(`${upper}|${plan.roundSide}`, 1);
      add(`${lower}|${plan.roundSide}`, 1);
    } else {
      add(`${upper}|bottom`, 1);
      add(`${lower}|top`, 1);
    }
  }
  // The wires of one source card leave by one side together: a fan split across two sides turns back on itself at the
  // card, and its two halves cross where they cross the gap. A fan whose rows all face one top or one foot leaves by
  // it when its across side cannot carry the fan at a wire's room apart, or when the fan's own turns are fewer so; a
  // level fan stays across, and a fan whose rows lie inside the card's extent has no other side.
  /** @type {Map<string, any[]>} */
  const byFan = new Map();
  for (const plan of plans) {
    if (plan.same) continue;
    const key = `${plan.relation.from}|${verticalSide(plan, "out") ?? "level"}`;
    byFan.set(key, [...(byFan.get(key) ?? []), plan]);
  }
  /** The side each fan leaves by: the across side it faces, or the top or foot its rows face. */
  const fanSide = new Map();
  for (const [key, fan] of byFan) {
    const side = key.split("|")[1];
    const acrossKey = `${fan[0].relation.from}|${acrossSide(fan[0], "out")}`;
    const acrossTurns = fan.reduce((sum, plan) => sum + (level(plan) ? 0 : 2), 0);
    const fits = (load.get(acrossKey) ?? 0) + fan.length <= capacity(acrossKey);
    const upright = side === "top" || side === "bottom";
    const leaves =
      upright && (!fits || acrossTurns > fan.length) ? side : acrossSide(fan[0], "out");
    fanSide.set(key, leaves);
    if (leaves !== "top" && leaves !== "bottom")
      for (let one = 0; one < fan.length; one += 1) add(acrossKey, 1);
    // An upright fan adds nothing to the across side: its wires leave by the top or the foot.
  }
  for (const plan of plans) {
    if (plan.same) continue;
    const key = `${plan.relation.from}|${verticalSide(plan, "out") ?? "level"}`;
    plan.exitSide = /** @type {string} */ (fanSide.get(key));
    plan.entrySide = acrossSide(plan, "in");
    plan.entryY = plan.row;
    add(`${plan.relation.to}|${plan.entrySide}`, 1);
  }
  // Entries: a wire enters by the side facing its source. Where a side would carry more wires than stand there at a
  // wire's room, the wire of that side whose row a top or a foot faces enters by it instead.
  // (The loop below gives up the wire that loses least; every such move costs one turn.)
  // A target side over its room gives up, one at a time, the wire that loses least by its top or foot that faces the
  // row; a wire with no such side (its row inside the card's extent) stays, and a side still over stays over.
  const ventOverflow = () => {
    for (let moves = 0; moves < plans.length * 2; moves += 1) {
      const over = [...load].filter(([key, count]) => count > capacity(key));
      /** @type {any} */
      let best = null;
      for (const [key] of over) {
        const [id, side] = key.split("|");
        for (const plan of plans) {
          if (plan.same || plan.relation.to !== id || plan.entrySide !== side) continue;
          const vent = verticalSide(plan, "in");
          if (vent === null) continue;
          const into = `${plan.relation.to}|${vent}`;
          if ((load.get(into) ?? 0) >= capacity(into)) continue;
          const loss = 1;
          if (!best || loss < best.loss) best = { plan, vent, loss };
        }
      }
      if (!best) break;
      add(`${best.plan.relation.to}|${best.plan.entrySide}`, -1);
      best.plan.entrySide = best.vent;
      add(`${best.plan.relation.to}|${best.vent}`, 1);
    }
  };
  ventOverflow();
  // A composer that prices one exchange (`columns.mjs`) holds a wire to a side pair its own figure chose elsewhere.
  // The pin stands after this pass has chosen, and the counts follow it, so a side the pin joins may stand over its
  // room and one it leaves under it; the rank of the figure the pin draws is what says whether the exchange is
  // cheaper. Every other wire keeps the sides this pass chose.
  const holdSides = () => {
    if (!forced) return;
    for (const plan of plans) {
      const pin = forced[plan.relation.id];
      if (!pin || plan.same || plan.outTrunk || plan.inTrunk) continue;
      const [out, into] = pin;
      if (out !== plan.exitSide) {
        add(`${plan.relation.from}|${plan.exitSide}`, -1);
        add(`${plan.relation.from}|${out}`, 1);
        plan.exitSide = out;
      }
      if (into !== plan.entrySide) {
        add(`${plan.relation.to}|${plan.entrySide}`, -1);
        add(`${plan.relation.to}|${into}`, 1);
        plan.entrySide = into;
      }
    }
  };
  holdSides();
  // The pairs each wire may take, in the order this pass priced them, go out with the layout: the price here counts
  // only the turns a pair's route needs, so a composer that has the drawn figure may exchange a pair where the lines
  // it makes others cross are cheaper (`refined`, columns.mjs).
  const sides = [];
  for (const plan of plans) {
    if (plan.same) continue;
    const picks = pairsOf(plan);
    const at = picks.findIndex((pick) => pick.out === plan.exitSide && pick.in === plan.entrySide);
    sides.push({ id: plan.relation.id, chosen: at < 0 ? 0 : at, picks });
  }
  /**
   * Where a wire stands among the wires entering its side: a side's wires in the order of the heights they run at; a
   * top's or a foot's nested so that none crosses another at the card — those from the left at its left part, the
   * one running nearest the card innermost, those from the right at its right part the same way.
   */
  const entryOrder = (/** @type {any} */ plan) => {
    if (plan.entrySide === "left" || plan.entrySide === "right") return plan.row;
    const fromLeft = plan.a.x + plan.a.width / 2 < plan.b.x + plan.b.width / 2;
    const above = plan.entrySide === "top";
    return fromLeft === above
      ? fromLeft
        ? -1e6 - plan.row
        : 1e6 + plan.row
      : fromLeft
        ? -1e6 + plan.row
        : 1e6 - plan.row;
  };
  /**
   * Where a wire stands among the wires leaving its side: a side's wires in the order of the heights they run at; a
   * foot's or a top's nested so that none crosses another at the card — those bound right at its right part, the one
   * whose row is nearest the card outermost, those bound left at its left part the same way.
   */
  const exitOrder = (/** @type {any} */ plan) => {
    const side = exitOf(plan);
    if (side === "left" || side === "right") return plan.row;
    const rightward = plan.b.x + plan.b.width / 2 > plan.a.x + plan.a.width / 2;
    const below = side === "bottom";
    return rightward
      ? below
        ? 1e6 - plan.row
        : 1e6 + plan.row
      : below
        ? -1e6 + plan.row
        : -1e6 - plan.row;
  };
  for (const plan of plans) {
    const { relation, a, b } = plan;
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
    else want(relation.from, exitOf(plan), relation.id, exitOrder(plan));
    if (plan.inTrunk) want(relation.to, "left", `trunk|in|${relation.to}`, midOf(relation.to));
    else want(relation.to, plan.entrySide, relation.id, entryOrder(plan));
  }
  // The ports stand: each holds its half of its gap, and each trunk its stub. A wire round a column has its lane
  // already, so its ports hold the legs it draws to that lane and a join beyond, within which another wire at that
  // height would read as its continuation; holding the rest of the gap would keep another wire off its own port's
  // height for paper this wire never crosses.
  const ownersOf = (/** @type {string} */ name) => {
    const trunk = trunks.get(name.replace(/^trunk\|/, ""));
    return new Set(trunk ? trunk.plans.map((plan) => plan.relation.id) : [name]);
  };
  const roundLaneOf = new Map(
    plans
      .filter((plan) => plan.same && plan.between)
      .map((plan) => [plan.relation.id, plan.roundLane]),
  );
  const holdPorts = () => {
    held.length = 0;
    for (const [key, entries] of ports) {
      const [id, side] = key.split("|");
      if (side !== "left" && side !== "right") continue;
      const at = /** @type {number} */ (columnAt.get(id)) - (side === "left" ? 1 : 0);
      const gap = gapAt(at);
      const middle = (gap.left + gap.right) / 2;
      for (const { relation } of entries) {
        const port = portAt(id, side, relation);
        const lane = roundLaneOf.get(relation);
        const reach =
          lane !== undefined
            ? lane + (side === "right" ? ROUTE.join : -ROUTE.join)
            : side === "right"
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
  };
  holdPorts();
  // Every wire takes its track again, out of its own port where that height is clear.
  // The heights a wire leaves and enters at, which its row may take to run straight: a side's port has one, a top or a
  // foot has none (its port stands on the card's edge, which a row there would run along).
  const across = (/** @type {string} */ side) => side === "left" || side === "right";
  const portsOf = (/** @type {any} */ plan) => [
    ...(plan.outTrunk || !across(exitOf(plan))
      ? []
      : [portAt(plan.relation.from, exitOf(plan), plan.relation.id).y]),
    ...(plan.inTrunk || !across(plan.entrySide)
      ? []
      : [portAt(plan.relation.to, plan.entrySide, plan.relation.id).y]),
  ];
  tracks.length = 0;
  assignRows(portsOf);
  // The second pass moves some wires off the heights the ports were ordered by. The ports are ordered again by the
  // heights the wires now run at, and the wires take their tracks once more out of the reordered ports: a port left in
  // the first pass's order sends a wire bound up from below one bound down, and the two cross at the card.
  for (const plan of plans) {
    // A round wire's ports were set to its cards' midpoints; `assignRows` does not change their position, so the
    // midpoint want is kept: the port at each card stays at that card's centre, not at the horizontal run's height.
    if (plan.same) continue;
    const reorder = (/** @type {string} */ key, /** @type {number} */ at) => {
      const entry = (ports.get(key) ?? []).find((one) => one.relation === plan.relation.id);
      if (entry) entry.want = at;
    };
    if (!plan.outTrunk) reorder(`${plan.relation.from}|${exitOf(plan)}`, exitOrder(plan));
    if (!plan.inTrunk) reorder(`${plan.relation.to}|${plan.entrySide}`, entryOrder(plan));
  }
  holdPorts();
  tracks.length = 0;
  assignRows(portsOf);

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
  /**
   * The trunks a wire is a branch of, apart by a space, or null: a wire between two trunks is a branch of both, and the
   * measure reads it with either as one line (`kin`), so a branch that leaves one fan and enters another is not read
   * as a third wire continuing it.
   */
  const branchOf = (/** @type {any} */ plan) =>
    [
      ...(plan.outTrunk ? [`trunk|out|${plan.outTrunk.id}`] : []),
      ...(plan.inTrunk ? [`trunk|in|${plan.inTrunk.id}`] : []),
    ].join(" ") || null;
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
    const sourceSide = exitOf(plan);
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
    const branchName = branchOf(plan);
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
    // A wire that can reach its target in one turn takes it: across at the height of its own port, then down into the
    // port it enters. Two stretches cross far less than four, and every stretch a wire does not draw is a stretch no
    // other wire can cross.
    const blockedAcross = (
      /** @type {number} */ y,
      /** @type {number} */ x1,
      /** @type {number} */ x2,
    ) =>
      [...boxes].some(
        ([other, box]) =>
          other !== relation.from &&
          other !== relation.to &&
          box.y < y - 0.5 &&
          box.y + box.height > y + 0.5 &&
          box.x < Math.max(x1, x2) - 0.5 &&
          box.x + box.width > Math.min(x1, x2) + 0.5,
      );
    // A wire leaves a card square to the side it leaves by and enters square to the side it enters by: a first or a
    // last stretch that runs along the side it stands on reads as the card's own edge, not as a relation. A straight
    // wire or a wire of one turn is drawn only where both its ends are square and no card stands in its way.
    const leaves = (
      /** @type {string} */ side,
      /** @type {number[]} */ at,
      /** @type {number[]} */ next,
    ) =>
      side === "right"
        ? next[0] > at[0] + 0.5 && Math.abs(next[1] - at[1]) < 0.5
        : side === "left"
          ? next[0] < at[0] - 0.5 && Math.abs(next[1] - at[1]) < 0.5
          : side === "bottom"
            ? next[1] > at[1] + 0.5 && Math.abs(next[0] - at[0]) < 0.5
            : next[1] < at[1] - 0.5 && Math.abs(next[0] - at[0]) < 0.5;
    const square = (/** @type {number[][]} */ route) =>
      (plan.outTrunk || leaves(sourceSide, route[0], route[1])) &&
      (plan.inTrunk || leaves(plan.entrySide, route[route.length - 1], route[route.length - 2]));
    const clear = (/** @type {number[]} */ p, /** @type {number[]} */ q) =>
      Math.abs(p[0] - q[0]) < 0.5
        ? !blockedBetween(p[0], p[1], q[1])
        : !blockedAcross(p[1], p[0], q[0]);
    /** @type {number[][][]} */
    const direct = [
      [start, end],
      ...(oneTurn
        ? [
            [start, [end[0], start[1]], end],
            [start, [start[0], end[1]], end],
          ]
        : []),
    ];
    const taken = direct.find(
      (route) =>
        square(route) && route.every((point, at) => at === 0 || clear(route[at - 1], point)),
    );
    // How many lines already drawn a route would cross: an upright stretch crosses a stretch across where the one's
    // height falls strictly inside the other's span and the other's x strictly inside the one's.
    const meets = (/** @type {number[][]} */ route) => {
      let count = 0;
      for (let k = 1; k < route.length; k += 1) {
        const [p, q] = [route[k - 1], route[k]];
        const upright = Math.abs(p[0] - q[0]) < 0.5;
        for (const drawn of paths)
          for (let m = 1; m < drawn.points.length; m += 1) {
            const [r, t] = [drawn.points[m - 1], drawn.points[m]];
            if (upright === Math.abs(r[0] - t[0]) < 0.5) continue;
            const [v1, v2, h1, h2] = upright ? [p, q, r, t] : [r, t, p, q];
            const [x, y] = [v1[0], h1[1]];
            if (
              y > Math.min(v1[1], v2[1]) + 0.5 &&
              y < Math.max(v1[1], v2[1]) - 0.5 &&
              x > Math.min(h1[0], h2[0]) + 0.5 &&
              x < Math.max(h1[0], h2[0]) - 0.5
            )
              count += 1;
          }
      }
      return count;
    };
    // A wire between two sides that face each other across one or more gaps needs no row of its own: it runs across at
    // its port's height, turns once in a gap between the cards and runs across into the other port. Of the gaps it
    // could turn in, it takes the one whose route crosses fewest lines already drawn. Sending such a wire by a row
    // instead lets the row fall above or below both its ends, and the wire climbs past both and comes back.
    const oneLane = () => {
      const facing = forward
        ? sourceSide === "right" && plan.entrySide === "left" && end[0] > start[0] + 0.5
        : sourceSide === "left" && plan.entrySide === "right" && end[0] < start[0] - 0.5;
      if (!facing || plan.outTrunk || plan.inTrunk) return null;
      const [first, last] = forward ? [ca, cb - 1] : [cb, ca - 1];
      /** @type {Array<{ at: number, meets: number }>} */
      const open = [];
      for (let at = Math.max(0, first); at <= Math.min(lastGap, last); at += 1) {
        const gap = gapAt(at);
        const x = (gap.left + gap.right) / 2;
        const route = [start, [x, start[1]], [x, end[1]], end];
        if (route.every((point, k) => k === 0 || clear(route[k - 1], point)))
          open.push({ at, meets: meets(route) });
      }
      if (!open.length) return null;
      const best = open.reduce((one, other) => (other.meets < one.meets ? other : one));
      const lane = laneIn(
        best.at,
        start[1],
        end[1],
        !forward,
        new Set([relation.from, relation.to]),
        true,
        [
          { y: start[1], from: start[0] },
          { y: end[1], from: end[0] },
        ],
        id,
        sidesOf(plan),
      );
      const route = [start, [lane, start[1]], [lane, end[1]], end];
      return route.every((point, k) => k === 0 || clear(route[k - 1], point)) ? route : null;
    };
    /** The wire by its row: across at the row, with a turn at each end whose port is not at that height. */
    const byRow = () => {
      // The wire runs across at its row. An end whose port is not at that height turns to it once, in the gap beside
      // that end: the source's gap where the source's side does not reach the row, the target's where the target's
      // does not. A branch meets its trunk at its row, so only its other end can turn.
      const exempt = new Set([relation.from, relation.to]);
      const sourceGap = Math.max(0, Math.min(lastGap, forward ? ca : ca - 1));
      const targetGap = Math.max(0, Math.min(lastGap, forward ? cb - 1 : cb));
      const row = plan.row;
      // A wire leaving by a foot or a top comes square off it to its row, mirroring one that enters so. Where its row
      // stands on the near side of that edge, or a card stands between, it leaves by the side the flow gives it instead,
      // at that side's middle, rather than run along the edge.
      const outUpright = sourceSide === "top" || sourceSide === "bottom";
      const exitsByEnd =
        outUpright &&
        (sourceSide === "bottom" ? row > start[1] + 0.5 : row < start[1] - 0.5) &&
        !blockedBetween(start[0], start[1], row);
      const first =
        outUpright && !exitsByEnd
          ? (({ x, y }) => [x, y])(portAt(relation.from, forward ? "right" : "left", id))
          : start;
      /** @type {number[][]} */
      const run = [first];
      if (exitsByEnd) run.push([start[0], row]);
      else if (Math.abs(first[1] - row) > 0.5) {
        const far = forward ? gapAt(sourceGap).right : gapAt(sourceGap).left;
        // A branch into a trunk in this gap turns between its source and the trunk.
        const into = plan.inTrunk && sourceGap === targetGap ? plan.inTrunk.x : null;
        const lane = laneIn(
          sourceGap,
          first[1],
          row,
          !forward,
          exempt,
          true,
          [
            { y: first[1], from: first[0] },
            { y: row, from: into ?? far },
          ],
          id,
          sidesOf(plan),
          into === null ? null : { low: -Infinity, high: into - SEP },
        );
        run.push([lane, first[1]], [lane, row]);
      }
      // A wire entering by the top or the foot comes down to the card: it runs across at its row and turns once, at
      // the port's own x, into the side. Where the row stands on the far side of the card the turn would cross the card
      // itself, and the wire enters by the side the flow gives it instead.
      const down = plan.entrySide === "top" || plan.entrySide === "bottom";
      const entersByEnd =
        down &&
        (plan.entrySide === "top" ? row < end[1] - 0.5 : row > end[1] + 0.5) &&
        !blockedBetween(end[0], row, end[1]);
      const last =
        down && !entersByEnd
          ? (({ x, y }) => [x, y])(portAt(relation.to, forward ? "left" : "right", id))
          : end;
      if (entersByEnd) run.push([end[0], row]);
      else if (Math.abs(last[1] - row) > 0.5) {
        // A branch out of a trunk in this gap turns between the trunk and its target.
        const from = plan.outTrunk && sourceGap === targetGap ? plan.outTrunk.x : null;
        const lane = laneIn(
          targetGap,
          row,
          last[1],
          forward,
          exempt,
          true,
          [
            { y: row, from: run[run.length - 1][0] },
            { y: last[1], from: last[0] },
          ],
          id,
          sidesOf(plan),
          from === null ? null : { low: from + SEP, high: Infinity },
        );
        run.push([lane, row], [lane, last[1]]);
      }
      run.push(last);
      return run.filter(
        (point, index) =>
          index === 0 ||
          Math.abs(point[0] - run[index - 1][0]) > 0.5 ||
          Math.abs(point[1] - run[index - 1][1]) > 0.5,
      );
    };
    // Lanes are taken as routes are found, so trying one route and keeping another puts the lanes back between.
    const lanesNow = () => new Map([...gaps].map(([at, gap]) => [at, gap.lanes.length]));
    const restore = (/** @type {Map<number, number>} */ marks) => {
      for (const [at, gap] of gaps) gap.lanes.length = marks.get(at) ?? 0;
    };
    // What a route costs the sheet, in the weights the house declares: each crossing, a run past both its ends (the
    // wire climbs beyond its target and comes back, a route fault), and each turn.
    const costOf = (/** @type {number[][]} */ route) => {
      let length = 0;
      for (let k = 1; k < route.length; k += 1)
        length += Math.abs(route[k][0] - route[k - 1][0]) + Math.abs(route[k][1] - route[k - 1][1]);
      const span =
        Math.abs(route[route.length - 1][0] - route[0][0]) +
        Math.abs(route[route.length - 1][1] - route[0][1]);
      if (!route.every((point, k) => k === 0 || clear(route[k - 1], point))) return Infinity;
      return (
        meets(route) * HOUSE.rank.crossing +
        (length > span + 1 ? HOUSE.rank.route : 0) +
        (route.length - 2) * HOUSE.rank.bend
      );
    };
    if (taken) {
      points = taken;
    } else {
      const before = lanesNow();
      const zed = oneLane();
      const zedLanes = [...gaps].flatMap(([at, gap]) =>
        gap.lanes.slice(before.get(at) ?? 0).map((lane) => ({ at, lane })),
      );
      restore(before);
      const row = byRow();
      if (zed && costOf(zed) <= costOf(row)) {
        restore(before);
        for (const { at, lane } of zedLanes) gapAt(at).lanes.push(lane);
        points = zed;
      } else points = row;
    }
    // A relation is one line from the card it leaves to the card it enters. Where several relations leave or enter by
    // one port, each carries its own run to that port, and the runs they have in common lie exactly on one another: the
    // reader sees one bus, follows any relation of it from end to end, and no line ends on another line.
    if (plan.outTrunk) {
      const port = portAt(relation.from, "right", `trunk|out|${relation.from}`);
      points = [[port.x, port.y], [plan.outTrunk.x, port.y], ...points];
    }
    if (plan.inTrunk) {
      const port = portAt(relation.to, "left", `trunk|in|${relation.to}`);
      points = [...points, [plan.inTrunk.x, port.y], [port.x, port.y]];
    }
    const head = /** @type {number[]} */ (points[points.length - 1]);
    paths.push(
      branchName
        ? { relations: [relation], points, branch: branchName }
        : { relations: [relation], points },
    );
    arrows.push({
      relations: [relation],
      x: head[0],
      y: head[1],
      direction: arrowTo(points[points.length - 2], head),
    });
    wires.push({ plan, points });
  };
  // A wire takes its lane where no wire already holds one, so the wires of one gap nest only if the lowest-running
  // wire draws first and each higher one takes a lane nearer the card it leaves: the wire whose run stands above the
  // others then turns outside them all, and no two cross. The row orders this drawing the way a channel is laid out,
  // the nets of the lowest terminal first.
  for (const plan of [...plans].sort((one, other) => other.row - one.row)) drawWire(plan);
  if (settle)
    settleOrders(
      paths,
      boxes,
      [...gaps.values()].map(({ left, right }) => ({ left, right })),
      SEP,
    );
  for (const [index, { points }] of paths.entries()) {
    const head = points[points.length - 1];
    arrows[index] = {
      ...arrows[index],
      x: head[0],
      y: head[1],
      direction: arrowTo(points[points.length - 2], head),
    };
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
        !(
          one.trunk !== undefined &&
          (branchOf(planOf.get(relation.id)) ?? "").split(" ").includes(one.trunk)
        ) &&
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
        // A sheet's ring stands on its wire only, its centre on the line: a ring beside a wire would mark no line.
        if (!sized.ring)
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
            // A ring is a mark on its line, not a word in it: its centre stands on the run, and the ring itself may
            // reach past the run's ends, where a short run has no room for it between them. A label of words keeps
            // clear of the ends, where the wire meets a card or turns.
            if (
              side === 0 &&
              !sized.ring &&
              run.across &&
              (box.x < Math.min(run.ax, run.bx) + ROUTE.label ||
                box.x + box.width > Math.max(run.ax, run.bx) - ROUTE.label)
            )
              continue;
            if (
              side === 0 &&
              !sized.ring &&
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
      // A sheet's relation is its ring alone, drawn by the page over the label's box (figure.mjs).
      ...(sized.ring ? { ring: sized.ring } : {}),
      ...(branch === null ? {} : { branch }),
    });
    return true;
  };
  for (const { plan, points } of wires) if (!placeLabel(plan, points)) return null;
  return { cards: boxes, paths, arrows, labels, boundary, arrow: wire.arrow, unplaced, sides };
}

/**
 * The ports of each card side and the lanes of each gap, exchanged between the wires that share them wherever the
 * exchange leaves the sheet cheaper. Every wire is drawn first; then two wires that leave or enter one side trade their
 * ports, and two wires that turn upright in one gap trade their lanes, if the drawing's cost falls — counted by
 * arithmetic on the drawn stretches, in the house's weights: each crossing, and each fault a reader cannot undo (two
 * runs closer than a wire's room, a run along a card's edge, a run that turns back on itself). An exchange keeps
 * every stretch's span and moves only its height or its x, and one that would carry a stretch onto a card, or leave a
 * card other than square to its side, is not made. The rounds stop when a round exchanges nothing.
 * @param {Array<{ relations: Array<{ from: string, to: string }>, points: number[][] }>} paths
 * @param {Map<string, { x: number, y: number, width: number, height: number }>} boxes
 * @param {Array<{ left: number, right: number }>} gaps
 * @param {number} apart a wire's room: two parallel runs nearer than it read as one
 */
function settleOrders(paths, boxes, gaps, apart) {
  const near = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a - b) < 0.5;
  const upright = (/** @type {number[][]} */ [p, q]) => near(p[0], q[0]);
  const stretchesOf = (/** @type {number[][]} */ points) =>
    points.slice(1).map((point, at) => [points[at], point]);
  const crosses = (/** @type {number[][]} */ s, /** @type {number[][]} */ t) => {
    if (upright(s) === upright(t)) return false;
    const [v, h] = upright(s) ? [s, t] : [t, s];
    const [x, y] = [v[0][0], h[0][1]];
    return (
      y > Math.min(v[0][1], v[1][1]) + 0.5 &&
      y < Math.max(v[0][1], v[1][1]) - 0.5 &&
      x > Math.min(h[0][0], h[1][0]) + 0.5 &&
      x < Math.max(h[0][0], h[1][0]) - 0.5
    );
  };
  /** The span two parallel stretches share along their run, and how far apart they stand across it. */
  const beside = (/** @type {number[][]} */ s, /** @type {number[][]} */ t) => {
    const fixed = upright(s) ? 0 : 1;
    const along = 1 - fixed;
    const low = Math.max(Math.min(s[0][along], s[1][along]), Math.min(t[0][along], t[1][along]));
    const high = Math.min(Math.max(s[0][along], s[1][along]), Math.max(t[0][along], t[1][along]));
    return { shared: high - low, apart: Math.abs(s[0][fixed] - t[0][fixed]) };
  };
  /** Whether an end of `s` stands on `t` short of `t`'s own ends: a wire that stops on another reads as joined to it. */
  const meetsAt = (/** @type {number[][]} */ s, /** @type {number[][]} */ t) =>
    s.some((end) =>
      upright(t)
        ? near(end[0], t[0][0]) &&
          end[1] > Math.min(t[0][1], t[1][1]) - 0.5 &&
          end[1] < Math.max(t[0][1], t[1][1]) + 0.5
        : near(end[1], t[0][1]) &&
          end[0] > Math.min(t[0][0], t[1][0]) - 0.5 &&
          end[0] < Math.max(t[0][0], t[1][0]) + 0.5,
    );
  const cards = [...boxes.values()];
  const onCard = (/** @type {number[][]} */ [p, q]) =>
    cards.some(
      (box) =>
        Math.max(p[0], q[0]) > box.x + 0.5 &&
        Math.min(p[0], q[0]) < box.x + box.width - 0.5 &&
        Math.max(p[1], q[1]) > box.y + 0.5 &&
        Math.min(p[1], q[1]) < box.y + box.height - 0.5,
    );
  const alongCard = (/** @type {number[][]} */ s) =>
    cards.some((box) => {
      const edges = upright(s)
        ? [
            [
              [box.x, box.y],
              [box.x, box.y + box.height],
            ],
            [
              [box.x + box.width, box.y],
              [box.x + box.width, box.y + box.height],
            ],
          ]
        : [
            [
              [box.x, box.y],
              [box.x + box.width, box.y],
            ],
            [
              [box.x, box.y + box.height],
              [box.x + box.width, box.y + box.height],
            ],
          ];
      return edges.some((edge) => {
        const { shared, apart: off } = beside(s, edge);
        return shared > ROUTE.outline && off < ROUTE.outline;
      });
    });
  /** The side of `box` a point stands on, or null. */
  const sideOf = (box, /** @type {number[]} */ [x, y]) => {
    const inY = y > box.y - 0.5 && y < box.y + box.height + 0.5;
    const inX = x > box.x - 0.5 && x < box.x + box.width + 0.5;
    if (near(x, box.x) && inY) return "left";
    if (near(x, box.x + box.width) && inY) return "right";
    if (near(y, box.y) && inX) return "top";
    if (near(y, box.y + box.height) && inX) return "bottom";
    return null;
  };
  /** Whether the stretch from `at`, standing on `side`, to `next` leaves the side square and outward. */
  const leaves = (
    /** @type {string} */ side,
    /** @type {number[]} */ at,
    /** @type {number[]} */ next,
  ) =>
    side === "right"
      ? next[0] > at[0] + 0.5 && near(next[1], at[1])
      : side === "left"
        ? next[0] < at[0] - 0.5 && near(next[1], at[1])
        : side === "bottom"
          ? next[1] > at[1] + 0.5 && near(next[0], at[0])
          : next[1] < at[1] - 0.5 && near(next[0], at[0]);
  const ends = paths.map(({ relations, points }) => {
    const [from, to] = [boxes.get(relations[0].from), boxes.get(relations[0].to)];
    return {
      from: relations[0].from,
      to: relations[0].to,
      out: from ? sideOf(from, points[0]) : null,
      in: to ? sideOf(to, points[points.length - 1]) : null,
    };
  });
  const square = (/** @type {number} */ index) => {
    const { points } = paths[index];
    const { out, in: into } = ends[index];
    return (
      (!out || leaves(out, points[0], points[1])) &&
      (!into || leaves(into, points[points.length - 1], points[points.length - 2]))
    );
  };
  /** The drawing's cost in the house's weights: crossings, and the faults a reader cannot undo; where `touched` names
   *  wires, only what those wires take part in, which is all an exchange between them can change. */
  const cost = (/** @type {number[] | null} */ touched = null) => {
    const counts = (/** @type {number} */ index) => !touched || touched.includes(index);
    const all = paths.flatMap(({ points }, index) =>
      stretchesOf(points)
        .filter(([p, q]) => !near(p[0], q[0]) || !near(p[1], q[1]))
        .map((stretch) => ({ index, stretch })),
    );
    let crossings = 0;
    let faults = 0;
    for (let i = 0; i < all.length; i += 1)
      for (let j = i + 1; j < all.length; j += 1) {
        if (all[i].index === all[j].index) continue;
        if (!counts(all[i].index) && !counts(all[j].index)) continue;
        const [s, t] = [all[i].stretch, all[j].stretch];
        if (crosses(s, t)) crossings += 1;
        else if (upright(s) === upright(t)) {
          const { shared, apart: off } = beside(s, t);
          // Two runs on one line that overlap, or end within a join of each other, read as one wire; two beside
          // each other nearer than a wire's room read as one line.
          if (off < 0.5 ? shared > -ROUTE.join : shared > 0.5 && off < apart - 0.5) faults += 1;
        } else if (meetsAt(s, t) || meetsAt(t, s)) faults += 1;
      }
    for (const { index, stretch } of all) if (counts(index) && alongCard(stretch)) faults += 1;
    paths.forEach(({ points }, index) => {
      if (counts(index) && turnsBack(points)) faults += 1;
    });
    return crossings * HOUSE.rank.crossing + faults * HOUSE.rank.route;
  };
  const legal = (/** @type {number[]} */ touched) =>
    touched.every(
      (index) => square(index) && stretchesOf(paths[index].points).every((s) => !onCard(s)),
    );
  /**
   * The places two wires may trade: the ports of one card side, where a port is the end of a wire with the stretch that
   * leaves it; and the lanes of one gap, where a lane is an inner upright stretch.
   * @type {Array<{ kind: "port" | "lane", group: string, index: number, at: number }>}
   */
  const places = [];
  paths.forEach(({ points }, index) => {
    const { from, to, out, in: into } = ends[index];
    if (points.length >= 3) {
      if (out) places.push({ kind: "port", group: `${from}|${out}`, index, at: 0 });
      if (into) places.push({ kind: "port", group: `${to}|${into}`, index, at: points.length - 1 });
    }
    for (let at = 1; at + 2 < points.length; at += 1) {
      const stretch = [points[at], points[at + 1]];
      if (!upright(stretch)) continue;
      const gap = gaps.findIndex(
        ({ left, right }) => points[at][0] > left - 0.5 && points[at][0] < right + 0.5,
      );
      if (gap >= 0) places.push({ kind: "lane", group: `gap|${gap}`, index, at });
    }
  });
  /** Moves one place of a wire to `value`: a port along its side, a lane across its gap. */
  const put = (
    /** @type {{ kind: string, group: string, index: number, at: number }} */ place,
    value,
  ) => {
    const { points } = paths[place.index];
    const side = place.kind === "port" ? place.group.split("|").pop() : "lane";
    // A port on a left or right side moves in height, with the turn its stretch makes; one on a top or foot, and a
    // lane, move across.
    const axis = side === "left" || side === "right" ? 1 : 0;
    const pair =
      place.kind === "lane"
        ? [place.at, place.at + 1]
        : place.at === 0
          ? [0, 1]
          : [points.length - 1, points.length - 2];
    for (const at of pair) points[at] = axis ? [points[at][0], value] : [value, points[at][1]];
  };
  const valueOf = (
    /** @type {{ kind: string, group: string, index: number, at: number }} */ place,
  ) => {
    const point = paths[place.index].points[place.at];
    const side = place.kind === "port" ? place.group.split("|").pop() : "lane";
    return side === "left" || side === "right" ? point[1] : point[0];
  };
  for (let round = 0; round < 6; round += 1) {
    let traded = false;
    for (let i = 0; i < places.length; i += 1)
      for (let j = i + 1; j < places.length; j += 1) {
        const [one, other] = [places[i], places[j]];
        if (one.group !== other.group || one.index === other.index) continue;
        const saved = [one.index, other.index].map((index) =>
          paths[index].points.map((point) => [...point]),
        );
        const touched = [one.index, other.index];
        const before = cost(touched);
        const [a, b] = [valueOf(one), valueOf(other)];
        put(one, b);
        put(other, a);
        const next = legal(touched) ? cost(touched) : Infinity;
        if (next < before - 1e-9) {
          traded = true;
        } else {
          // Put back in place: the labels read the same arrays the paths hold.
          paths[one.index].points.splice(0, Infinity, ...saved[0]);
          paths[other.index].points.splice(0, Infinity, ...saved[1]);
        }
      }
    if (!traded) break;
  }
}
