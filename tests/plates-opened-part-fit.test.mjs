import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { buildDelivery } from "../src/build.mjs";
import { pageModel, temporaryDirectory, writeModel } from "./fixtures/models.mjs";
import { repository } from "./fixtures/repository.mjs";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, modelWith } from "./fixtures/opened-part.mjs";

// The opened part page's refusals, and the fallback: the page opens the first candidate in the rule's order whose
// page fits, and refuses with `plates_opened_part_too_long` only when no candidate fits — its title, counts line,
// detail name or text, or legend wider than the body; files that do not fit at their least pitch; relations that
// leave less than the least width for a column; another part's name over two lines or with an unbreakable piece
// wider than its column; a relation's line wider than its column; or a file's path that leaves no room for the
// columns after it.

// Every candidate of the record changed the same way, so no later candidate can be opened in its place.
const each = (record, change) => ({
  ...record,
  opened: record.opened.map((one) => change(one)),
});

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
  const record = recordOf(input);
  const title = each(record, (one) => ({ ...one, title: `${"Alpha ".repeat(40)}opened` }));
  await assert.rejects(evalPlates(t, { ...input, record: title }, "1"), refused);
  const counts = each(record, (one) => ({ ...one, counts: "1234567890 ".repeat(30).trim() }));
  await assert.rejects(evalPlates(t, { ...input, record: counts }, "1"), refused);
  const label = each(record, (one) => ({
    ...one,
    details: [{ label: "1234567890 ".repeat(30).trim(), text: "x" }],
  }));
  await assert.rejects(evalPlates(t, { ...input, record: label }, "1"), refused);
  // One unbreakable word in a detail's text wider than the text's column.
  const text = each(record, (one) => ({
    ...one,
    details: [{ label: "role", text: "W".repeat(200) }],
  }));
  await assert.rejects(evalPlates(t, { ...input, record: text }, "1"), refused);
  const legend = each(record, (one) => ({
    ...one,
    legend: one.legend.map((entry, at) =>
      at === 0
        ? {
            ...entry,
            text: "A legend sentence that runs past the body's right margin. ".repeat(8).trim(),
          }
        : entry,
    ),
  }));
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
  const path = each(recordOf(input), (one) => ({
    ...one,
    rows: one.rows.map((row, at) =>
      at === 0 ? { ...row, path: `src/${"a".repeat(300)}.mjs` } : row,
    ),
  }));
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

test("a crowded first candidate gives way to the next whose page fits", async (t) => {
  // Alpha is touched by forty relations citing its file and cannot fit its columns; Gamma is touched by
  // thirty-nine citing only Alpha's file, so its page stands with no relation column; Beta is touched by one.
  const components = [
    { id: "a", label: "Alpha" },
    { id: "b", label: "Beta" },
    { id: "c", label: "Gamma" },
  ];
  const relations = [
    { id: "a-b", from: "a", to: "b", label: "calls", files: ["a.mjs"] },
    ...Array.from({ length: 39 }, (_, i) => ({
      id: `r${i}`,
      from: "a",
      to: "c",
      label: "notifies",
      files: ["a.mjs"],
    })),
  ];
  const model = modelWith({ components, relations });
  const facts = factsWith({
    a: measured({ "a.mjs": 1024 }),
    b: measured({ "b.mjs": 512 }),
    c: measured({ "c.mjs": 256 }),
  });
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  assert.equal(set.pages, 8);
  const texts = set.boxes.filter(({ page }) => page === 7).map(({ text }) => text);
  assert.ok(texts.includes("Gamma, opened"), texts.join(" | "));
  assert.ok(!texts.includes("Alpha, opened"), texts.join(" | "));
  assert.ok(!texts.includes("Beta, opened"), texts.join(" | "));
});

test("a delivery built at a checkout with a claimed file fits the opened part page", async (t) => {
  // The pageModel fixture with its first part claiming src/ at a real checkout: its single-word detail label
  // ("uses") measured a rounding gap wider than its own term column until the fit checks kept 0.5 pt of slack.
  const { root: checkout, revision } = await repository(t);
  const { components } = pageModel();
  const model = pageModel({
    repository: { name: "fixture", url: "https://example.invalid/fixture.git", revision },
    components: components.map((component, index) =>
      index ? component : { ...component, files: ["src/"] },
    ),
  });
  const dir = await temporaryDirectory(t, "archpub-opened-");
  const out = path.join(dir, "delivery");
  await buildDelivery(await writeModel(t, model), out, {
    repo: checkout,
    media: ["plates"],
    png: [240],
  });
  const manifest = JSON.parse(await fs.readFile(path.join(out, "manifest.json"), "utf8"));
  assert.ok(manifest.plates, "the delivery wrote no plates");
});
