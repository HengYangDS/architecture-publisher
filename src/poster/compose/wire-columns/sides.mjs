/**
 * The side of its source a wire leaves by and the side of its target it enters by (wire-columns.mjs): a side carries
 * only the wires it has room for, the wires of one fan choose together, and a top or a foot is used only through a
 * clear corridor.
 */
import { ROUTE } from "../../../layout/measure.mjs";

/**
 * Chooses each wire's pair of sides and writes it on the wire's plan; returns the pair of every relation.
 * @param {any} sheet
 */
export const takeSides = ({ boxOf, boxes, forced, plans }) => {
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
    // `pair` is the pair the wire took, and `pinnable` whether a held pair would move it: a trunk's branch keeps the
    // side its trunk stands at (`holdSides`).
    sides.push({
      id: plan.relation.id,
      chosen: at < 0 ? 0 : at,
      picks,
      pair: [plan.exitSide, plan.entrySide],
      pinnable: !plan.outTrunk && !plan.inTrunk,
    });
  }
  return sides;
};
