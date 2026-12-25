import assert from "node:assert/strict";
import test from "node:test";
import { platesFacts } from "../src/facts/plates.mjs";
import { validateModel as validateSchema } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates, compositionWarnings } from "../src/poster/compose/plates.mjs";
import { paletteStyle } from "../src/style.mjs";
import { pathOf } from "../src/poster/compose/spine-path.mjs";
import {
  HOUSE_STYLE,
  POSTER,
  colorsOf,
  figureMetrics,
  figureStyles,
  linesOf,
} from "../src/poster/tokens.mjs";
import { minimalModel, validateStyled as validateModel } from "./fixtures/models.mjs";
import {
  INDIGO,
  arrowsOf,
  icons,
  part,
  platesIn,
  stripStyle,
  typefaces,
  wiresOf,
} from "./fixtures/strips.mjs";

// A view whose author names the spine is drawn along its main path (src/poster/compose/spine-path.mjs, spine.mjs,
// spine-fold.mjs, spine-wires.mjs), folded into rows in the region its page gives every figure; where none can be drawn
// there the plate keeps its rows and the build is warned.

/**
 * A model of stations `s1` to `sN` and one view of them all, which names the spine, its relations each `[from, to]` by
 * station number; `views` gives other views in its place; `outside` names the stations that are tools outside the
 * repository; `reversed` lists the stations from the last.
 * @param {number} count
 * @param {Array<[number, number]>} pairs
 * @param {{ views?: object[], outside?: string[], reversed?: boolean }} [options]
 */
function stationsModel(count, pairs, options = {}) {
  const { views, outside = [] } = options;
  const numbered = Array.from({ length: count }, (_, index) => `s${index + 1}`);
  const ids = options.reversed ? numbered.toReversed() : numbered;
  const tool = { label: "external tool", category: "external", icon: "wrench" };
  return validateModel(
    minimalModel({
      ...(outside.length ? { kinds: { tool } } : {}),
      components: ids.map((id) => ({
        id,
        label: `Station ${id.slice(1)}`,
        ...(outside.includes(id) ? { kind: "tool" } : {}),
      })),
      relations: pairs.map(([from, to], index) => ({
        id: `r${index}`,
        from: `s${from}`,
        to: `s${to}`,
        label: "feeds",
      })),
      views: views ?? [{ id: "line", members: ids, composition: "spine" }],
    }),
  );
}

/** Each station feeding the next, from `s1` to `sN`. */
const chain = (/** @type {number} */ count) =>
  /** @type {Array<[number, number]>} */ (
    Array.from({ length: count - 1 }, (_, index) => [index + 1, index + 2])
  );

/** Whether two px lie within half a pixel. */
const near = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a - b) < 0.5;

/** A model's views, planned as the build plans them. */
const viewsOf = (model) => planViews(model, async () => ({ fits: true, width: 1, height: 1 }));

/** A model's plates, each view composed in the house's style. */
async function platesOf(model) {
  return composePlates(model, await viewsOf(model), typefaces, icons);
}

/**
 * Six stations in a chain, a branch off the third (`s7`) and a relation from the second to the fifth, which skips
 * stations: a sequence with each kind of wire a spine draws.
 */
const SEQUENCE = () => stationsModel(7, [...chain(6), [3, 7], [2, 5]]);

test("a spine plate records its kind, its stations and its rows", async () => {
  const [plate] = await platesOf(SEQUENCE());
  const { kind, stations, rows, refused } = plate.composition;
  assert.deepEqual({ kind, refused }, { kind: "spine", refused: undefined });
  assert.deepEqual(stations, ["s1", "s2", "s3", "s4", "s5", "s6"]);
  assert.equal(
    rows.reduce((sum, count) => sum + count, 0),
    stations.length,
  );
  assert.ok(rows.length >= 2, `${rows.length} rows`);
  assert.equal(plate.unfitted, undefined);
  assert.deepEqual(compositionWarnings([plate]), []);
});

test("a spine plate draws every line across and down and keeps its cards off the frame by the grid's margin", async () => {
  const [plate] = await platesOf(SEQUENCE());
  for (const { relations, points } of plate.report.paths)
    for (let index = 1; index < points.length; index += 1) {
      const [[x0, y0], [x1, y1]] = [points[index - 1], points[index]];
      assert.ok(
        Math.abs(x1 - x0) < 0.5 || Math.abs(y1 - y0) < 0.5,
        `${relations.map(({ id }) => id)} runs at a slant from ${[x0, y0]} to ${[x1, y1]}`,
      );
    }
  const margin = figureMetrics(figureStyles(POSTER.steps[plate.step])).spacing.rowPad;
  for (const { id, box } of plate.report.parts) {
    assert.ok(box.x >= margin && box.y >= margin, `${id} at ${box.x}, ${box.y}`);
    assert.ok(box.x + box.width <= plate.width - margin, `${id} reaches ${box.x + box.width}`);
    assert.ok(box.y + box.height <= plate.height - margin, `${id} reaches ${box.y + box.height}`);
  }
});

test("a spine draws its path as the heavy line, which its key names, with a heavy arrowhead under each turn", async () => {
  const [plate] = await platesOf(SEQUENCE());
  const lines = linesOf(HOUSE_STYLE.lines);
  const wires = wiresOf(plate.svg);
  // The five relations along the path are stroked at the hub lines' weight. The branch and the skip keep a relation's
  // own weight; the skip joins two stations the path already leads between, so it is drawn in the implied line's short
  // dash, in a relation's colour (lines.md).
  assert.equal(wires.filter(({ width }) => width === lines.stroke(true)).length, 5);
  assert.equal(wires.filter(({ width }) => width === lines.stroke(false)).length, 2);
  const colors = colorsOf(HOUSE_STYLE.tokens);
  assert.deepEqual(
    wires
      .filter(({ dash }) => dash !== null)
      .map(({ dash, width, stroke }) => [dash, width, stroke]),
    [[lines.implied(), lines.stroke(false), colors.line]],
  );
  assert.deepEqual(
    plate.legend.filter(({ label }) => label === "main path").map(({ weight }) => weight),
    [lines.stroke(true)],
  );
  // The key names the dashed line too, at the weight, in the colour and in the dash the skip is drawn in.
  assert.deepEqual(
    plate.legend
      .filter(({ shape }) => shape === lines.key("implied"))
      .map(({ weight, color, dash }) => [weight, color, dash]),
    [[lines.stroke(false), colors.line, lines.implied()]],
  );
  // Each turn's arrowhead stands on a heavy wire's upright, pointing down, as large as the heavy line's arrowheads.
  const uprights = wires
    .filter(({ width }) => width === lines.stroke(true))
    .flatMap(({ points }) => points.slice(1).map((q, index) => [points[index], q]))
    .filter(([p, q]) => near(p[0], q[0]) && !near(p[1], q[1]));
  const heads = arrowsOf(plate.svg);
  const onTurns = heads.filter(({ x, y }) =>
    uprights.some(
      ([p, q]) => near(p[0], x) && Math.min(p[1], q[1]) < y && y < Math.max(p[1], q[1]),
    ),
  );
  assert.equal(onTurns.length, plate.composition.rows.length - 1);
  const sizes = heads.map(({ size }) => size);
  assert.ok(Math.max(...sizes) > Math.min(...sizes));
  for (const { x, y, size } of onTurns) {
    assert.equal(size, Math.max(...sizes), `the turn's arrowhead at ${x}, ${y}`);
    const [, ...base] = /** @type {RegExpExecArray} */ (
      new RegExp(`<path d="M${x},${y} L[\\d.-]+,([\\d.-]+) L[\\d.-]+,([\\d.-]+) Z"`, "u").exec(
        plate.svg,
      )
    );
    assert.ok(
      base.every((one) => Number(one) < y),
      `the turn's arrowhead at ${x}, ${y} points down`,
    );
  }
});

test("a line that crosses another arches over it there, and only then does the key name the crossing", async () => {
  // The skip from the third station to the last runs across the one from the second to the fifth; without the last
  // station's own relation nothing crosses.
  const lines = linesOf(HOUSE_STYLE.lines);
  const crossings = async (/** @type {Array<[number, number]>} */ pairs) => {
    const model = stationsModel(7, pairs);
    const [plate] = await platesOf(model);
    return {
      broken: wiresOf(plate.svg).length - model.relations.length,
      arched: (plate.svg.match(/ A[\d.]+,[\d.]+ 0 0 1 /gu) ?? []).length,
      keyed: plate.legend
        .filter(({ shape }) => shape === lines.key("crossing"))
        .map(({ weight }) => weight),
    };
  };
  assert.deepEqual(await crossings([...chain(7), [3, 7], [2, 5]]), {
    broken: 0,
    arched: 1,
    keyed: [lines.stroke()],
  });
  assert.deepEqual(await crossings([...chain(6), [3, 7], [2, 5]]), {
    broken: 0,
    arched: 0,
    keyed: [],
  });
});

test("only a relation from a station to the next is the heavy line: a branch beside its station and a reply are not", async () => {
  // Six stations, a tool outside the repository that the first calls, and a reply from the fourth to the third.
  const model = stationsModel(7, [...chain(6), [1, 7], [4, 3]], { outside: ["s7"] });
  const [plate] = await platesOf(model);
  assert.equal(plate.composition.kind, "spine");
  const lines = linesOf(HOUSE_STYLE.lines);
  const widths = wiresOf(plate.svg).map(({ width }) => width);
  assert.deepEqual(
    [lines.stroke(true), lines.stroke(false)].map(
      (one) => widths.filter((width) => width === one).length,
    ),
    [5, 2],
  );
  // The tool stands beside the first station, level with it, beyond the boundary.
  const box = (/** @type {string} */ id) =>
    /** @type {any} */ (plate.report.parts.find((part) => part.id === id)).box;
  assert.ok(box("s7").x + box("s7").width < box("s1").x);
  assert.ok(near(box("s7").y + box("s7").height / 2, box("s1").y + box("s1").height / 2));
});

test("on the plates with strips the key names the main path on a spine plate only, where the hub's lines are plain", async () => {
  const ids = ["s1", "s2", "s3", "s4", "s5", "s6"];
  // The fourth station is the hub: its neighbour on the path and two others send to it.
  const model = stationsModel(6, [...chain(6), [1, 4], [2, 4]], {
    views: [
      { id: "line", title: "Line", members: ids, composition: "spine" },
      { id: "fan", title: "Fan", members: ["s1", "s2", "s3", "s4"] },
    ],
  });
  const parts = new Map(
    ids.map((id, index) => [id, part([[`src/${id}.mjs`, 1000 * (index + 1), index % 3]])]),
  );
  const {
    plates: [line, fan],
  } = await platesIn(model, stripStyle(INDIGO, parts, model));
  assert.equal(line.composition.kind, "spine");
  assert.equal(fan.composition.kind, undefined);
  const heavyRows = (/** @type {any} */ plate) =>
    plate.legend.filter(({ shape }) => shape === "hub").map(({ label }) => label);
  assert.deepEqual(heavyRows(line), ["main path"]);
  assert.deepEqual(heavyRows(fan), ["to Station 4"]);
  const heavy = linesOf(HOUSE_STYLE.lines).stroke(true);
  const heavyWires = (/** @type {any} */ plate) =>
    wiresOf(plate.svg).filter(({ width }) => width === heavy).length;
  // On the spine only the path's five relations are heavy, not the two others into the hub; on the fan the lines
  // into the hub are.
  assert.equal(heavyWires(line), 5);
  assert.ok(heavyWires(fan) > 0);
});

test("a work's languages read one path from the same ids, whatever the order of their parts", async () => {
  // Two paths of five stations through the second and the fifth: by s3 and by s4, alike in every measure.
  const pairs = /** @type {Array<[number, number]>} */ ([
    [1, 2],
    [2, 3],
    [2, 4],
    [3, 5],
    [4, 5],
    [5, 6],
  ]);
  const forward = stationsModel(6, pairs);
  const backward = stationsModel(6, pairs, { reversed: true });
  const [[one], [other]] = await Promise.all([viewsOf(forward), viewsOf(backward)]);
  assert.notDeepEqual(
    one.components.map(({ id }) => id),
    other.components.map(({ id }) => id),
  );
  assert.deepEqual(pathOf(forward, one)?.stations, ["s1", "s2", "s3", "s5", "s6"]);
  assert.deepEqual(pathOf(backward, other)?.stations, ["s1", "s2", "s3", "s5", "s6"]);
});

test("a spine folds four stations or more, sets parts related to none in a row of their own, and warns where none can be", async () => {
  // Four stations fold into two rows of two.
  const [named] = await platesOf(stationsModel(4, chain(4)));
  assert.equal(named.composition.kind, "spine");
  assert.deepEqual(named.composition.rows, [2, 2]);
  assert.equal(named.unfitted, undefined);
  // Two parts related to no station stand in a row of their own off the path's rows.
  const [apart] = await platesOf(stationsModel(7, [...chain(5), [6, 7]]));
  assert.equal(apart.composition.kind, "spine");
  const box = (/** @type {string} */ id) =>
    /** @type {any} */ (apart.report.parts.find((part) => part.id === id)).box;
  const stationRows = new Set(["s1", "s2", "s3", "s4", "s5"].map((id) => box(id).y));
  assert.ok(["s6", "s7"].every((id) => !stationRows.has(box(id).y)));
  // Three stations are too few to fold.
  const [short] = await platesOf(stationsModel(3, chain(3)));
  assert.equal(short.composition.kind, undefined);
  assert.deepEqual(short.composition.refused, { kind: "spine", why: "parts" });
  assert.equal(short.unfitted, "spine");
  assert.deepEqual(
    compositionWarnings([short]).map(({ code, path }) => `${code} ${path}`),
    ["plate_composition_unfitted /views/line/composition"],
  );
});

test("a drawing sheet draws a view-declared spine at one weight and sheets no emphasis row", async () => {
  const ids = ["s1", "s2", "s3", "s4", "s5", "s6"];
  const model = validateSchema(
    minimalModel({
      components: ids.map((id, index) => ({ id, label: `Station ${index + 1}` })),
      relations: chain(6).map(([from, to], index) => ({
        id: `r${index}`,
        from: `s${from}`,
        to: `s${to}`,
        label: "feeds",
      })),
      views: [{ id: "line", title: "Line", members: ids, composition: "spine" }],
      style: "style.json",
    }),
    { styleFile: { path: "style.json", sha256: null, parsed: { house: "drawing" } } },
  );
  const facts = platesFacts(model, { state: "none", records: [], owned: new Map() }, null);
  const style = paletteStyle(model, facts).style;
  const views = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, style),
  );
  const [plate] = composePlates(model, views, typefaces, icons, style);
  assert.equal(plate.composition.kind, "spine");
  assert.ok(!plate.lines.includes("emphasis"), `rows: ${plate.lines.join(", ")}`);
  const heavy = linesOf(HOUSE_STYLE.lines).stroke(true);
  assert.equal(
    wiresOf(plate.svg).filter(({ width }) => width === heavy).length,
    0,
    "no wire at the emphasis weight",
  );
});

test("a spine whose first or last station lies outside the repository sets that end beyond the boundary beside its neighbour", async () => {
  const box = (/** @type {any} */ plate, /** @type {string} */ id) =>
    /** @type {any} */ (plate.report.parts.find((/** @type {any} */ part) => part.id === id)).box;
  const straight = (/** @type {any} */ plate, /** @type {string} */ ids) =>
    /** @type {any} */ (
      plate.report.paths.find(
        (/** @type {any} */ { relations }) =>
          relations.map((/** @type {any} */ { id }) => id).join("+") === ids,
      )
    ).points.length;
  // The first station outside: it stands left of the second in its row, joined by one straight wire.
  const [first] = await platesOf(stationsModel(6, chain(6), { outside: ["s1"] }));
  assert.equal(first.composition.kind, "spine");
  assert.equal(first.unfitted, undefined);
  assert.ok(box(first, "s1").x + box(first, "s1").width <= box(first, "s2").x);
  assert.ok(near(box(first, "s1").y, box(first, "s2").y));
  assert.equal(straight(first, "r0"), 2);
  // The last station outside: it stands right of the fifth in the foot row, joined by one straight wire.
  const [last] = await platesOf(stationsModel(6, chain(6), { outside: ["s6"] }));
  assert.equal(last.composition.kind, "spine");
  assert.ok(box(last, "s6").x >= box(last, "s5").x + box(last, "s5").width);
  assert.ok(near(box(last, "s6").y, box(last, "s5").y));
  assert.equal(straight(last, "r4"), 2);
  // Both ends outside: each stands beside its neighbour, the four stations inside fold into two rows of two.
  const [both] = await platesOf(stationsModel(6, chain(6), { outside: ["s1", "s6"] }));
  assert.equal(both.composition.kind, "spine");
  assert.deepEqual(both.composition.rows, [3, 3]);
  assert.equal(straight(both, "r0"), 2);
  assert.equal(straight(both, "r4"), 2);
  // Laid out from the last station, the same path folds to its own rows and keeps the first station beside its
  // neighbour with one straight wire.
  const [folded] = await platesOf(stationsModel(6, chain(6), { reversed: true }));
  assert.equal(folded.composition.kind, "spine");
  assert.equal(folded.unfitted, undefined);
  assert.ok(near(box(folded, "s1").y, box(folded, "s2").y));
  assert.equal(straight(folded, "r0"), 2);
});
