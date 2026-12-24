import assert from "node:assert/strict";
import test from "node:test";
import { drawLines } from "../src/poster/lines.mjs";
import { POSTER, colorsOf, figureMetrics, figureStyles, linesOf } from "../src/poster/tokens.mjs";
import { BROKEN, TABLE } from "./fixtures/line-tables.mjs";
import { INDIGO, files, lineFacts, typefaces } from "./fixtures/strips.mjs";

// A bound channel follows its fact: with the layout held, a change of the hub changes the weight of the lines
// into the old and the new hub and nothing else, and one more cited file changes one number and nothing else.

const styles = figureStyles(POSTER.steps[0]);
const metrics = figureMetrics(styles);

/** Six parts in two rows: three sources above, and below them the two parts they lead to and one more. */
const cards = new Map(
  ["a", "b", "c", "h", "g", "x"].map((id, index) => [
    id,
    { x: 200 * (index % 3), y: index < 3 ? 0 : 300, width: 100, height: 50 },
  ]),
);

/** A relation and the line the layout drew for it: down from its source, across, and down into where it ends. */
function wired(id, from, port, end, track, cited) {
  const start = cards.get(from).x + port;
  const points = [
    [start, 50],
    [start, track],
    [end, track],
    [end, 300],
  ];
  return { id, from, points, files: files(cited), arrow: { x: end, y: 300, direction: "down" } };
}

/** The lines as the layout holds them, whatever the relations' targets say: three end on h, two on g, one on x. */
const WIRES = [
  wired("a-h", "a", 20, 30, 100, 2),
  wired("b-h", "b", 20, 50, 130, 1),
  wired("c-h", "c", 20, 70, 160, 3),
  wired("a-g", "a", 80, 220, 190, 0),
  wired("b-g", "b", 80, 260, 220, 4),
  wired("c-x", "c", 80, 450, 250, 1),
];

/** Draw the held layout for the given targets and cited files, in a table of lines. */
function drawn(targets, table = TABLE, cited = {}, marks = []) {
  const relations = WIRES.map(({ id, from, files: own }) => ({
    id,
    from,
    to: targets[id],
    files: cited[id] ? files(cited[id]) : own,
  }));
  const layout = {
    cards,
    paths: WIRES.map(({ points }, index) => ({ relations: [relations[index]], points })),
    arrows: WIRES.map(({ arrow }, index) => ({ ...arrow, relations: [relations[index]] })),
  };
  const shapes = [];
  const runs = [];
  const { touching, paths } = drawLines(layout, {
    facts: lineFacts({ relations }),
    counts: lineFacts({ relations }),
    view: { relations },
    styles,
    metrics,
    typefaces,
    colors: colorsOf(INDIGO),
    lines: linesOf(table),
    at: (x) => x,
    down: (y) => y,
    text: (layer, value, x, top) => runs.push({ value, x, top }),
    shapes,
    rects: [],
    marks,
  });
  const widths = shapes
    .filter((shape) => shape.includes('fill="none"'))
    .map((shape) => Number(/stroke-width="([\d.]+)"/u.exec(shape)[1]));
  return {
    shapes,
    runs,
    touching,
    // A wire another crosses is stroked in runs, one either side of each gap: a wire's weight is that of its first run,
    // found by the relation the drawing says the run is stroked for.
    widths: Object.fromEntries(
      WIRES.map(({ id }) => [
        id,
        widths[paths.findIndex(({ relations: stroked }) => stroked.some((one) => one.id === id))],
      ]),
    ),
  };
}

const TARGETS = { "a-h": "h", "b-h": "h", "c-h": "h", "a-g": "g", "b-g": "g", "c-x": "x" };
/** One relation's target changed: two relations now end at h and three at g, so the hub moves from h to g. */
const MOVED = { ...TARGETS, "c-h": "g" };

/** The ids of the lines whose weight differs between two drawings. */
const reweighed = (before, after) =>
  Object.keys(before.widths).filter((id) => before.widths[id] !== after.widths[id]);

/** The invariant: in a table of lines, moving the hub changes the weight of the lines into the two parts alone. */
function assertHubFollowed(table) {
  assert.deepEqual(
    reweighed(drawn(TARGETS, table), drawn(MOVED, table)),
    ["a-h", "b-h", "a-g", "b-g"],
    "row emphasis: the lines into the old and the new hub change weight, and no other",
  );
}

test("moving the hub changes the weight of the lines into the old and the new hub, and of no other line", () => {
  const before = drawn(TARGETS);
  const after = drawn(MOVED);
  const { relation, emphasis } = TABLE.rows;
  const [light, heavy] = [relation.stroke, relation.stroke * emphasis.factor];
  assert.deepEqual(before.widths, {
    "a-h": heavy,
    "b-h": heavy,
    "c-h": heavy,
    "a-g": light,
    "b-g": light,
    "c-x": light,
  });
  // The lines into h grow light and those into g heavy; the moved relation ends at the hub before and after.
  assertHubFollowed(TABLE);
  assert.deepEqual([after.widths["c-h"], after.widths["c-x"]], [heavy, light]);
  // No count moved or changed: weight alone follows the hub.
  assert.deepEqual(after.runs, before.runs);
});

test("on a table whose emphasis has a relation's weight, the test that moves the hub fails and names the row", () => {
  assert.throws(() => assertHubFollowed(BROKEN.idleEmphasis), /row emphasis/u);
});

test("one more cited file changes that relation's number and no other mark", () => {
  const before = drawn(TARGETS);
  const after = drawn(TARGETS, TABLE, { "b-g": 5 });
  assert.deepEqual(after.shapes, before.shapes);
  const changed = before.runs.flatMap((run, index) =>
    JSON.stringify(run) === JSON.stringify(after.runs[index]) ? [] : [[run, after.runs[index]]],
  );
  assert.equal(after.runs.length, before.runs.length);
  assert.equal(changed.length, 1);
  const [[was, is]] = changed;
  assert.deepEqual([was.value, is.value], ["4", "5"]);
  assert.deepEqual([is.x, is.top], [was.x, was.top]);
  // Five counts for the five relations that cite files, each written once.
  assert.deepEqual(before.runs.map(({ value }) => value).sort(), ["1", "1", "2", "3", "4"]);
});

test("a short stretch crossed near both ends draws nothing past its own end", () => {
  // The relation's gap (meet().gap * weight): a cut at gap/2 lifts the pen past the start, and one at 2 * gap reaches
  // the 2.5 * gap stretch's end, so the two cover its whole length and no stub is drawn beyond it.
  const gap = linesOf(TABLE).meet().gap * TABLE.rows.relation.stroke;
  const end = 2.5 * gap;
  const [h, v1, v2] = ["h", "v1", "v2"].map((id, index) => ({
    id,
    from: `s${index}`,
    to: `t${index}`,
    files: files(0),
  }));
  const relations = [h, v1, v2];
  const layout = {
    cards: new Map(),
    paths: [
      {
        relations: [h],
        points: [
          [0, 50],
          [end, 50],
        ],
      },
      {
        relations: [v1],
        points: [
          [gap / 2, 0],
          [gap / 2, 100],
        ],
      },
      {
        relations: [v2],
        points: [
          [2 * gap, 0],
          [2 * gap, 100],
        ],
      },
    ],
    arrows: [],
  };
  const { paths } = drawLines(layout, {
    facts: lineFacts({ relations }),
    counts: lineFacts({ relations }),
    view: { relations },
    styles,
    metrics,
    typefaces,
    colors: colorsOf(INDIGO),
    lines: linesOf(TABLE),
    at: (x) => x,
    down: (y) => y,
    text: () => {},
    shapes: [],
    rects: [],
    marks: [],
  });
  for (const { points } of paths)
    for (const [x] of points)
      assert.ok(x <= end + 1e-6, `a point at ${x} past the stretch's end ${end}`);
});

/** Draw wires given by their points alone; two of one trunk are joined. */
function led(wires) {
  const paths = wires.map(({ id, points, trunk, branch }) => {
    const relation = { id, from: `${id}-from`, to: `${id}-to`, files: files(0) };
    return {
      relations: [relation],
      points,
      ...(trunk ? { trunk } : {}),
      ...(branch ? { branch } : {}),
    };
  });
  const relations = paths.map(({ relations: [one] }) => one);
  const shapes = [];
  const { rows: lines } = drawLines(
    { cards: new Map(), paths, arrows: [] },
    {
      facts: lineFacts({ relations }),
      counts: null,
      view: { relations },
      styles,
      metrics,
      typefaces,
      colors: colorsOf(INDIGO),
      lines: linesOf(TABLE),
      at: (x) => x,
      down: (y) => y,
      text: () => {},
      shapes,
      rects: [],
      marks: [],
    },
  );
  return { shapes: shapes.join("\n"), lines };
}

test("of two lines that cross, the level one runs over the other on a bridge and the two touch nowhere", () => {
  const { shapes } = led([
    {
      id: "level",
      points: [
        [0, 50],
        [200, 50],
      ],
    },
    {
      id: "upright",
      points: [
        [100, 0],
        [100, 100],
      ],
    },
  ]);
  const { arch, gap } = linesOf(TABLE).meet();
  assert.match(
    shapes,
    new RegExp(`d="M0,50 L${100 - arch},50 A${arch},${arch} 0 0 1 ${100 + arch},50 L200,50"`, "u"),
  );
  // The upright line is broken either side of the bridge's crown.
  const half = gap * TABLE.rows.relation.stroke;
  const [upper, lower] = [...shapes.matchAll(/d="M100,([\d.]+) L100,([\d.]+)"/gu)].map(
    ([, a, b]) => [Number(a), Number(b)],
  );
  assert.ok(
    Math.abs(upper[1] - (50 - arch - half)) < 0.1 && Math.abs(lower[0] - (50 - arch + half)) < 0.1,
  );
});

test("near a level line's turn, where a bridge has no room, the upright line runs over it", () => {
  const { shapes } = led([
    {
      id: "level",
      points: [
        [95, 100],
        [95, 50],
        [300, 50],
      ],
    },
    {
      id: "upright",
      points: [
        [100, 0],
        [100, 100],
      ],
    },
  ]);
  const { arch } = linesOf(TABLE).meet();
  assert.match(
    shapes,
    new RegExp(
      `d="M100,0 L100,${50 - arch} A${arch},${arch} 0 0 1 100,${50 + arch} L100,100"`,
      "u",
    ),
  );
});

test("where a bridge has no room the upright line is broken at the crossing, and no crossing is left in ink", () => {
  // Two uprights 12 px apart leave the level line one bridge, and turns beside both leave the upright none.
  const level = [
    [0, 50],
    [200, 50],
  ];
  const { shapes, lines } = led([
    { id: "level", points: level },
    {
      id: "first",
      points: [
        [100, 0],
        [100, 100],
      ],
    },
    {
      id: "second",
      points: [
        [112, 40],
        [112, 100],
      ],
    },
  ]);
  assert.ok(lines.has("crossing"));
  assert.equal((shapes.match(/ A/gu) ?? []).length, 1);
  const half = linesOf(TABLE).meet().gap * TABLE.rows.relation.stroke;
  const broken = [...shapes.matchAll(/d="M112,([\d.]+) L112,([\d.]+)"/gu)].map(([, a, b]) => [
    Number(a),
    Number(b),
  ]);
  assert.ok(
    broken.every(([a, b]) => b <= 50 - half + 0.1 || a >= 50 + half - 0.1),
    JSON.stringify(broken),
  );
});

test("joined lines take a dot wherever they meet in three directions, and none where they go on or turn", () => {
  const [left, top, middle, foot] = [
    [0, 50],
    [100, 0],
    [100, 50],
    [100, 100],
  ];
  const dots = (/** @type {any[]} */ ...wires) =>
    (led(wires.map((one, at) => ({ id: `w${at}`, ...one }))).shapes.match(/<circle /gu) ?? [])
      .length;
  const branch = "hub";
  // A branch ends where its trunk turns, two end where it does, and one where it only goes on.
  assert.equal(
    dots({ trunk: branch, points: [left, middle, foot] }, { branch, points: [top, middle] }),
    1,
  );
  assert.equal(
    dots(
      { branch, points: [left, middle] },
      { branch, points: [top, middle] },
      { trunk: branch, points: [middle, foot] },
    ),
    1,
  );
  assert.equal(
    dots({ branch, points: [left, middle] }, { trunk: branch, points: [middle, foot] }),
    0,
  );
});

test("a count whose own line offers no clear place is reported by its relation's id, and the others are not", () => {
  assert.deepEqual(drawn(TARGETS).touching, []);
  // A mark over the whole of one relation's line, from its source to where it ends.
  const covered = drawn(TARGETS, TABLE, {}, [{ x: 0, y: 40, width: 60, height: 300 }]);
  assert.deepEqual(covered.touching, ["a-h"]);
  // The count is still written, at the first place along its line.
  assert.deepEqual(covered.runs.map(({ value }) => value).sort(), ["1", "1", "2", "3", "4"]);
});
