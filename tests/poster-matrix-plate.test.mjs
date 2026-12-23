import assert from "node:assert/strict";
import test from "node:test";
import { planViews } from "../src/plan/views.mjs";
import { matrices } from "../src/poster/compose/matrix.mjs";
import { composePlates, compositionWarnings } from "../src/poster/compose/plates.mjs";
import { HOUSE_STYLE, colorsOf } from "../src/poster/tokens.mjs";
import { DENSE, denseModel } from "./fixtures/matrix.mjs";
import { minimalModel, validateStyled as validateModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// A view whose author names the matrix is drawn as one in the region its page gives every figure, its parts' notes
// beside it as beside any figure; where no matrix fits there the plate keeps its rows and the build is warned.

/** A model's plates, each view composed in the house's style. */
async function platesOf(model) {
  const views = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
  return composePlates(model, views, typefaces, icons);
}

/** The dense model's one view, declared with the composition it names, or none. */
const denseNaming = (composition) =>
  denseModel(
    {},
    { views: [{ id: "dense", members: DENSE, ...(composition ? { composition } : {}) }] },
  );

/** Nine parts and sixteen relations among them, each `<from> <to>` by the parts' numbers. */
const WIRING = Object.freeze(
  "0 8, 8 3, 2 3, 3 4, 1 5, 5 1, 8 6, 7 1, 4 0, 8 1, 3 5, 6 2, 7 4, 2 7, 4 8, 3 0".split(", "),
);

/**
 * A model of nine parts wired as given, in one view that names a composition or none; `view` adds the view's fields,
 * `first` names the first part, and `details` gives every part that one detail.
 */
function wiredModel(wiring, composition = null, view = {}, first = "Part 0", details = null) {
  const ids = Array.from({ length: 9 }, (_, index) => `p${index}`);
  return validateModel(
    minimalModel({
      components: ids.map((id, index) => ({
        id,
        label: index ? `Part ${index}` : first,
        ...(details ? { details: { holds: [details] } } : {}),
      })),
      relations: wiring.map((pair, index) => {
        const [from, to] = pair.split(" ");
        return { id: `r${index}`, from: `p${from}`, to: `p${to}`, label: "calls" };
      }),
      views: [{ id: "wired", members: ids, ...(composition ? { composition } : {}), ...view }],
    }),
  );
}

test("a matrix is set at the largest type step at which it fits its plate's box", async () => {
  const model = wiredModel(WIRING, "matrix");
  const [plate] = await platesOf(model);
  const [view] = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
  const box = { x: 0, y: 0, width: plate.width, height: plate.height };
  const scene = { model, typefaces, icons, style: HOUSE_STYLE };
  const steps = [...matrices(scene, view, box)].map(({ step }) => step);
  assert.ok(steps.length > 1, `the matrix fits at ${steps.length} steps`);
  assert.equal(plate.step, Math.max(...steps));
});

test("a matrix stands in the region its rows would, and its parts' notes stand beside it", async () => {
  const says = /** @type {const} */ ([{}, "Part 0", "Holds what it reads"]);
  const [rows] = await platesOf(wiredModel(WIRING, "tiers", ...says));
  const [matrix] = await platesOf(wiredModel(WIRING, "matrix", ...says));
  assert.deepEqual([rows.composition.kind, matrix.composition.kind], [undefined, "matrix"]);
  assert.deepEqual(matrix.region, rows.region);
  assert.deepEqual(
    [matrix.width + 2 * rows.hang.x, matrix.height + 2 * rows.hang.y],
    [rows.width, rows.height],
  );
  // A plate never drops what its parts state for a figure (the holder, 2026-12-08).
  assert.equal(matrix.reading, "notes");
  assert.equal(matrix.composition.notes.count, rows.composition.notes.count);
});

test("a matrix plate's key draws the boundary as its bracket and a status as a cell edged in its pattern", async () => {
  const [tiers] = await platesOf(denseNaming("tiers"));
  const [matrix] = await platesOf(denseNaming("matrix"));
  const shapes = ["boundary", "planned", "retired"];
  const labels = tiers.legend
    .filter(({ shape }) => shapes.includes(shape))
    .map(({ label }) => label);
  assert.equal(labels.length, shapes.length);
  const samples = matrix.legend.filter(({ label }) => labels.includes(label));
  assert.deepEqual(
    samples.map(({ shape, status }) => [shape, status ?? null]),
    [
      ["bracket", null],
      ["cell", "planned"],
      ["cell", "retired"],
    ],
  );
  // A status's cell takes the colour its relation's cell takes, and is ruled round as every cell.
  const C = colorsOf(HOUSE_STYLE.tokens);
  assert.deepEqual(
    samples.slice(1).map(({ color, rule }) => [color, rule]),
    [
      [C.line, C.rule],
      [C.faint, C.rule],
    ],
  );
});

test("a matrix a view names that does not fit gives way to its rows, and the build is warned", async () => {
  // Twenty-two parts are more than the matrix's densest cells hold in the region; as rows they stand there.
  const ids = Array.from({ length: 22 }, (_, index) => `p${index}`);
  const model = validateModel(
    minimalModel({
      components: ids.map((id, index) => ({ id, label: `Part ${index}` })),
      relations: ids
        .slice(1)
        .map((id, index) => ({ id: `r${index}`, from: ids[index], to: id, label: "calls" })),
      views: [{ id: "named", members: ids, composition: "matrix" }],
    }),
  );
  const plates = await platesOf(model);
  assert.equal(plates[0].composition.kind, undefined);
  assert.equal(plates[0].unfitted, "matrix");
  assert.deepEqual(compositionWarnings(plates), [
    {
      code: "plate_composition_unfitted",
      path: "/views/named/composition",
      message:
        "View named names the composition matrix, which does not fit its page's region; the plate is drawn in rows.",
    },
  ]);
  // A small view that names the matrix and fits is drawn as one.
  const [small] = await platesOf(
    validateModel(
      minimalModel({ views: [{ id: "v", members: ["a", "b"], composition: "matrix" }] }),
    ),
  );
  assert.equal(small.composition.kind, "matrix");
  assert.equal(small.unfitted, undefined);
});
