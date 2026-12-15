/**
 * Neatness measurements of one laid-out view. Every value is computed from the
 * geometry itself, so a defect cannot hide behind the algorithm that made it.
 * A wire runs across and down on the grid and at any slant in a radial figure;
 * each is measured along its own line by the same spacings, so the two
 * compositions are measured alike.
 */

const owner = (relations) => relations.map(({ id }) => id).join(",");

/**
 * Whether two marks are one relation's to a reader: drawn for the same relations, or the one a trunk's bar or stem
 * (`trunk`) and the other a branch of that trunk or its label (`branch`), each tagged with the trunk's name
 * (channels.mjs). A branch that joins two trunks names both, apart by a space (wire-columns.mjs).
 * @param {{ owner: string, trunk?: string, branch?: string }} a
 * @param {{ owner: string, trunk?: string, branch?: string }} b
 */
export const kin = (a, b) =>
  a.owner === b.owner ||
  (a.trunk !== undefined && (b.branch ?? "").split(" ").includes(a.trunk)) ||
  (b.trunk !== undefined && (a.branch ?? "").split(" ").includes(b.trunk));

/** Whether a stretch runs at a slant, neither across nor down: only a figure drawn off the grid draws one. */
export const slanted = (p, q) => Math.abs(q[0] - p[0]) >= 0.5 && Math.abs(q[1] - p[1]) >= 0.5;

/**
 * Whether a wire turns back on itself: it runs one way along an axis and later the other, past its end and back.
 * @param {number[][]} points
 */
export const turnsBack = (points) => {
  let [dx, dy] = [0, 0];
  for (let index = 1; index < points.length; index += 1) {
    const sx = Math.sign(Math.round(points[index][0] - points[index - 1][0]));
    const sy = Math.sign(Math.round(points[index][1] - points[index - 1][1]));
    if ((sx && dx && sx !== dx) || (sy && dy && sy !== dy)) return true;
    if (sx) dx = sx;
    if (sy) dy = sy;
  }
  return false;
};

/**
 * The share along a stretch p→q at which it meets the stretch r→s, and the share along r→s, or null where they are
 * parallel.
 */
function meet(p, q, r, s) {
  const [dx, dy, ex, ey] = [q[0] - p[0], q[1] - p[1], s[0] - r[0], s[1] - r[1]];
  const den = dx * ey - dy * ex;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((r[0] - p[0]) * ey - (r[1] - p[1]) * ex) / den;
  const u = ((r[0] - p[0]) * dy - (r[1] - p[1]) * dx) / den;
  return [t, u];
}

/** Whether two stretches at any slant cross away from their ends: more than half a px inside each. */
function stretchesCross(p, q, r, s) {
  const at = meet(p, q, r, s);
  if (!at) return false;
  const [t, u] = at;
  const [a, b] = [Math.hypot(q[0] - p[0], q[1] - p[1]), Math.hypot(s[0] - r[0], s[1] - r[1])];
  return t * a > 0.5 && (1 - t) * a > 0.5 && u * b > 0.5 && (1 - u) * b > 0.5;
}

/**
 * How long a stretch at any slant runs inside a box, by clipping it to the box (Liang-Barsky).
 * @param {number[]} p
 * @param {number[]} q
 * @param {{ x: number, y: number, width: number, height: number }} box
 */
export function insideLength(p, q, box) {
  const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
  let [low, high] = [0, 1];
  const edges = [
    [-dx, p[0] - box.x],
    [dx, box.x + box.width - p[0]],
    [-dy, p[1] - box.y],
    [dy, box.y + box.height - p[1]],
  ];
  for (const [step, room] of edges) {
    if (Math.abs(step) < 1e-12) {
      if (room < 0) return 0;
      continue;
    }
    const share = room / step;
    if (step < 0) low = Math.max(low, share);
    else high = Math.min(high, share);
    if (low > high) return 0;
  }
  return (high - low) * Math.hypot(dx, dy);
}

/**
 * A layout's wires as segments. What a segment is of itself is worked out here, once: whose it is, where it
 * reaches (`x1` to `x2`, `y1` to `y2`) and whether it runs down or across. The measures ask these of every pair of
 * segments, and a channel's search measures every assignment it completes.
 */
function segmentsOf(paths) {
  const segments = [];
  for (const { relations, points, trunk, branch } of paths) {
    const name = owner(relations);
    for (let index = 1; index < points.length; index += 1) {
      const [a, b] = [points[index - 1], points[index]];
      const [ax, ay, bx, by] = [a[0], a[1], b[0], b[1]];
      segments.push({
        owner: name,
        trunk,
        branch,
        relations,
        a,
        b,
        x1: Math.min(ax, bx),
        x2: Math.max(ax, bx),
        y1: Math.min(ay, by),
        y2: Math.max(ay, by),
        vertical: Math.abs(ax - bx) < 0.5,
        horizontal: Math.abs(ay - by) < 0.5,
        slanted: slanted(a, b),
      });
    }
  }
  return segments;
}

const overlaps = (a, b, tolerance = 0.5) =>
  a.x < b.x + b.width - tolerance &&
  b.x < a.x + a.width - tolerance &&
  a.y < b.y + b.height - tolerance &&
  b.y < a.y + a.height - tolerance;

/** Whether a mark overlaps one of the boundary's edges, the frame's line drawn one pixel thick where the sheet draws it. */
export const straddlesFrame = (box, frame) => {
  const edges = [
    { x: frame.x, y: frame.y, width: frame.width, height: 1 },
    { x: frame.x, y: frame.y + frame.height - 1, width: frame.width, height: 1 },
    { x: frame.x, y: frame.y, width: 1, height: frame.height },
    { x: frame.x + frame.width - 1, y: frame.y, width: 1, height: frame.height },
  ];
  return edges.some((edge) => overlaps(box, edge, 0));
};

/** A box shrunk by `by` px on every side. */
const inset = (box, by) => ({
  x: box.x + by,
  y: box.y + by,
  width: box.width - 2 * by,
  height: box.height - 2 * by,
});

/** Whether two segments of which one runs at a slant lie on one line over more than half a px: one wire to a reader. */
function inLine(a, b) {
  const length = Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1]);
  if (length < 0.5) return false;
  const [ux, uy] = [(a.b[0] - a.a[0]) / length, (a.b[1] - a.a[1]) / length];
  const off = (point) => Math.abs((point[1] - a.a[1]) * ux - (point[0] - a.a[0]) * uy);
  if (off(b.a) > 0.5 || off(b.b) > 0.5) return false;
  const along = (point) => (point[0] - a.a[0]) * ux + (point[1] - a.a[1]) * uy;
  const [low, high] = [along(b.a), along(b.b)].sort((x, y) => x - y);
  return Math.min(length, high) - Math.max(0, low) > 0.5;
}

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
  /** The relations that cross another, by owner: what a search may hold to another side to clear the crossing. */
  const crossed = new Set();
  const cross = (/** @type {number} */ x, /** @type {number} */ y, a, b) => {
    crossed.add(a.owner);
    crossed.add(b.owner);
    const key = `${Math.round(x)},${Math.round(y)}`;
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
        if (stretchesCross(a.a, a.b, b.a, b.b))
          cross(
            (Math.max(a.x1, b.x1) + Math.min(a.x2, b.x2)) / 2,
            (Math.max(a.y1, b.y1) + Math.min(a.y2, b.y2)) / 2,
            a,
            b,
          );
        else if (!linked(a, b) && inLine(a, b))
          defects.push({
            code: "layout_wire_shared",
            relations: `${a.owner} ${b.owner}`,
            message: "two relations share a slanted segment",
          });
      } else if (a.vertical !== b.vertical) {
        const [v, h] = a.vertical ? [a, b] : [b, a];
        if (v.x1 > h.x1 + 0.5 && v.x1 < h.x2 - 0.5 && h.y1 > v.y1 + 0.5 && h.y1 < v.y2 - 0.5)
          cross(v.x1, h.y1, v, h);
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
    crossed: [...crossed],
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

/**
 * What a reader sees of a drawn sheet that its route defects do not: a wire run along a card's outline, which reads
 * as that card's edge; a relation label away from its own wire, which names nothing; how much of the field the
 * figure fills; and a wire between two parts inside the boundary that leaves it. Each is read from the geometry alone.
 * `edge` is the room within which a run along a card's top, foot or side reads as its outline, `reach` the most a
 * label may stand from its own wire.
 * @param {{ cards: Map<string, { x: number, y: number, width: number, height: number }>,
 *   paths: Array<{ relations: Array<{ id: string, from?: string, to?: string }>, points: number[][] }>,
 *   labels: Array<{ relations: Array<{ id: string } | string>, x: number, y: number, width: number, height: number }>,
 *   boundary?: { x: number, y: number, width: number, height: number } | null }} geometry
 * @param {{ width: number, height: number }} field
 * @param {{ edge?: number, reach?: number, inside?: (id: string) => boolean }} [rule]
 */
export function measureSheet(geometry, field, rule = {}) {
  const edge = rule.edge ?? ROUTE.outline;
  const reach = rule.reach ?? ROUTE.reach;
  const cards = [...geometry.cards.values()];
  /** Runs along a card's outline: their count and length. */
  let outline = 0;
  let outlineLength = 0;
  for (const { points } of geometry.paths)
    for (let index = 1; index < points.length; index += 1) {
      const [x1, y1] = points[index - 1];
      const [x2, y2] = points[index];
      const across = Math.abs(y1 - y2) < 0.5;
      const upright = Math.abs(x1 - x2) < 0.5;
      if (!across && !upright) continue;
      for (const card of cards) {
        const near = across
          ? Math.min(Math.abs(y1 - card.y), Math.abs(y1 - card.y - card.height))
          : Math.min(Math.abs(x1 - card.x), Math.abs(x1 - card.x - card.width));
        const over = across
          ? Math.min(Math.max(x1, x2), card.x + card.width) - Math.max(Math.min(x1, x2), card.x)
          : Math.min(Math.max(y1, y2), card.y + card.height) - Math.max(Math.min(y1, y2), card.y);
        if (near < edge && over > edge) {
          outline += 1;
          outlineLength += over;
        }
      }
    }
  /** Labels further from their own wire than `reach`. */
  const away = [];
  for (const label of geometry.labels) {
    const ids = label.relations.map((one) => (typeof one === "string" ? one : one.id));
    let nearest = Infinity;
    for (const { relations, points } of geometry.paths) {
      if (!relations.some((one) => ids.includes(one.id))) continue;
      for (let index = 1; index < points.length; index += 1) {
        const [x1, y1] = points[index - 1];
        const [x2, y2] = points[index];
        const dx = Math.max(
          label.x - Math.max(x1, x2),
          Math.min(x1, x2) - label.x - label.width,
          0,
        );
        const dy = Math.max(
          label.y - Math.max(y1, y2),
          Math.min(y1, y2) - label.y - label.height,
          0,
        );
        nearest = Math.min(nearest, Math.hypot(dx, dy));
      }
    }
    if (nearest > reach) away.push(Math.round(nearest));
  }
  /** The cards' extent down the field, as a share of its height. */
  const top = Math.min(...cards.map((card) => card.y));
  const foot = Math.max(...cards.map((card) => card.y + card.height));
  const filled = cards.length ? (foot - top) / field.height : 0;
  /** Wires between two parts inside the boundary that pass outside it. */
  const frame = geometry.boundary ?? null;
  const inside = rule.inside ?? (() => true);
  let leaving = 0;
  if (frame)
    for (const { relations, points } of geometry.paths) {
      if (
        !relations.every(
          (one) => (one.from ? inside(one.from) : true) && (one.to ? inside(one.to) : true),
        )
      )
        continue;
      if (
        points.some(
          ([x, y]) =>
            x < frame.x - 0.5 ||
            x > frame.x + frame.width + 0.5 ||
            y < frame.y - 0.5 ||
            y > frame.y + frame.height + 0.5,
        )
      )
        leaving += 1;
    }
  /** Wires that turn back on themselves: a run past its end and back is a detour the reader must follow round. */
  const returns = geometry.paths.filter(({ points }) => turnsBack(points)).length;
  return { outline, outlineLength: Math.round(outlineLength), away, filled, leaving, returns };
}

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
  parallel: 24,
  alongside: 40,
  run: 96,
  join: 48,
  jump: 400,
  label: 16,
  heads: 2,
  /** A wire nearer a card's outline than this, along it, reads as that card's edge. */
  outline: 12,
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
 * @param {ReturnType<typeof segmentsOf>} segments
 * @param {number} [limit] the most defects to find: the measure stops there
 * @returns {Array<{ kind: string, relations: string, at: number[], apart?: number[] }>}
 *   `kind` names the defect, a measure that ranks candidate layouts and no
 *   refusal's code; `at` is a point of the layout where the defect lies, and
 *   `apart` how far a label stands from the other wire across and down
 */
function routeDefects(geometry, segments, limit = Infinity) {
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
  // Two wires that stand on one side of one card are that side's ports. A side shares its length evenly among its
  // wires (rule 1 of the drawing sheet), so its ports stand nearer than two wires may run elsewhere: 30 apart on a
  // 90 px side that carries two. Only the stretches at the card are excused; the same two wires laid alongside
  // anywhere else are read as any two are.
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
    if (ports(a, b)) return null;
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
