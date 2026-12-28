import assert from "node:assert/strict";
import test from "node:test";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith } from "./fixtures/whereabouts.mjs";
import { measured, modelWith } from "./fixtures/opened-part.mjs";

// The repository's structure page's refusals: a title, question, answer or legend wider than the body; a piece of a
// directory's name or a part's chip wider than its column; a tree too tall for the body.

const refused = (error) => /plates_structure_page_too_long/u.test(error.stderr);

const base = () => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [],
  });
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 2048, "src/web/z.mjs": 512 }),
    b: measured({ "src/core/w.mjs": 4096 }),
  });
  return { model, plates: [plateOf(1, ["a", "b"])], facts };
};

const withRecord = (change) => {
  const input = base();
  const record = structuredClone(recordOf(input));
  change(record.whereabouts);
  return { ...input, record };
};

test("a page that fits is accepted", async (t) => {
  assert.equal(await evalPlates(t, base(), "1"), 1);
});

test("a title, question or answer wider than the body is refused", async (t) => {
  for (const key of ["title", "question", "answer"]) {
    const input = withRecord((w) => {
      w[key] = "A sentence that runs far past the body's right margin ".repeat(6).trim();
    });
    await assert.rejects(evalPlates(t, input, PAGE), refused, key);
  }
});

test("a legend wider than the body is refused", async (t) => {
  const input = withRecord((w) => {
    w.legend[0].text = "A legend sentence that runs past the body's right margin. "
      .repeat(8)
      .trim();
  });
  await assert.rejects(evalPlates(t, input, PAGE), refused);
});

test("a directory name or a part's chip wider than its column is refused", async (t) => {
  const wide = withRecord((w) => {
    w.root.children[0].label = "d".repeat(600);
  });
  await assert.rejects(evalPlates(t, wide, PAGE), refused);
  const chip = withRecord((w) => {
    w.root.chips[0] = "W".repeat(600);
  });
  await assert.rejects(evalPlates(t, chip, PAGE), refused);
});

test("a tree too tall for the body is refused", async (t) => {
  const input = withRecord((w) => {
    w.root.children[0].chips = Array.from({ length: 9000 }, (_, i) => `Part ${i}`);
  });
  await assert.rejects(evalPlates(t, input, PAGE), refused);
});
