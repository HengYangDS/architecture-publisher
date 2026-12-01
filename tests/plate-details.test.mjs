import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { partBoxes } from "../src/poster/part.mjs";
import { POSTER, figureMetrics, figureStyles } from "../src/poster/tokens.mjs";
import { ETHOS_PROOF_PLANE_MODEL } from "./fixtures/models.mjs";
import { platesIn, stripModel, stripStyle, typefaces } from "./fixtures/strips.mjs";

// A part's details are set where the plate has the room: a plate is composed for its parts' compact cards, their
// name, strip, kind and counts, and its cards take their details only when the plate sets no notes of its parts and
// the composition chosen holds them at its type step with wiring no worse. What a part answers for never costs a
// figure its wiring or its type.

const LONG = Object.freeze({
  owns: ["the composition of every plate of the edition, from its rows to its routes"],
  reads: ["the model, the facts measured at the pin and the value table of the house"],
  writes: ["the shapes and the runs of text of each plate, and what its figure drew"],
  refuses: ["a view no layout draws, a word wider than its card and text under its floor"],
});

/**
 * The ETHOS proof plane's `proof` view alone, every part stating the details given. Its notes fit no place: beside
 * them the figure wires worse, and under them it keeps no type step, whatever they hold.
 */
const proofStating = async (/** @type {any} */ details) => {
  const raw = JSON.parse(await fs.readFile(ETHOS_PROOF_PLANE_MODEL, "utf8"));
  return validateModel({
    ...raw,
    views: raw.views.filter((/** @type {any} */ view) => view.id === "proof"),
    components: raw.components.map((/** @type {any} */ component) => ({ ...component, details })),
  });
};

/** A plate's wiring and type step. */
const standing = ({ composition, measures }) => [
  measures.crossings,
  measures.routes,
  composition.step,
];

test("a compact card is its part without its details, and no taller than its name, strip and caption", () => {
  const model = stripModel();
  const styles = figureStyles(POSTER.steps[2]);
  const { card } = figureMetrics(styles);
  const style = stripStyle();
  const builder = model.components.find(({ id }) => id === "builder");
  const full = partBoxes({ model, typefaces, styles, card, style, details: true });
  const compact = partBoxes({ model, typefaces, styles, card, style, details: false });
  const width = full.width(builder);
  assert.deepEqual(full.text(builder, width).details, ["builds: the edition"]);
  assert.deepEqual(compact.text(builder, width).details, []);
  assert.equal(full.height(builder, width) - compact.height(builder, width), styles.detail.line);
  assert.ok(compact.width(builder) <= full.width(builder));
});

test("a plate with room sets its parts' details in their notes, once, and says so in its record", async () => {
  const {
    plates: [plate],
  } = await platesIn(stripModel(), stripStyle());
  // The notes stand beside the figure and say each detail; the cards, compact, say none of them again.
  assert.equal(plate.composition.notes.shown, "all");
  assert.equal(plate.composition.details, false);
  const noted = plate.notes.columns.flatMap((/** @type {any} */ column) => column.lines);
  assert.ok(noted.some((/** @type {any} */ line) => line.runs[0].text === "builds: the edition"));
  assert.ok(!plate.runs.some(({ text }) => text === "builds: the edition"));
});

test("a plate whose notes fit no place sets its parts' details on its cards where they fit, and says so", async () => {
  const {
    plates: [plate],
  } = await platesIn(await proofStating({ runs: ["one step"] }));
  assert.equal(plate.notes, undefined);
  assert.equal(plate.composition.notes.why, "type");
  assert.equal(plate.composition.details, true);
  // Every card of the view sets its part's detail, once.
  assert.equal(
    plate.runs.filter(({ text }) => text === "runs: one step").length,
    plate.report.parts.length,
  );
});

test("details that the composition cannot hold at its step are left out, and cost it no wiring and no type", async () => {
  const {
    plates: [bare],
  } = await platesIn(await proofStating({}));
  const {
    plates: [crowded],
  } = await platesIn(await proofStating(LONG));
  // No notes take the details: the cards leave them out for want of room.
  assert.equal(crowded.notes, undefined);
  assert.equal(crowded.composition.notes.place, undefined);
  // The plate stands as the same parts stand without anything stated: the same crossings, route defects and step.
  assert.deepEqual(standing(crowded), standing(bare));
  assert.equal(crowded.composition.details, false);
  assert.ok(!crowded.runs.some(({ text }) => text.startsWith("owns: ")));
  // A view whose parts state nothing sets no details and says so.
  assert.equal(bare.composition.details, false);
});
