import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { whereaboutsOf } from "../src/plates/whereabouts.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, wordsOf } from "./fixtures/whereabouts.mjs";

// The repository's structure page: the directories that hold the parts' files at the pin as a tree of boxes, a box
// a directory whose chips are the labels of the parts that own a file anywhere under it; a chain of single
// childless directories is one box named by the joined path; siblings stand in equal columns by label. No bytes,
// counts or scale are drawn. No checkout or no files gives no page.

const modelOf = (extra = {}) =>
  validateModel(
    minimalModel({
      locale: "en",
      components: [
        { id: "a", label: "A" },
        { id: "b", label: "B" },
      ],
      relations: [],
      ...extra,
    }),
  );

test("the tree holds each directory as a box with the parts under it as chips", () => {
  const model = modelOf({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
      { id: "c", label: "Gamma" },
    ],
  });
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 2048, "src/web/z.mjs": 512, "README.md": 100 }),
    b: measured({ "src/core/w.mjs": 4096, "docs/guide.mjs": 300 }),
    c: measured({ "docs/notes.mjs": 10 }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.equal(w.title, "Where each part lives in the repository");
  assert.equal(
    w.question,
    "Where does each part live in the repository, and where do parts share a directory?",
  );
  assert.equal(w.answer, "3 parts live in 5 directories; 4 hold files of two or more parts.");
  assert.deepEqual(w.root, {
    label: "minimal/",
    chips: ["Alpha", "Beta", "Gamma"],
    children: [
      {
        label: "docs/",
        chips: ["Beta", "Gamma"],
        children: [],
      },
      {
        label: "src/",
        chips: ["Alpha", "Beta"],
        children: [
          { label: "core/", chips: ["Alpha", "Beta"], children: [] },
          { label: "web/", chips: ["Alpha"], children: [] },
        ],
      },
    ],
  });
  // The root box carries the part whose file stands at the repository's root.
  assert.ok(w.root.chips.includes("Alpha"));
  assert.deepEqual(
    w.legend.map((entry) => entry.mark),
    ["box", "chip"],
  );
  assert.equal(JSON.stringify(w).includes("bytes"), false, "no byte or file count is drawn");
});

test("a chain of single childless directories is one box named by the joined path", () => {
  const model = modelOf();
  const facts = factsWith({
    a: measured({ "src/ethos/application/proof/host.py": 100 }),
    b: measured({ "src/ethos/domain/x.py": 100 }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.deepEqual(w.root.children, [
    {
      label: "src/ethos/",
      chips: ["A", "B"],
      children: [
        { label: "domain/", chips: ["B"], children: [] },
        {
          label: "src/ethos/application/proof/",
          chips: ["A"],
          children: [],
        },
      ],
    },
  ]);
});

test("a private directory holds one chip, and siblings order by label", () => {
  const model = modelOf();
  const facts = factsWith({
    a: measured({ "zeta/a.mjs": 100 }),
    b: measured({ "alpha/b.mjs": 100 }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.deepEqual(
    w.root.children.map((box) => [box.label, box.chips]),
    [
      ["alpha/", ["B"]],
      ["zeta/", ["A"]],
    ],
  );
});

test("no checkout or no part owning a file gives no page", () => {
  const model = modelOf();
  const words = wordsOf("en");
  assert.equal(whereaboutsOf(model, {}, words), null);
  assert.equal(whereaboutsOf(model, factsWith({}), words), null);
});

test("the page stands after the plate and before the index, and carries its answer and tree", async (t) => {
  const model = modelOf({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
  });
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 2048, "src/web/z.mjs": 512 }),
    b: measured({ "src/core/w.mjs": 4096 }),
  });
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  const where = set.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  const index = set.headings.find(({ label }) => label === "archpub-index")?.page;
  assert.ok(where && index > where);
  const texts = set.boxes.filter(({ page }) => page === where).map(({ text }) => text);
  const words = wordsOf("en");
  for (const said of [
    words.title,
    words.question,
    words.answer({ parts: 2, boxes: 4, shared: 3 }),
    "Repository 1/4",
    words.legend.box,
    words.legend.chip,
  ])
    assert.ok(
      texts.some((text) => text.includes(said)),
      `${said}: ${texts.join(" | ")}`,
    );
});

test("every language sets its repository's structure page in its words", async (t) => {
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const model = modelOf({
      locale,
      components: [
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta" },
      ],
    });
    const facts = factsWith({
      a: measured({ "src/core/x.mjs": 2048 }),
      b: measured({ "src/core/w.mjs": 4096 }),
    });
    const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
    const where = set.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
    const texts = set.boxes.filter(({ page }) => page === where).map(({ text }) => text);
    assert.ok(texts.includes(wordsOf(locale).title), locale);
  }
});
