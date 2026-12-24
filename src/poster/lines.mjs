import { kin, slanted } from "../layout/measure.mjs";
import { DARKNESS, darkness } from "./balance.mjs";
import { stretchBoxes, strokes } from "./lines/strokes.mjs";
import { dashOf, headOf, headShapes, strokeShapes } from "./lines/pen.mjs";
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
 * @param {string | null} hub the view's hub, or none where it has none or the style withholds emphasis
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
 * facts each relation's count of cited files. The lines into
 * the view's hub are drawn with emphasis, so a reader finds what the view
 * draws on: at the table's heavier stroke, in the hub's colour, with a larger
 * arrowhead that the line ends inside, so no round cap shows beside it. A
 * planned line into the hub is heavy too; a retired one keeps its faint colour,
 * its weight and its dots. In a view without a hub every line is drawn alike. A figure
 * that marks lines of its own (`line`, the spine's path along its stations)
 * gives those lines the emphasis in place of the lines into the hub, with
 * strips or without, so that its heavy line means one thing.
 * @param {any} layout
 * @param {{ view: any, facts?: import("./strip.mjs").Facts | null,
 *   counts?: import("./strip.mjs").Facts | null, omits?: readonly string[] | null, styles: any, metrics: any,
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
  // A style that withholds emphasis (`omits`) draws a spine's path at the one weight too.
  const saved = Boolean(scene.omits?.includes("emphasis"));
  const look = (relations, line = false) =>
    lineLook(relations, hub, lines, C, marking ? line && !saved : undefined);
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
  // here, so that a wire that crosses another runs over it on a bridge and one that ends on another takes a dot.
  /** @type {Array<{ of: number, weight: number, vertical: boolean, x1: number, x2: number, y1: number, y2: number }>} */
  const grid = [];
  paths.forEach(({ moved, weight }, of) => {
    for (let place = 1; place < moved.length; place += 1) {
      const [a, b] = [moved[place - 1], moved[place]];
      if (slanted(a, b)) continue;
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.5) continue;
      grid.push({
        of,
        weight,
        vertical: Math.abs(a[0] - b[0]) < 0.5,
        x1: Math.min(a[0], b[0]),
        x2: Math.max(a[0], b[0]),
        y1: Math.min(a[1], b[1]),
        y2: Math.max(a[1], b[1]),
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
  /** Where each wire runs over another, on a bridge, or under one, in a gap. */
  /** @type {Map<number, import("./lines/strokes.mjs").Meeting[]>} */
  const meetings = new Map();
  const { arch, gap } = lines.meet();
  const meets = (/** @type {number} */ of, /** @type {any} */ meeting) =>
    meetings.set(of, [...(meetings.get(of) ?? []), meeting]);
  /** The crossings of two wires that are not joined, from left to right and from the top down. */
  const crossed = grid
    .flatMap((h) =>
      h.vertical
        ? []
        : grid.flatMap((v) =>
            v.vertical &&
            v.of !== h.of &&
            !kin(owners[v.of], owners[h.of]) &&
            v.x1 > h.x1 + 0.5 &&
            v.x1 < h.x2 - 0.5 &&
            h.y1 > v.y1 + 0.5 &&
            h.y1 < v.y2 - 0.5
              ? [{ h, v, x: v.x1, y: h.y1 }]
              : [],
          ),
    )
    .sort((a, b) => a.y - b.y || a.x - b.x);
  if (crossed.length) rows.add("crossing");
  // A bridge asks its radius and a turn's of each stretch on either side of it, and its own length from the one before.
  const room = arch + metrics.wire.radius;
  /** Where the last bridge of each stretch stands. */
  const last = new Map();
  for (const { h, v, x, y } of crossed) {
    const [left, right, above, below] = [x - h.x1, h.x2 - x, y - v.y1, v.y2 - y].map(
      (length) => length >= room,
    );
    const spaced = (/** @type {typeof h} */ span, /** @type {number} */ at) =>
      at - (last.get(span) ?? -Infinity) >= 2 * arch + gap;
    // The level line runs over the upright one, on every plate alike; near its own turn, or beside another bridge, the
    // upright one runs over it. The line below is broken either side of the bridge's crown, so no ink of the two
    // touches. Where neither has room for a bridge, the upright line is broken either side of the level one.
    if (left && right && above && spaced(h, x)) {
      last.set(h, x);
      meets(h.of, { at: [x, y], half: arch, over: true });
      meets(v.of, { at: [x, y - arch], half: gap * h.weight });
    } else if (above && below && spaced(v, y)) {
      // The upright line's bridge arches to the right, clear of the level line's turn on its left.
      last.set(v, y);
      meets(v.of, { at: [x, y], half: arch, over: true });
      meets(h.of, { at: [x + arch, y], half: gap * v.weight });
    } else meets(v.of, { at: [x, y], half: gap * h.weight });
  }
  // Where wires that are joined meet in three directions or more, a dot says that they are (IEEE Std 315-1975 §3.1.6),
  // whether one ends on another's run, at its turn or at its end. Wires that go on, or turn, meet in two.
  /** @type {Array<{ at: number[], weight: number, color: string }>} */
  const joints = [];
  paths.forEach(({ moved, color }, of) => {
    const scene = layout.paths[of].points;
    for (const [place, [x, y]] of [
      [0, moved[0]],
      [moved.length - 1, moved.at(-1)],
    ]) {
      if (standsOn(scene[place])) continue;
      if (joints.some(({ at }) => Math.abs(at[0] - x) < 0.5 && Math.abs(at[1] - y) < 0.5)) continue;
      const met = grid.filter(
        (span) =>
          (span.of === of || kin(owners[of], owners[span.of])) &&
          x > span.x1 - 0.5 &&
          x < span.x2 + 0.5 &&
          y > span.y1 - 0.5 &&
          y < span.y2 + 0.5,
      );
      const ways = [
        met.some(({ x1 }) => x1 < x - 0.5),
        met.some(({ x2 }) => x2 > x + 0.5),
        met.some(({ y1 }) => y1 < y - 0.5),
        met.some(({ y2 }) => y2 > y + 0.5),
      ];
      if (ways.filter(Boolean).length < 3) continue;
      joints.push({ at: [x, y], weight: Math.max(...met.map(({ weight }) => weight)), color });
      rows.add("joint");
    }
  });
  for (const [index, { relations, heavy, moved, weight }] of paths.entries()) {
    const { color, dash: pattern, rows: marked } = look(relations, layout.paths[index].line);
    const dash = dashOf(pattern);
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
    for (const run of strokes(drawn, metrics.wire.radius, meetings.get(index))) {
      shapes.push(...strokeShapes(run, { color, weight, dash, seed: 100 + index * 13 }, C));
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
  for (const [place, { corners, color }] of arrows.entries()) {
    shapes.push(...headShapes(corners, color, 500 + place * 29, C));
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
