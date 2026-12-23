/**
 * Neatness measurements of one laid-out view. Every value is computed from the
 * geometry itself, so a defect cannot hide behind the algorithm that made it.
 * A wire runs across and down on the grid and at any slant in a radial figure;
 * each is measured along its own line by the same spacings, so the two
 * compositions are measured alike.
 */
import { routeDefects } from "./measure/defects.mjs";
import {
  inLine,
  insideLength,
  inset,
  kin,
  meet,
  overlaps,
  owner,
  segmentsOf,
  straddlesFrame,
  stretchesCross,
} from "./measure/stretches.mjs";

export { ROUTE } from "./measure/defects.mjs";
export { insideLength, kin, slanted } from "./measure/stretches.mjs";

/**
 * A layout's crossings, bends, defects and route defects. A wire at a slant is a defect of the grid's layout, whose
 * wires run across and down; a composition that draws its wires at any slant says so with `slanting`, and its wires
 * are held to the same defects along their own lines.
 * @param {{ cards: Map<string, { x: number, y: number, width: number, height: number }>,
 *   paths: Array<{ relations: Array<{ id: string, from?: string, to?: string }>, points: number[][], trunk?: string,
 *     branch?: string }>,
 *   labels: Array<{ relations: Array<{ id: string }>, x: number, y: number, width: number, height: number,
 *     branch?: string }>,
 *   arrows?: Array<{ relations: Array<{ id: string }>, x: number, y: number }>,
 *   arrow?: number,
 *   boundary: { x: number, y: number, width: number, height: number } | null }} geometry
 * @param {{ slanting?: boolean }} [options]
 */
export function measureLayout(geometry, { slanting = false } = {}) {
  const segments = segmentsOf(geometry.paths);
  const defects = [];
  let crossings = 0;
  // Two relations that meet at a card may share a run. A card's several wires leave and enter by one point, so where
  // they are drawn on one another they are one bus, not two wires laid on one line; a reader follows each of them
  // through it, and the measure counts no defect for the stretch they have in common.
  const ends = new Map();
  for (const { relations } of geometry.paths) {
    const name = owner(relations);
    const known = ends.get(name) ?? new Set();
    for (const relation of relations) {
      if (relation.from) known.add(relation.from);
      if (relation.to) known.add(relation.to);
    }
    ends.set(name, known);
  }
  // A crossing is a place on the sheet, not a pair of paths: where several relations run on one bus, a wire that
  // crosses the bus crosses the sheet once, and a reader reads it once. The count is therefore of the points where
  // two lines meet, however many relations each of them carries.
  const places = new Set();
  const cross = (/** @type {number} */ x, /** @type {number} */ y) => {
    // Two crossings of distinct wires stand at least a wire's room apart, so a thousandth of a pixel tells one place
    // from another without splitting one place into two.
    const key = `${Math.round(x * 1000)},${Math.round(y * 1000)}`;
    if (places.has(key)) return;
    places.add(key);
    crossings += 1;
  };
  const linked = (a, b) => {
    if (kin(a, b)) return true;
    const [one, other] = [ends.get(a.owner), ends.get(b.owner)];
    return Boolean(one && other && [...one].some((id) => other.has(id)));
  };
  if (!slanting)
    for (const segment of segments)
      if (segment.slanted)
        defects.push({
          code: "layout_wire_diagonal",
          relations: segment.owner,
          message: "a wire segment is neither horizontal nor vertical",
        });
  for (let i = 0; i < segments.length; i += 1)
    for (let j = i + 1; j < segments.length; j += 1) {
      const [a, b] = [segments[i], segments[j]];
      if (kin(a, b)) continue;
      if (a.slanted || b.slanted) {
        const at = stretchesCross(a.a, a.b, b.a, b.b) ? meet(a.a, a.b, b.a, b.b) : null;
        if (at) cross(a.a[0] + at[0] * (a.b[0] - a.a[0]), a.a[1] + at[0] * (a.b[1] - a.a[1]));
        else if (!linked(a, b) && inLine(a, b))
          defects.push({
            code: "layout_wire_shared",
            relations: `${a.owner} ${b.owner}`,
            message: "two relations share a slanted segment",
          });
      } else if (a.vertical !== b.vertical) {
        const [v, h] = a.vertical ? [a, b] : [b, a];
        if (v.x1 > h.x1 + 0.5 && v.x1 < h.x2 - 0.5 && h.y1 > v.y1 + 0.5 && h.y1 < v.y2 - 0.5)
          cross(v.x1, h.y1);
      } else if (
        !linked(a, b) &&
        a.vertical &&
        Math.abs(a.x1 - b.x1) < 0.5 &&
        Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1) > 0.5
      )
        defects.push({
          code: "layout_wire_shared",
          relations: `${a.owner} ${b.owner}`,
          message: "two relations share a vertical segment",
        });
      else if (
        !linked(a, b) &&
        a.horizontal &&
        Math.abs(a.y1 - b.y1) < 0.5 &&
        Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1) > 0.5
      )
        defects.push({
          code: "layout_wire_shared",
          relations: `${a.owner} ${b.owner}`,
          message: "two relations share a horizontal segment",
        });
    }
  const cards = [...geometry.cards].map(([id, card]) => ({ id, ...card }));
  for (const box of segments) {
    for (const card of cards)
      if (
        box.slanted
          ? insideLength(box.a, box.b, inset(card, 1)) > 1
          : box.horizontal
            ? box.y1 > card.y + 1 &&
              box.y1 < card.y + card.height - 1 &&
              box.x1 < card.x + card.width - 1 &&
              box.x2 > card.x + 1
            : box.x1 > card.x + 1 &&
              box.x1 < card.x + card.width - 1 &&
              box.y1 < card.y + card.height - 1 &&
              box.y2 > card.y + 1
      )
        defects.push({
          code: "layout_wire_through_card",
          relations: box.owner,
          card: card.id,
          message: `a wire passes through ${card.id}`,
        });
  }
  const labels = geometry.labels;
  for (let i = 0; i < labels.length; i += 1) {
    const label = labels[i];
    const name = owner(label.relations);
    for (let j = i + 1; j < labels.length; j += 1)
      if (overlaps(label, labels[j]))
        defects.push({
          code: "layout_label_collision",
          relations: `${name} ${owner(labels[j].relations)}`,
          message: "two relation labels overlap",
        });
    for (const card of cards)
      if (overlaps(label, card))
        defects.push({
          code: "layout_label_collision",
          relations: name,
          card: card.id,
          message: `a label overlaps ${card.id}`,
        });
    const mark = { owner: name, branch: label.branch };
    for (const box of segments) {
      if (kin(box, mark)) continue;
      if (
        box.slanted
          ? insideLength(box.a, box.b, inset(label, 0.5)) > 0
          : overlaps(label, {
              x: box.x1 - 0.5,
              y: box.y1 - 0.5,
              width: box.x2 - box.x1 + 1,
              height: box.y2 - box.y1 + 1,
            })
      )
        defects.push({
          code: "layout_label_collision",
          relations: `${name} ${box.owner}`,
          message: "a label covers another relation's wire",
        });
    }
    const frame = geometry.boundary;
    if (frame && straddlesFrame(label, frame))
      defects.push({
        code: "layout_label_collision",
        relations: name,
        message: "a label crosses the system boundary",
      });
  }
  const bends = geometry.paths.reduce((sum, { points }) => sum + points.length - 2, 0);
  return {
    crossings,
    bends,
    defects,
    routes: routeDefects(geometry, segments),
  };
}

/**
 * Route defects of part of a layout, such as one channel and the cards beside
 * it, by the same measure as the whole. Given a limit, the measure stops once
 * it has found that many: the first of those it finds without one. A limit is a
 * whole number of at least 1, or Infinity for the whole count; the search passes
 * no other.
 * @param {Parameters<typeof routeDefects>[0]} geometry
 * @param {number} [limit]
 */
export function measureRoutes(geometry, limit = Infinity) {
  return routeDefects(geometry, segmentsOf(geometry.paths), limit);
}
