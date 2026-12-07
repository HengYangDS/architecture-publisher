import assert from "node:assert/strict";
import test from "node:test";
import { loadModel, validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { bestOf, outlineOf } from "../src/poster/compose/rank.mjs";
import { AIGW_MODEL, BROWSER_USE_MODEL, minimalModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// The figure a plate takes in its box (src/poster/compose/rank.mjs): of the compositions that wire best, the largest
// type step, then the outline that covers most of the box (`outlineOf`), among the rows the engine draws and the same
// rows with a lone card set in a neighbouring row; never at a type step smaller than the plan without them sets, and
// the box itself, the plate's width and reading, chosen as before. Only rows the relations derive are so chosen: a
// view that declares its tiers keeps the figure its own order chooses, each tier one row unless it is wider than one.

/** A model's plates, its views planned and composed as the build does them. */
async function composedOf(/** @type {any} */ model) {
  const views = await planViews(model, async (view) => admitsView(model, view, typefaces, icons));
  return composePlates(model, views, typefaces, icons);
}

/** A fixture work's plates. */
const platesOf = async (/** @type {string} */ file) =>
  composedOf((await loadModel(file, { icon: icons.has })).model);

/** A figure of rows, each `[left, width]` of its cards, rows `height` tall and channels `gap` deep, from the top. */
function figure(/** @type {Array<Array<[number, number]>>} */ rows, height = 100, gap = 50) {
  /** @type {Map<string, { x: number, width: number }>} */
  const cards = new Map();
  const drawn = rows.map((boxes, row) => {
    const members = boxes.map(([x, width], index) => {
      cards.set(`${row}-${index}`, { x, width });
      return `${row}-${index}`;
    });
    return { members, height };
  });
  const channels = rows.slice(1).map((_, index) => ({
    index,
    top: (index + 1) * height + index * gap,
    bottom: (index + 1) * (height + gap),
  }));
  return { deepened: { rows: drawn, cards, channels } };
}

test("the outline covers each row from its first card to its last and each channel at the mean of its rows", () => {
  // Two rows 600 wide, 100 tall, a channel 50 deep: 2 × 600 × 100 + 600 × 50 = 150,000 of a box 1000 × 300.
  assert.equal(
    outlineOf(
      figure([
        [
          [0, 200],
          [400, 200],
        ],
        [
          [100, 200],
          [500, 200],
        ],
      ]),
      1000,
      300,
    ),
    0.5,
  );
  // A lone card 200 wide under a row 600 wide covers less of the same box: 60,000 + 20,000 + 20,000.
  assert.equal(
    outlineOf(
      figure([
        [
          [0, 200],
          [400, 200],
        ],
        [[200, 200]],
      ]),
      1000,
      300,
    ),
    0.333,
  );
});

/**
 * A composition as a plan weighs it: its wiring, type step, wrapping limit, outline, lone cards moved, whether its
 * rows are a bounded layering, whether it is the best of its centring, and a balance that misses no gate unless its
 * blank is given.
 */
const weighed = (
  /** @type {{ wiring?: number[], step: number, limit?: number, outline?: number, moved?: string[],
   *   bounded?: boolean, first?: boolean, blank?: number }} */ {
    wiring: [crossings, routes] = [0, 0],
    step,
    limit = 6,
    outline = 0.5,
    moved,
    bounded,
    first = true,
    blank = 0.1,
  },
) => ({
  one: {
    layout: { measures: { crossings, routes } },
    step,
    limit,
    flat: false,
    ...(moved ? { moved } : {}),
    ...(bounded ? { bounded } : {}),
  },
  first,
  outline,
  balance: { emptyShare: blank, band: { height: 0 }, holes: 0.2, centroid: [0, 0] },
});

test("at its type step a figure takes the outline that covers most of its box, before the widest wrapping", () => {
  const wide = weighed({ step: 4, limit: 6, outline: 0.52 });
  const fuller = weighed({ step: 4, limit: 2, outline: 0.57, first: false });
  // The plan's own choice weighs the best of each centring alone, and takes the widest wrapping.
  assert.equal(bestOf([wide, fuller]).one, wide.one);
  // The figure over that choice weighs every composition that wires as well, and takes the fuller outline at its step.
  assert.equal(bestOf([wide, fuller], { over: wide }).one, fuller.one);
  // A larger type step comes before the outline.
  const larger = weighed({ step: 4, outline: 0.4 });
  const fullest = weighed({ step: 3, outline: 0.9 });
  assert.equal(bestOf([larger, fullest], { over: fullest }).one, larger.one);
});

test("a lone card set in another row is weighed for the figure only, and never at a step smaller than the plan's own", () => {
  const plain = weighed({ step: 3, outline: 0.5 });
  const moved = weighed({ step: 3, outline: 0.6, moved: ["agent"], first: false });
  const smaller = weighed({ step: 2, outline: 0.9, moved: ["store"], first: false });
  const tangled = weighed({ step: 4, wiring: [1, 0], moved: ["store"], first: false });
  // The plan's own choice, which sets the plate's width and reading, weighs the best of each centring alone.
  assert.equal(bestOf([plain, moved, smaller]).one, plain.one);
  // The figure takes the fuller outline at the plan's step, never the smaller step, and never a worse wiring.
  assert.equal(bestOf([plain, moved, smaller, tangled], { over: plain }).one, moved.one);
  // A moved card that wires better is taken at any step the plan's own reaches.
  const cleared = weighed({ step: 3, wiring: [0, 0], moved: ["store"], first: false });
  const crossed = weighed({ step: 3, wiring: [1, 0] });
  assert.equal(bestOf([crossed, cleared], { over: crossed }).one, cleared.one);
});

test("a figure has no more crossings and no more route defects than its box's own, whatever it trades", () => {
  // Measured on the census when the rule was set: DDWG's English `change` drew 3 crossings and no route defect in its
  // box, and the rows its engine layers under a narrower limit 1 crossing and 2 route defects.
  const own = weighed({ step: 2, wiring: [3, 0] });
  const traded = weighed({ step: 2, wiring: [1, 2], bounded: true, first: false });
  const larger = weighed({ step: 3, wiring: [3, 1], bounded: true, first: false });
  assert.equal(bestOf([own, traded, larger], { over: own }).one, own.one);
  // One that crosses fewer wires and leaves no more route defects is drawn.
  const cleared = weighed({ step: 2, wiring: [2, 0], moved: ["c"], first: false });
  assert.equal(bestOf([own, traded, larger, cleared], { over: own }).one, cleared.one);
});

test("a ranked plan weighs the blank gate before the type step, for its own choice and for its figure", () => {
  const blank = weighed({ step: 4, blank: 0.2 });
  const full = weighed({ step: 3, blank: 0.1, first: false });
  assert.equal(bestOf([blank, full], { ranked: true }).one, full.one);
  assert.equal(bestOf([blank, full]).one, blank.one);
});

test("the AIGW authority plate keeps its declared tiers in rows of six, though rows of two cover more of its box", async () => {
  // Measured when this test was written: at step 4 the rows of six cover 0.516 of the box and the rows wrapped at two
  // 0.569, with the same wiring; its author declared the tiers, so the outline does not choose between them.
  const plates = await platesOf(AIGW_MODEL);
  const authority = plates.find(({ views: [id] }) => id === "authority");
  assert.deepEqual(
    [
      authority.step,
      authority.composition.wrap,
      authority.measures.crossings,
      authority.measures.routes,
    ],
    [4, 6, 0, 0],
  );
});

test("a declared tier of two related cards stays one row, though one above the other covers more of the box", async () => {
  // Measured when this test was written: weighed by its outline, the tier was set as a column of two.
  const [plate] = await composedOf(
    validateModel(
      minimalModel({
        id: "row",
        views: [{ id: "row", tiers: [{ id: "t", label: "Tier", members: ["a", "b"] }] }],
      }),
    ),
  );
  const box = (/** @type {string} */ id) =>
    plate.report.parts.find((/** @type {{ id: string }} */ part) => part.id === id).box;
  assert.equal(plate.composition.wrap, 6);
  assert.equal(box("a").y, box("b").y);
});

test("a plate sets a lone card in its further rows and its parts' details in notes beside it", async () => {
  // A random graph of eight parts, each stating one to three details. Measured when this test was written: without
  // notes, the figure sets its cards' details at step 4 only in the further rows, the lone p5 in the row beside it; no
  // rows the engine draws lay out with the details at that step, with the same wiring. The notes stand beside the
  // figure, which keeps p5 there at step 4, and its cards say no detail again.
  const holds = [
    "a long value that the card sets",
    "a second value that wraps in turn",
    "and a third one",
  ];
  const pairs = /** @type {Array<[string, string, string]>} */ ([
    ["p0", "p1", "calls"],
    ["p0", "p2", "calls"],
    ["p1", "p3", "calls"],
    ["p2", "p4", "calls"],
    ["p1", "p4", "reads"],
    ["p3", "p5", "calls"],
    ["p4", "p5", "reads"],
    ["p0", "p6", "calls"],
    ["p6", "p7", "calls"],
  ]);
  const [plate] = await composedOf(
    validateModel(
      minimalModel({
        id: "random",
        components: Array.from({ length: 8 }, (_, index) => ({
          id: `p${index}`,
          label: `Part number ${index}`,
          details: { holds: holds.slice(0, 1 + (index % 3)) },
        })),
        relations: pairs.map(([from, to, label]) => ({ id: `${from}-${to}`, from, to, label })),
      }),
    ),
  );
  assert.deepEqual(
    [
      plate.step,
      plate.composition.moved,
      plate.composition.notes.place,
      plate.composition.notes.shown,
      plate.composition.details,
    ],
    [4, ["p5"], "beside", "details", false],
  );
  assert.deepEqual([plate.measures.crossings, plate.measures.routes], [0, 0]);
  assert.deepEqual(plate.composition.notes.before, {
    step: 4,
    crossings: 0,
    routes: 0,
    details: true,
  });
});

test("the browser's action plate sets a lone card in the row of another at its type step", async () => {
  // The security watchdog joins the row of the CDP client, which stays where it was and is not named as moved.
  const plates = await platesOf(BROWSER_USE_MODEL);
  const action = plates.find(({ views: [id] }) => id === "action");
  assert.deepEqual(
    [action.step, action.composition.moved, action.measures.crossings, action.measures.routes],
    [4, ["security-watchdog"], 0, 0],
  );
  const box = (/** @type {string} */ id) =>
    action.report.parts.find((/** @type {{ id: string }} */ part) => part.id === id).box;
  assert.equal(box("security-watchdog").y, box("chrome-cdp").y);
});
