import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf, recordOf, work } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, twoParts } from "./fixtures/whereabouts.mjs";

// The repository's structure page's refusals: a body that leaves no room for one row at its least pitch or one
// column at the least width, names over two lines or with an unbreakable piece wider than the body, totals, the
// number of directories or the numbers beside the bars wider than the body, and a legend wider than the body.

test("a part's directory count, its numbers or a legend entry wider than the body is refused", async (t) => {
  const model = work("en");
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 2048, "src/web/z.mjs": 512 }),
    b: measured({ "src/core/w.mjs": 4096 }),
  });
  const input = { model, plates: [plateOf(1, ["a", "b"])], facts };
  const refused = (error) => /plates_structure_page_too_long/u.test(error.stderr);
  const counts = structuredClone(recordOf(input));
  counts.whereabouts.parts[0].directories = `${"1234567890 ".repeat(30)}directories`;
  await assert.rejects(evalPlates(t, { ...input, record: counts }, "1"), refused);
  const legend = structuredClone(recordOf(input));
  legend.whereabouts.legend[0].text = "A legend sentence that runs past the body's right margin. "
    .repeat(8)
    .trim();
  await assert.rejects(evalPlates(t, { ...input, record: legend }, "1"), refused);
  const numbers = structuredClone(recordOf(input));
  numbers.whereabouts.cells[0].kb = "0".repeat(400);
  await assert.rejects(evalPlates(t, { ...input, record: numbers }, "1"), refused);
});

test("a page without room for a row, a name over two lines, or a piece wider than the body is refused", async (t) => {
  const model = work("en");
  const refused = (error) => /plates_structure_page_too_long/u.test(error.stderr);
  const small = factsWith({
    a: measured({ "src/core/x.mjs": 1024 }),
    b: measured({ "src/core/y.mjs": 2048 }),
  });
  // A row label wider than the body leaves less than the least width for one part column.
  const narrow = twoParts("A", "B");
  const longDir = factsWith({
    a: measured({ [`${"d".repeat(230)}/x.mjs`]: 1024 }),
    b: measured({ "src/core/y.mjs": 2048 }),
  });
  await assert.rejects(
    evalPlates(t, { model: narrow, plates: [plateOf(1, ["a", "b"])], facts: longDir }, "1"),
    (error) =>
      /plates_structure_page_too_long: the parts leave no room for a column/u.test(error.stderr),
  );
  // Enough legend entries leave no room for one row at its least pitch.
  const legend = structuredClone(
    recordOf({ model, plates: [plateOf(1, ["a", "b"])], facts: small }),
  );
  legend.whereabouts.legend = Array.from({ length: 60 }, (_, i) => ({
    mark: "bar",
    text: `Entry ${i}`,
  }));
  await assert.rejects(
    evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts: small, record: legend }, "1"),
    refused,
  );
  // Many parts and wide totals widen the columns and continue on further pages instead of refusing.
  const wide = validateModel(
    minimalModel({
      components: Array.from({ length: 40 }, (_, i) => ({ id: `p${i}`, label: `Part ${i}` })),
      relations: [],
    }),
  );
  const parts = Object.fromEntries(
    Array.from({ length: 40 }, (_, i) => [`p${i}`, measured({ "src/x.mjs": 1024 })]),
  );
  const many = await evalPlates(
    t,
    { model: wide, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(parts) },
    PAGE,
  );
  const where = many.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  assert.equal(
    many.boxes.find(({ text }) => text === "Part 39")?.page,
    where + 2,
    "forty parts take three pages",
  );
  const tight = validateModel(
    minimalModel({
      components: Array.from({ length: 18 }, (_, i) => ({ id: `p${i}`, label: `P${i}` })),
      relations: [],
    }),
  );
  const big = Object.fromEntries(
    Array.from({ length: 18 }, (_, i) => [`p${i}`, measured({ "src/x.mjs": 1073741824 })]),
  );
  const gigabytes = await evalPlates(
    t,
    { model: tight, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(big) },
    PAGE,
  );
  const wideWhere = gigabytes.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  assert.equal(
    gigabytes.boxes.find(({ text }) => text === "P17")?.page,
    wideWhere + 1,
    "a gigabyte's totals take two pages",
  );
  const longName = twoParts(
    Array(12).fill("A part whose name runs on far past the width of its column").join(" and "),
    "B",
  );
  await assert.rejects(
    evalPlates(t, { model: longName, plates: [plateOf(1, ["a", "b"])], facts: small }, "1"),
    refused,
  );
  const unbreakable = twoParts("Supercalifragilisticexpialidocious".repeat(10), "B");
  await assert.rejects(
    evalPlates(t, { model: unbreakable, plates: [plateOf(1, ["a", "b"])], facts: small }, "1"),
    refused,
  );
  // A name that wraps onto two lines still fits.
  const twoLines = twoParts(
    Array(3).fill("A part whose name runs on far past the width").join(" "),
    "B",
  );
  const set = await evalPlates(
    t,
    { model: twoLines, plates: [plateOf(1, ["a", "b"])], facts: small },
    PAGE,
  );
  assert.equal(set.pages, 7);
});

test("names in any script break where Typst breaks, and no label overruns its column", async (t) => {
  const long = {
    halfwidth: "ｶ".repeat(96),
    extB: "\u{20000}".repeat(50),
    jamo: "\u1100\u1161".repeat(20),
    hyphen: "cross-component-identity-gateway",
  };
  const model = validateModel(
    minimalModel({
      locale: "zh-CN",
      components: Array.from({ length: 4 }, (_, i) => ({
        id: `p${i}`,
        label: Object.values(long)[i],
      })),
      relations: [],
    }),
  );
  const parts = Object.fromEntries(
    Array.from({ length: 4 }, (_, i) => [`p${i}`, measured({ "src/x.mjs": 1000 })]),
  );
  const input = { model, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(parts) };
  // This is the structure page's test: the opened part page names the chosen part in its title, whose name here
  // is too long for a title and is refused by its own page's test, so its title is set aside for this build.
  const record = recordOf(input);
  record.opened = record.opened.map((one) => ({ ...one, title: "Part, opened" }));
  const set = await evalPlates(t, { ...input, record }, PAGE);
  assert.equal(set.pages, 7);
  const boxes = set.boxes.filter(({ page }) => page === 5);
  // The parts' totals stand at each column's left edge: their spacing is the column's width.
  const totals = boxes.filter(({ text }) => text === "1 KB · 1 个文件").sort((a, b) => a.x - b.x);
  assert.equal(totals.length, 4);
  const column = totals[1].x - totals[0].x;
  assert.ok(column > 300, `the columns stand ${column}pt apart`);
  // The recorded box width of a wrapped label is capped at its column, so overflow is caught by the refused list
  // below, not by a width bound here.
  for (const label of Object.values(long))
    assert.ok(
      boxes.some(({ text }) => text === label),
      `${label}: no box`,
    );
  // A Han name that wraps onto two lines is accepted as well, and it really stands on two lines.
  const hanLabel = "中".repeat(200);
  const hanInput = {
    model: twoParts(hanLabel, "B"),
    plates: [plateOf(1, ["a", "b"])],
    facts: factsWith({
      a: measured({ "src/core/x.mjs": 1024 }),
      b: measured({ "src/core/y.mjs": 2048 }),
    }),
  };
  // The opened part page's own title refusal is set aside here, as above.
  const hanRecord = recordOf(hanInput);
  hanRecord.opened = hanRecord.opened.map((one) => ({ ...one, title: "Part, opened" }));
  const han = await evalPlates(t, { ...hanInput, record: hanRecord }, PAGE);
  // The wide name widens the column to the body and leaves one column a page, so the two parts take two pages.
  assert.equal(han.pages, 8);
  // The wide name takes the whole body, so the parts stand one a page: B on the first, the Han part on the second.
  const hanBox = han.boxes.find(({ page, text }) => page === 6 && text === hanLabel);
  assert.ok(hanBox, "no box for the Han name");
  assert.ok(hanBox.h > 15, `the Han name does not wrap onto a second line (h=${hanBox.h})`);
  // A hyphen or a slash before digits is no break, and a zero-width space is a break: these short names are
  // accepted.
  for (const label of [
    `a-${"1".repeat(104)}`,
    `a/${"1".repeat(104)}`,
    `${"x".repeat(60)}\u200B${"x".repeat(60)}`,
  ]) {
    const numeric = await evalPlates(
      t,
      {
        model: twoParts(label, "B"),
        plates: [plateOf(1, ["a", "b"])],
        facts: factsWith({
          a: measured({ "src/core/x.mjs": 1024 }),
          b: measured({ "src/core/y.mjs": 2048 }),
        }),
      },
      PAGE,
    );
    assert.equal(numeric.pages, 7, label);
  }
  // Runs the class does not break and that are wider than the body even in one column are refused: a single
  // line, and a line after a break whose own piece overflows (digits with hyphens, Han with closing punctuation).
  for (const label of [
    "ー".repeat(120),
    "。".repeat(240),
    "12/".repeat(100),
    "っ".repeat(120),
    `Version ${"12-".repeat(120)}`,
    `Version 中${"。".repeat(240)}`,
    `A 中${"ぁ".repeat(200)}`,
    `A 中${"\u31F0".repeat(200)}`,
    `A ${"x\u2011".repeat(160)}`,
    `A ${"中\u00A0".repeat(120)}`,
    `A ${"中\u2060".repeat(120)}`,
    `Version ${"-".repeat(700)}`,
    `Version ${"x".repeat(40)} ${"/".repeat(700)}`,
    `Version ${"中\u202F".repeat(150)}`,
    `x ${"中\u200D".repeat(120)}中`,
    `x ${"「".repeat(180)}(中`,
    `A ${"中\u2007".repeat(120)}`,
    `A ${"中\uFEFF".repeat(120)}`,
    `z abc ${"( ".repeat(260)}${"x".repeat(105)}`,
    `z abc ${"“ ".repeat(260)}${"x".repeat(105)}`,
    `z abc ${"中”".repeat(120)}`,
    `z abc ${"中’".repeat(120)}`,
    `z abc ${'中"'.repeat(120)}`,
    `z abc ${"中'".repeat(120)}`,
    `z abc ${"中»".repeat(120)}`,
    `${"x".repeat(300)}\u200B${"x".repeat(20)}`,
  ]) {
    const unbroken = twoParts(label, "B");
    const input = {
      model: unbroken,
      plates: [plateOf(1, ["a", "b"])],
      facts: factsWith({
        a: measured({ "src/core/x.mjs": 1024 }),
        b: measured({ "src/core/y.mjs": 2048 }),
      }),
    };
    // This test judges the structure page's refusal; the opened part page's own refusal is set aside.
    const record = recordOf(input);
    record.opened = null;
    await assert.rejects(
      evalPlates(t, { ...input, record }, "1"),
      (error) => /plates_structure_page_too_long/u.test(error.stderr),
      label,
    );
  }
});
