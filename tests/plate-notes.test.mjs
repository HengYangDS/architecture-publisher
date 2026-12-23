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
  notesBeside,
  setBeside,
} from "../src/poster/compose/notes.mjs";
import { compare } from "../src/poster/plate.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// Each part's notes on its plate (src/poster/compose/notes.mjs): every part that states details has a note, its name
// and its details, in one column at the body's right with the view's summary at their head, and a numbered disc on its
// card that the note repeats, numbered in reading order. The figure's region and the column are the page's, so neither gives way
// to the other. A note
// holds every detail its part states, then the part's first detail alone; it never states a source path (the holder,
// 2026-12-05: no page of the plates state one). Notes the column does not hold at the least size are left out,
// and the record says so.

const AUTHORITY = fileURLToPath(
  new URL("./fixtures/models/aigw-client-authority.json", import.meta.url),
);

/** A model's plates, its views planned and composed as the build does them. */
async function composedOf(/** @type {any} */ model) {
  const views = await planViews(model, async (view) => admitsView(model, view, typefaces, icons));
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
  ["owns", ["the composition of every plate of the plates, from its rows to its routes"]],
  ["reads", ["the model, the facts measured at the pin and the value table of the house"]],
  ["writes", ["the shapes and the runs of text of each plate, and what its figure drew"]],
]);

const MODEL = validateModel(minimalModel());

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
    HOUSE_BODY.width - HOUSE_BODY.width * HOUSE.plates.grid.figure - HOUSE.plates.grid.gutter,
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
  const details = note.lines.slice(1).map((/** @type {any} */ line) => line.runs[0].text);
  assert.equal(
    details.join(" "),
    LONG.map(([name, values]) => `${name}: ${values.join(", ")}`).join("; "),
  );
  assert.ok(
    details.some((text) => LONG.slice(1).some(([name]) => text.includes(`; ${name}:`))),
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

test("notes take the text size or the least smaller one the column holds, then each part's first detail alone, then none", () => {
  const beside = (/** @type {number} */ count, /** @type {any} */ details) => {
    const view = viewOf(count, details);
    const parts = view.components.map(({ id }, index) => ({
      id,
      box: { x: 0, y: 100 * index, width: 200, height: 80 },
    }));
    const one = { figure: { report: { parts }, rects: [], frame: null } };
    return notesBeside({ typefaces, model: MODEL, view, one, box: { width: 1800, height: 9000 } });
  };
  const few = beside(3, LONG);
  assert.deepEqual([few.record.shown, few.record.size], ["details", undefined]);
  assert.deepEqual(
    few.discs.map(({ number, id }) => [number, id]),
    [
      [1, "p0"],
      [2, "p1"],
      [3, "p2"],
    ],
  );
  // The record of each count of parts, from a few to more than any size holds: the size falls, then the content.
  const records = Array.from({ length: 40 }, (_, index) => beside(index + 1, LONG).record);
  const told = records.map(({ shown, size, why }) => why ?? `${shown} ${size ?? HOUSE.sizes.text}`);
  const order = [...new Set(told)];
  const { least, step } = HOUSE.plates.notes;
  const sizes = Array.from(
    { length: (HOUSE.sizes.text - least) / step + 1 },
    (_, index) => HOUSE.sizes.text - index * step,
  );
  const allowed = [
    ...["details", "lead"].flatMap((one) => sizes.map((size) => `${one} ${size}`)),
    "length",
  ];
  assert.deepEqual(
    order,
    allowed.filter((one) => order.includes(one)),
  );
  assert.equal(order[0], `details ${HOUSE.sizes.text}`);
  assert.ok(order.some((one) => one.startsWith("lead")) && order.at(-1) === "length", order.join());
});

test("a disc stands on its card's top left corner, or on the next corner clockwise that is clear", () => {
  const card = (/** @type {string} */ id, /** @type {number} */ x, /** @type {number} */ y) => ({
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

test("a note whose part's files are counted carries the count on its name line and closes at a rule", () => {
  const view = viewOf(2, LONG);
  const parts = notedParts(view);
  const counts = new Map([
    ["p0", { said: "claims no file", none: true }],
    ["p1", { said: "3", none: false }],
  ]);
  const [note] = setBeside(typefaces, MODEL, view, parts, { shown: "details" }, counts).columns;
  // The count stands on the name line alone, at the head of each note.
  const counted = note.lines.filter((/** @type {any} */ line) => line.fileCount !== undefined);
  assert.deepEqual(
    counted.map((/** @type {any} */ line) => line.runs[0].text),
    ["Part 0", "Part 1"],
  );
  assert.deepEqual(
    counted.map((/** @type {any} */ line) => line.fileCount),
    [
      { said: "claims no file", none: true },
      { said: "3", none: false },
    ],
  );
  // Each note's last line carries end:true so the renderer rules under it.
  const ends = note.lines.filter((/** @type {any} */ line) => line.end === true);
  assert.equal(ends.length, parts.length);
});
