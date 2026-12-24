/**
 * The strokes of a figure's lines (lines.mjs): a wire's path through its points with rounded corners, cut where
 * another wire crosses it, and the boxes a stretch at a slant covers.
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

/**
 * A straight stretch cut into the spans a reader sees, by the gaps where another wire crosses it. Each span runs from
 * a point to a point of the stretch, in order; a cut within `gap` of the stretch's own end is left uncut, so a turn
 * that meets a crossing there still shows as a turn.
 * @param {number[]} from
 * @param {number[]} to
 * @param {number[][]} cuts points where another wire crosses this path
 * @param {number} gap the white either side of each cut
 * @returns {Array<[number[], number[]]>}
 */
function spans(from, to, cuts, gap) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (length < 0.5) return [];
  const [ux, uy] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const point = (at) => [from[0] + ux * at, from[1] + uy * at];
  const marks = [];
  for (const cut of cuts) {
    const [dx, dy] = [cut[0] - from[0], cut[1] - from[1]];
    if (Math.abs(dx * uy - dy * ux) > 0.5) continue;
    const at = dx * ux + dy * uy;
    if (at > 0 && at < length) marks.push(at);
  }
  marks.sort((a, b) => a - b);
  const found = [];
  let start = 0;
  for (const mark of marks) {
    if (mark - gap <= start) {
      // A cut that reaches the stretch's end leaves it whole; one within `gap` of the start lifts the pen without
      // shortening the stretch past its end.
      if (mark + gap >= length) {
        start = length;
        break;
      }
      start = mark + gap;
      continue;
    }
    if (mark + gap >= length) break;
    found.push([point(start), point(mark - gap)]);
    start = mark + gap;
  }
  if (start < length) found.push([point(start), to]);
  return found;
}

/**
 * A path through `points` with rounded corners, cut by the gaps at `cuts`. A gap lifts the pen, so each stretch the
 * path runs without one is its own run: the returns are one `d` and the corners each run names — its first point,
 * the control point of each rounded corner and its last — which is what the drawing reports a reader sees.
 * @param {number[][]} points
 * @param {number} radius
 * @param {number[][]} cuts
 * @param {number} gap
 * @returns {Array<{ d: string, points: number[][] }>}
 */
export function strokes(points, radius, cuts, gap) {
  /** @type {Array<{ d: string, points: number[][] }>} */
  const runs = [];
  /** @type {any} */
  let run = null;
  let pen = points[0];
  /** Opens a run at `from` unless the pen already stands there. */
  const reach = (from) => {
    if (run && Math.hypot(from[0] - pen[0], from[1] - pen[1]) < 1e-6) return;
    // The pen was lifted: the run before ends where it stood.
    if (run) run.points.push(pen);
    run = { d: `M${fixed(from[0])},${fixed(from[1])}`, points: [from] };
    runs.push(run);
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
    const drawn = spans(pen, start, cuts, gap);
    for (const [from, to] of drawn) {
      reach(from);
      run.d += ` L${fixed(to[0])},${fixed(to[1])}`;
      pen = to;
    }
    if (bend) {
      if (!run) reach([cx, cy]);
      if (r > 0) {
        const end = [cx + ox * r, cy + oy * r];
        run.d += ` Q${fixed(cx)},${fixed(cy)} ${fixed(end[0])},${fixed(end[1])}`;
        run.points.push([cx, cy]);
        pen = end;
      } else {
        // A corner at no radius is a square turn: the path names the corner itself, with no control point.
        run.points.push([cx, cy]);
      }
    }
  }
  if (run) run.points.push(pen);
  // A path whose every stretch a gap swallowed still runs: one with no corner keeps its whole length.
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
