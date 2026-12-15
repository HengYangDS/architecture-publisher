/**
 * The tracks and lanes of a column figure's wires (wire-columns.mjs).
 *
 * A wire runs across on a track and upright in a lane of a gap. This step keeps both: the tracks of the sheet, the
 * runs across drawn so far, and the lanes each gap has given out. It lays the wires that go round a column and the
 * trunks of the fans first, since every later wire steps past them. The steps after it read and write what it keeps.
 */
import { ROUTE } from "../../../layout/measure.mjs";

/**
 * The keepers of tracks and lanes, with the round wires and the trunks already laid in them.
 * @param {any} sheet
 */
export const lanesOf = ({
  PAD,
  SEP,
  boxOf,
  boxes,
  columnAt,
  columns,
  field,
  lastGap,
  plans,
  widths,
}) => {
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
  return {
    clearBands,
    exitOf,
    gapAt,
    gaps,
    held,
    laneIn,
    paths,
    sidesOf,
    trackFor,
    tracks,
    trunks,
  };
};
