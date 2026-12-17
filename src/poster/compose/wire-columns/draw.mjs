/**
 * The path of each wire (wire-columns.mjs), drawn from its plan: out of its port, up or down a lane, across on its
 * track, and into its target's port. The lowest-running wire of a gap draws first, so that the wires of one gap nest.
 */
import { HOUSE } from "../../../house.mjs";
import { settleOrders } from "./exchange.mjs";

/**
 * Draws every wire into `paths`, exchanges ports and lanes where that leaves the sheet cheaper, and sets the arrows.
 * @param {any} sheet
 */
export const drawWires = ({
  SEP,
  boxes,
  columns,
  exitOf,
  gapAt,
  gaps,
  laneIn,
  lastGap,
  oneTurn,
  paths,
  plans,
  portAt,
  settle,
  sidesOf,
}) => {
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
  return { arrows, branchOf, wires };
};
