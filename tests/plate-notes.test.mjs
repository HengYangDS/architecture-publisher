import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { HOUSE, HOUSE_BODY, HOUSE_FRAME } from "../src/house.mjs";
import { loadModel, validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import {
  DISC,
  GRID,
  cardNumbers,
  notedParts,
  notesOf,
  setBelow,
  setBeside,
  spanOf,
} from "../src/poster/compose/notes.mjs";
import { tierMark } from "../src/poster/figure.mjs";
import { compare } from "../src/poster/plate.mjs";
import { DENSE, denseModel } from "./fixtures/matrix.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// Each part's notes on its plate (src/poster/compose/notes.mjs): every part that states details or claims paths has a
// note, its name, its details and its paths on a last smaller line, and a numbered disc on its card that the note
// repeats, numbered in reading order. The notes stand in the first place of a declared order whose notes fit and
// whose figure keeps the type step and the wiring of the plate without them: a column beside the figure, two columns
// beside it, a band under it; then the same with less in each note; else the plate has none and says why.

const AUTHORITY = fileURLToPath(
  new URL("./fixtures/models/aigw-client-authority.json", import.meta.url),
);

/** A model's plates, its views planned and composed as the build does them. */
async function composedOf(/** @type {any} */ model) {
  const views = await planViews(model, async (view) => admitsView(model, view, typefaces, icons));
  return { views, plates: composePlates(model, views, typefaces, icons) };
}

/** A view of `count` parts as the plan hands it over, each with the details and paths given. */
const viewOf = (
  /** @type {number} */ count,
  /** @type {any} */ details,
  files = ["src/part/"],
) => ({
  summary: "Every part answers for one thing, and the notes say what.",
  components: Array.from({ length: count }, (_, index) => ({
    id: `p${index}`,
    label: `Part ${index}`,
    details,
    files,
  })),
});

const LONG = Object.freeze([
  ["owns", ["the composition of every plate of the edition, from its rows to its routes"]],
  ["reads", ["the model, the facts measured at the pin and the value table of the house"]],
  ["writes", ["the shapes and the runs of text of each plate, and what its figure drew"]],
]);

const MODEL = validateModel(minimalModel());

/** The plate without notes that the stubs below are weighed against: type step 2, no crossing, no route defect. */
const PLANNED = Object.freeze({
  width: 1800,
  height: 1071,
  step: 2,
  crossings: 0,
  routes: 0,
  reading: "set",
});

/**
 * A figure as `figureIn` hands one back, with its cards at the places given (each `[id, x, y]`, 200 by 80 px), its
 * type step, its wiring and its other marks.
 * @param {Array<[string, number, number]>} cards
 * @param {{ step?: number, crossings?: number, routes?: number, rects?: any[] }} [as]
 */
const figureOf = (cards, { step = 2, crossings = 0, routes = 0, rects = [] } = {}) => ({
  rank: [crossings, routes],
  one: {
    step,
    layout: { measures: { crossings, routes } },
    figure: {
      report: {
        parts: cards.map(([id, x, y]) => ({ id, box: { x, y, width: 200, height: 80 } })),
      },
      rects,
      frame: null,
    },
  },
});

/** Each place a plate tried and why it was not taken, as `<place><columns> <content> <reason>`. */
const triedOf = (/** @type {any} */ record) =>
  record.tried.map(
    (/** @type {any} */ { place, columns, shown, why }) =>
      `${place}${columns ?? ""} ${shown} ${why}`,
  );

test("a view's notes stand in the narrowest column beside its figure that holds them, numbered in reading order", async () => {
  const { model } = await loadModel(AUTHORITY, { icon: icons.has });
  const {
    views: [view],
    plates: [plate],
  } = await composedOf(model);
  const record = plate.composition.notes;
  assert.equal(plate.reading, "notes");
  assert.equal(record.place, "beside");
  assert.equal(record.columns, 1);
  assert.equal(record.shown, "all");
  assert.equal(plate.notes.columns[0].width, spanOf(record.modules));
  // A column a module narrower does not hold them.
  if (record.modules > 3)
    assert.equal(
      setBeside(typefaces, model, view, notedParts(view, "all"), {
        modules: record.modules - 1,
        columns: 1,
        shown: "all",
      }),
      null,
    );
  // Every part that states a detail or claims a path has one note and one disc, in reading order: row by row from the
  // top, left to right in a row.
  const read = plate.report.parts
    .filter((/** @type {any} */ part) => record.numbers.includes(part.id))
    .toSorted((/** @type {any} */ a, /** @type {any} */ b) =>
      compare([Math.round(a.box.y), a.box.x], [Math.round(b.box.y), b.box.x]),
    )
    .map((/** @type {any} */ part) => part.id);
  assert.deepEqual(record.numbers, read);
  assert.equal(record.count, notedParts(view, "all").length);
  assert.deepEqual(
    plate.discs.map((/** @type {any} */ disc) => [disc.number, disc.id]),
    record.numbers.map((id, index) => [index + 1, id]),
  );
  assert.deepEqual(
    plate.notes.columns.flatMap((/** @type {any} */ column) =>
      column.discs.map((/** @type {any} */ disc) => [disc.number, disc.id]),
    ),
    record.numbers.map((id, index) => [index + 1, id]),
  );
  // The figure keeps the type step and the wiring of the plate without notes, and draws no card's details twice.
  assert.ok(plate.step >= record.before.step);
  assert.ok(
    compare(
      [plate.measures.crossings, plate.measures.routes],
      [record.before.crossings, record.before.routes],
    ) <= 0,
  );
  assert.equal(plate.composition.details, false);
});

test("a note is its part's name, its details and its paths on a last smaller line, and a lead note its first detail whole", () => {
  const view = viewOf(1, LONG, ["src/poster/compose/", "src/layout/"]);
  const parts = notedParts(view, "all");
  const [all] = setBeside(typefaces, MODEL, view, parts, {
    modules: 5,
    columns: 1,
    shown: "all",
  }).columns;
  const sizes = all.lines.map((/** @type {any} */ line) => line.runs[0].size);
  assert.equal(all.lines[0].runs[0].text, "Part 0");
  assert.equal(all.lines[0].runs[0].weight, 700);
  assert.equal(sizes.at(-1), HOUSE.sizes.small);
  assert.ok(sizes.slice(0, -1).every((size) => size === HOUSE.sizes.text));
  assert.equal(all.lines.at(-1).runs[0].text, "src/poster/compose/   src/layout/");
  const [lead] = setBeside(typefaces, MODEL, view, parts, {
    modules: 5,
    columns: 1,
    shown: "lead",
  }).columns;
  assert.deepEqual(
    lead.lines
      .map((/** @type {any} */ line) => line.runs[0].text)
      .slice(1)
      .join(" "),
    "owns: the composition of every plate of the edition, from its rows to its routes",
  );
  // A part that only claims paths has a note of every detail and path, and none of less.
  const filed = viewOf(2, []);
  assert.equal(notedParts(filed, "all").length, 2);
  assert.equal(notedParts(filed, "details").length, 0);
});

test("notes that one column does not hold flow into a second beside it, each note whole", () => {
  const view = viewOf(9, LONG);
  const parts = notedParts(view, "all");
  for (const modules of [3, 4, 5])
    assert.equal(
      setBeside(typefaces, MODEL, view, parts, { modules, columns: 1, shown: "all" }),
      null,
    );
  const set = setBeside(typefaces, MODEL, view, parts, { modules: 3, columns: 2, shown: "all" });
  assert.ok(set);
  const [first, second] = set.columns;
  assert.equal(first.width, spanOf(3));
  assert.equal(second.x - first.x, spanOf(3) + GRID.gutter);
  assert.equal(set.figure, spanOf(GRID.modules - 6));
  assert.ok(first.discs.length && second.discs.length);
  assert.equal(first.discs.length + second.discs.length, parts.length);
  // The second column takes up where the first left off, at the first note's height.
  assert.equal(second.discs[0].number, first.discs.at(-1).number + 1);
  assert.equal(second.discs[0].y, first.discs[0].y);
  // The columns end where the figure does, at the body's foot.
  assert.ok([first, second].every((column) => column.lines.at(-1).y <= HOUSE_BODY.height));
});

test("two columns are tried only where one column of three modules does not hold the notes", () => {
  // A figure that keeps no type step in any box the notes leave: every place whose notes fit is tried and refused.
  const planned = { width: 1800, height: 1071, step: 2, crossings: 0, routes: 0, reading: "set" };
  const tried = (/** @type {any} */ view) =>
    notesOf({ typefaces, model: MODEL, view, planned, figureIn: () => null }).record.tried.map(
      (/** @type {any} */ { place, columns, shown, why }) =>
        `${place}${columns ?? ""} ${shown} ${why}`,
    );
  assert.deepEqual(tried(viewOf(3, LONG)), [
    "beside1 all type",
    "below all type",
    "beside1 details type",
    "below details type",
    "beside1 lead type",
    "below lead type",
  ]);
  assert.deepEqual(tried(viewOf(9, LONG)).slice(0, 2), ["beside1 all length", "beside2 all type"]);
});

test("a figure that wires worse, draws fewer of the noted cards or sets smaller type is not taken", () => {
  const view = viewOf(2, LONG.slice(0, 1));
  const cards = /** @type {Array<[string, number, number]>} */ ([
    ["p0", 100, 100],
    ["p1", 400, 100],
  ]);
  const first = (/** @type {any} */ chosen) =>
    triedOf(
      notesOf({ typefaces, model: MODEL, view, planned: PLANNED, figureIn: () => chosen }).record,
    )[0];
  assert.equal(first(figureOf(cards, { crossings: 1 })), "beside1 all wiring");
  assert.equal(first(figureOf(cards, { routes: 1 })), "beside1 all wiring");
  assert.equal(first(figureOf(cards.slice(0, 1))), "beside1 all unmatched");
  // `figureIn` lays the figure out at the plate's step or a larger one; one that comes back smaller is refused too.
  assert.equal(first(figureOf(cards, { step: 1 })), "beside1 all type");
  // The same figure at the plate's step, wiring no worse and drawing every noted card, is taken.
  const { record } = notesOf({
    typefaces,
    model: MODEL,
    view,
    planned: PLANNED,
    figureIn: () => figureOf(cards),
  });
  assert.equal(record.place, "beside");
  assert.equal(record.tried, undefined);
});

test("a band whose notes, set again in the order of their cards, would stand taller is not taken", () => {
  // Three long notes and two short ones: in the view's order the band of four columns pairs the two short ones; in the
  // cards' order every pair holds a long one, and the band would grow.
  const short = viewOf(2, [["owns", ["one thing"]]]).components;
  const view = {
    ...viewOf(3, LONG),
    components: [
      ...viewOf(3, LONG).components,
      ...short.map((part, index) => ({ ...part, id: `s${index}` })),
    ],
  };
  const cards = /** @type {Array<[string, number, number]>} */ ([
    ["s0", 100, 100],
    ["p0", 400, 100],
    ["s1", 100, 300],
    ["p1", 400, 300],
    ["p2", 700, 300],
  ]);
  // Beside the notes the figure keeps no type step; under them it does.
  const { record } = notesOf({
    typefaces,
    model: MODEL,
    view,
    planned: PLANNED,
    figureIn: (/** @type {number} */ width) => (width < PLANNED.width ? null : figureOf(cards)),
  });
  assert.ok(triedOf(record).includes("below all order"), triedOf(record).join(", "));
});

test("a note with a line wider than its column fails its place by length, and the notes without paths are tried", () => {
  const long = `src/${"a".repeat(200)}.mjs`;
  const view = viewOf(2, LONG.slice(0, 1), [long]);
  const parts = notedParts(view, "all");
  for (const modules of [3, 4, 5])
    assert.equal(
      setBeside(typefaces, MODEL, view, parts, { modules, columns: 1, shown: "all" }),
      null,
    );
  assert.equal(setBelow(typefaces, MODEL, parts, { count: 2, shown: "all" }), null);
  const cards = /** @type {Array<[string, number, number]>} */ ([
    ["p0", 100, 100],
    ["p1", 400, 100],
  ]);
  const { record } = notesOf({
    typefaces,
    model: MODEL,
    view,
    planned: PLANNED,
    figureIn: () => figureOf(cards),
  });
  assert.deepEqual(triedOf(record), [
    "beside1 all length",
    "beside2 all length",
    "below all length",
  ]);
  assert.equal(record.shown, "details");
});

test("a content that sets the same notes as the one before it is not tried again", () => {
  const tried = (/** @type {any} */ view) =>
    triedOf(
      notesOf({ typefaces, model: MODEL, view, planned: PLANNED, figureIn: () => null }).record,
    );
  // No part claims a path: the notes without paths are the notes of every detail and path.
  assert.deepEqual(tried(viewOf(3, LONG, [])), [
    "beside1 all type",
    "below all type",
    "beside1 lead type",
    "below lead type",
  ]);
  // No part claims a path, and each states one detail: its first detail is every detail.
  assert.deepEqual(tried(viewOf(3, LONG.slice(0, 1), [])), ["beside1 all type", "below all type"]);
});

test("notes say no less than the cards: where the plate without them sets every detail, first details alone are not tried", () => {
  const planned = {
    width: 1800,
    height: 1071,
    step: 2,
    crossings: 0,
    routes: 0,
    reading: "set",
    details: true,
  };
  const { record } = notesOf({
    typefaces,
    model: MODEL,
    view: viewOf(3, LONG),
    planned,
    figureIn: () => null,
  });
  assert.deepEqual(
    record.tried.map((/** @type {any} */ { place, shown }) => `${place} ${shown}`),
    ["beside all", "below all", "beside details", "below details"],
  );
});

test("a band under the figure balances its columns and keeps a gutter above the key", () => {
  const view = viewOf(7, LONG.slice(0, 2));
  const parts = notedParts(view, "all");
  const band = setBelow(typefaces, MODEL, parts, { count: 3, shown: "all" });
  const lowest = HOUSE_FRAME.key - HOUSE_BODY.y - GRID.gutter;
  const lasts = band.columns.map((/** @type {any} */ column) => column.lines.at(-1).y);
  assert.equal(Math.max(...lasts), lowest);
  const firsts = new Set(band.columns.map((/** @type {any} */ column) => column.lines[0].y));
  assert.equal(firsts.size, 1);
  assert.equal(band.columns[1].x, spanOf(4) + GRID.gutter);
  assert.equal(band.below, HOUSE_BODY.height - (lowest - band.height) + 12 + GRID.gutter);
  // No other split of the notes into three columns, in their order, has a shorter tallest column.
  const heights = band.columns.map(
    (/** @type {any} */ column) => column.lines.at(-1).y - column.lines[0].y,
  );
  assert.equal(Math.max(...heights), band.height);
  const two = setBelow(typefaces, MODEL, parts, { count: 2, shown: "all" });
  assert.ok(two.height >= band.height);
});

test("a disc stands on its card's top left corner, or on the next corner clockwise that is clear", () => {
  const card = (/** @type {string} */ id, /** @type {number} */ x, /** @type {number} */ y) => ({
    id,
    box: { x, y, width: 200, height: 80 },
  });
  const one = {
    figure: {
      report: { parts: [card("c", 100, 300), card("b", 400, 100), card("a", 100, 100)] },
      // A label across b's top left corner.
      rects: [{ x: 390, y: 90, width: 30, height: 20 }],
      frame: null,
    },
  };
  const parts = ["a", "b", "c"].map((id) => ({ id }));
  const { order, discs, moved, touching } = cardNumbers(one, parts, { width: 800, height: 600 });
  assert.deepEqual(order, ["a", "b", "c"]);
  assert.deepEqual(
    discs.map(({ number, id, x, y }) => [number, id, x, y]),
    [
      [1, "a", 100, 100],
      [2, "b", 600, 100],
      [3, "c", 100, 300],
    ],
  );
  assert.deepEqual(moved, ["b"]);
  assert.deepEqual(touching, []);
  assert.equal(DISC.radius, 12);
});

test("a disc whose card has no clear corner stands on its top left corner, and the plate records it as touching", () => {
  // A label across each of the card's four corners.
  const one = {
    figure: {
      report: { parts: [{ id: "a", box: { x: 100, y: 100, width: 200, height: 80 } }] },
      rects: [
        [90, 90],
        [290, 90],
        [290, 170],
        [90, 170],
      ].map(([x, y]) => ({ x, y, width: 20, height: 20 })),
      frame: null,
    },
  };
  const { discs, moved, touching } = cardNumbers(one, [{ id: "a" }], { width: 800, height: 600 });
  assert.deepEqual(
    discs.map(({ number, x, y }) => [number, x, y]),
    [[1, 100, 100]],
  );
  assert.deepEqual(moved, []);
  assert.deepEqual(touching, ["a"]);
  // The plate's record names the cards whose disc moved off the top left corner and those with no clear corner.
  const label = (/** @type {number[]} */ [x, y]) => ({ x, y, width: 20, height: 20 });
  const { record } = notesOf({
    typefaces,
    model: MODEL,
    view: viewOf(2, LONG.slice(0, 1)),
    planned: PLANNED,
    figureIn: () =>
      figureOf(
        [
          ["p0", 100, 100],
          ["p1", 400, 100],
        ],
        {
          rects: [
            [90, 90],
            [390, 90],
            [590, 90],
            [590, 170],
            [390, 170],
          ].map(label),
        },
      ),
  });
  assert.deepEqual([record.moved, record.touching], [["p0"], ["p1"]]);
});

test("a plate marks its tiers by capital letters and its parts by numbers, as a drawing sheet its zones and items", async () => {
  const detail = { holds: ["one thing the part answers for"] };
  const model = validateModel(
    minimalModel({
      components: [
        { id: "a", label: "Alpha", details: detail },
        { id: "b", label: "Beta", details: detail },
        { id: "c", label: "Gamma" },
      ],
      relations: [
        { id: "a-b", from: "a", to: "b", label: "calls" },
        { id: "b-c", from: "b", to: "c", label: "writes" },
      ],
      views: [
        {
          id: "zones",
          tiers: [
            { id: "front", label: "Front", members: ["a"] },
            { id: "back", label: "Back", members: ["b", "c"] },
          ],
        },
      ],
    }),
  );
  const {
    plates: [plate],
  } = await composedOf(model);
  // Each tier's mark stands in its ring, in reading order.
  const rings = [...plate.svg.matchAll(/<circle cx="([\d.]+)" cy="[\d.]+" r="14"/gu)].map(([, x]) =>
    Number(x),
  );
  const marks = plate.runs
    .filter(
      (/** @type {any} */ run) =>
        run.text.length <= 2 && rings.some((x) => Math.abs(run.x + run.width / 2 - x) < 1),
    )
    .toSorted((/** @type {any} */ a, /** @type {any} */ b) => a.baseline - b.baseline)
    .map((/** @type {any} */ run) => run.text);
  assert.equal(rings.length, 2);
  assert.deepEqual(marks, ["A", "B"]);
  assert.deepEqual(
    plate.discs.map((/** @type {any} */ disc) => disc.number),
    [1, 2],
  );
});

test("tiers past the twenty-sixth take two letters, then three, as a drawing sheet's zones run on", () => {
  assert.deepEqual([0, 1, 25, 26, 27, 51, 52, 701, 702].map(tierMark), [
    "A",
    "B",
    "Z",
    "AA",
    "AB",
    "AZ",
    "BA",
    "ZZ",
    "AAA",
  ]);
});

test("a plate drawn as a matrix keeps its figure without notes, and a view whose parts state nothing has none", async () => {
  const {
    plates: [matrix],
  } = await composedOf(
    denseModel({}, { views: [{ id: "dense", members: DENSE, composition: "matrix" }] }),
  );
  assert.equal(matrix.composition.kind, "matrix");
  assert.deepEqual(matrix.composition.notes, { why: "kind" });
  assert.equal(matrix.notes, undefined);
  const {
    plates: [plain],
  } = await composedOf(validateModel(minimalModel()));
  assert.deepEqual(plain.composition.notes, { why: "none" });
  assert.equal(plain.notes, undefined);
  assert.equal(plain.discs, undefined);
});
