import assert from "node:assert/strict";
import test from "node:test";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, modelWith } from "./fixtures/opened-part.mjs";

// The history page's refusals: a title, question or answer wider than the body; a node's name, date or change
// wider than its column; a reach's date range wider than the left margin; or a legend wider than the body.

const refused = (error) => /plates_history_page_too_long/u.test(error.stderr);

const base = () => {
  const model = modelWith({
    components: [{ id: "a", label: "Alpha" }],
    relations: [],
    history: [
      { name: "Node 1", release: "v0.1.0", change: "The first change." },
      { name: "Node 2", release: "v0.2.0", change: "The second change." },
      { name: "Node 3", release: "v0.3.0", change: "The third change." },
    ],
  });
  const facts = factsWith({ a: measured({ "a.mjs": 10 }) });
  const history = {
    releases: [],
    tags: {
      "v0.1.0": { commit: "0".repeat(40), date: "2026-01-01" },
      "v0.2.0": { commit: "1".repeat(40), date: "2026-01-02" },
      "v0.3.0": { commit: "2".repeat(40), date: "2026-01-03" },
    },
  };
  return { model, plates: [plateOf(1, ["a"])], facts, history };
};

const withRecord = (change) => {
  const input = base();
  const record = structuredClone(recordOf(input));
  change(record.history);
  return { ...input, record };
};

test("a page that fits is accepted", async (t) => {
  assert.equal(await evalPlates(t, base(), "1"), 1);
});

test("a title, question or answer wider than the body is refused", async (t) => {
  for (const key of ["title", "question", "answer"]) {
    const input = withRecord((h) => {
      h[key] = "A sentence that runs far past the body's right margin ".repeat(6).trim();
    });
    await assert.rejects(evalPlates(t, input, PAGE), refused, key);
  }
});

test("a node's name, date or change wider than its column is refused", async (t) => {
  for (const [key, value] of [
    ["name", "N".repeat(600)],
    ["date", "2".repeat(600)],
    ["change", "c".repeat(600)],
  ]) {
    const input = withRecord((h) => {
      h.reaches[0].nodes[0][key] = value;
    });
    await assert.rejects(evalPlates(t, input, PAGE), refused, key);
  }
});

test("a legend wider than the body is refused", async (t) => {
  const input = withRecord((h) => {
    h.legend[0].text = "A legend sentence that runs past the body's right margin. "
      .repeat(8)
      .trim();
  });
  await assert.rejects(evalPlates(t, input, PAGE), refused);
});
