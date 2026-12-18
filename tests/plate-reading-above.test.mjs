import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { headLinesOf } from "../src/plates/head.mjs";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { GATES } from "../src/poster/compose/gates.mjs";
import { aboveRatherThanBeside, admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { HOUSE_TOKENS, icons, part, stripStyle, typefaces } from "./fixtures/strips.mjs";

// A view's summary stands above its figure rather than beside it where the figure beside it misses the blank gate
// and the reader gains from above: a larger type step, or at the same step strictly better wiring, with no other gate
// missed that beside passes. A view its author or a rule draws in another composition than tiers keeps its summary
// beside.

/** A figure as the planner weighs it: its crossings and route defects first in its rank, its step and its balance. */
const figure = (
  /** @type {number} */ step,
  /** @type {number[]} */ wiring,
  /** @type {number} */ blank,
  band = 0,
) => ({
  rank: [...wiring, 0, 0, 0, 0],
  one: { step },
  balance: { emptyShare: blank, band: { height: band }, holes: 0, centroid: [0, 0] },
});
const BLANK = GATES.emptyShare + 0.05;
const FULL = GATES.emptyShare - 0.05;

test("a summary stands above a figure that misses the blank gate beside it only for a gain the reader sees", () => {
  // A larger type step above, the same wiring.
  assert.equal(aboveRatherThanBeside(figure(1, [0, 0], BLANK), figure(4, [0, 0], FULL)), true);
  // The same step with fewer crossings above.
  assert.equal(aboveRatherThanBeside(figure(1, [5, 3], BLANK), figure(1, [0, 0], FULL)), true);
  // The same step and the same wiring: only the blank would move, and the summary stays beside.
  assert.equal(aboveRatherThanBeside(figure(2, [1, 1], BLANK), figure(2, [1, 1], FULL)), false);
  // A figure that passes the blank gate beside its summary keeps it there.
  assert.equal(aboveRatherThanBeside(figure(1, [0, 0], FULL), figure(4, [0, 0], FULL)), false);
  // Above misses the blank gate too, wires worse, sets smaller type, or is not laid out.
  assert.equal(aboveRatherThanBeside(figure(1, [0, 0], BLANK), figure(4, [0, 0], BLANK)), false);
  assert.equal(aboveRatherThanBeside(figure(1, [0, 0], BLANK), figure(4, [1, 0], FULL)), false);
  assert.equal(aboveRatherThanBeside(figure(2, [5, 3], BLANK), figure(1, [0, 0], FULL)), false);
  assert.equal(aboveRatherThanBeside(figure(1, [0, 0], BLANK), null), false);
  // Above leaves a blank band beside passes, or one beside misses too.
  assert.equal(
    aboveRatherThanBeside(figure(1, [0, 0], BLANK), figure(4, [0, 0], FULL, GATES.band)),
    false,
  );
  assert.equal(
    aboveRatherThanBeside(
      figure(1, [0, 0], BLANK, GATES.band),
      figure(4, [0, 0], FULL, GATES.band),
    ),
    true,
  );
});

/**
 * The plate of a fixture model's one view, each part one file of its whole bytes in its newest age band, as its
 * the plates state them, and the plate's head measured as the plates measure it.
 * @param {string} name the fixture model's file in tests/fixtures/models
 * @param {Record<string, [number, number]>} sizes each part's bytes and age band
 * @param {{ composition?: string }} [named] a composition its author names
 */
async function plateOf(name, sizes, named = {}) {
  const read = JSON.parse(
    await fs.readFile(new URL(`./fixtures/models/${name}`, import.meta.url), "utf8"),
  );
  read.views = read.views.map((/** @type {any} */ view) => ({ ...view, ...named }));
  const model = validateModel(read);
  const parts = new Map(
    Object.entries(sizes).map(([id, [bytes, band]]) => [id, part([[`${id}/all`, bytes, band]])]),
  );
  const style = { ...stripStyle(HOUSE_TOKENS, parts, model), head: headLinesOf };
  const views = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, style),
  );
  const [plate] = composePlates(model, views, typefaces, icons, style);
  return plate;
}

// The readiness view as the English plates of AIGW Client v0.13.0 states it: beside its summary at 80 percent its
// figure is at step 1 and misses the blank gate; above it, at the full width, at step 4, it passes every gate.
const READINESS = {
  commands: [537647, 1],
  terminal: [68147, 1],
  "use-cases": [27073, 1],
  activation: [22108, 0],
  synchronization: [67869, 1],
  readiness: [6857, 0],
  diagnostics: [20557, 1],
  domain: [140756, 1],
};

test("the readiness view of the AIGW client's plates sets its notes beside the figure", async () => {
  // At the house's one share of the body the notes stand beside the figure, its summary at their head, rather than
  // above a figure larger still; at seven tenths the plate stands just over the blank gate, which it reports.
  const plate = await plateOf("aigw-client-readiness.json", READINESS);
  assert.deepEqual(
    [plate.reading, plate.share, plate.step, plate.misses],
    [
      "notes",
      0.75,
      1,
      [
        { limit: 0.12, measure: "emptyShare", value: 0.179 },
        { limit: 96, measure: "blankBand", value: 192 },
      ],
    ],
  );
  assert.ok(plate.notes, "the plate carries no notes record");
});

test("a view its author names in another composition keeps its summary beside a figure that leaves blank", async () => {
  // The readiness view, which in tiers takes its summary above, set beside when its author names a radial figure.
  // At 0.75 figure share the radial cannot be drawn in the wider box and falls back to tiers; the summary stays beside.
  const plate = await plateOf("aigw-client-readiness.json", READINESS, { composition: "radial" });
  assert.deepEqual([plate.reading, plate.share], ["set", 0.75]);
});
