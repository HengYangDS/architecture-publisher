import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf, recordOf, work } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, twoParts } from "./fixtures/whereabouts.mjs";

// The repository's structure page's refusals: rows that do not fit at their least pitch, columns that leave less
// than the least width, names over two lines or with an unbreakable piece wider than the column, totals, the
// number of directories or the numbers beside the bars wider than the column, and a legend wider than the body.

test("a part's directory count or a legend entry wider than its room is refused", async (t) => {
  const model = work("en");
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 2048, "src/web/z.mjs": 512 }),
    b: measured({ "src/core/w.mjs": 4096 }),
  });
  const input = { model, plates: [plateOf(1, ["a", "b"])], facts };
  const refused = (error) => /plates_structure_page_too_long/u.test(error.stderr);
  const counts = structuredClone(recordOf(input));
  counts.whereabouts.parts[0].directories = `${"1234567890 ".repeat(15)}directories`;
  await assert.rejects(evalPlates(t, { ...input, record: counts }, "1"), refused);
  const legend = structuredClone(recordOf(input));
  legend.whereabouts.legend[0].text = "A legend sentence that runs past the body's right margin. "
    .repeat(8)
    .trim();
  await assert.rejects(evalPlates(t, { ...input, record: legend }, "1"), refused);
  const numbers = structuredClone(recordOf(input));
  numbers.whereabouts.cells[0].kb = "0".repeat(140);
  await assert.rejects(evalPlates(t, { ...input, record: numbers }, "1"), refused);
});

test("too many directories, too many parts, or a part's name or totals too wide are refused", async (t) => {
  const model = work("en");
  const refused = (error) => /plates_structure_page_too_long/u.test(error.stderr);
  const many = Object.fromEntries(
    Array.from({ length: 120 }, (_, i) => [`d${String(i).padStart(3, "0")}/x.mjs`, 1024]),
  );
  await assert.rejects(
    evalPlates(
      t,
      { model, plates: [plateOf(1, ["a", "b"])], facts: factsWith({ a: measured(many) }) },
      "1",
    ),
    refused,
  );
  const wide = validateModel(
    minimalModel({
      components: Array.from({ length: 40 }, (_, i) => ({ id: `p${i}`, label: `Part ${i}` })),
      relations: [],
    }),
  );
  const parts = Object.fromEntries(
    Array.from({ length: 40 }, (_, i) => [`p${i}`, measured({ "src/x.mjs": 1024 })]),
  );
  await assert.rejects(
    evalPlates(
      t,
      { model: wide, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(parts) },
      "1",
    ),
    refused,
  );
  // Eighteen parts still leave the least column, but a gigabyte's totals are wider than it.
  const tight = validateModel(
    minimalModel({
      components: Array.from({ length: 18 }, (_, i) => ({ id: `p${i}`, label: `P${i}` })),
      relations: [],
    }),
  );
  const big = Object.fromEntries(
    Array.from({ length: 18 }, (_, i) => [`p${i}`, measured({ "src/x.mjs": 1073741824 })]),
  );
  await assert.rejects(
    evalPlates(t, { model: tight, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(big) }, "1"),
    refused,
  );
  const longName = twoParts(
    Array(5).fill("A part whose name runs on far past the width of its column").join(" and "),
    "B",
  );
  await assert.rejects(
    evalPlates(
      t,
      {
        model: longName,
        plates: [plateOf(1, ["a", "b"])],
        facts: factsWith({
          a: measured({ "src/core/x.mjs": 1024 }),
          b: measured({ "src/core/y.mjs": 2048 }),
        }),
      },
      "1",
    ),
    refused,
  );
  const unbreakable = twoParts("Supercalifragilisticexpialidocious".repeat(6), "B");
  await assert.rejects(
    evalPlates(
      t,
      {
        model: unbreakable,
        plates: [plateOf(1, ["a", "b"])],
        facts: factsWith({
          a: measured({ "src/core/x.mjs": 1024 }),
          b: measured({ "src/core/y.mjs": 2048 }),
        }),
      },
      "1",
    ),
    refused,
  );
  // A name that wraps onto two lines still fits.
  const twoLines = twoParts(
    Array(3).fill("A part whose name runs on far past the width").join(" "),
    "B",
  );
  const set = await evalPlates(
    t,
    {
      model: twoLines,
      plates: [plateOf(1, ["a", "b"])],
      facts: factsWith({
        a: measured({ "src/core/x.mjs": 1024 }),
        b: measured({ "src/core/y.mjs": 2048 }),
      }),
    },
    PAGE,
  );
  assert.equal(set.pages, 6);
});
