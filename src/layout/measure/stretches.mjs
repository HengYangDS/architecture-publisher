/**
 * The geometry the layout's measures share (measure.mjs): a wire as its stretches, and what two stretches, or a
 * stretch and a box, are to each other.
 */

export const owner = (relations) => relations.map(({ id }) => id).join(",");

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
export function meet(p, q, r, s) {
  const [dx, dy, ex, ey] = [q[0] - p[0], q[1] - p[1], s[0] - r[0], s[1] - r[1]];
  const den = dx * ey - dy * ex;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((r[0] - p[0]) * ey - (r[1] - p[1]) * ex) / den;
  const u = ((r[0] - p[0]) * dy - (r[1] - p[1]) * dx) / den;
  return [t, u];
}

/** Whether two stretches at any slant cross away from their ends: more than half a px inside each. */
export function stretchesCross(p, q, r, s) {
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
export function segmentsOf(paths) {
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

export const overlaps = (a, b, tolerance = 0.5) =>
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
export const inset = (box, by) => ({
  x: box.x + by,
  y: box.y + by,
  width: box.width - 2 * by,
  height: box.height - 2 * by,
});

/** Whether two segments of which one runs at a slant lie on one line over more than half a px: one wire to a reader. */
export function inLine(a, b) {
  const length = Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1]);
  if (length < 0.5) return false;
  const [ux, uy] = [(a.b[0] - a.a[0]) / length, (a.b[1] - a.a[1]) / length];
  const off = (point) => Math.abs((point[1] - a.a[1]) * ux - (point[0] - a.a[0]) * uy);
  if (off(b.a) > 0.5 || off(b.b) > 0.5) return false;
  const along = (point) => (point[0] - a.a[0]) * ux + (point[1] - a.a[1]) * uy;
  const [low, high] = [along(b.a), along(b.b)].sort((x, y) => x - y);
  return Math.min(length, high) - Math.max(0, low) > 0.5;
}
