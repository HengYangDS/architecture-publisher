import assert from "node:assert/strict";
import test from "node:test";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, modelWith } from "./fixtures/opened-part.mjs";

// The change page's refusals: a title, question or answer wider than the body; a piece of a card's name, title,
// why, what or parts wider than its column; or more cards than the body holds in two columns.

const refused = (error) => /plates_change_page_too_long/u.test(error.stderr);

const earlier = {
  earlier: { name: "v0.1.0", commit: "0".repeat(40) },
  later: { release: "v0.2.0", commit: "1".repeat(40) },
};

const base = (changes) => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [],
    changes: changes ?? [
      { name: "one", title: "The first change", why: "Because.", what: "Something.", parts: ["a"] },
      { name: "two", title: "The second change", why: "Also because.", what: "Something else." },
    ],
  });
  const facts = factsWith({ a: measured({ "a.mjs": 10 }), b: measured({ "b.mjs": 10 }) });
  return {
    model,
    plates: [plateOf(1, ["a", "b"])],
    facts,
    history: { releases: [], tags: {} },
    change: earlier,
  };
};

const withRecord = (change) => {
  const input = base();
  const record = structuredClone(recordOf(input));
  change(record.change);
  return { ...input, record };
};

test("a page that fits is accepted", async (t) => {
  assert.equal(await evalPlates(t, base(), "1"), 1);
});

test("a title, question or answer wider than the body is refused", async (t) => {
  for (const key of ["title", "question", "answer"]) {
    const input = withRecord((c) => {
      c[key] = "A sentence that runs far past the body's right margin ".repeat(6).trim();
    });
    await assert.rejects(evalPlates(t, input, PAGE), refused, key);
  }
});

test("a piece of a card's text wider than its column is refused", async (t) => {
  for (const key of ["name", "title", "why", "what"]) {
    const input = withRecord((c) => {
      c.cards[0][key] = "W".repeat(600);
    });
    await assert.rejects(evalPlates(t, input, PAGE), refused, key);
  }
  const input = withRecord((c) => {
    c.cards[0].parts = ["P".repeat(600)];
  });
  await assert.rejects(evalPlates(t, input, PAGE), refused, "parts");
});

test("too many cards for the body are refused", async (t) => {
  const many = Array.from({ length: 40 }, (_, i) => ({
    name: `card-${i}`,
    title: `The change ${i}`,
    why: "A reason that takes a line or two of the column to read in full.",
    what: "What the change did, also a line or two of the column.",
  }));
  await assert.rejects(evalPlates(t, base(many), PAGE), refused);
});
