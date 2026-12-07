import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { partBoxes } from "../src/poster/part.mjs";
import { POSTER, figureMetrics, figureStyles } from "../src/poster/tokens.mjs";
import { ETHOS_PROOF_PLANE_MODEL } from "./fixtures/models.mjs";
import { platesIn, stripModel, stripStyle, typefaces } from "./fixtures/strips.mjs";

// A part's details are set where the plate has the room: a plate is composed for its parts' compact cards, their
// name, strip, kind and counts, and a detail stands in its part's note beside the figure, the figure giving up type
// and at most one wiring defect for them (the holder, 2026-12-06). Cards take their details when no notes can stand.

const LONG = Object.freeze({
  owns: ["the composition of every plate of the edition, from its rows to its routes"],
  reads: ["the model, the facts measured at the pin and the value table of the house"],
  writes: ["the shapes and the runs of text of each plate, and what its figure drew"],
  refuses: ["a view no layout draws, a word wider than its card and text under its floor"],
});

/**
 * The ETHOS proof plane's `proof` view alone, every part stating the details given. Beside the notes' column its
 * figure is drawn one type step smaller and wires no worse, so the notes stand and the record says what it gave.
 */
const proofStating = async (/** @type {any} */ details) => {
  const raw = JSON.parse(await fs.readFile(ETHOS_PROOF_PLANE_MODEL, "utf8"));
  return validateModel({
    ...raw,
    views: raw.views.filter((/** @type {any} */ view) => view.id === "proof"),
    components: raw.components.map((/** @type {any} */ component) => ({ ...component, details })),
  });
};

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
  assert.equal(plate.composition.notes.shown, "details");
  assert.equal(plate.composition.details, false);
  const noted = plate.notes.columns.flatMap((/** @type {any} */ column) => column.lines);
  assert.ok(noted.some((/** @type {any} */ line) => line.runs[0].text === "builds: the edition"));
  assert.ok(!plate.runs.some(({ text }) => text === "builds: the edition"));
});

test("a figure that gives up a type step for the notes still carries them, and the record says what it gave", async () => {
  const {
    plates: [plate],
  } = await platesIn(await proofStating({ runs: ["one step"] }));
  // Every part states one detail; beside the column the figure is drawn one type step smaller and wires no worse, so
  // the notes stand and the record says what the figure gave.
  const notes = plate.composition.notes;
  assert.deepEqual(
    [notes.place, notes.modules, notes.shown, notes.count],
    ["beside", 3, "details", 9],
  );
  assert.deepEqual(notes.before, { step: 3, crossings: 1, routes: 0, details: true });
  assert.deepEqual(notes.gave, { step: 1 });
  assert.equal(plate.step, 2);
  assert.equal(plate.composition.details, false);
  // The detail stands in the notes, not on the cards.
  assert.ok(
    plate.notes.columns
      .flatMap((/** @type {any} */ column) => column.lines)
      .some((/** @type {any} */ line) => line.runs[0].text === "runs: one step"),
  );
  assert.ok(!plate.runs.some(({ text }) => text === "runs: one step"));
});

test("details that run on widen the notes' column, and details too long even for that are set one per part", async () => {
  const {
    plates: [bare],
  } = await platesIn(await proofStating({}));
  const {
    plates: [wide],
  } = await platesIn(await proofStating(LONG));
  // Run on as one paragraph, each part's four details hold a five-module column; the figure gives two type steps and
  // one route defect for them, and the cards say no detail.
  const notes = wide.composition.notes;
  assert.deepEqual(
    [notes.shown, notes.modules, notes.gave, notes.tried],
    ["details", 5, { step: 2, routes: 1 }, undefined],
  );
  assert.equal(wide.composition.details, false);
  assert.ok(!wide.runs.some(({ text }) => text.startsWith("owns: ")));
  // Three times as long, they hold no column; each part's first detail alone does, and the record says what it tried.
  const {
    plates: [crowded],
  } = await platesIn(
    await proofStating(
      Object.fromEntries(
        Object.entries(LONG).map(([name, [value]]) => [name, [`${value}, ${value}, ${value}`]]),
      ),
    ),
  );
  assert.deepEqual(
    crowded.composition.notes.tried.map(
      (/** @type {any} */ { place, shown, why }) => `${place} ${shown} ${why}`,
    ),
    ["beside details length"],
  );
  assert.equal(crowded.composition.notes.shown, "lead");
  assert.equal(crowded.composition.details, false);
  // The first detail stands in the notes; the cards say no detail.
  assert.ok(
    crowded.notes.columns
      .flatMap((/** @type {any} */ column) => column.lines)
      .some((/** @type {any} */ line) => line.runs[0].text.startsWith("owns: ")),
  );
  assert.ok(!crowded.runs.some(({ text }) => text.startsWith("owns: ")));
  // A view whose parts state nothing sets no notes at all.
  assert.deepEqual(bare.composition.notes, { why: "none" });
  assert.equal(bare.composition.details, false);
});

test("a part's description too long for the notes' column at any width leaves the notes out", async () => {
  // One detail of 1900 characters needs more lines than the body in the widest column the notes may take, so the
  // notes are left out and the record names the length as why; the figure keeps the full body.
  const long = "A detail the notes' column cannot hold at any width. ".repeat(40).slice(0, 1900);
  const model = await proofStating({ runs: long });
  const {
    plates: [plate],
  } = await platesIn(model);
  assert.equal(plate.notes, undefined);
  assert.equal(plate.composition.notes.why, "length");
  assert.ok(plate.composition.notes.tried.length > 0, "the record names no attempt");
  assert.equal(plate.share, 1);
});
