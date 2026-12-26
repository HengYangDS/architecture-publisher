/**
 * The strokes of a figure's lines (lines.mjs): a wire's path through its points with rounded corners, an arch where
 * it crosses another wire, and the boxes a stretch at a slant covers.
 */
import { fixed } from "../tokens.mjs";

/**
 * The way from one point to another as a unit step on each axis: the sign of each difference for a stretch that runs
 * across or down, as an orthogonal wire's corners are drawn, and its share of the stretch's length for one that runs
 * at a slant, so a corner of a 45° or any other bend is rounded along its own stretches.
 * @param {number[]} from
 * @param {number[]} to
 */
const unit = ([x1, y1], [x2, y2]) => {
  const [dx, dy] = [x2 - x1, y2 - y1];
  if (!dx || !dy) return [Math.sign(dx), Math.sign(dy)];
  const length = Math.hypot(dx, dy);
  return [dx / length, dy / length];
};

/** The pieces an arch is drawn in for a hand-drawn pen and the points the drawing reports. */
const ARCH_STEPS = 8;

/** The pieces a rounded corner is drawn in for a hand-drawn pen, along its quadratic. */
const BEND_STEPS = 4;

/**
 * A path through `points` with rounded corners, arches where it crosses another wire, and the stretches between. An
 * arch is a semicircle of radius `hop` about the crossing that carries the wire over the other without a break,
 * bulging to the left of the wire's direction of travel; a hop nearer than its radius to the stretch's end or to the
 * arch before it is left straight. A wire with no hop is one run: its `d` and its points — its first point, the
 * control point of each rounded corner and its last — are what the drawing reports a reader sees.
 * @param {number[][]} points
 * @param {number} radius
 * @param {number[][]} hops points where another wire crosses this path
 * @param {number} hop the radius of the arch at each hop
 * @returns {Array<{ d: string, points: number[][], arches: number }>}
 */
export function strokes(points, radius, hops, hop) {
  /** @type {Array<{ d: string, points: number[][], arches: number, parts: Array<{ d?: string, points?: number[][] }> }>} */
  const runs = [];
  /** @type {any} */
  let run = null;
  let pen = points[0];
  /** Opens a run at `from` unless the pen already stands there. */
  const reach = (from) => {
    if (run && Math.hypot(from[0] - pen[0], from[1] - pen[1]) < 1e-6) return;
    // The pen was lifted: the run before ends where it stood.
    if (run) run.points.push(pen);
    run = { d: `M${fixed(from[0])},${fixed(from[1])}`, points: [from], arches: 0, parts: [] };
    runs.push(run);
  };
  /** Carries the pen straight from `from` to `to`, arching it at each hop the stretch has room for. */
  const stretch = (from, to) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (length < 0.5) return;
    const [ux, uy] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    const point = (/** @type {number} */ at) => [from[0] + ux * at, from[1] + uy * at];
    const marks = [];
    for (const crossing of hops ?? []) {
      const [dx, dy] = [crossing[0] - from[0], crossing[1] - from[1]];
      if (Math.abs(dx * uy - dy * ux) > 0.5) continue;
      const at = dx * ux + dy * uy;
      if (at > 0 && at < length) marks.push(at);
    }
    marks.sort((a, b) => a - b);
    let cursor = 0;
    const line = (/** @type {number} */ end) => {
      if (end - cursor < 1e-6) return;
      const [a, b] = [point(cursor), point(end)];
      reach(a);
      run.d += ` L${fixed(b[0])},${fixed(b[1])}`;
      // A hand-drawn pen draws each part from its own points; a stretch is its two ends.
      run.parts.push({ points: [a, b] });
      pen = b;
      cursor = end;
    };
    for (const mark of marks) {
      if (!(hop > 0) || mark - hop <= cursor || mark + hop >= length) continue;
      line(mark - hop);
      const [a, b] = [point(mark - hop), point(mark + hop)];
      reach(a);
      // Bulging to the left of travel makes the arch sweep clockwise on screen at every heading.
      const arch =
        `M${fixed(a[0])},${fixed(a[1])} ` +
        `A${fixed(hop)},${fixed(hop)} 0 0 1 ${fixed(b[0])},${fixed(b[1])}`;
      run.d += ` A${fixed(hop)},${fixed(hop)} 0 0 1 ${fixed(b[0])},${fixed(b[1])}`;
      // A bridge is a mark, not a stretch wobbled by hand: the pen draws it as the arc it is at every style.
      run.parts.push({ d: arch });
      const [cx, cy] = point(mark);
      const [qx, qy] = [uy, -ux];
      for (let k = 1; k <= ARCH_STEPS; k += 1) {
        const angle = Math.PI * (1 - k / ARCH_STEPS);
        run.points.push([
          cx + hop * (Math.cos(angle) * ux + Math.sin(angle) * qx),
          cy + hop * (Math.cos(angle) * uy + Math.sin(angle) * qy),
        ]);
      }
      run.arches += 1;
      pen = b;
      cursor = mark + hop;
    }
    line(length);
  };
  for (let i = 1; i < points.length; i += 1) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const bend = i < points.length - 1 ? points[i + 1] : null;
    const [ix, iy] = unit(points[i - 1], points[i]);
    const r = bend
      ? Math.min(
          radius,
          Math.hypot(cx - px, cy - py) / 2,
          Math.hypot(bend[0] - cx, bend[1] - cy) / 2,
        )
      : 0;
    const [ox, oy] = bend ? unit(points[i], bend) : [0, 0];
    const start = bend ? [cx - ix * r, cy - iy * r] : [cx, cy];
    stretch(pen, start);
    if (bend) {
      if (!run) reach([cx, cy]);
      if (r > 0) {
        const end = [cx + ox * r, cy + oy * r];
        run.d += ` Q${fixed(cx)},${fixed(cy)} ${fixed(end[0])},${fixed(end[1])}`;
        run.points.push([cx, cy]);
        // A hand-drawn pen draws the corner too, from its own points: the stretch before ends at its start and the one
        // after begins at its end, so the corner closes without a gap.
        const corner = [[start[0], start[1]]];
        for (let k = 1; k <= BEND_STEPS; k += 1) {
          const t = k / BEND_STEPS;
          const u = 1 - t;
          corner.push([
            u * u * start[0] + 2 * u * t * cx + t * t * end[0],
            u * u * start[1] + 2 * u * t * cy + t * t * end[1],
          ]);
        }
        run.parts.push({ points: corner });
        pen = end;
      } else {
        // A corner at no radius is a square turn: the path names the corner itself, with no control point.
        run.points.push([cx, cy]);
      }
    }
  }
  if (run) run.points.push(pen);
  // A path whose every stretch is shorter than a point still runs: one with no corner keeps its whole length.
  if (!runs.length && points.length > 1) reach(points[0]);
  return runs;
}

/**
 * The boxes a stretch at a slant covers, for the balance measure and for the marks a count keeps clear of: boxes along
 * it a few px apart, each reaching `half` past the line on every side, so a diagonal is ink along its own path and not
 * over the whole rectangle it spans, as a stretch across or down is one box from end to end.
 * @param {number[]} from
 * @param {number[]} to
 * @param {number} half
 */
export function stretchBoxes([x1, y1], [x2, y2], half) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 6));
  const boxes = [];
  for (let at = 0; at <= steps; at += 1) {
    const [x, y] = [x1 + ((x2 - x1) * at) / steps, y1 + ((y2 - y1) * at) / steps];
    boxes.push({ x: x - half, y: y - half, width: 2 * half, height: 2 * half });
  }
  return boxes;
}
