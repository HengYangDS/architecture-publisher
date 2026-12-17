/**
 * Where a wire meets a card (wire-columns.mjs): the share of a side each of its wires takes, and the order the wires
 * of one side stand in.
 */
import { ROUTE } from "../../../layout/measure.mjs";

/**
 * The ports of every card side: which wires want a side, and where on it each one stands.
 * @param {any} sheet
 */
export const portsOf = ({ boxOf, held }) => {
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
  return { portAt, ports, want };
};

/**
 * Seats every wire at its ports in the order that keeps the wires of one side from crossing at the card, then has
 * each wire take its track again from the port it now leaves and enters by.
 * @param {any} sheet
 */
export const seatPorts = ({
  assignRows,
  columnAt,
  exitOf,
  gapAt,
  held,
  midOf,
  plans,
  portAt,
  ports,
  tracks,
  trunks,
  want,
}) => {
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
};
