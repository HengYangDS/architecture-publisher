import assert from "node:assert/strict";
import test from "node:test";
import { platesRecord } from "../src/plates/record.mjs";
import { readingFigures } from "../src/poster/specimen.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { icons, platesIn, stripModel, stripStyle, typefaces } from "./fixtures/strips.mjs";

// The plates set a plate's key from its record: each mark carries what the house class needs to draw a
// true sample beside its words.

test("the plates' key marks carry the date, the sample strip and the count the plate draws", async () => {
  const model = stripModel();
  const style = stripStyle();
  const { plates } = await platesIn(model, style);
  const record = platesRecord({
    model,
    plates,
    icons,
    facts: recordFacts(),
    reading: readingFigures({ model, typefaces, icons, style }, plates),
    publisher: "0.13.0",
    typst: "0.15.1",
    overview: false,
    page: "minimal.html",
    time: null,
  });
  const marks = record.plates[0].marks;
  const legend = plates[0].legend;
  // Every mark is its legend entry, with its fields; the key holds no kind's icon.
  assert.deepEqual(marks, legend);
  assert.ok(marks.every((mark) => !("artwork" in mark) && !("icon" in mark)));
  assert.deepEqual(
    marks
      .filter(({ shape }) => ["reference", "length", "count"].includes(shape))
      .map(({ shape }) => shape),
    ["reference", "length", "count"],
  );
  // The commit's mark carries both forms of its words: the house class sets the one without the date on a page,
  // whose foot states the date, and the one with it under a figure set alone.
  const reference = marks.find(({ shape }) => shape === "reference");
  assert.deepEqual(
    [reference.label, reference.undated],
    ["last changed before commit @ 2026-11-10:", "last changed before commit:"],
  );
});
