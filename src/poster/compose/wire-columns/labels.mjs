/**
 * The labels of a column figure's wires (wire-columns.mjs): each beside its own wire, clear of every card and wire.
 */
import { ROUTE, straddlesFrame } from "../../../layout/measure.mjs";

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
 * The label of every relation beside its drawn wire, or null where one finds no room.
 * @param {any} sheet
 */
export const labelsOf = ({
  boundary,
  boxes,
  branchOf,
  cards,
  field,
  labelOf,
  paths,
  plans,
  widest,
  wire,
  wires,
}) => {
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
  return { labels, unplaced };
};
