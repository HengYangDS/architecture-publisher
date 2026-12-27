import assert from "node:assert/strict";
import test from "node:test";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { modelWith } from "./fixtures/opened-part.mjs";

// The change page's refusals: its title, question, answer or lead wider than the body, a row whose part name, bytes
// words or counts words leave no room in its half beside the other columns, or a summary sentence wider than the
// body.

const refused = (error) => /plates_change_page_too_long/u.test(error.stderr);

const changed = {
  earlier: { name: "v0.1.0", commit: "0".repeat(40) },
  later: { release: "v0.2.0", commit: "1".repeat(40) },
  parts: [
    { id: "a", bytesBefore: 6000, bytesAfter: 4000, kept: 1, altered: 1, added: 0, removed: 1 },
    { id: "b", bytesBefore: 7000, bytesAfter: 11000, kept: 0, altered: 1, added: 0, removed: 0 },
  ],
};

const base = () => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [],
  });
  return {
    model,
    plates: [plateOf(1, ["a", "b"])],
    facts: recordFacts({ date: "2026-11-10" }),
    change: changed,
  };
};

const withRecord = (input, change) => {
  const record = structuredClone(recordOf(input));
  change(record.change);
  return { ...input, record };
};

test("a row that fits its half is accepted", async (t) => {
  assert.equal(await evalPlates(t, base(), "1"), 1);
});

test("a title wider than the body is refused", async (t) => {
  const input = withRecord(base(), (c) => {
    c.title = "Change between two pins ".repeat(20).trim();
  });
  await assert.rejects(evalPlates(t, input, "1"), refused);
});

test("a part name, bytes words or counts words that leave the half are refused", async (t) => {
  for (const change of [
    (c) => {
      c.rows[0].name = `Alpha ${"x".repeat(600)}`;
    },
    (c) => {
      c.rows[0].bytesText = "6 → 4 KB ".repeat(40).trim();
    },
    (c) => {
      c.rows[0].countsText = "1 kept · ".repeat(40).trim();
    },
  ]) {
    const input = withRecord(base(), change);
    await assert.rejects(evalPlates(t, input, "1"), refused);
  }
});

test("a lead wider than the body is refused", async (t) => {
  const input = withRecord(base(), (c) => {
    c.lead = "lead ".repeat(200).trim();
  });
  await assert.rejects(evalPlates(t, input, "1"), refused);
});

test("a summary sentence or account that passes its half wraps and builds", async (t) => {
  for (const change of [
    (c) => {
      c.unchangedText = `Unchanged: ${"Alpha, ".repeat(120).trim()}`;
    },
    (c) => {
      c.account = `Whole tree: ${"1 + 1 + 1 ".repeat(80).trim()}`;
    },
  ]) {
    const input = withRecord(base(), change);
    assert.equal(await evalPlates(t, input, "1"), 1);
  }
});

test("an unbreakable word of a summary sentence or account wider than its half is refused", async (t) => {
  for (const change of [
    (c) => {
      c.unchangedText = `Unchanged: ${"x".repeat(600)}`;
    },
    (c) => {
      c.account = `Whole tree: ${"y".repeat(600)}`;
    },
  ]) {
    const input = withRecord(base(), change);
    await assert.rejects(evalPlates(t, input, "1"), refused);
  }
});

test("a question or answer wider than the body is refused", async (t) => {
  for (const change of [
    (c) => {
      c.question = "question ".repeat(200).trim();
    },
    (c) => {
      c.answer = "answer ".repeat(200).trim();
    },
  ]) {
    const input = withRecord(base(), change);
    await assert.rejects(evalPlates(t, input, "1"), refused);
  }
});
