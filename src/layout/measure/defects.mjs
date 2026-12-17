/**
 * The route defects of a drawn view (measure.mjs): the faults of a wire's own run a reader cannot undo, each counted
 * from the stretches as drawn.
 */
import { insideLength, kin, overlaps, owner, stretchesCross } from "./stretches.mjs";

/** The room two wires keep: closer, two parallel wires read as one, and a wire reads as the edge of a card it runs along. */
const ROOM = 24;

/**
 * The spacing below which wiring misreads although no two wires cross: two
 * parallel wires closer than `parallel` read as one, and so do two closer than
 * `alongside` for longer than `run` or that hook past each other; a wire that
 * stops less than `join` short of another in line with it reads as continuing
 * it, and so does a run that stops less than `jump` short of another's where a
 * third relation's wire crosses the line between them, as one line jumping
 * that wire; one that turns less than `join` beside a card it does not connect
 * reads as leaving that card; two arrowheads closer than two heads read as
 * one, and a relation label closer than `label` to another relation's wire
 * reads as that wire's label. Layout spacing keeps them, so the measure only
 * finds what the spacing could not.
 */
export const ROUTE = Object.freeze({
  parallel: ROOM,
  alongside: 40,
  run: 96,
  join: 48,
  jump: 400,
  label: 16,
  heads: 2,
  /** A wire nearer a card's outline than this reads as that card's edge: a card's edge keeps from a wire the room
   *  another wire does. */
  outline: ROOM,
  /** A run along a card's edge reads as that edge once it runs along it for more than this. */
  along: 12,
  /** A relation label further than this from its own wire names nothing. */
  reach: 24,
});

/**
 * Two wires of which one runs at a slant run the same way when the sine of the angle between them is at most this:
 * about 3°, within which the gap between two wires that run alongside changes by less than 5 px in 96.
 */
const SAME_WAY = 0.05;

/**
 * Two overlapping spans that each start inside the other: wires that hook
 * past each other, as opposed to one running inside the other's length.
 */
const staggered = ([a1, a2, b1, b2]) =>
  (a1 < b1 - 0.5 && b1 < a2 - 0.5 && a2 < b2 - 0.5) ||
  (b1 < a1 - 0.5 && a1 < b2 - 0.5 && b2 < a2 - 0.5);

/**
 * Route defects of one layout: wires a reader takes for one, a wire that seems
 * to continue another or to leave a card it does not connect, arrowheads that
 * run together and labels set against another relation's wire. A layout is
 * chosen without them as it is without crossings.
 * @param {{ cards: Map<string, { x: number, y: number, width: number, height: number }>,
 *   paths: Array<{ relations: Array<{ id: string, from?: string, to?: string }>, points: number[][],
 *     trunk?: string, branch?: string }>,
 *   labels: Array<{ relations: Array<{ id: string }>, x: number, y: number, width: number, height: number,
 *     branch?: string }>,
 *   arrows?: Array<{ relations: Array<{ id: string }>, x: number, y: number }>,
 *   arrow?: number }} geometry `arrow` is the length of one arrowhead
 * @param {ReturnType<typeof import("./stretches.mjs").segmentsOf>} segments
 * @param {number} [limit] the most defects to find: the measure stops there
 * @param {boolean} [evenSides] where each card side shares its length evenly among its wires, as a drawing sheet's
 *   does: two ports of one side are then not read against the room two wires keep alongside
 * @returns {Array<{ kind: string, relations: string, at: number[], apart?: number[] }>}
 *   `kind` names the defect, a measure that ranks candidate layouts and no
 *   refusal's code; `at` is a point of the layout where the defect lies, and
 *   `apart` how far a label stands from the other wire across and down
 */
export function routeDefects(geometry, segments, limit = Infinity, evenSides = false) {
  const found = [];
  /** Adds a defect, and says whether as many are found as were asked for. */
  const add = (defect) => found.push(defect) >= limit;
  // Two relations from one card or into one card read as its fan when in line.
  const fan = (s, u) =>
    s.relations.some((p) =>
      u.relations.some((q) => (p.to && p.to === q.to) || (p.from && p.from === q.from)),
    );
  // The side of a card a stretch stands on: the stretch ends at that edge of the card, within its length.
  const standsOn = (s, card) => {
    if (!card) return null;
    const [at, low, high, from, to] = s.vertical
      ? [s.x1, card.x, card.x + card.width, card.y, card.y + card.height]
      : [s.y1, card.y, card.y + card.height, card.x, card.x + card.width];
    if (at < low - 0.5 || at > high + 0.5) return null;
    const [start, end] = s.vertical ? [s.y1, s.y2] : [s.x1, s.x2];
    if (Math.abs(end - from) < 0.5) return "before";
    return Math.abs(start - to) < 0.5 ? "after" : null;
  };
  // Two wires that stand on one side of one card are that side's ports. A drawing sheet's side shares its length
  // evenly among its wires (rule 1 of the sheet), so its ports stand nearer than two wires may run elsewhere: 30
  // apart on a 90 px side that carries two. Only the stretches at the card are excused; the same two wires laid
  // alongside anywhere else are read as any two are. A figure whose sides do not share their length so, as the grid
  // of tiers, is read without the excuse (`evenSides`).
  const ports = (s, u) =>
    s.relations.some((p) =>
      u.relations.some((q) =>
        [p.from, p.to].some((id) => {
          if (!id || (id !== q.from && id !== q.to)) return false;
          const side = standsOn(s, geometry.cards.get(id));
          return side !== null && side === standsOn(u, geometry.cards.get(id));
        }),
      ),
    );
  // A third relation's vertical across the line between two horizontals in
  // line, within the gap between them, where the two are no fan: read as one
  // line, they join cards that no relation joins.
  const bridged = (a, b) =>
    a.horizontal &&
    !fan(a, b) &&
    segments.some(
      (c) =>
        !kin(c, a) &&
        !kin(c, b) &&
        c.vertical &&
        c.x1 > Math.min(a.x2, b.x2) &&
        c.x1 < Math.max(a.x1, b.x1) &&
        c.y1 < a.y1 &&
        c.y2 > a.y1,
    );
  // What two segments of different relations that run the same way make of one another, if anything.
  const between = (a, b) => {
    // Across the wires, and along them: positive overlap, negative gap.
    const apart = a.vertical ? Math.abs(a.x1 - b.x1) : Math.abs(a.y1 - b.y1);
    if (evenSides && ports(a, b)) return null;
    const along = a.vertical
      ? Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1)
      : Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1);
    if (apart >= 0.5 && apart < ROUTE.parallel && along > 0.5) return "route_wires_close";
    if (apart < 0.5 && along <= 0.5 && along > -ROUTE.join) return "route_wire_continued";
    if (apart < 0.5 && along > -ROUTE.jump && bridged(a, b)) return "route_wire_jumps";
    if (apart >= 0.5 && apart < ROUTE.alongside && along > ROUTE.run)
      return "route_wires_alongside";
    if (
      apart >= 0.5 &&
      apart < ROUTE.alongside &&
      along > 0.5 &&
      staggered(a.vertical ? [a.y1, a.y2, b.y1, b.y2] : [a.x1, a.x2, b.x1, b.x2])
    )
      return "route_wires_interlock";
    return null;
  };
  // Two wires of which one runs at a slant: the same reading as `between`, along and across the first wire's line,
  // when they run the same way; a third relation's wire across the gap between two in line bridges them.
  const slantedBetween = (a, b) => {
    const length = Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1]);
    if (length < 0.5) return null;
    const [ux, uy] = [(a.b[0] - a.a[0]) / length, (a.b[1] - a.a[1]) / length];
    const [vx, vy] = [b.b[0] - b.a[0], b.b[1] - b.a[1]];
    const other = Math.hypot(vx, vy);
    if (other < 0.5 || Math.abs(ux * vy - uy * vx) / other > SAME_WAY) return null;
    const across = (point) => (point[1] - a.a[1]) * ux - (point[0] - a.a[0]) * uy;
    const at = (point) => (point[0] - a.a[0]) * ux + (point[1] - a.a[1]) * uy;
    const [near, far] = [across(b.a), across(b.b)];
    // Two that cross each other's line cross, and are counted as crossing where they do.
    if (near * far < 0 && Math.abs(near) >= 0.5 && Math.abs(far) >= 0.5) return null;
    const apart = Math.min(Math.abs(near), Math.abs(far));
    const [b1, b2] = [at(b.a), at(b.b)].sort((x, y) => x - y);
    const along = Math.min(length, b2) - Math.max(0, b1);
    if (apart >= 0.5 && apart < ROUTE.parallel && along > 0.5) return "route_wires_close";
    if (apart < 0.5 && along <= 0.5 && along > -ROUTE.join) return "route_wire_continued";
    if (apart < 0.5 && along > -ROUTE.jump) {
      const ends = [a.a, a.b].flatMap((p) => [b.a, b.b].map((q) => [p, q]));
      const [p, q] = ends.sort(
        ([p1, q1], [p2, q2]) =>
          Math.hypot(p1[0] - q1[0], p1[1] - q1[1]) - Math.hypot(p2[0] - q2[0], p2[1] - q2[1]),
      )[0];
      if (
        !fan(a, b) &&
        segments.some((c) => !kin(c, a) && !kin(c, b) && stretchesCross(p, q, c.a, c.b))
      )
        return "route_wire_jumps";
    }
    if (apart >= 0.5 && apart < ROUTE.alongside && along > ROUTE.run)
      return "route_wires_alongside";
    if (apart >= 0.5 && apart < ROUTE.alongside && along > 0.5 && staggered([0, length, b1, b2]))
      return "route_wires_interlock";
    return null;
  };
  for (let i = 0; i < segments.length; i += 1) {
    const a = segments[i];
    for (let j = i + 1; j < segments.length; j += 1) {
      const b = segments[j];
      if (kin(a, b)) continue;
      if (!a.slanted && !b.slanted && a.vertical !== b.vertical) continue;
      const kind = a.slanted || b.slanted ? slantedBetween(a, b) : between(a, b);
      if (
        kind &&
        add({
          kind,
          relations: `${a.owner} ${b.owner}`,
          at: [
            (Math.max(a.x1, b.x1) + Math.min(a.x2, b.x2)) / 2,
            (Math.max(a.y1, b.y1) + Math.min(a.y2, b.y2)) / 2,
          ],
        })
      )
        return found;
    }
  }
  // A turn beside a card's edge, within its span, reads as the wire leaving
  // that card when the wire does not connect it.
  const cards = [...geometry.cards];
  for (const { relations, points } of geometry.paths) {
    const connects = (id) => relations.some(({ from, to }) => from === id || to === id);
    for (const [x, y] of points.slice(1, -1))
      for (const [id, card] of cards) {
        const across =
          x > card.x + 0.5 && x < card.x + card.width - 0.5
            ? Math.max(card.y - y, y - card.y - card.height)
            : y > card.y + 0.5 && y < card.y + card.height - 0.5
              ? Math.max(card.x - x, x - card.x - card.width)
              : Infinity;
        if (
          across > 0 &&
          across < ROUTE.join &&
          !connects(id) &&
          add({ kind: "route_turn_by_card", relations: `${owner(relations)} ${id}`, at: [x, y] })
        )
          return found;
      }
  }
  const arrows = geometry.arrows ?? [];
  for (let i = 0; i < arrows.length; i += 1)
    for (let j = i + 1; j < arrows.length; j += 1) {
      const [p, q] = [arrows[i], arrows[j]];
      if (owner(p.relations) === owner(q.relations)) continue;
      // Relations that end at one port leave one arrowhead: several drawn on it are one mark, not marks that collide.
      if (Math.hypot(p.x - q.x, p.y - q.y) < 0.5) continue;
      if (
        Math.hypot(p.x - q.x, p.y - q.y) < ROUTE.heads * (geometry.arrow ?? 0) &&
        add({
          kind: "route_arrows_close",
          relations: `${owner(p.relations)} ${owner(q.relations)}`,
          at: [(p.x + q.x) / 2, (p.y + q.y) / 2],
        })
      )
        return found;
    }
  for (const label of geometry.labels) {
    const name = owner(label.relations);
    const near = {
      x: label.x - ROUTE.label,
      y: label.y - ROUTE.label,
      width: label.width + 2 * ROUTE.label,
      height: label.height + 2 * ROUTE.label,
    };
    const mark = { owner: name, branch: label.branch };
    for (const box of segments) {
      if (kin(box, mark)) continue;
      if (
        box.slanted
          ? insideLength(box.a, box.b, near) > 0
          : overlaps(near, {
              x: box.x1 - 0.5,
              y: box.y1 - 0.5,
              width: box.x2 - box.x1 + 1,
              height: box.y2 - box.y1 + 1,
            })
      ) {
        const enough = add({
          kind: "route_label_near_wire",
          relations: `${name} ${box.owner}`,
          at: [label.x + label.width / 2, label.y + label.height / 2],
          apart: [
            Math.max(0, box.x1 - label.x - label.width, label.x - box.x2),
            Math.max(0, box.y1 - label.y - label.height, label.y - box.y2),
          ],
        });
        if (enough) return found;
        break;
      }
    }
  }
  // A label on its own wire's horizontal run, set just above or below another
  // relation's turn and over it, reads as the label of the wire that turns
  // there.
  for (const label of geometry.labels) {
    const name = owner(label.relations);
    const inside = (y) => y > label.y && y < label.y + label.height;
    const jog = segments.some(
      (segment) =>
        segment.owner === name &&
        ((segment.horizontal &&
          inside(segment.a[1]) &&
          segment.x1 < label.x + label.width &&
          segment.x2 > label.x) ||
          // A label set on its own wire at a slant, as a radial figure sets it.
          (segment.slanted && insideLength(segment.a, segment.b, label) > 0.5)),
    );
    if (!jog) continue;
    const turn = geometry.paths.find(
      ({ relations, points }) =>
        owner(relations) !== name &&
        points.slice(1, -1).some(([x, y]) => {
          const across = Math.max(label.y - y, y - label.y - label.height);
          return (
            x > label.x - ROUTE.label &&
            x < label.x + label.width + ROUTE.label &&
            across > 0 &&
            across < ROUTE.join
          );
        }),
    );
    if (
      turn &&
      add({
        kind: "route_label_over_turn",
        relations: `${name} ${owner(turn.relations)}`,
        at: [label.x + label.width / 2, label.y + label.height / 2],
      })
    )
      return found;
  }
  return found;
}
