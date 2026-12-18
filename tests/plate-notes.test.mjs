import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { HOUSE, HOUSE_BODY } from "../src/house.mjs";
import { loadModel, validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import {
  DISC,
  cardNumbers,
  notedParts,
  notesOf,
  notesRefused,
  setBeside,
} from "../src/poster/compose/notes.mjs";
import { compare } from "../src/poster/plate.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// Each part's notes on its plate (src/poster/compose/notes.mjs): every part that states details has a note, its name
// and its details, in one column at the body's right with the view's summary at their head, and a numbered disc on its
// card that the note repeats, numbered in reading order. The figure keeps the body's width less that column. A note
// holds every detail its part states, then the part's first detail alone; it never states a source path (the holder,
// 2026-12-05: no page of the plates state one). A plate whose notes or figure do not fit the column takes none, and
// its record says why each content failed.

const AUTHORITY = fileURLToPath(
  new URL("./fixtures/models/aigw-client-authority.json", import.meta.url),
);

/** A model's plates, its views planned and composed as the build does them. */
async function composedOf(/** @type {any} */ model) {
  const views = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons),
  );
  return { views, plates: composePlates(model, views, typefaces, icons) };
}

/** A view of `count` parts as the plan hands it over, each with the details given. */
const viewOf = (/** @type {number} */ count, /** @type {any} */ details) => ({
  summary: "Every part answers for one thing, and the notes say what.",
  components: Array.from({ length: count }, (_, index) => ({
    id: `p${index}`,
    label: `Part ${index}`,
    details,
    files: [],
  })),
});

const LONG = Object.freeze([
  [
    "owns",
    [
      "the composition of every plate of the plates, from its rows to its routes",
    ],
  ],
  [
    "reads",
    [
      "the model, the facts measured at the pin and the value table of the house",
    ],
  ],
  [
    "writes",
    ["the shapes and the runs of text of each plate, and what its figure drew"],
  ],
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
const figureOf = (
  cards,
  { step = 2, crossings = 0, routes = 0, rects = [] } = {},
) => ({
  rank: [crossings, routes],
  one: {
    step,
    layout: { measures: { crossings, routes } },
    figure: {
      report: {
        parts: cards.map(([id, x, y]) => ({
          id,
          box: { x, y, width: 200, height: 80 },
        })),
      },
      rects,
      frame: null,
    },
  },
});

/** Each content a plate tried and why it was not taken, as `<place><columns> <content> <reason>`. */
const triedOf = (/** @type {any} */ record) =>
  record.tried.map(
    (/** @type {any} */ { place, columns, shown, why }) =>
      `${place}${columns ?? ""} ${shown} ${why}`,
  );

test("a view's notes stand in the reading's one column beside its figure, numbered in reading order", async () => {
  const { model } = await loadModel(AUTHORITY, { icon: icons.has });
  const {
    views: [view],
    plates: [plate],
  } = await composedOf(model);
  const record = plate.composition.notes;
  assert.equal(plate.reading, "notes");
  assert.equal(record.place, "beside");
  assert.equal(record.columns, 1);
  assert.equal(record.shown, "details");
  // The column is the body's width less the figure's share and the gutter between them, the house's one split.
  assert.equal(record.share, HOUSE.plates.grid.figure);
  assert.equal(
    plate.notes.columns[0].width,
    HOUSE_BODY.width -
      HOUSE_BODY.width * HOUSE.plates.grid.figure -
      HOUSE.plates.grid.gutter,
  );
  // Every part that states a detail has one note and one disc, in reading order: row by row from the top, left to
  // right in a row.
  const read = plate.report.parts
    .filter((/** @type {any} */ part) => record.numbers.includes(part.id))
    .toSorted((/** @type {any} */ a, /** @type {any} */ b) =>
      compare([Math.round(a.box.y), a.box.x], [Math.round(b.box.y), b.box.x]),
    )
    .map((/** @type {any} */ part) => part.id);
  assert.deepEqual(record.numbers, read);
  assert.equal(record.count, notedParts(view).length);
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
  // The figure gives up what the record says and no more: any type step its engine offers, and at most one crossing
  // or route defect; no card's details are drawn twice.
  const gave = record.gave ?? {};
  assert.equal(plate.step, record.before.step - (gave.step ?? 0));
  assert.equal(
    plate.measures.crossings,
    record.before.crossings + (gave.crossings ?? 0),
  );
  assert.equal(
    plate.measures.routes,
    record.before.routes + (gave.routes ?? 0),
  );
  assert.ok((gave.crossings ?? 0) + (gave.routes ?? 0) <= 1);
  assert.equal(plate.composition.details, false);
});

test("a note is its part's name and its details, and a lead note its first detail alone", () => {
  const view = viewOf(1, LONG);
  const parts = notedParts(view);
  const [note] = setBeside(typefaces, MODEL, view, parts, {
    shown: "details",
  }).columns;
  const sizes = note.lines.map((/** @type {any} */ line) => line.runs[0].size);
  assert.equal(note.lines[0].runs[0].text, "Part 0");
  assert.equal(note.lines[0].runs[0].weight, 700);
  assert.ok(sizes.every((size) => size === HOUSE.sizes.text));
  // Every detail the part states stands in the note, in its own words, run on with the language's semicolon between
  // two: a detail starts where the one before it ends, not on a line of its own.
  const details = note.lines
    .slice(1)
    .map((/** @type {any} */ line) => line.runs[0].text);
  assert.equal(
    details.join(" "),
    LONG.map(([name, values]) => `${name}: ${values.join(", ")}`).join("; "),
  );
  assert.ok(
    details.some((text) =>
      LONG.slice(1).some(([name]) => text.includes(`; ${name}:`)),
    ),
    "no detail runs on from the one before it",
  );
  const [lead] = setBeside(typefaces, MODEL, view, parts, {
    shown: "lead",
  }).columns;
  assert.deepEqual(
    lead.lines
      .map((/** @type {any} */ line) => line.runs[0].text)
      .slice(1)
      .join(" "),
    "owns: the composition of every plate of the plates, from its rows to its routes",
  );
  // A part that states no detail has no note, whether it claims a path or none.
  const filed = viewOf(2, []);
  assert.equal(notedParts(filed).length, 0);
});

test("the notes' one place is beside the figure; a view they do not hold at any width takes none, and the record says why", () => {
  const tried = (/** @type {any} */ view) =>
    triedOf(
      notesOf({
        typefaces,
        model: MODEL,
        view,
        planned: PLANNED,
        figureIn: () => null,
      }).record,
    );
  // More notes than the body's height holds at any width, at any content.
  assert.deepEqual(tried(viewOf(60, LONG)), [
    "beside1 details length",
    "beside1 lead length",
  ]);
  // Three hold, but the figure keeps no type step: each content is refused for the figure, not the notes.
  assert.deepEqual(tried(viewOf(3, LONG)), [
    "beside1 details type",
    "beside1 lead type",
  ]);
});

test("the notes' figure may give up type and one wiring defect, and one that would give up more takes none", () => {
  const view = viewOf(2, LONG.slice(0, 1));
  const cards = /** @type {Array<[string, number, number]>} */ ([
    ["p0", 100, 100],
    ["p1", 400, 100],
  ]);
  const recordOf = (/** @type {any} */ chosen) =>
    notesOf({
      typefaces,
      model: MODEL,
      view,
      planned: PLANNED,
      figureIn: () => chosen,
    }).record;
  // The plate's own figure, drawn without details: taken, with nothing lost.
  const exact = recordOf(figureOf(cards));
  assert.equal(exact.place, "beside");
  assert.equal(exact.tried, undefined);
  assert.equal(exact.gave, undefined);
  // One type step smaller, a crossing, a route defect: each is taken, and the record says what the figure gave.
  assert.deepEqual(recordOf(figureOf(cards, { step: 1 })).gave, { step: 1 });
  assert.deepEqual(recordOf(figureOf(cards, { crossings: 1 })).gave, {
    crossings: 1,
  });
  assert.deepEqual(recordOf(figureOf(cards, { routes: 1 })).gave, {
    routes: 1,
  });
  // Two more defects, or one more in each, refuse the notes for the figure, not for the notes.
  const first = (/** @type {any} */ chosen) => triedOf(recordOf(chosen))[0];
  assert.equal(
    first(figureOf(cards, { crossings: 2 })),
    "beside1 details wiring",
  );
  assert.equal(
    first(figureOf(cards, { crossings: 1, routes: 1 })),
    "beside1 details wiring",
  );
  // A figure that draws fewer of the noted cards does not carry the notes either.
  assert.equal(first(figureOf(cards.slice(0, 1))), "beside1 details unmatched");
});

test("a content that would set the same notes as the one before it is not tried again", () => {
  const tried = (/** @type {any} */ view) =>
    triedOf(
      notesOf({
        typefaces,
        model: MODEL,
        view,
        planned: PLANNED,
        figureIn: () => null,
      }).record,
    );
  // Each part states one detail: its first detail is every detail, so the lead content repeats the full one.
  assert.deepEqual(tried(viewOf(3, LONG.slice(0, 1))), [
    "beside1 details type",
  ]);
});

test("where the plate without notes sets every detail, the notes' figure is drawn without details and the first detail alone is tried", () => {
  const planned = {
    width: 1800,
    height: 1071,
    step: 2,
    crossings: 0,
    routes: 0,
    reading: "set",
    details: true,
  };
  const asked = /** @type {any[]} */ ([]);
  const { record } = notesOf({
    typefaces,
    model: MODEL,
    view: viewOf(3, LONG),
    planned,
    figureIn: (
      /** @type {number} */ _width,
      /** @type {number} */ _height,
      /** @type {any} */ cards,
    ) => {
      asked.push(cards);
      return null;
    },
  });
  // Every detail is tried first, the first detail alone after it; each asks the figure for cards without details,
  // which the notes carry (the holder, 2026-12-05: the descriptions at the upper right).
  assert.deepEqual(
    record.tried.map(
      (/** @type {any} */ { place, shown }) => `${place} ${shown}`,
    ),
    ["beside details", "beside lead"],
  );
  assert.ok(
    asked.length > 0 && asked.every((cards) => cards.details === false),
  );
});

test("a disc stands on its card's top left corner, or on the next corner clockwise that is clear", () => {
  const card = (
    /** @type {string} */ id,
    /** @type {number} */ x,
    /** @type {number} */ y,
  ) => ({
    id,
    box: { x, y, width: 200, height: 80 },
  });
  const one = {
    figure: {
      report: {
        parts: [card("c", 100, 300), card("b", 400, 100), card("a", 100, 100)],
      },
      // A label across b's top left corner.
      rects: [{ x: 390, y: 90, width: 30, height: 20 }],
      frame: null,
    },
  };
  const parts = ["a", "b", "c"].map((id) => ({ id }));
  const { order, discs, moved, touching } = cardNumbers(one, parts, {
    width: 800,
    height: 600,
  });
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
      report: {
        parts: [{ id: "a", box: { x: 100, y: 100, width: 200, height: 80 } }],
      },
      rects: [
        [90, 90],
        [290, 90],
        [290, 170],
        [90, 170],
      ].map(([x, y]) => ({ x, y, width: 20, height: 20 })),
      frame: null,
    },
  };
  const { discs, moved, touching } = cardNumbers(one, [{ id: "a" }], {
    width: 800,
    height: 600,
  });
  assert.deepEqual(
    discs.map(({ number, x, y }) => [number, x, y]),
    [[1, 100, 100]],
  );
  assert.deepEqual(moved, []);
  assert.deepEqual(touching, ["a"]);
});

test("a plate whose composition keeps no notes was never refused, so it does not shorten every plate", () => {
  // `composePlates` records `{ why: "kind" }` for a matrix, a radial figure or a spine: notes were not attempted, by
  // design. `notesRefused` read every reason but "none" as a refusal, so a document drawing one such plate was laid out
  // again at the shortest strip length even though nothing was refused.
  assert.equal(notesRefused({ why: "kind" }), false);
  assert.equal(notesRefused({ why: "none" }), false);
  assert.equal(notesRefused(undefined), false);
  // A reason the notes gave a note up for still shortens the strips.
  for (const why of ["length", "type", "wiring", "unmatched", "order"]) {
    assert.equal(notesRefused({ why }), true, why);
  }
});

test("a note whose part's files are counted carries the count on its name line and closes at a rule", () => {
  const view = viewOf(2, LONG);
  const parts = notedParts(view);
  const counts = new Map([
    ["p0", { files: 0, noFile: "claims no file" }],
    ["p1", { files: 3, noFile: "claims no file" }],
  ]);
  const [note] = setBeside(
    typefaces,
    MODEL,
    view,
    parts,
    { shown: "details" },
    counts,
  ).columns;
  // The count stands on the name line alone, at the head of each note.
  const counted = note.lines.filter(
    (/** @type {any} */ line) => line.fileCount !== undefined,
  );
  assert.deepEqual(
    counted.map((/** @type {any} */ line) => line.runs[0].text),
    ["Part 0", "Part 1"],
  );
  assert.deepEqual(
    counted.map((/** @type {any} */ line) => line.fileCount),
    [
      { files: 0, noFile: "claims no file" },
      { files: 3, noFile: "claims no file" },
    ],
  );
  // Each note's last line carries end:true so the renderer rules under it.
  const ends = note.lines.filter(
    (/** @type {any} */ line) => line.end === true,
  );
  assert.equal(ends.length, parts.length);
});
