import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { figureWarnings } from "../src/poster/compose/plates.mjs";
import { HOUSE_STYLE } from "../src/poster/tokens.mjs";
import { ETHOS_PROOF_PLANE_MODEL } from "./fixtures/models.mjs";
import { platesIn, stripModel, stripStyle } from "./fixtures/strips.mjs";

// A part's details stand in its note beside the figure, never on its card: every plate's figure is composed for its
// parts' names, strips and kinds, and the column at its side carries what they state.

/** The ETHOS proof plane's `proof` view alone, every part stating the details given. */
const proofStating = async (/** @type {any} */ details) => {
  const raw = JSON.parse(await fs.readFile(ETHOS_PROOF_PLANE_MODEL, "utf8"));
  return validateModel({
    ...raw,
    views: raw.views.filter((/** @type {any} */ view) => view.id === "proof"),
    components: raw.components.map((/** @type {any} */ component) => ({ ...component, details })),
  });
};

test("a plate with room sets its parts' details in their notes, once, and says so in its record", async () => {
  const {
    plates: [plate],
  } = await platesIn(stripModel(), stripStyle());
  // The notes stand beside the figure and say each detail; the cards, compact, say none of them again.
  assert.equal(plate.composition.notes.shown, "details");
  const noted = plate.notes.columns.flatMap((/** @type {any} */ column) => column.lines);
  assert.ok(noted.some((/** @type {any} */ line) => line.runs[0].text === "builds: the plates"));
  assert.ok(!plate.runs.some(({ text }) => text === "builds: the plates"));
});

test("details the column does not hold leave the notes out, and the build says which view to shorten", async () => {
  // Three details of about 260 characters for each of nine parts pass the column's height even as one detail a part.
  const said = Array.from({ length: 40 }, (_, index) => `word${index + 1}`).join(" ");
  const model = await proofStating({ owns: [said], reads: [said], writes: [said] });
  const {
    plates: [plate],
  } = await platesIn(model);
  assert.equal(plate.notes, undefined);
  // The view has no summary either, so nothing stands beside its figure.
  assert.equal(plate.reading, "none");
  assert.deepEqual(plate.composition.notes, { why: "length" });
  const warned = figureWarnings([plate], HOUSE_STYLE).filter(
    ({ code }) => code === "plate_notes_unset",
  );
  assert.deepEqual(
    warned.map(({ path }) => path),
    ["/views/proof"],
  );
  // The figure is the one a view of silent parts has: neither its cards nor its type give way to the words beside it.
  const {
    plates: [bare],
  } = await platesIn(await proofStating({}));
  assert.deepEqual(bare.composition.notes, { why: "none" });
  assert.equal(plate.svg, bare.svg);
});
