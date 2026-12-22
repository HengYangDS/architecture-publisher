import assert from "node:assert/strict";
import test from "node:test";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { modelWith } from "./fixtures/opened-part.mjs";

// The history page's refusals: its title wider than the body, or a row whose release name, date, commits words or
// files words leave no room in its half beside the other columns.

const refused = (error) => /plates_history_page_too_long/u.test(error.stderr);

const released = {
  releases: [
    {
      name: "v0.1.0",
      commit: "0".repeat(40),
      date: "2026-01-01",
      time: 1767225600,
      commits: 1,
      files: 2,
    },
    {
      name: "v0.2.0",
      commit: "1".repeat(40),
      date: "2026-01-02",
      time: 1767312000,
      commits: 2,
      files: 4,
    },
  ],
};

const base = () => {
  const model = modelWith({
    components: [{ id: "a", label: "Alpha" }],
    relations: [],
  });
  return {
    model,
    plates: [plateOf(1, ["a"])],
    facts: recordFacts({ date: "2026-11-10" }),
    history: released,
  };
};

const withRecord = (input, change) => {
  const record = structuredClone(recordOf(input));
  change(record.history);
  return { ...input, record };
};

test("a row that fits its half is accepted", async (t) => {
  assert.equal(await evalPlates(t, base(), "1"), 1);
});

test("a title wider than the body is refused", async (t) => {
  const input = withRecord(base(), (h) => {
    h.title = "History in time ".repeat(20).trim();
  });
  await assert.rejects(evalPlates(t, input, "1"), refused);
});

test("a release name, date, commits words or files words that leave the half are refused", async (t) => {
  for (const change of [
    (h) => {
      h.rows[0].name = `v${"x".repeat(600)}`;
    },
    (h) => {
      h.rows[0].date = "2026-01-01 ".repeat(40).trim();
    },
    (h) => {
      h.rows[0].commitsText = "commits ".repeat(40).trim();
    },
    (h) => {
      h.rows[0].filesText = "files ".repeat(40).trim();
    },
  ]) {
    const input = withRecord(base(), change);
    await assert.rejects(evalPlates(t, input, "1"), refused);
  }
});

test("a lead wider than the body is refused", async (t) => {
  const input = withRecord(base(), (h) => {
    h.lead = "lead ".repeat(200).trim();
  });
  await assert.rejects(evalPlates(t, input, "1"), refused);
});
