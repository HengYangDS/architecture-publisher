import assert from "node:assert/strict";
import test from "node:test";
import { changeOf } from "../src/plates/change.mjs";
import { platesWordsOf } from "../src/plates/words.mjs";
import { validateModel } from "../src/model/load.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { PAGE, factsWith, measured, modelWith } from "./fixtures/opened-part.mjs";

// The change between two pins page: the pin and the release before it, each part that owns a file at either pin
// with its bytes at the two pins and the counts of its files kept, altered, added and removed. The rows take the
// pages they need as the index's do; no checkout or no earlier release gives no page.

const wordsOf = (locale) => platesWordsOf(locale).change;

const change = (count = 2) => ({
  earlier: { name: "v0.1.0", commit: "0".repeat(40) },
  later: { release: "v0.2.0", commit: "1".repeat(40) },
  parts: Array.from({ length: count }, (_, i) => ({
    id: `p${i}`,
    bytesBefore: 1000 * (i + 1),
    bytesAfter: 2000 * (i + 1),
    kept: i,
    altered: 1,
    added: 2,
    removed: 0,
  })),
});

const partModel = () =>
  modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls", files: ["src/a.mjs"] }],
  });

const partFacts = () =>
  factsWith({ a: measured({ "src/a.mjs": 2048 }), b: measured({ "src/b.mjs": 1024 }) });

const twoParts = () => ({
  earlier: { name: "v0.1.0", commit: "0".repeat(40) },
  later: { release: "v0.2.0", commit: "1".repeat(40) },
  parts: [
    { id: "a", bytesBefore: 6000, bytesAfter: 4000, kept: 1, altered: 1, added: 0, removed: 1 },
    { id: "b", bytesBefore: 7000, bytesAfter: 11000, kept: 0, altered: 1, added: 0, removed: 0 },
  ],
});

test("the record names both pins and each part's bytes and counts", () => {
  const words = wordsOf("en");
  const c = changeOf(partModel(), twoParts(), words);
  assert.equal(c.title, words.title);
  assert.equal(
    c.lead,
    "What changed between v0.1.0 and v0.2.0: each part's files kept, altered, added and removed, with its bytes at the two pins.",
  );
  assert.deepEqual(c.rows, [
    {
      name: "Alpha",
      bytesText: "6 → 4 KB",
      deltaText: "−2.0 KB",
      countsText: "1 kept · 1 altered · 0 added · 1 removed",
    },
    {
      name: "Beta",
      bytesText: "7 → 11 KB",
      deltaText: "+4.0 KB",
      countsText: "0 kept · 1 altered · 0 added · 0 removed",
    },
  ]);
  assert.equal(changeOf(partModel(), null, words), null);
  assert.equal(changeOf(partModel(), undefined, words), null);
  assert.equal(changeOf(partModel(), { ...twoParts(), parts: [] }, words), null);
});

test("the page stands after the history page and before the index, bookmarked and listed in the contents", async (t) => {
  const set = await evalPlates(
    t,
    {
      model: partModel(),
      plates: [plateOf(1, ["a", "b"])],
      facts: partFacts(),
      history: {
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
      },
      change: twoParts(),
    },
    PAGE,
  );
  // Title page, contents, the reading page, the plate, the two structure pages, the opened part page, the
  // history page, the change page, the index.
  assert.equal(set.pages, 10);
  assert.deepEqual(
    set.headings.find(({ label }) => label === "archpub-change"),
    { label: "archpub-change", outlined: false, bookmarked: true, page: 9 },
  );
  assert.equal(set.headings.find(({ label }) => label === "archpub-history")?.page, 8);
  assert.equal(set.headings.find(({ label }) => label === "archpub-index")?.page, 10);
  assert.ok(
    set.links.some(({ page, to }) => page === 2 && to === "archpub-change"),
    "the contents lists the change page's row",
  );
  const texts = set.boxes.filter(({ page }) => page === 9).map(({ text }) => text);
  for (const said of [
    "Change between two pins",
    wordsOf("en").question,
    "2 parts own files; 2 changed: 2 files altered, 0 added, 1 removed.",
    "Alpha",
    "Beta",
    "6 → 4 KB",
    "7 → 11 KB",
    "−2.0 KB",
    "+4.0 KB",
    "1 kept · 1 altered · 0 added · 1 removed",
  ])
    assert.ok(texts.includes(said), `${said}: ${texts.join(" | ")}`);
});

test("many parts continue on further pages under the same head and before the index", async (t) => {
  const count = 160;
  const model = modelWith({
    components: Array.from({ length: count }, (_, i) => ({ id: `p${i}`, label: `Part ${i + 1}` })),
    relations: [],
  });
  const set = await evalPlates(
    t,
    {
      model,
      plates: [plateOf(1, ["p0"])],
      facts: recordFacts({ date: "2026-11-10" }),
      change: change(count),
    },
    PAGE,
  );
  const indexPage = set.headings.find(({ label }) => label === "archpub-index")?.page;
  assert.ok(indexPage > 6, `expected the change page to take pages, index on ${indexPage}`);
  // Parts with the same changed-file count stand by their byte difference, largest first: Part 80 leads and Part 1 closes.
  const firstBox = set.boxes.find(({ text }) => text === `Part ${count}`);
  const lastBox = set.boxes.find(({ text }) => text === "Part 1");
  assert.ok(firstBox && firstBox.page === 5, JSON.stringify(firstBox));
  assert.ok(lastBox && lastBox.page > 5 && lastBox.page < indexPage, JSON.stringify(lastBox));
  assert.ok(
    set.boxes.some(({ page, text }) => page === lastBox.page && text === wordsOf("en").title),
    "the continued page carries the head",
  );
});

test("every language sets its change page in its words", async (t) => {
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const words = wordsOf(locale);
    const model = validateModel(minimalModel({ locale }));
    const facts = recordFacts({ date: "2026-11-10" });
    const one = { ...twoParts(), parts: [twoParts().parts[0]] };
    const set = await evalPlates(
      t,
      { model, plates: [plateOf(1, ["a", "b"])], facts, change: one },
      PAGE,
    );
    const page = set.headings.find(({ label }) => label === "archpub-change")?.page;
    assert.ok(page, locale);
    const texts = set.boxes.filter(({ page: at }) => at === page).map(({ text }) => text);
    const lead = words.lead("v0.1.0", "v0.2.0");
    for (const said of [
      words.title,
      lead,
      [words.kept(1), words.altered(1), words.added(0), words.removed(1)].join(" · "),
    ])
      assert.ok(texts.includes(said), `${locale}: ${said}`);
    const box = set.boxes.find(({ page: at, text }) => at === page && text === lead);
    assert.ok(box, `${locale}: no lead box`);
    assert.ok(box.x + box.w <= 1600 - 48 + 0.5, `${locale}: the lead ends at ${box.x + box.w}`);
  }
});

test("a delivery at a checkout with an earlier release records the change; one without has none", () => {
  const model = partModel();
  const facts = partFacts();
  const recorded = recordOf({ model, plates: [], facts, change: twoParts() }).change;
  assert.deepEqual(recorded, {
    ...changeOf(model, twoParts(), wordsOf("en")),
    section: "Repository 4/4",
    continued: "Repository 4/4 cont.",
  });
  assert.equal(recordOf({ model, plates: [], facts }).change, null);
  assert.equal(recordOf({ model, plates: [], facts, change: null }).change, null);
});

test("a change with no unchanged part, and one with no whole tree, leave those notes null", () => {
  const words = wordsOf("en");
  const one = { ...twoParts(), parts: [twoParts().parts[0]] };
  const noUnchanged = changeOf(partModel(), one, words);
  assert.equal(noUnchanged.unchangedText, null);
  assert.equal(noUnchanged.account, null);
  const closed = changeOf(
    partModel(),
    {
      ...one,
      wholeTree: { changed: 3, owned: 1, unowned: 2, groups: [{ directory: "docs/", files: 2 }] },
    },
    words,
  );
  assert.equal(closed.unchangedText, null);
  assert.match(closed.account, /3/);
  assert.match(closed.account, /docs\/ 2/);
});

test("changed parts tied on count and difference keep the model's order", () => {
  const words = wordsOf("en");
  const c = changeOf(
    partModel(),
    {
      earlier: { name: "v0.1.0", commit: "0".repeat(40) },
      later: { release: "v0.2.0", commit: "1".repeat(40) },
      parts: [
        { id: "b", bytesBefore: 1000, bytesAfter: 1500, kept: 1, altered: 1, added: 0, removed: 0 },
        { id: "a", bytesBefore: 2000, bytesAfter: 2500, kept: 0, altered: 1, added: 0, removed: 0 },
      ],
    },
    words,
  );
  assert.deepEqual(
    c.rows.map((row) => row.name),
    ["Beta", "Alpha"],
  );
  // A part the model does not name keeps its id, and an untagged later pin is named by its short commit.
  const bare = changeOf(
    partModel(),
    {
      earlier: { name: "v0.1.0", commit: "0".repeat(40) },
      later: { release: null, commit: "1234567890abcdef".repeat(2) + "12345678" },
      parts: [
        { id: "z", bytesBefore: 100, bytesAfter: 200, kept: 1, altered: 1, added: 0, removed: 0 },
      ],
    },
    wordsOf("en"),
  );
  assert.equal(bare.rows[0].name, "z");
  assert.match(bare.lead, /1234567/u);
});
