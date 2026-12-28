import assert from "node:assert/strict";
import test from "node:test";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, modelWith } from "./fixtures/opened-part.mjs";

// The opened part page's refusals: a title, question, answer or legend wider than the body; files or relation boxes
// that do not fit the body; a file name, directory path or relation label wider than its column; or a name piece
// wider than its column. The first candidate whose page fits opens, and none fitting is refused with
// `plates_opened_part_too_long`.

const refused = (error) => /plates_opened_part_too_long/u.test(error.stderr);

const each = (record, change) => ({
  ...record,
  opened: record.opened.map((one) => change(one)),
});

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

test("a page that fits is accepted", async (t) => {
  assert.equal(await evalPlates(t, base(), "1"), 1);
});

test("a title, question, answer or legend wider than the body is refused", async (t) => {
  const input = base();
  const record = recordOf(input);
  for (const key of ["title", "question", "answer"]) {
    const wide = each(record, (one) => ({ ...one, [key]: "Wide ".repeat(120).trim() }));
    await assert.rejects(evalPlates(t, { ...input, record: wide }, PAGE), refused, key);
  }
  const legend = each(record, (one) => ({
    ...one,
    legend: one.legend.map((entry, at) =>
      at === 1
        ? {
            ...entry,
            text: "A legend sentence that runs past the body's right margin. ".repeat(8).trim(),
          }
        : entry,
    ),
  }));
  await assert.rejects(evalPlates(t, { ...input, record: legend }, PAGE), refused);
});

test("too many files for the body is refused", async (t) => {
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
      PAGE,
    ),
    refused,
  );
});

test("too many relations for the body is refused", async (t) => {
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
  const many = modelWith({ components: parts(40), relations: relations(40) });
  await assert.rejects(
    evalPlates(t, { model: many, plates: [plateOf(1, ["a", "p0"])], facts }, PAGE),
    refused,
  );
});

test("a file name, directory path or relation label wider than its column is refused", async (t) => {
  const input = { ...base(), facts: factsWith({ a: measured({ "a.mjs": 1024 }) }) };
  const record = recordOf(input);
  const name = each(record, (one) => ({
    ...one,
    groups: one.groups.map((g) => ({
      ...g,
      files: g.files.map((f, at) => (at === 0 ? { ...f, name: `${"n".repeat(600)}.mjs` } : f)),
    })),
  }));
  await assert.rejects(evalPlates(t, { ...input, record: name }, PAGE), refused);
  const path = each(record, (one) => ({
    ...one,
    groups: one.groups.map((g) => ({ ...g, path: `${"d".repeat(600)}/` })),
  }));
  await assert.rejects(evalPlates(t, { ...input, record: path }, PAGE), refused);
  const label = each(record, (one) => ({
    ...one,
    relations: one.relations.map((rel) => ({ ...rel, arrow: `→ ${"w".repeat(600)}` })),
  }));
  await assert.rejects(evalPlates(t, { ...input, record: label }, PAGE), refused);
});

test("a crowded first candidate gives way to the next that fits", async (t) => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls", files: ["a.mjs"] }],
  });
  const facts = factsWith({ a: measured({ "a.mjs": 1024 }), b: measured({ "b.mjs": 512 }) });
  const input = { model, plates: [plateOf(1, ["a", "b"])], facts };
  const record = recordOf(input);
  // The first candidate's title is too wide; the second still fits.
  const changed = {
    ...record,
    opened: record.opened.map((one, at) =>
      at === 0 ? { ...one, title: "Alpha ".repeat(200).trim() } : one,
    ),
  };
  const set = await evalPlates(t, { ...input, record: changed }, PAGE);
  const texts = set.boxes.map(({ text }) => text);
  assert.ok(texts.includes("Beta, opened"), texts.join(" | "));
});
