import assert from "node:assert/strict";
import test from "node:test";
import { loadModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { BROWSER_USE_MODEL, ETHOS_PROOF_PLANE_MODEL } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// Rows layered under a narrower row limit (src/poster/plate.mjs): beside the rows the engine layers at the row limit
// and wraps, a plate is offered the rows it layers under the limits 4, 3 and 2, a card set at another depth rather
// than a wide row cut, as a width-bounded layering does. They are weighed for the figure as a lone card moved is, at
// no type step smaller than the plan's own, and the plate records them.

/** One plate of a fixture work, planned and composed as the build does them. */
async function plateOf(/** @type {string} */ file, /** @type {string} */ id) {
  const { model } = await loadModel(file, { icon: icons.has });
  const views = await planViews(model, async (view) => admitsView(model, view, typefaces, icons));
  return composePlates(model, views, typefaces, icons).find(({ views: [view] }) => view === id);
}

test("the ETHOS overview takes the flat rows its engine layers under a limit of three, whose outline covers more", async () => {
  // Measured when this test was written: at step 4, with the same wiring, the flat rows layered under three cards a
  // row cover 0.760 of the box, and the rows the engine layers at six and wraps at three 0.526.
  const plate = await plateOf(ETHOS_PROOF_PLANE_MODEL, "overview");
  assert.deepEqual(
    [plate.step, plate.composition.wrap, plate.composition.flat, plate.composition.bounded],
    [4, 3, true, true],
  );
  assert.deepEqual([plate.measures.crossings, plate.measures.routes], [0, 0]);
});

test("the browser's overview reaches a larger type step through rows layered under a limit of three", async () => {
  // Measured when this test was written: the rows the engine layers at six reach step 3 at best; layered under three,
  // with the agent set in the row beside it, the figure reaches step 4 with the same wiring.
  const plate = await plateOf(BROWSER_USE_MODEL, "overview");
  assert.deepEqual(
    [plate.step, plate.composition.wrap, plate.composition.bounded, plate.composition.moved],
    [4, 3, true, ["agent"]],
  );
  assert.deepEqual([plate.measures.crossings, plate.measures.routes], [0, 0]);
  // Every one of its parts states details. Measured when this was asserted: at step 4 neither the rows its engine
  // draws nor its further rows lay out with them, so its cards are compact.
  assert.equal(plate.composition.details, false);
});
