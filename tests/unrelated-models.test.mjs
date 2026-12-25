import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { loadIcons } from "../src/icons.mjs";
import { loadModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";
import { BROWSER_USE_MODEL, CONTEXT_MODE_MODEL } from "./fixtures/models.mjs";

const [typefaces, icons] = await Promise.all([loadTypefaces(), loadIcons()]);

// Models of two repositories unrelated to this one, written outside them, keep the publisher
// general: every view is admitted and composed as a plate, and few of its wires cross or turn
// beside a card they do not connect: the crossings and the turns of each view, as they stand. The
// sandbox's two outside parts share a row with a part inside, so its boundary holds half the
// region, and inside the region the best arrangement crosses two lines; the arrangement without a
// crossing stood only in the paper outside the region, which a figure no longer reaches.
for (const [file, views] of [
  [CONTEXT_MODE_MODEL, { overview: [0, 0], sandbox: [2, 0], retrieval: [0, 1] }],
  [BROWSER_USE_MODEL, { overview: [0, 0], perception: [0, 0], action: [0, 0] }],
]) {
  test(`the ${path.basename(file, ".json")} model is admitted in every view`, async () => {
    const { model } = await loadModel(file, { icon: icons.has });
    const planned = await planViews(model, async (view) =>
      admitsView(model, view, typefaces, icons),
    );
    const plates = composePlates(model, planned, typefaces, icons);
    assert.deepEqual(
      Object.fromEntries(
        plates.map(({ views: [id], measures }) => [id, [measures.crossings, measures.routes]]),
      ),
      views,
    );
  });
}
