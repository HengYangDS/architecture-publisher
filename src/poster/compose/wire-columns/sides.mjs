/**
 * The side of its source a wire leaves by and the side of its target it enters by (wire-columns.mjs): at each end the
 * side that takes the fewest turns to the wire's row, a top or a foot only through a clear corridor, and no side with
 * more wires than it has room for.
 */
import { ROUTE } from "../../../layout/measure.mjs";

/**
 * The wires a card's side has room for: one at each of its parts, less one. The wires of one side run out of it toward
 * their rows, and two of them nearer than a wire's room read as one line, so the share must keep that room. A 90px side
 * carries two wires; a 288px edge five or more.
 * @param {{ width: number, height: number }} box
 * @param {string} side
 */
export const roomOf = (box, side) => {
  const length = side === "left" || side === "right" ? box.height : box.width;
  return Math.max(1, Math.floor(length / ROUTE.parallel) - 1);
};

/**
 * Chooses each wire's pair of sides and writes it on the wire's plan; returns the pair of every relation.
 * @param {any} sheet
 */
export const takeSides = ({ boxOf, boxes, forced, plans }) => {
  const capacity = (/** @type {string} */ key) => {
    const [id, side] = key.split("|");
    return roomOf(boxOf(id), side);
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
  /**
   * The turns a wire makes at one end by a side: one by a top or a foot, which faces its row; by the side that faces
   * the other card, none where the row is level with the card, and two where the row lies beyond it, since the wire
   * then steps to its row in a gap.
   */
  const turnsAt = (
    /** @type {any} */ plan,
    /** @type {"out" | "in"} */ end,
    /** @type {string} */ side,
  ) => {
    if (side === "top" || side === "bottom") return 1;
    const box = end === "out" ? plan.a : plan.b;
    return plan.row < box.y + 0.5 || plan.row > box.y + box.height - 0.5 ? 2 : 0;
  };
  /**
   * The side pairs a wire may take, each with the turns its route needs, counted end by end (`turnsAt`): the sides
   * that face the other card, a top or a foot that faces its row in place of one of them, and both. The composer
   * exchanges these pairs on the drawn figure (`sides`, below).
   * @param {any} plan
   * @returns {Array<{ out: string, in: string, turns: number }>}
   */
  const pairsOf = (plan) => {
    const out = acrossSide(plan, "out");
    const into = acrossSide(plan, "in");
    const vent = verticalSide(plan, "out");
    const ventIn = verticalSide(plan, "in");
    return [
      [out, into],
      ...(vent ? [[vent, into]] : []),
      ...(ventIn ? [[out, ventIn]] : []),
      ...(vent && ventIn ? [[vent, ventIn]] : []),
    ].map(([from, to]) => ({
      out: from,
      in: to,
      turns: turnsAt(plan, "out", from) + turnsAt(plan, "in", to),
    }));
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
  // Each end of a wire takes the side that turns least on the way to its row (`turnsAt`): the top or the foot that
  // faces the row wherever the row lies beyond the card, and the side that faces the other card where the row is level
  // with the card or a card shuts the way to it. A wire that left a top for a row over its target and then entered by
  // the target's side stepped down in the gap beside it, three turns where its foot takes two; every wire of three
  // turns on the ten sheets of 2026-12-16 was drawn so. A top or a foot that already carries the wires it has room for
  // sends the next one to the side across.
  const sideAt = (/** @type {any} */ plan, /** @type {"out" | "in"} */ end) => {
    const id = end === "out" ? plan.relation.from : plan.relation.to;
    const vent = verticalSide(plan, end);
    const roomy = vent && (load.get(`${id}|${vent}`) ?? 0) < capacity(`${id}|${vent}`);
    const side = roomy ? vent : acrossSide(plan, end);
    add(`${id}|${side}`, 1);
    return side;
  };
  for (const plan of plans) {
    if (plan.same) continue;
    plan.exitSide = sideAt(plan, "out");
    plan.entrySide = sideAt(plan, "in");
  }
  // A composer that prices one exchange (`columns.mjs`) holds a wire to a side pair its own figure chose elsewhere.
  // The pin stands after this pass has chosen, and the counts follow it, so a side the pin joins may stand over its
  // room and one it leaves under it; the rank of the figure the pin draws is what says whether the exchange is
  // cheaper. Every other wire keeps the sides this pass chose.
  const holdSides = () => {
    if (!forced) return;
    for (const plan of plans) {
      const pin = forced[plan.relation.id];
      if (!pin || plan.same) continue;
      const [out, into] = pin;
      // A pin is held only where this grouping still offers the pair: a pair chosen under another grouping or limit
      // may not stand here, and the wire keeps the sides this pass chose.
      if (!pairsOf(plan).some((pick) => pick.out === out && pick.in === into)) continue;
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
  // it makes others cross are cheaper (`heldSearch`, columns.mjs).
  const sides = [];
  for (const plan of plans) {
    if (plan.same) continue;
    const picks = pairsOf(plan);
    const at = picks.findIndex((pick) => pick.out === plan.exitSide && pick.in === plan.entrySide);
    // `pair` is the pair the wire took.
    sides.push({
      id: plan.relation.id,
      chosen: at < 0 ? 0 : at,
      picks,
      pair: [plan.exitSide, plan.entrySide],
    });
  }
  return sides;
};
