import assert from "node:assert/strict";
import test from "node:test";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { factsWith, measured, modelWith } from "./fixtures/opened-part.mjs";

// The opened part page's refusals: a title, counts line, detail name or legend wider than the body; files that do
// not fit at their least pitch; relations that leave less than the least width for a column; another part's name
// over two lines or with an unbreakable piece wider than its column; a relation's line wider than its column; and
// a file's path that leaves no room for the columns after it.

const refused = (error) => /plates_opened_part_too_long/u.test(error.stderr);

const base = () => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls", files: ["a.mjs"] }],
  });
  const facts = factsWith({ a: measured({ "a.mjs": 1024 }), b: measured({ "b.mjs": 512 }) });
  return { model, plates: [plateOf(1, ["a", "b"])], facts };
};

test("a title, counts line, detail name or legend wider than the body is refused", async (t) => {
  const input = base();
  const title = structuredClone(recordOf(input));
  title.opened.title = `${"Alpha ".repeat(40)}opened`;
  await assert.rejects(evalPlates(t, { ...input, record: title }, "1"), refused);
  const counts = structuredClone(recordOf(input));
  counts.opened.counts = "1234567890 ".repeat(30).trim();
  await assert.rejects(evalPlates(t, { ...input, record: counts }, "1"), refused);
  const detail = structuredClone(recordOf(input));
  detail.opened.details = [{ label: "1234567890 ".repeat(30).trim(), text: "x" }];
  await assert.rejects(evalPlates(t, { ...input, record: detail }, "1"), refused);
  const legend = structuredClone(recordOf(input));
  legend.opened.legend[0].text = "A legend sentence that runs past the body's right margin. "
    .repeat(8)
    .trim();
  await assert.rejects(evalPlates(t, { ...input, record: legend }, "1"), refused);
});

test("too many files or a file path too long for the columns after it is refused", async (t) => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls", files: ["a.mjs"] }],
  });
  const many = Object.fromEntries(
    Array.from({ length: 120 }, (_, i) => [`src/f${String(i).padStart(3, "0")}.mjs`, 1024]),
  );
  await assert.rejects(
    evalPlates(
      t,
      { model, plates: [plateOf(1, ["a", "b"])], facts: factsWith({ a: measured(many) }) },
      "1",
    ),
    refused,
  );
  const input = base();
  const path = structuredClone(recordOf(input));
  path.opened.rows[0].path = `src/${"a".repeat(300)}.mjs`;
  await assert.rejects(evalPlates(t, { ...input, record: path }, "1"), refused);
});

test("too many relations are refused, while ten still leave a column", async (t) => {
  const parts = (count) => [
    { id: "a", label: "Alpha" },
    ...Array.from({ length: count }, (_, i) => ({ id: `p${i}`, label: `Part ${i}` })),
  ];
  const relations = (count) =>
    Array.from({ length: count }, (_, i) => ({
      id: `r${i}`,
      from: "a",
      to: `p${i}`,
      label: "calls",
      files: ["a.mjs"],
    }));
  const facts = factsWith({ a: measured({ "a.mjs": 1024 }) });
  const wide = modelWith({ components: parts(40), relations: relations(40) });
  await assert.rejects(
    evalPlates(t, { model: wide, plates: [plateOf(1, ["a", "p0"])], facts }, "1"),
    refused,
  );
  const ten = modelWith({ components: parts(10), relations: relations(10) });
  const set = await evalPlates(t, { model: ten, plates: [plateOf(1, ["a", "p0"])], facts }, "1");
  assert.equal(set, 1);
});

test("another part's name or a relation's line wider than its column is refused, and two lines are accepted", async (t) => {
  const parts = (label) => [
    { id: "a", label: "Alpha" },
    ...Array.from({ length: 10 }, (_, i) => ({
      id: `p${i}`,
      label: i === 0 ? label : `Part ${i}`,
    })),
  ];
  const relations = (label) =>
    Array.from({ length: 10 }, (_, i) => ({
      id: `r${i}`,
      from: "a",
      to: `p${i}`,
      label: i === 0 ? label : "calls",
      files: ["a.mjs"],
    }));
  const facts = factsWith({ a: measured({ "a.mjs": 1024 }) });
  const build = (name, line) => ({
    model: modelWith({ components: parts(name), relations: relations(line) }),
    plates: [plateOf(1, ["a", "p0"])],
    facts,
  });
  // Three lines or more for the other part's name.
  await assert.rejects(
    evalPlates(
      t,
      build("A long other part name that takes more than two lines of its column", "calls"),
      "1",
    ),
    refused,
  );
  // One unbreakable word wider than the column.
  await assert.rejects(evalPlates(t, build("W".repeat(40), "calls"), "1"), refused);
  // The relation's line wider than the column.
  await assert.rejects(
    evalPlates(
      t,
      build("Part 0", "notifies every other part in the whole repository at once and again"),
      "1",
    ),
    refused,
  );
  // A name that wraps onto two lines still fits.
  const set = await evalPlates(t, build("Beta beta beta beta beta", "calls"), "1");
  assert.equal(set, 1);
});
