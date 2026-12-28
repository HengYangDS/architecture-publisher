import assert from "node:assert/strict";
import test from "node:test";
import { openedOf } from "../src/plates/opened.mjs";
import { evalPlates, plateOf } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, modelWith, wordsOf } from "./fixtures/opened-part.mjs";

// The opened part page: one part opened on its files at the pin, grouped under their directory by name alone with
// a dot; the relations touching the part that cite at least one of its files stand as boxes, ordered by the mean
// position of the files they cite, then model order. The opened part is the first candidate in the rule's order
// whose page fits: most relations touching, then carried, then bytes, then model order. No checkout or no files
// gives no page.

test("the opened part groups its files by directory and orders its relations by the files they cite", () => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
      { id: "c", label: "Gamma" },
    ],
    relations: [
      { id: "a-c", from: "a", to: "c", label: "calls", files: ["src/beta.mjs", "src/alpha.mjs"] },
      { id: "c-a", from: "c", to: "a", label: "reads", files: ["lib/z.mjs"] },
      { id: "b-c", from: "b", to: "c", label: "depends", files: ["lib/z.mjs"] },
    ],
  });
  const facts = factsWith({
    a: measured({ "src/alpha.mjs": 512, "src/beta.mjs": 512, "lib/z.mjs": 1024 }),
    b: measured({ "src/b.mjs": 10 }),
    c: measured({ "lib/y.mjs": 10 }),
  });
  const first = openedOf(model, facts, wordsOf("en")).find((one) => one.title === "Alpha, opened");
  assert.equal(first.title, "Alpha, opened");
  assert.equal(
    first.question,
    "Which files make up this part, and which of them does each relation cite?",
  );
  assert.equal(first.answer, "3 files make up the part; 2 relations cite at least one of them.");
  assert.deepEqual(first.groups, [
    {
      path: "lib/",
      files: [{ name: "z.mjs", row: 0 }],
    },
    {
      path: "src/",
      files: [
        { name: "alpha.mjs", row: 1 },
        { name: "beta.mjs", row: 2 },
      ],
    },
  ]);
  // a-c cites rows 1 and 2 (mean 1.5); c-a cites row 0 (mean 0): c-a stands first.
  assert.deepEqual(first.relations, [
    { other: "Gamma", arrow: "← reads", cited: [0] },
    { other: "Gamma", arrow: "→ calls", cited: [1, 2] },
  ]);
  assert.deepEqual(
    first.legend.map((entry) => entry.mark),
    ["dot", "box"],
  );
  assert.equal(JSON.stringify(first).includes("bytes"), false, "no byte, KB or age band is drawn");
});

test("a part is ranked by the relations touching it, then carried, then bytes, then the model's order", () => {
  const parts = [
    { id: "a", label: "Alpha" },
    { id: "b", label: "Beta" },
  ];
  // Equal relations: the part more of them cite a file of wins.
  const carried = modelWith({
    components: parts,
    relations: [
      { id: "r1", from: "a", to: "b", label: "calls", files: ["b.mjs"] },
      { id: "r2", from: "a", to: "b", label: "uses" },
    ],
  });
  const facts = factsWith({ a: measured({ "a.mjs": 1000 }), b: measured({ "b.mjs": 10 }) });
  assert.equal(openedOf(carried, facts, wordsOf("en"))[0].title, "Beta, opened");
  // Equal carried: the part holding more bytes wins.
  const bigger = modelWith({
    components: parts,
    relations: [{ id: "r1", from: "a", to: "b", label: "calls", files: ["a.mjs", "b.mjs"] }],
  });
  const byBytes = factsWith({ a: measured({ "a.mjs": 1000 }), b: measured({ "b.mjs": 10 }) });
  assert.equal(openedOf(bigger, byBytes, wordsOf("en"))[0].title, "Alpha, opened");
  // Equal bytes: the first in the model's order wins.
  const same = factsWith({ a: measured({ "a.mjs": 10 }), b: measured({ "b.mjs": 10 }) });
  assert.equal(openedOf(bigger, same, wordsOf("en"))[0].title, "Alpha, opened");
});

test("a group is not opened and a build without a checkout or files has no page", () => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    groups: [{ id: "g", label: "Group", members: ["a", "b"] }],
    relations: [{ id: "r1", from: "a", to: "b", label: "calls", files: ["a.mjs"] }],
  });
  const facts = factsWith({ a: measured({ "a.mjs": 10 }), b: measured({ "b.mjs": 10 }) });
  assert.equal(openedOf(model, facts, wordsOf("en"))[0].title, "Alpha, opened");
  assert.equal(openedOf(model, {}, wordsOf("en")), null);
  assert.equal(openedOf(model, factsWith({}), wordsOf("en")), null);
});

test("a relation between two other parts that cites the opened part's file is not drawn", () => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
      { id: "c", label: "Gamma" },
    ],
    relations: [
      { id: "a-b", from: "a", to: "b", label: "calls", files: ["a.mjs", "c.mjs"] },
      { id: "a-c", from: "a", to: "c", label: "uses", files: ["c.mjs"] },
    ],
  });
  const facts = factsWith({
    a: measured({ "a.mjs": 10 }),
    b: measured({ "b.mjs": 10 }),
    c: measured({ "c.mjs": 10 }),
  });
  const gamma = openedOf(model, facts, wordsOf("en")).find((one) => one.title === "Gamma, opened");
  assert.deepEqual(
    gamma.relations.map((rel) => rel.arrow),
    ["← uses"],
  );
});

test("the page stands after the structure page and before the index, bookmarked and listed", async (t) => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [{ id: "r1", from: "a", to: "b", label: "calls", files: ["a.mjs"] }],
  });
  const facts = factsWith({ a: measured({ "a.mjs": 10 }), b: measured({ "b.mjs": 10 }) });
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  const opened = set.headings.find(({ label }) => label === "archpub-opened")?.page;
  const where = set.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  const index = set.headings.find(({ label }) => label === "archpub-index")?.page;
  assert.ok(where < opened && opened < index, `${where} ${opened} ${index}`);
  const texts = set.boxes.filter(({ page }) => page === opened).map(({ text }) => text);
  const words = wordsOf("en");
  for (const said of [
    "Repository 2/4",
    "Alpha, opened",
    words.question,
    words.answer({ files: 1, relations: 1 }),
    "/",
    "a.mjs",
    "Beta",
    "→ calls",
    words.legend.dot,
    words.legend.box,
  ])
    assert.ok(
      texts.some((text) => text.includes(said)),
      `${said}: ${texts.join(" | ")}`,
    );
});

test("every language sets its opened part page in its words", async (t) => {
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const model = modelWith({
      locale,
      components: [
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta" },
      ],
      relations: [{ id: "r1", from: "a", to: "b", label: "calls", files: ["a.mjs"] }],
    });
    const facts = factsWith({ a: measured({ "a.mjs": 10 }), b: measured({ "b.mjs": 10 }) });
    const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
    const opened = set.headings.find(({ label }) => label === "archpub-opened")?.page;
    const texts = set.boxes.filter(({ page }) => page === opened).map(({ text }) => text);
    assert.ok(texts.includes(wordsOf(locale).title("Alpha")), locale);
  }
});
