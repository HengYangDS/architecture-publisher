/**
 * The strokes of a figure's lines (lines.mjs): a wire's path through its points with rounded corners, carried over a
 * wire it crosses on a bridge and broken where it passes under one, and the boxes a stretch at a slant covers.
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
 * Where a wire meets another it does not join: `at`, the middle of its own bridge over it (`over`) or of the gap it
 * leaves under the other's, and `half` of that bridge's or gap's length.
 * @typedef {{ at: number[], half: number, over?: boolean }} Meeting
 */

/**
 * A straight stretch cut into the spans a reader sees. Each runs from a point to a point of the stretch, in order, and
 * one that is a bridge says so. A gap that reaches the stretch's own end is left undrawn, so a turn that meets a
 * crossing there still shows as a turn; a bridge that would is left level.
 * @param {number[]} from
 * @param {number[]} to
 * @param {Meeting[]} meetings on this path
 * @returns {Array<{ from: number[], to: number[], over?: true }>}
 */
function spans(from, to, meetings) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (length < 0.5) return [];
  const [ux, uy] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const point = (at) => [from[0] + ux * at, from[1] + uy * at];
  const marks = [];
  for (const { at: met, half, over } of meetings) {
    const [dx, dy] = [met[0] - from[0], met[1] - from[1]];
    if (Math.abs(dx * uy - dy * ux) > 0.5) continue;
    const at = dx * ux + dy * uy;
    if (at > 0 && at < length) marks.push({ mark: at, gap: half, over });
  }
  marks.sort((a, b) => a.mark - b.mark);
  /** @type {Array<{ from: number[], to: number[], over?: true }>} */
  const found = [];
  let start = 0;
  for (const { mark, gap, over } of marks) {
    if (over) {
      if (mark - gap < start || mark + gap > length) continue;
      const [near, far] = [point(mark - gap), point(mark + gap)];
      found.push({ from: point(start), to: near }, { from: near, to: far, over: true });
      start = mark + gap;
      continue;
    }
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
    found.push({ from: point(start), to: point(mark - gap) });
    start = mark + gap;
  }
  if (start < length) found.push({ from: point(start), to });
  return found;
}

/** The points of a half circle from one foot of a bridge to the other, for a pen that draws through points. */
const archOf = (/** @type {number[]} */ [x1, y1], /** @type {number[]} */ [x2, y2]) => {
  const [cx, cy, half] = [(x1 + x2) / 2, (y1 + y2) / 2, Math.hypot(x2 - x1, y2 - y1) / 2];
  // Up over an upright wire, whichever way the stretch runs, and to the right over a level one.
  const [ax, ay] = Math.abs(y2 - y1) < 0.5 ? [0, -half] : [half, 0];
  return Array.from({ length: 7 }, (_, step) => {
    const turn = (Math.PI * (step + 1)) / 8;
    return [
      cx + ((x1 - x2) / 2) * Math.cos(turn) + ax * Math.sin(turn),
      cy + ((y1 - y2) / 2) * Math.cos(turn) + ay * Math.sin(turn),
    ];
  });
};

/**
 * A path through `points` with rounded corners, over and under the wires it meets. A gap lifts the pen, so each stretch
 * the path runs without one is its own run: the returns are one `d` and the corners each run names — its first point,
 * the control point of each rounded corner and its last — which is what the drawing reports a reader sees; the points
 * with its bridges' own, for a pen that draws through points (`through`); and how many bridges it has.
 * @param {number[][]} points
 * @param {number} radius
 * @param {Meeting[]} [meetings]
 * @returns {Array<{ d: string, points: number[][], through: number[][], bridges: number }>}
 */
export function strokes(points, radius, meetings = []) {
  /** @type {Array<{ d: string, points: number[][], through: number[][], bridges: number }>} */
  const runs = [];
  /** @type {any} */
  let run = null;
  let pen = points[0];
  const end = () => {
    run.points.push(pen);
    run.through.push(pen);
  };
  /** Opens a run at `from` unless the pen already stands there. */
  const reach = (from) => {
    if (run && Math.hypot(from[0] - pen[0], from[1] - pen[1]) < 1e-6) return;
    // The pen was lifted: the run before ends where it stood.
    if (run) end();
    run = {
      d: `M${fixed(from[0])},${fixed(from[1])}`,
      points: [from],
      through: [from],
      bridges: 0,
    };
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
    for (const { from, to, over } of spans(pen, start, meetings)) {
      reach(from);
      if (over) {
        const half = fixed(Math.hypot(to[0] - from[0], to[1] - from[1]) / 2);
        // Clockwise where the stretch runs right or down, so that every bridge rises or stands to the right.
        run.d += ` A${half},${half} 0 0 ${Number(to[0] + to[1] > from[0] + from[1])} ${fixed(to[0])},${fixed(to[1])}`;
        run.through.push(from, ...archOf(from, to), to);
        run.bridges += 1;
      } else run.d += ` L${fixed(to[0])},${fixed(to[1])}`;
      pen = to;
    }
    if (bend) {
      const out = [cx + ox * r, cy + oy * r];
      if (!run) reach([cx, cy]);
      run.d += ` Q${fixed(cx)},${fixed(cy)} ${fixed(out[0])},${fixed(out[1])}`;
      run.points.push([cx, cy]);
      run.through.push([cx, cy]);
      pen = out;
    }
  }
  if (run) end();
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
