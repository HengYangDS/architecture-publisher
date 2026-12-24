import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import {
  BROKEN,
  TABLE,
  assertOneMeaning,
  channelOf,
  heavier,
  rounded,
} from "./fixtures/line-tables.mjs";
import { INDIGO, platesIn, stripModel, stripStyle, wiresOf } from "./fixtures/strips.mjs";

// The table of line values: its rows, and that a plate draws its lines from it alone.

test("the table holds the rows the trials admitted and no other, each with what it means", () => {
  assert.deepEqual(Object.keys(TABLE.rows), [
    "relation",
    "emphasis",
    "implied",
    "boundary",
    "joint",
    "crossing",
    "citations",
    "planned",
    "retired",
  ]);
  for (const [id, row] of Object.entries(TABLE.rows)) {
    assert.ok(row.meaning.length > 0, id);
    assert.equal(typeof row.tested, "boolean", id);
    assert.ok(row.key === null || row.key.length > 0, id);
  }
  const { relation, emphasis, implied, boundary, joint, crossing, citations, planned, retired } =
    TABLE.rows;
  assert.deepEqual([channelOf(relation), relation.stroke], ["weight", 1.6]);
  assert.deepEqual([channelOf(emphasis), emphasis.factor, emphasis.arrow], ["weight", 2, 1.45]);
  // A relation another relation already leads to is a relation's line in a short dash (ISO 128-20's dashed line: a
  // dash and a gap in a ratio), so its pattern, not a weight too light to see, tells it from a relation.
  assert.deepEqual(
    [channelOf(implied), implied.dash, "stroke" in implied],
    ["pattern", [9, 6], false],
  );
  // Where two lines meet: a dot where one ends on another, an arch where one crosses another (IEEE Std 315-1975
  // §3.1.5, §3.1.6), each a share of the line's weight.
  assert.deepEqual([channelOf(joint), joint.dot], ["dot", 1.75]);
  assert.deepEqual([channelOf(crossing), crossing.hop], ["hop", 1.9]);
  // The boundary frames a field, as ISO 128-24's long-dashed dotted line does: a long dash, a gap, a dot and a gap.
  assert.deepEqual(
    [channelOf(boundary), boundary.stroke, boundary.dash],
    ["pattern", relation.stroke, [24, 4, 2.5, 4]],
  );
  assert.equal(channelOf(citations), "number");
  // A planned relation's dash is more than twice the implied line's, so the two patterns are not taken for each other.
  assert.deepEqual([channelOf(planned), planned.dash], ["pattern", [24, 6]]);
  assert.ok(planned.dash[0] >= 2 * implied.dash[0]);
  assert.deepEqual([channelOf(retired), retired.dash], ["pattern", [1.5, 3.5]]);
  // The rows no work has tested: the implied line's dash, which stands by a ruling, and the lifecycle patterns.
  assert.deepEqual(
    Object.keys(TABLE.rows).filter((id) => !TABLE.rows[id].tested),
    ["implied", "joint", "crossing", "planned", "retired"],
  );
});

test("no value of one channel stands under two meanings, and weight holds three levels", () => {
  assertOneMeaning(TABLE);
  // The broken table gives a second row the weight of emphasis: the test names both rows.
  assert.throws(() => assertOneMeaning(BROKEN.secondMeaning), /rows emphasis and echo both draw/u);
});

/**
 * The strokes a plate of the small work draws: its relations' lines and its boundary. A stepped boundary is one
 * stroked path, so the wires are read without the boundary's own colour, which figure.mjs paints its path in.
 */
async function strokesIn(lines) {
  const {
    plates: [plate],
  } = await platesIn(stripModel(), { ...stripStyle(), ...(lines ? { lines } : {}) });
  const boundary = /stroke-width="([\d.]+)" stroke-dasharray="([\d. ]+)"/u.exec(plate.svg);
  const wires = wiresOf(plate.svg).filter(({ stroke }) => stroke !== INDIGO.figure.boundary);
  return {
    wires: [...new Set(wires.map(({ width }) => rounded(width)))].sort(),
    boundary: [rounded(Number(boundary[1])), boundary[2]],
  };
}

test("a plate built from a table a quarter heavier draws every line and the boundary a quarter heavier", async () => {
  assert.deepEqual(await strokesIn(), { wires: [1.6, 3.2], boundary: [1.6, "24 4 2.5 4"] });
  assert.deepEqual(await strokesIn(heavier(1.25)), { wires: [2, 4], boundary: [2, "24 4 2.5 4"] });
});

test("a plate with a boundary cannot be built from a table without the boundary's row", async () => {
  await assert.rejects(
    platesIn(stripModel(), { ...stripStyle(), lines: BROKEN.noBoundary }),
    /no row "boundary"/u,
  );
});

/**
 * The key's rule: it holds the sample of a row exactly when the figure draws that row. A plain relation's line
 * has no sample; every other row is keyed by the shape the product's table names.
 */
function assertKeyed(plate) {
  const shapes = plate.legend.map(({ shape }) => shape);
  for (const [id, { key }] of Object.entries(TABLE.rows))
    if (key)
      assert.equal(
        shapes.includes(key),
        plate.lines.includes(id),
        `row ${id}: the figure ${plate.lines.includes(id) ? "draws" : "does not draw"} it`,
      );
}

test("a key holds the sample of a row exactly when its figure draws the row", async () => {
  const plateOf = async (statuses, lines) =>
    (await platesIn(stripModel("en", {}, statuses), { ...stripStyle(), ...lines })).plates[0];
  const plain = await plateOf({});
  assertKeyed(plain);
  assert.deepEqual(
    plain.legend.map(({ shape }) => shape).filter((shape) => shape !== "band"),
    // Two lines end on a third of the same relations, at a joint's dot; Typst stands outside the boundary, so the ground
    // of a part outside follows the boundary's entry.
    ["reference", "length", "count", "hub", "joint", "boundary", "outside"],
  );
  // Statuses on a part and on a relation: both lifecycle rows are drawn and keyed.
  assertKeyed(await plateOf({ typst: "planned", stages: "retired" }));
  // Every relation into the hub retired: no line is heavy, so the key shows no heavy line.
  const faint = await plateOf({
    fonts: "retired",
    icons: "retired",
    faces: "retired",
    stages: "retired",
  });
  assert.ok(!faint.lines.includes("emphasis"));
  assert.ok(!faint.legend.some(({ shape }) => shape === "hub"));
  assertKeyed(faint);
  // The broken table names no sample for emphasis: the figure draws a row its key does not hold.
  const keyless = await plateOf({}, { lines: BROKEN.keylessEmphasis });
  assert.throws(() => assertKeyed(keyless), /row emphasis: the figure draws it/u);
});

test("each row of the table of lines says what it answers and what a delivery's page does for it", () => {
  for (const [id, row] of Object.entries(TABLE.rows)) {
    assert.match(row.answers, /\?$/u, id);
    assert.ok(row.page.length > 0, id);
  }
  // The page has no expression of emphasis or of the count.
  assert.deepEqual(
    Object.entries(TABLE.rows)
      .filter(([, row]) => row.page === "no expression")
      .map(([id]) => id),
    ["emphasis", "joint", "crossing", "citations"],
  );
});

test("a model cannot name a line value: its edition holds no weight and no pattern", async () => {
  // The retired `edition` object is refused whole, at its own path: none of its inner names is read, so no model
  // states a line's weight, stroke, dash or pattern anywhere (the table of lines is the house's alone).
  const model = JSON.parse(await fs.readFile("examples/big-bank/model.json", "utf8"));
  for (const field of ["weight", "stroke", "dash", "pattern", "lines"])
    assert.throws(
      () => validateModel({ ...model, edition: { [field]: 3 } }),
      ({ code, problems }) =>
        code === "model_invalid" &&
        problems.some(
          ({ path, message }) => path === "/edition" && /is not a model field/u.test(message),
        ),
      field,
    );
});
