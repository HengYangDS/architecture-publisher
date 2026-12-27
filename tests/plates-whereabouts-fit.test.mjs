import assert from "node:assert/strict";
import test from "node:test";
import { evalPlates, plateOf, recordOf, work } from "./fixtures/plates-typeset.mjs";
import { factsWith, measured } from "./fixtures/whereabouts.mjs";

// The repository's structure page's refusals: a title, lead, answer or legend wider than the body; a part's name or
// totals that leave no room for its row's bar; a directory line or a shared-directory row wider than its half.

const refused = (error) => /plates_structure_page_too_long/u.test(error.stderr);

const base = () => {
  const model = work("en");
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

test("a title wider than the body is refused", async (t) => {
  const input = withRecord((w) => {
    w.title = "Where each part lives ".repeat(20).trim();
  });
  await assert.rejects(evalPlates(t, input, "1"), refused);
});

test("a legend wider than the body is refused", async (t) => {
  const input = withRecord((w) => {
    w.legend[0].text = "A legend sentence that runs past the body's right margin. "
      .repeat(8)
      .trim();
  });
  await assert.rejects(evalPlates(t, input, "1"), refused);
});

test("a part's name or totals wider than its row are refused", async (t) => {
  const input = withRecord((w) => {
    w.parts[0].label = `Alpha ${"x".repeat(600)}`;
  });
  await assert.rejects(evalPlates(t, input, "1"), refused);
});

test("a part's directory line that passes its half wraps and builds", async (t) => {
  const input = withRecord((w) => {
    w.parts[0].dirs = Array.from({ length: 14 }, (_, i) => ({
      path: `src/directory-${i}/`,
      suffix: `directory-${i}`,
      bytes: 1000,
      kb: "1",
      primary: i === 0,
    }));
  });
  assert.equal(await evalPlates(t, input, "1"), 1);
});

test("an unbreakable directory entry wider than its half is refused", async (t) => {
  const input = withRecord((w) => {
    w.parts[0].dirs[0].suffix = "d".repeat(600);
  });
  await assert.rejects(evalPlates(t, input, "1"), refused);
});

test("a shared directory row that passes its half wraps and builds", async (t) => {
  const input = withRecord((w) => {
    w.shared[0].parts = Array.from({ length: 16 }, (_, i) => ({
      name: `Part ${i}`,
      bytes: 1000,
      kb: "1",
    }));
    w.shared[0].count = 16;
  });
  assert.equal(await evalPlates(t, input, "1"), 1);
});

test("an unbreakable piece of a shared directory row wider than the body is refused", async (t) => {
  const input = withRecord((w) => {
    w.shared[0].parts[0].name = "n".repeat(2000);
  });
  await assert.rejects(evalPlates(t, input, "1"), refused);
});
