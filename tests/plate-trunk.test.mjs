import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { composePlates } from "../src/poster/compose/plates.mjs";
import { platesOf } from "../src/poster/plate.mjs";
import { HOUSE_STYLE } from "../src/poster/tokens.mjs";
import { filmPlate } from "./fixtures/film.mjs";
import { graphModel } from "./fixtures/models.mjs";
import { INDIGO, icons, part, stripStyle, typefaces } from "./fixtures/strips.mjs";

// A plate's trunks (src/poster/plate.mjs, compose/plates.mjs): each set of rows that gives a trunk is laid out with it
// as well as without; a layout that split its trunk is dropped; a trunked composition ranks after the plain one of the
// same rows and channels where they wire alike at one type step; and the rules that choose a plate's composition read
// its figure without trunks, a plate drawn in tiers both ways being planned with its trunks.

/** A model's one view, planned as the build plans it. */
async function viewOf(/** @type {any} */ model) {
  const [view] = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
  return view;
}

/** Every composition of a view in the full body, with trunks or without; `more` replaces the centring or the style. */
function candidates(/** @type {any} */ model, /** @type {any} */ view, trunks = true, more = {}) {
  return platesOf(
    {
      model,
      typefaces,
      icons,
      boundaryName: model.title,
      centring: "all",
      tierLabels: "column",
      style: HOUSE_STYLE,
      trunks,
      ...more,
    },
    { view, field: { x: 0, y: 0, width: 2256, height: 1071 }, labelColumn: null },
  );
}

const wiring = (/** @type {any} */ one) => [
  one.layout.measures.crossings,
  one.layout.measures.routes,
];

/** ETHOS's lanes view of nine parts (fixtures/models/ethos-lanes.json), planned as the build plans it. */
async function lanes() {
  const read = JSON.parse(
    await fs.readFile(new URL("./fixtures/models/ethos-lanes.json", import.meta.url), "utf8"),
  );
  const model = validateModel(read);
  return { model, view: await viewOf(model) };
}

test("a composition laid out for a trunk that its layout split is dropped, not offered as plain wires", async () => {
  // The film view of the Film Kit's English plates: at the full body, two of its layouts laid out for the trunk into
  // the film repository split it and draw the plain wires on a placement costed for the trunk.
  const read = JSON.parse(
    await fs.readFile(new URL("./fixtures/models/filmkit-film.json", import.meta.url), "utf8"),
  );
  const model = validateModel(read);
  const view = await viewOf(model);
  const found = candidates(model, view);
  assert.ok(found.some((one) => one.layout.trunked));
  const plain = new Set(
    candidates(model, view, false).map((one) => JSON.stringify(one.layout.paths)),
  );
  for (const one of found.filter((candidate) => !candidate.layout.trunked))
    assert.ok(
      plain.has(JSON.stringify(one.layout.paths)),
      `step ${one.step}, rows of ${one.limit}`,
    );
});

test("a trunked composition follows the plain one of the same rows and channels that wires as it does at its step", async () => {
  const model = validateModel(
    graphModel(
      4,
      [
        [2, 1, "reads the ledger"],
        [3, 1, "writes"],
        [4, 1, "checks"],
      ],
      {
        views: [
          {
            id: "view",
            title: "View",
            tiers: [
              { id: "a", label: "A", members: ["c2", "c3", "c4"] },
              { id: "b", label: "B", members: ["c1"] },
            ],
          },
        ],
      },
    ),
  );
  const found = candidates(model, await viewOf(model));
  assert.ok(found.some((one) => one.layout.trunked));
  assert.equal(found[0].layout.trunked, undefined);
  // Every term the plain candidate is ranked by before the trunk's: its wiring, its type step, its rows (one set of
  // rows is one wrapping, the rank's order) and its channels.
  found.forEach((one, index) => {
    if (!one.layout.trunked) return;
    const twin = found
      .slice(0, index)
      .some(
        (other) =>
          !other.layout.trunked &&
          wiring(other).join() === wiring(one).join() &&
          other.step === one.step &&
          other.rows === one.rows &&
          other.clearTurns === one.clearTurns,
      );
    assert.ok(twin, `step ${one.step}, rows of ${one.limit}, clear turns ${one.clearTurns}`);
  });
});

test("the matrix's rule reads the figure in tiers without trunks", async () => {
  // Four parts each feed two hubs, every relation with its own label. With trunks the best figure in tiers at the full
  // body has one route defect (measured when this test was written: four crossings and one route defect at step 4);
  // without them it has three at step 2, which the matrix's rule reads, and the plate is a matrix.
  const model = validateModel(
    graphModel(
      10,
      [
        [1, 3],
        [1, 4],
        [2, 5],
        [2, 6],
        [3, 7, "reads"],
        [4, 7, "writes"],
        [5, 7, "checks"],
        [6, 7, "lists"],
        [3, 8, "a"],
        [4, 8, "b"],
        [5, 8, "c"],
        [6, 8, "d"],
        [7, 9],
        [8, 10],
      ].map(([from, to, label = "calls"]) => [from, to, label]),
    ),
  );
  const view = await viewOf(model);
  const [trunked] = candidates(model, view);
  const [plain] = candidates(model, view, false);
  assert.equal(trunked.layout.trunked, true);
  assert.ok(trunked.layout.measures.routes < 2 && plain.layout.measures.routes >= 2);
  const [plate] = composePlates(model, [view], typefaces, icons);
  assert.equal(plate.composition.kind, "matrix");
  assert.deepEqual(plate.composition.tiers, { routes: 3 });
});

test("a trunk the matrix's rule would read as a tangle leaves the plate in tiers without it", async () => {
  // ETHOS's lanes view, nine parts, each owning a file so that its card carries its strip. Uncentred, its best figure in
  // tiers at the full body with trunks has no crossing and five route defects, which the matrix's rule would read as a
  // tangle; without trunks it has one crossing and none. Its plate is drawn in tiers without trunks.
  const { model, view } = await lanes();
  const style = stripStyle(
    INDIGO,
    new Map(view.components.map(({ id }) => [id, part([[`src/${id}.py`, 4000, 1]])])),
  );
  const [trunked] = candidates(model, view, true, { centring: null, style });
  const [plain] = candidates(model, view, false, { centring: null, style });
  assert.equal(trunked.layout.trunked, true);
  assert.deepEqual(
    [wiring(trunked), wiring(plain)],
    [
      [0, 5],
      [1, 0],
    ],
  );
  const [plate] = composePlates(model, [view], typefaces, icons, style);
  assert.equal(plate.composition.kind, undefined);
  assert.deepEqual(plate.composition.tiers, { routes: 0 });
  assert.ok(plate.report.paths.every((/** @type {any} */ drawn) => drawn.relations.length === 1));
});

test("a trunk that sets a larger type step at the same wiring is drawn", async () => {
  // ETHOS's lanes view in the house's style: at the full body its figure with a trunk wires (1, 0) at step 4, the
  // plain rows (1, 0) at step 3 at best; its plate is set at step 4 with the trunk.
  const { model, view } = await lanes();
  const [trunked] = candidates(model, view);
  const [plain] = candidates(model, view, false);
  assert.equal(trunked.layout.trunked, true);
  assert.deepEqual(
    [trunked.step, wiring(trunked), plain.step, wiring(plain)],
    [4, [1, 0], 3, [1, 0]],
  );
  const [plate] = composePlates(model, [view], typefaces, icons);
  // The plate sets its parts' notes beside the figure, the figure giving up type for them (the holder, 2026-12-06).
  assert.equal(plate.reading, "notes");
  assert.equal(plate.step, 3);
  assert.ok(plate.report.paths.some((/** @type {any} */ drawn) => drawn.relations.length > 1));
});

test("a summary stands in the notes' column beside a figure whose trunk carries its strips", async () => {
  // Film Kit's English film view, its strips as its plates draws them: its parts' notes stand beside a figure in the
  // body's 0.75 column, and the sum above is set in that notes' column, not above the figure. The figure takes the
  // smallest step: the notes' rule of 2026-12-06 gives up type for them, and the wiring is weighed before the type,
  // so a larger step that crossed or turned a wire loses to the step that wires as this one does. The gates below
  // measure the figure alone, so they read the narrow column as blank: this plate's empty share is 0.142 and its
  // blank band 136 pt, over the limits, with the notes' column filling that paper.
  const plate = await filmPlate();
  assert.deepEqual([plate.step, plate.reading], [1, "notes"]);
  // Every relation of the view is stroked: this view's relations share no trunk segment, so each path names one
  // relation and their ids hold all ten of the view.
  const drawn = new Set(
    plate.report.paths.flatMap(({ relations }) =>
      relations.map((/** @type {any} */ relation) => relation.id),
    ),
  );
  assert.equal(drawn.size, 10);
  // The gates measure the figure alone, so the notes' column reads as blank paper: this plate misses the empty share
  // and leaves a blank band the notes' column fills. Recorded, not refused; the measure is a known gap (8.12).
  assert.deepEqual(
    plate.misses.map(({ measure }) => measure),
    ["emptyShare", "blankBand"],
  );
});

test("a view drawn in tiers with trunks and without is planned with its trunks", async () => {
  // Three parts each feed the first with its own label, a fourth feeds it too, and three more feed those three. Eight
  // parts are as many as the matrix's rule asks for, and neither the figure with a trunk nor the one without reaches
  // it, so the plate is planned with trunks and its figure takes one.
  const model = validateModel(
    graphModel(8, [
      [2, 1, "reads the ledger"],
      [3, 1, "writes the index"],
      [4, 1, "checks each entry"],
      [5, 2, "calls"],
      [6, 3, "calls"],
      [7, 4, "calls"],
      [8, 1, "calls"],
    ]),
  );
  const view = await viewOf(model);
  const [trunked] = candidates(model, view);
  const [plain] = candidates(model, view, false);
  assert.equal(trunked.layout.trunked, true);
  assert.ok(trunked.layout.measures.routes < 2 && plain.layout.measures.routes < 2);
  const [plate] = composePlates(model, [view], typefaces, icons);
  assert.equal(plate.composition.kind, undefined);
  assert.ok(plate.report.paths.some((/** @type {any} */ drawn) => drawn.relations.length > 1));
});
