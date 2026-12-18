import { kin, slanted } from "../layout/measure.mjs";
import { DARKNESS, darkness } from "./balance.mjs";
import { fixed } from "./tokens.mjs";

/**
 * The lines of a figure's relations: each drawn in the weight and pattern the
 * table of lines gives its row, with its arrowhead, and where the plates draw
 * strips with the number of files its relation cites. The count and the view's hub are
 * read from the view's measured facts; nothing is measured here. The drawing
 * hands back, beside what it draws, each path it stroked with the relations it
 * is stroked for, in the numbers the SVG writes.
 */

/**
 * The part a point of a line stands on, by the layout's boxes: a line ends on a part's top or foot, or on its side
 * for a relation along a row.
 * @param {{ cards: Map<string, { x: number, y: number, width: number, height: number }> }} layout
 * @returns {(point: number[]) => string | undefined}
 */
function partAt(layout) {
  const near = (a, b) => Math.abs(a - b) < 0.5;
  const within = (value, low, high) => value > low - 0.5 && value < high + 0.5;
  return ([x, y]) =>
    [...layout.cards].find(
      ([, box]) =>
        ((near(y, box.y) || near(y, box.y + box.height)) && within(x, box.x, box.x + box.width)) ||
        ((near(x, box.x) || near(x, box.x + box.width)) && within(y, box.y, box.y + box.height)),
    )?.[0];
}

/**
 * The relations a path is stroked for. Every path of a wire carries all the wire's relations: of them, a path that
 * ends on a part is stroked for those that end on that part, so a fan's branch is its own relation's and its trunk
 * every relation's; a path that ends on no part of theirs, as a fan's bar does, is stroked for them all.
 * @param {{ relations: any[], points: number[][] }} path a path of the layout
 * @param {(point: number[]) => string | undefined} standsOn
 */
function strokedFor({ relations, points }, standsOn) {
  const ends = [standsOn(points[0]), standsOn(points[points.length - 1])];
  const own = relations.filter(({ from, to }) => ends.includes(from) || ends.includes(to));
  return own.length ? own : relations;
}

/** A relation as a path's report names it: its ends, its label and, for an overview's line, the relations it stands for. */
export const named = ({ id, from, to, label, relations }) => ({
  id,
  from,
  to,
  label,
  ...(relations ? { relations } : {}),
});

/**
 * Where each relation's count of cited files stands: on the part of its line
 * no other relation shares, from its source's end. A relation that shares its
 * first run with others, as a fan out of one part does, takes it on its own
 * branch, from where it leaves the others. Each run is a path of the layout,
 * keyed by its index, with whether it is read from its last point.
 * @param {(relation: { id: string }) => number | undefined} cited the number of files a relation cites, as the
 *   view's facts hold it
 * @param {{ cards: Map<string, { x: number, y: number, width: number, height: number }>,
 *   paths: Array<{ relations: any[], points: number[][] }> }} layout
 * @returns {Map<number, Array<{ id: string, count: number, reverse: boolean }>>}
 */
export function citationRuns(cited, layout) {
  const cardAt = partAt(layout);
  /** @type {Map<any, Array<{ index: number, last: boolean, card: string | undefined }>>} */
  const own = new Map();
  layout.paths.forEach(({ relations, points }, index) => {
    for (const last of [false, true]) {
      const card = cardAt(points[last ? points.length - 1 : 0]);
      const ending = relations.filter(({ from, to }) => from === card || to === card);
      if (ending.length === 1)
        own.set(ending[0], [...(own.get(ending[0]) ?? []), { index, last, card }]);
    }
  });
  /** @type {Map<number, Array<{ id: string, count: number, reverse: boolean }>>} */
  const runs = new Map();
  for (const [relation, ends] of own) {
    const count = cited(relation);
    if (!count) continue;
    const source = ends.find(({ card }) => card === relation.from);
    // Without a run of its own at its source, its run ends at its target: it is read from the other end.
    const { index, last } = source ?? { ...ends[0], last: !ends[0].last };
    runs.set(index, [...(runs.get(index) ?? []), { id: relation.id, count, reverse: last }]);
  }
  return runs;
}

/**
 * A count beside its line, in plate px: the first place is 12 px along the run
 * from its source end and each further place 5 px on; the count's line box
 * stands 9 px from the line, or, where no place along the run is clear at that
 * distance or 6 px further, past the widest ring a sheet sets on the run, its
 * half width and 2 px of paper further out than the line; and a count is clear
 * of another mark when 2 px of paper lie between them. Its figures stand on
 * their baseline, 0.7 em tall.
 */
const COUNT = Object.freeze({
  from: 12,
  step: 5,
  clear: 9,
  beyond: 12,
  paper: 2,
  figures: 0.7,
});

/**
 * The places a count may take along a run, nearest its first point first:
 * clear of the run's corners and of its far end, where an arrowhead or the
 * next part stands; then the middle of the run's first stretch, for a run too
 * short to hold any other.
 * @param {number[][]} points
 * @param {number} radius the radius of the line's corners
 * @returns {Array<{ x: number, y: number, vertical: boolean }>}
 */
export function placesAlong(points, radius) {
  const places = [];
  let start = 0;
  /** @type {number} */
  let at = COUNT.from;
  for (let index = 1; index < points.length; index += 1) {
    const [x1, y1] = points[index - 1];
    const [x2, y2] = points[index];
    const length = Math.hypot(x2 - x1, y2 - y1);
    const vertical = Math.abs(x2 - x1) < Math.abs(y2 - y1);
    at = Math.max(at, start + (index > 1 ? radius : 0));
    const end = start + length - (index < points.length - 1 ? radius : COUNT.from);
    for (; at <= end; at += COUNT.step) {
      const share = (at - start) / length;
      places.push({
        x: x1 + (x2 - x1) * share,
        y: y1 + (y2 - y1) * share,
        vertical,
      });
    }
    start += length;
  }
  const [[x1, y1], [x2, y2]] = points;
  places.push({
    x: (x1 + x2) / 2,
    y: (y1 + y2) / 2,
    vertical: Math.abs(x2 - x1) < Math.abs(y2 - y1),
  });
  return places;
}

const touches = (a, b) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/**
 * Set a relation's count beside its run: at the first place along it where
 * its figures touch no other mark, on either side of the line — right then
 * left of a stretch that falls, above then below one that crosses, each side
 * at two distances — in its line's colour and the smallest type. A count with
 * no clear place stands at the first and is reported. The count is text to
 * the balance measure.
 * @param {{ points: number[][], count: number, color: string, radius: number, style: any, ring?: number }} run
 *   `ring` is the widest ring a sheet sets on the run, in plate px; 0 or absent off a sheet
 * @param {Array<{ x: number, y: number, width: number, height: number }>} marks what a count may not touch
 * @param {{ text: Function, rects: any[], typefaces: any }} draw
 * @returns {boolean} whether the count stands clear
 */
export function drawCount(run, marks, draw) {
  const { style } = run;
  const value = String(run.count);
  const width = draw.typefaces.measure(value, style);
  const figures = COUNT.figures * style.size;
  // Both sides of the line at two distances, so a count close to another mark on one side takes the other; only where
  // none of those along the whole run is clear, a third distance: past the widest ring a sheet sets on the run.
  const places = placesAlong(run.points, run.radius);
  const side = Math.max(COUNT.clear + COUNT.beyond, Math.ceil((run.ring ?? 0) / 2) + COUNT.paper);
  const beyond = places.flatMap(({ x, y, vertical }) =>
    vertical
      ? [
          { x: x + side, y: y - style.line / 2 },
          { x: x - side - width, y: y - style.line / 2 },
        ]
      : [
          { x: x - width / 2, y: y - COUNT.clear - style.line - COUNT.beyond },
          { x: x - width / 2, y: y + COUNT.clear + COUNT.beyond },
        ],
  );
  const boxes = places.flatMap(({ x, y, vertical }) => {
    const near = vertical
      ? [
          { x: x + COUNT.clear, y: y - style.line / 2 },
          { x: x - COUNT.clear - width, y: y - style.line / 2 },
        ]
      : [
          { x: x - width / 2, y: y - COUNT.clear - style.line },
          { x: x - width / 2, y: y + COUNT.clear },
        ];
    const far = vertical
      ? [
          { x: x + COUNT.clear + 6, y: y - style.line / 2 },
          { x: x - COUNT.clear - 6 - width, y: y - style.line / 2 },
        ]
      : [
          { x: x - width / 2, y: y - COUNT.clear - style.line - 6 },
          { x: x - width / 2, y: y + COUNT.clear + 6 },
        ];
    return [...near, ...far];
  });
  boxes.push(...beyond);
  // What a reader sees of a count is its figures, from their tops to the baseline, not its line box.
  const figuresOf = ({ x, y }) => ({
    x,
    y: draw.typefaces.baseline(y, style) - figures,
    width,
    height: figures,
  });
  const padded = (rect) => ({
    x: rect.x - COUNT.paper,
    y: rect.y - COUNT.paper,
    width: rect.width + 2 * COUNT.paper,
    height: rect.height + 2 * COUNT.paper,
  });
  const clear = boxes.find((box) => !marks.some((mark) => touches(padded(figuresOf(box)), mark)));
  const { x, y } = clear ?? boxes[0];
  draw.text("labels", value, x, y, style, run.color);
  draw.rects.push({ x, y, width, height: style.line, kind: "mass", weight: 0 });
  // The next count keeps clear of this one's figures.
  marks.push(figuresOf({ x, y }));
  return Boolean(clear);
}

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
function strokes(points, radius, cuts, gap) {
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
      const end = [cx + ox * r, cy + oy * r];
      if (!run) reach([cx, cy]);
      run.d += ` Q${fixed(cx)},${fixed(cy)} ${fixed(end[0])},${fixed(end[1])}`;
      run.points.push([cx, cy]);
      pen = end;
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
function stretchBoxes([x1, y1], [x2, y2], half) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 6));
  const boxes = [];
  for (let at = 0; at <= steps; at += 1) {
    const [x, y] = [x1 + ((x2 - x1) * at) / steps, y1 + ((y2 - y1) * at) / steps];
    boxes.push({ x: x - half, y: y - half, width: 2 * half, height: 2 * half });
  }
  return boxes;
}

/** The three corners of an arrowhead of one size, its tip first. */
function headOf({ x, y, direction }, size) {
  const a = size;
  // An arrowhead on a line at a slant points along its line: `direction` is then the unit step of its last stretch.
  if (Array.isArray(direction)) {
    const [ux, uy] = direction;
    const [bx, by] = [x - ux * a, y - uy * a];
    return [
      [x, y],
      [bx + uy * (a / 2), by - ux * (a / 2)],
      [bx - uy * (a / 2), by + ux * (a / 2)],
    ];
  }
  const shapes = {
    down: [
      [x, y],
      [x - a / 2, y - a],
      [x + a / 2, y - a],
    ],
    up: [
      [x, y],
      [x - a / 2, y + a],
      [x + a / 2, y + a],
    ],
    right: [
      [x, y],
      [x - a, y - a / 2],
      [x - a, y + a / 2],
    ],
    left: [
      [x, y],
      [x + a, y - a / 2],
      [x + a, y + a / 2],
    ],
  };
  return shapes[/** @type {keyof typeof shapes} */ (direction)];
}

const statusOf = (relations) =>
  relations.some(({ status }) => status === "retired")
    ? "retired"
    : relations.some(({ status }) => status === "planned")
      ? "planned"
      : null;

/**
 * What a mark that stands for some relations carries by the table of lines, whether it is a line or a matrix's
 * cell: its relations' status, retired before planned; whether it carries emphasis, as a mark into the view's hub
 * does, or a mark its figure marks, unless it is retired; whether other relations of the view already lead to it, drawn
 * in its own short dash; its colour, faint for a retired mark and the hub's colour for an emphasised one; its weight; its
 * pattern, or none; and the rows of the table it draws.
 * @param {ReadonlyArray<{ to: string, status?: string | null, implied?: boolean }>} relations
 * @param {string | null} hub the view's hub, or none where the plates draw no strips
 * @param {ReturnType<typeof import("./tokens.mjs").linesOf>} lines
 * @param {{ faint: string, line: string, hub: string }} colors
 * @param {boolean} [marked] whether the mark carries emphasis where it is not retired: by default, where it leads
 *   into the hub
 */
export function lineLook(
  relations,
  hub,
  lines,
  colors,
  marked = hub !== null && relations.every(({ to }) => to === hub),
) {
  const status = statusOf(relations);
  const heavy = marked && status !== "retired";
  // A relation a reader reaches through another line of the view is drawn in a short dash at a relation's weight: the
  // main chain stands out of the lines that only repeat it by their pattern, and the fact of the direct connection is
  // still on the sheet. A status's pattern, which says more, wins over it.
  const implied = !heavy && relations.every(({ implied: faint }) => faint === true);
  return {
    status,
    heavy,
    implied,
    color: status === "retired" ? colors.faint : heavy ? colors.hub : colors.line,
    weight: lines.stroke(heavy),
    dash: status ? lines.status(status) : implied ? lines.implied() : null,
    rows: [heavy ? "emphasis" : implied ? "implied" : "relation", ...(status ? [status] : [])],
  };
}

/** A point moved toward another by a distance. */
const toward = ([x, y], [tx, ty], by) => {
  const length = Math.hypot(tx - x, ty - y);
  return [x + ((tx - x) / length) * by, y + ((ty - y) / length) * by];
};

/**
 * Draw every relation's line and arrowhead, and with the plates' measured
 * facts each relation's count of cited files. With those facts the lines into
 * the view's hub are drawn with emphasis, so a reader finds what the view
 * draws on: at the table's heavier stroke, in the hub's colour, with a larger
 * arrowhead that the line ends inside, so no round cap shows beside it. A
 * planned line into the hub is heavy too; a retired one keeps its faint colour,
 * its weight and its dots. Without them every line is drawn alike. A figure
 * that marks lines of its own (`line`, the spine's path along its stations)
 * gives those lines the emphasis in place of the lines into the hub, with
 * strips or without, so that its heavy line means one thing.
 * @param {any} layout
 * @param {{ view: any, facts?: import("./strip.mjs").Facts | null,
 *   counts?: import("./strip.mjs").Facts | null, styles: any, metrics: any,
 *   typefaces: any,
 *   colors: any, lines: ReturnType<typeof import("./tokens.mjs").linesOf>,
 *   at: (x: number) => number, down: (y: number) => number,
 *   text: Function, shapes: string[], rects: any[],
 *   marks: Array<{ x: number, y: number, width: number, height: number }>, ring?: number }} scene
 *   `marks` are the parts, labels and frame a count may not touch, `ring` the widest ring a sheet sets on a run in
 *   the figure's px (0 off a sheet); `facts` are the plates' measured facts the
 *   lines read their view's hub from, and `counts` those they read each relation's count from, each none where the
 *   figure does not draw that mark (`factsFor` of `./strip.mjs`).
 * @returns {{ rows: Set<string>, touching: string[],
 *   paths: Array<{ relations: ReturnType<typeof named>[], points: number[][] }> }} the rows of the table drawn, the
 *   relations whose count has no clear place, and each path stroked, in the order drawn, with the relations it is
 *   stroked for and the points its path is written from
 */
export function drawLines(layout, scene) {
  const { view, styles, metrics, typefaces, colors: C, lines } = scene;
  const { at, down, text, shapes, rects } = scene;
  const seen = scene.facts ? scene.facts.view(view) : null;
  const hub = seen ? seen.hub : null;
  const marking = layout.paths.some(({ line }) => line);
  const look = (relations, line = false) =>
    lineLook(relations, hub, lines, C, marking ? line : undefined);
  const arrows = layout.arrows.map((arrow) => {
    const { heavy, color } = look(arrow.relations, arrow.line);
    const size = metrics.wire.arrow * lines.arrow(heavy);
    const tip = { ...arrow, x: at(arrow.x), y: down(arrow.y) };
    return { heavy, size, tip, corners: headOf(tip, size), color };
  });
  const paths = layout.paths.map(({ relations, points, line }) => {
    const { heavy, weight, color } = look(relations, line);
    return {
      relations,
      heavy,
      moved: points.map(([x, y]) => [at(x), down(y)]),
      weight,
      color,
    };
  });
  // What a count may not touch: the marks the figure gives, every line's stretches and every arrowhead.
  const marks = [...scene.marks];
  for (const { moved, weight } of paths)
    for (let index = 1; index < moved.length; index += 1) {
      const [x1, y1] = moved[index - 1];
      const [x2, y2] = moved[index];
      if (slanted(moved[index - 1], moved[index])) {
        marks.push(...stretchBoxes(moved[index - 1], moved[index], weight / 2));
        continue;
      }
      marks.push({
        x: Math.min(x1, x2) - weight / 2,
        y: Math.min(y1, y2) - weight / 2,
        width: Math.abs(x2 - x1) + weight,
        height: Math.abs(y2 - y1) + weight,
      });
    }
  for (const { corners } of arrows) {
    const xs = corners.map(([x]) => x);
    const ys = corners.map(([, y]) => y);
    const [x, y] = [Math.min(...xs), Math.min(...ys)];
    marks.push({
      x,
      y,
      width: Math.max(...xs) - x,
      height: Math.max(...ys) - y,
    });
  }
  const runs = scene.counts ? citationRuns(scene.counts.view(view).cited, layout) : new Map();
  /** @type {string[]} */
  const touching = [];
  const standsOn = partAt(layout);
  const stroked = [];
  // Where a reader must tell a crossing from a joint (IEEE Std 315-1975 §3.1.5, §3.1.6): the stretches the wires run
  // here, so that a crossing is drawn with a gap and a wire that ends on another with a dot.
  /** @type {Array<{ of: number, weight: number, vertical: boolean, x1: number, x2: number, y1: number, y2: number,
   *   length: number }>} */
  const grid = [];
  paths.forEach(({ moved, weight }, of) => {
    for (let place = 1; place < moved.length; place += 1) {
      const [a, b] = [moved[place - 1], moved[place]];
      if (slanted(a, b)) continue;
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (length < 0.5) continue;
      grid.push({
        of,
        weight,
        vertical: Math.abs(a[0] - b[0]) < 0.5,
        x1: Math.min(a[0], b[0]),
        x2: Math.max(a[0], b[0]),
        y1: Math.min(a[1], b[1]),
        y2: Math.max(a[1], b[1]),
        length,
      });
    }
  });
  const owners = layout.paths.map(({ relations, trunk, branch }) => ({
    owner: relations.map(({ id }) => id).join(","),
    trunk,
    branch,
  }));
  /** The rows of the table of lines the figure draws. */
  /** @type {Set<string>} */
  const rows = new Set();
  /** The points of a wire where another wire crosses it, cut into a gap. */
  /** @type {Map<number, number[][]>} */
  const cuts = new Map();
  for (let i = 0; i < grid.length; i += 1)
    for (let j = i + 1; j < grid.length; j += 1) {
      const [a, b] = [grid[i], grid[j]];
      if (a.of === b.of || a.vertical === b.vertical) continue;
      if (kin(owners[a.of], owners[b.of])) continue;
      const [v, h] = a.vertical ? [a, b] : [b, a];
      if (v.x1 <= h.x1 + 0.5 || v.x1 >= h.x2 - 0.5 || h.y1 <= v.y1 + 0.5 || h.y1 >= v.y2 - 0.5)
        continue;
      // The shorter run takes the gap, so the longer one stays the one line a reader follows.
      const of = a.length <= b.length ? a.of : b.of;
      cuts.set(of, [...(cuts.get(of) ?? []), [v.x1, h.y1]]);
    }
  // A wire that ends on another wire it is joined with is a joint, and a joint a reader must see: a dot on it.
  /** @type {Array<{ at: number[], weight: number, color: string }>} */
  const joints = [];
  // Two wires that end on a third at one place, one from either side, are one joint and one dot.
  const jointAt = (at) =>
    joints.find((one) => Math.abs(one.at[0] - at[0]) < 0.5 && Math.abs(one.at[1] - at[1]) < 0.5);
  paths.forEach(({ moved, weight, color }, of) => {
    const scene = layout.paths[of].points;
    for (const [place, point] of [
      [0, moved[0]],
      [moved.length - 1, moved.at(-1)],
    ]) {
      if (standsOn(scene[place])) continue;
      for (const span of grid) {
        if (span.of === of || !kin(owners[of], owners[span.of])) continue;
        const inside = span.vertical
          ? Math.abs(point[0] - span.x1) < 0.5 &&
            point[1] > span.y1 + 0.5 &&
            point[1] < span.y2 - 0.5
          : Math.abs(point[1] - span.y1) < 0.5 &&
            point[0] > span.x1 + 0.5 &&
            point[0] < span.x2 - 0.5;
        if (!inside) continue;
        const heavier = Math.max(weight, span.weight);
        const drawn = jointAt(point);
        if (drawn) drawn.weight = Math.max(drawn.weight, heavier);
        else joints.push({ at: point, weight: heavier, color });
        rows.add("joint");
      }
    }
  });
  for (const [index, { relations, heavy, moved, weight }] of paths.entries()) {
    const { color, dash: pattern, rows: marked } = look(relations, layout.paths[index].line);
    const dash = pattern ? ` stroke-dasharray="${pattern}"` : "";
    const ink = {
      kind: "stroke",
      weight: DARKNESS.stroke * darkness(color, C.paper),
    };
    for (const row of marked) rows.add(row);
    // A heavy line stops half a head short of each tip it carries, inside the head.
    const headAt = (point) =>
      arrows.find(
        ({ tip }) => Math.abs(tip.x - point[0]) < 0.5 && Math.abs(tip.y - point[1]) < 0.5,
      );
    const drawn = heavy
      ? moved.map((point, place) => {
          const next =
            place === 0 ? moved[1] : place === moved.length - 1 ? moved[place - 1] : null;
          const head = next && headAt(point);
          return head ? toward(point, next, head.size / 2) : point;
        })
      : moved;
    const relationsNamed = strokedFor(layout.paths[index], standsOn).map(named);
    const pieces = strokes(
      drawn,
      metrics.wire.radius,
      cuts.get(index) ?? [],
      lines.meet().gap * weight,
    );
    // A cut too near a stretch's end is left uncut (`spans`): the figure draws a crossing's gap only where a line is
    // stroked in more runs than its turns alone would make.
    if (pieces.length > strokes(drawn, metrics.wire.radius, [], 0).length) rows.add("crossing");
    for (const run of pieces) {
      shapes.push(
        `<path d="${run.d}" fill="none" stroke="${color}" ` +
          `stroke-width="${weight}" stroke-linejoin="round" stroke-linecap="round"${dash}/>`,
      );
      stroked.push({
        relations: relationsNamed,
        points: run.points.map(([x, y]) => [fixed(x), fixed(y)]),
      });
    }
    for (const [x, y] of moved)
      rects.push({
        x: x - weight,
        y: y - weight,
        width: 2 * weight,
        height: 2 * weight,
        ...ink,
      });
    // A wire fills its whole run, not just its corners: a long horizontal or
    // vertical stretch is ink a reader sees, so the balance measure counts it.
    for (let place = 1; place < moved.length; place += 1) {
      const [x1, y1] = moved[place - 1];
      const [x2, y2] = moved[place];
      if (slanted(moved[place - 1], moved[place])) {
        for (const box of stretchBoxes(moved[place - 1], moved[place], weight))
          rects.push({ ...box, ...ink });
        continue;
      }
      rects.push({
        x: Math.min(x1, x2) - weight,
        y: Math.min(y1, y2) - weight,
        width: Math.max(Math.abs(x2 - x1), 2 * weight),
        height: Math.max(Math.abs(y2 - y1), 2 * weight),
        ...ink,
      });
    }
    for (const { id, count, reverse } of runs.get(index) ?? []) {
      rows.add("citations");
      const run = {
        points: reverse ? moved.toReversed() : moved,
        count,
        color,
        radius: metrics.wire.radius,
        style: styles.count,
        ring: scene.ring ?? 0,
      };
      if (!drawCount(run, marks, { text, rects, typefaces })) touching.push(id);
    }
  }
  for (const { corners, color } of arrows) {
    const [p, q, r] = corners;
    shapes.push(
      `<path d="M${fixed(p[0])},${fixed(p[1])} L${fixed(q[0])},${fixed(q[1])} L${fixed(r[0])},${fixed(r[1])} Z" ` +
        `fill="${color}"/>`,
    );
  }
  // The joints last, over every line they join, so none is cut by the line it stands on.
  for (const {
    at: [x, y],
    weight,
    color,
  } of joints)
    shapes.push(
      `<circle cx="${fixed(x)}" cy="${fixed(y)}" r="${fixed(lines.meet().dot * weight)}" fill="${color}"/>`,
    );
  return { rows, touching, paths: stroked };
}
