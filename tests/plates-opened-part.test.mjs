import assert from "node:assert/strict";
import test from "node:test";
import { platesFacts } from "../src/facts/plates.mjs";
import { validateModel } from "../src/model/load.mjs";
import { paletteStyle } from "../src/style.mjs";
import { openedOf } from "../src/plates/opened.mjs";
import { everyBlock } from "./fixtures/overview-statements.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { PAGE, factsWith, measured, modelWith, wordsOf } from "./fixtures/opened-part.mjs";

// The opened part page: the part the most relations touch that fits on one page, opened on its files at the pin and
// the file that carries each relation. The part is chosen by rule, its files stand in path order with their bars, KB numbers and age
// bands, and each relation that starts or ends at it stands as a column with a dot in each file it cites. No
// checkout or no files gives no page; a title, rows, columns, names, paths or legend that do not fit are refused.

const partModel = () =>
  modelWith({
    kinds: { core: { label: "Core" }, tool: { label: "Tool" } },
    components: [
      {
        id: "a",
        label: "Alpha",
        kind: "core",
        details: { role: "the base", writes: ["the model", "the notes"] },
      },
      { id: "b", label: "Beta", kind: "tool" },
      { id: "c", label: "Gamma" },
    ],
    relations: [
      { id: "a-b", from: "a", to: "b", label: "calls", files: ["src/a.mjs", "src/b.mjs"] },
      { id: "c-a", from: "c", to: "a", label: "reads", files: ["src/c.mjs"] },
      { id: "a-c", from: "a", to: "c", label: "notifies", files: ["src/a.mjs", "src/c.mjs"] },
    ],
  });

const partFacts = () =>
  factsWith({
    a: measured({
      "src/a.mjs": { bytes: 2048, band: 0 },
      "src/lib/x.mjs": { bytes: 500, band: 2 },
    }),
    b: measured({ "src/b.mjs": 4096 }),
    c: measured({ "src/c.mjs": 1024 }),
  });

test("the part the most relations touch opens, with its counts, details, rows and relations", () => {
  const model = partModel();
  const facts = partFacts();
  const candidates = openedOf(model, facts, wordsOf("en"));
  assert.equal(candidates.length, 3);
  const o = candidates[0];
  assert.equal(o.title, "Alpha, opened");
  assert.equal(o.lead, wordsOf("en").lead);
  assert.equal(o.counts, "Core · 2 files · 2.5 KB · 2 relations");
  assert.equal(o.question, wordsOf("en").question);
  assert.equal(o.answer, wordsOf("en").answer({ files: 2, kb: "2.5", relations: 2 }));
  assert.deepEqual(o.details, [
    { label: "role", text: "the base" },
    { label: "writes", text: "the model, the notes" },
  ]);
  assert.equal(o.fileHeading, "File");
  assert.equal(o.ageHeading, "Last changed");
  // The rows keep the facts' path order; KB is 1,000 bytes, whole from ten; the bands are the plates' words.
  assert.deepEqual(o.rows, [
    { path: "src/a.mjs", bytes: 2048, kb: "2", age: "≤ 7 d" },
    { path: "src/lib/x.mjs", bytes: 500, kb: "0.5", age: "30–90 d" },
  ]);
  // A relation leaving Alpha cites src/a.mjs; one arriving from Gamma cites only Gamma's file and is dropped; one
  // leaving cites src/a.mjs and Gamma's file: only relations citing a file of Alpha stand, and only Alpha's own
  // files take a dot.
  assert.deepEqual(o.relations, [
    { other: "Beta", arrow: "→ calls", cited: [0] },
    { other: "Gamma", arrow: "→ notifies", cited: [0] },
  ]);
  assert.equal(o.scale, 2048);
  assert.deepEqual(
    o.legend.map(({ mark }) => mark),
    ["bar", "band", "leaves", "dot"],
  );
  assert.equal(o.legend[1].sample, "≤ 7 d");
  assert.ok(o.legend.every(({ text }) => text.length > 0));
  // The plates' record carries the candidates in the rule's order.
  assert.deepEqual(recordOf({ model, plates: [], facts }).opened, candidates);
});

test("the age bands take the plates' four words from the spans", () => {
  const model = modelWith({ components: [{ id: "a", label: "Alpha" }], relations: [] });
  const facts = factsWith({
    a: measured({
      "a/0": { bytes: 1, band: 0 },
      "a/1": { bytes: 1, band: 1 },
      "a/2": { bytes: 1, band: 2 },
      "a/3": { bytes: 1, band: 3 },
    }),
  });
  const [o] = openedOf(model, facts, wordsOf("en"));
  assert.deepEqual(
    o.rows.map(({ age }) => age),
    ["≤ 7 d", "7–30 d", "30–90 d", "> 90 d"],
  );
});

test("ties go to the carried relations, then bytes, then the model's order", () => {
  const words = wordsOf("en");
  const one = factsWith({ a: measured({ "a.mjs": 100 }), b: measured({ "b.mjs": 900 }) });
  // Two relations touch each part; one cites Alpha's file.
  const carried = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [
      { id: "a-b", from: "a", to: "b", label: "calls", files: ["a.mjs"] },
      { id: "b-a", from: "b", to: "a", label: "replies" },
    ],
  });
  assert.equal(openedOf(carried, one, words)[0].title, "Alpha, opened");
  // The same tie with the cited file Beta's: Beta's files carry it.
  const other = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [
      { id: "a-b", from: "a", to: "b", label: "calls", files: ["b.mjs"] },
      { id: "b-a", from: "b", to: "a", label: "replies" },
    ],
  });
  assert.equal(openedOf(other, one, words)[0].title, "Beta, opened");
  // No relation touches any part: neither is carried, so the part holding more bytes opens.
  const none = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [],
  });
  assert.equal(openedOf(none, one, words)[0].title, "Beta, opened");
  // Equal bytes: the first in the model's order opens.
  const equal = factsWith({ a: measured({ "a.mjs": 100 }), b: measured({ "b.mjs": 100 }) });
  assert.equal(openedOf(none, equal, words)[0].title, "Alpha, opened");
});

test("a group is not opened", () => {
  const parts = {
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
  };
  const grouped = validateModel(
    minimalModel({ ...parts, groups: [{ id: "g", label: "Group", members: ["a", "b"] }] }),
  );
  const plain = modelWith(parts);
  const facts = factsWith({ a: measured({ "a.mjs": 10 }), b: measured({ "b.mjs": 20 }) });
  const o = openedOf(grouped, facts, wordsOf("en"));
  assert.equal(o[0].title, "Beta, opened");
  assert.deepEqual(o, openedOf(plain, facts, wordsOf("en")));
  assert.ok(!grouped.components.some(({ id }) => id === "g"));
});

test("a build without a checkout, or with no part owning a file, has no opened part page", () => {
  const model = partModel();
  const words = wordsOf("en");
  assert.equal(openedOf(model, recordFacts(), words), null);
  assert.equal(openedOf(model, { ...recordFacts(), part: undefined }, words), null);
  const none = factsWith({ a: measured({}), b: measured({}), c: measured({}) });
  assert.equal(openedOf(model, none, words), null);
  assert.equal(recordOf({ model, plates: [], facts: recordFacts() }).opened, null);
});

test("the legend names the arrows and the dot only where the page draws them", () => {
  const words = wordsOf("en");
  const alone = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [],
  });
  const [one] = openedOf(alone, factsWith({ a: measured({ "a.mjs": 100 }) }), words);
  assert.deepEqual(
    one.legend.map(({ mark }) => mark),
    ["bar", "band"],
  );
  // Alpha is touched by two relations leaving it; only the one citing its file stands: → stands with the dot, no ←.
  const leaving = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
      { id: "c", label: "Gamma" },
    ],
    relations: [
      { id: "a-b", from: "a", to: "b", label: "calls", files: ["a.mjs"] },
      { id: "a-c", from: "a", to: "c", label: "sees" },
    ],
  });
  const [out] = openedOf(
    leaving,
    factsWith({ a: measured({ "a.mjs": 100 }), b: measured({ "b.mjs": 100 }), c: measured({}) }),
    words,
  );
  assert.deepEqual(
    out.legend.map(({ mark }) => mark),
    ["bar", "band", "leaves", "dot"],
  );
  assert.deepEqual(
    out.relations.map(({ arrow, cited }) => ({ arrow, cited })),
    [{ arrow: "→ calls", cited: [0] }],
  );
  // Two relations arriving at Alpha; only the one citing its file stands: ← stands with the dot, no →.
  const arriving = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
      { id: "c", label: "Gamma" },
    ],
    relations: [
      { id: "b-a", from: "b", to: "a", label: "watches", files: ["a.mjs"] },
      { id: "c-a", from: "c", to: "a", label: "reads", files: ["c.mjs"] },
    ],
  });
  const [into] = openedOf(
    arriving,
    factsWith({
      a: measured({ "a.mjs": 100 }),
      b: measured({ "b.mjs": 100 }),
      c: measured({ "c.mjs": 100 }),
    }),
    words,
  );
  assert.deepEqual(
    into.legend.map(({ mark }) => mark),
    ["bar", "band", "arrives", "dot"],
  );
  assert.deepEqual(
    into.relations.map(({ cited }) => cited),
    [[0]],
  );
});

test("a part with no kind, no details and no relations sets only its files, bytes and legend", async (t) => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [],
  });
  const facts = factsWith({ a: measured({ "a.mjs": 2048 }) });
  const [o] = openedOf(model, facts, wordsOf("en"));
  assert.equal(o.counts, "1 file · 2 KB · 0 relations");
  assert.deepEqual(o.details, []);
  assert.deepEqual(o.relations, []);
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  assert.equal(set.pages, 7);
  const texts = set.boxes.filter(({ page }) => page === 6).map(({ text }) => text);
  assert.ok(texts.includes("Alpha, opened"), texts.join(" | "));
  assert.ok(
    !texts.includes(wordsOf("en").legend.dot),
    "no relation cites a file, so the legend names no dot",
  );
});

test("the page stands after the plates and the structure page and before the index, bookmarked and no row of the contents", async (t) => {
  const model = partModel();
  const facts = partFacts();
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  // Title page, contents, the reading page, the plate, the repository's structure page, the opened part page,
  // the index.
  // The structure now takes two pages: the shared directories, then the parts register.
  assert.equal(set.pages, 8);
  assert.deepEqual(
    set.headings.find(({ label }) => label === "archpub-opened"),
    {
      label: "archpub-opened",
      outlined: false,
      bookmarked: true,
      page: 7,
    },
  );
  assert.equal(set.headings.find(({ label }) => label === "archpub-whereabouts")?.page, 5);
  assert.equal(set.headings.find(({ label }) => label === "plate-01")?.page, 4);
  assert.equal(set.headings.find(({ label }) => label === "archpub-index")?.page, 8);
  assert.ok(
    !set.links.some(({ page, to }) => page === 2 && to === "archpub-opened"),
    "the contents lists no row for the opened part page",
  );
  const boxes = set.boxes.filter(({ page }) => page === 7);
  const texts = boxes.map(({ text }) => text);
  const words = wordsOf("en");
  for (const said of [
    "Alpha, opened",
    words.question,
    words.answer({ files: 2, kb: "2.5", relations: 2 }),
    words.lead,
    "Core · 2 files · 2.5 KB · 2 relations",
    "role",
    "the base",
    "writes",
    "the model, the notes",
    "FILE",
    "LAST CHANGED",
    "src/a.mjs",
    "src/lib/x.mjs",
    "2",
    "0.5",
    "≤ 7 d",
    "30–90 d",
    "Beta",
    "Gamma",
    "→ calls",
    "→ notifies",
    words.legend.bar,
    words.legend.band,
    words.legend.dot,
    words.legend.leaves,
  ])
    assert.ok(texts.includes(said), `${said}: ${texts.join(" | ")}`);
  // The other part's name stands clear of its relation line.
  const beta = boxes.find(({ text }) => text === "Beta");
  const calls = boxes.find(({ text }) => text === "→ calls");
  assert.ok(beta && calls, "no Beta column on the page");
  const apart = (a, b) =>
    a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
  assert.ok(apart(beta, calls), "the other part's name runs into its relation line");
});

test("every language sets its opened part page in its words", async (t) => {
  const keys = Object.keys(wordsOf("en")).sort();
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const model = validateModel(
      minimalModel({
        locale,
        kinds: { core: { label: "Core" } },
        components: [
          { id: "a", label: "Alpha", kind: "core", details: { role: "the base" } },
          { id: "b", label: "Beta" },
          { id: "c", label: "Gamma" },
        ],
        relations: [
          { id: "a-b", from: "a", to: "b", label: "calls", files: ["src/a.mjs"] },
          { id: "c-a", from: "c", to: "a", label: "reads", files: ["src/a.mjs"] },
        ],
        repository: {
          name: "minimal",
          url: "https://github.com/o/minimal.git",
          revision: "a".repeat(40),
        },
      }),
    );
    const words = wordsOf(locale);
    assert.deepEqual(Object.keys(words).sort(), keys, locale);
    for (const key of ["title", "leaves", "arrives", "files", "relations"])
      assert.equal(typeof words[key], "function", `${locale} ${key}`);
    const facts = factsWith({
      a: measured({ "src/a.mjs": { bytes: 1024, band: 1 } }),
      b: measured({ "src/b.mjs": 2048 }),
      c: measured({ "src/c.mjs": 512 }),
    });
    const [o] = openedOf(model, facts, words);
    assert.equal(o.title, words.title("Alpha"), locale);
    assert.equal(o.lead, words.lead, locale);
    assert.equal(o.fileHeading, words.file, locale);
    assert.equal(o.ageHeading, words.changed, locale);
    assert.ok(o.counts.includes(words.files(1)), `${locale}: ${o.counts}`);
    assert.ok(o.counts.includes(words.relations(2)), `${locale}: ${o.counts}`);
    assert.equal(o.relations[0].arrow, words.leaves("calls"), locale);
    assert.equal(o.relations[1].arrow, words.arrives("reads"), locale);
    const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
    assert.equal(set.pages, 8, locale);
    const texts = set.boxes.filter(({ page }) => page === 7).map(({ text }) => text);
    assert.ok(texts.includes(words.title("Alpha")), locale);
    assert.ok(texts.includes(words.file.toUpperCase()), `${locale}: ${texts.join(" | ")}`);
    assert.ok(texts.includes(words.changed.toUpperCase()), `${locale}: ${texts.join(" | ")}`);
    for (const sentence of [
      words.legend.bar,
      words.legend.band,
      words.legend.dot,
      words.legend.leaves,
      words.legend.arrives,
    ])
      assert.ok(texts.includes(sentence), `${locale}: ${texts.join(" | ")}`);
    // Every legend sentence starts clear of its sample: the band sample, → and ← stand in boxes of their own.
    const boxes = set.boxes.filter(({ page }) => page === 7);
    for (const [sample, sentence] of [
      [o.legend.find(({ mark }) => mark === "band").sample, words.legend.band],
      ["→", words.legend.leaves],
      ["←", words.legend.arrives],
    ]) {
      const a = boxes.find(({ text }) => text === sample);
      const b = boxes.find(({ text }) => text === sentence);
      assert.ok(a && b, `${locale}: no box for ${sample}`);
      assert.ok(a.x + a.w <= b.x + 0.5, `${locale}: ${sample} runs into its legend sentence`);
    }
  }
});

test("an overview with six views and a checkout holds fourteen pages, the opened part page after the structure page", async (t) => {
  const model = validateModel(
    minimalModel({
      locale: "en",
      components: ["a", "b", "c", "d", "e", "f"].map((id) => ({ id, label: id.toUpperCase() })),
      relations: [{ id: "a-b", from: "a", to: "b", label: "calls", files: ["src/a.mjs"] }],
      repository: {
        name: "minimal",
        url: "https://github.com/o/minimal.git",
        revision: "a".repeat(40),
      },
      overview: everyBlock(),
    }),
  );
  const plates = Array.from({ length: 6 }, (_, index) => plateOf(index + 1, ["a", "b"]));
  const facts = factsWith({
    a: measured({ "src/a.mjs": 2048 }),
    b: measured({ "src/b.mjs": 4096 }),
  });
  const set = await evalPlates(t, { model, plates, facts }, PAGE);
  // Title, contents, reading page, overview, six plates, the two structure pages, opened part page, index.
  assert.equal(set.pages, 14);
  assert.equal(set.headings.find(({ label }) => label === "archpub-whereabouts")?.page, 11);
  assert.equal(set.headings.find(({ label }) => label === "archpub-opened")?.page, 13);
  assert.equal(set.headings.find(({ label }) => label === "archpub-index")?.page, 14);
  const rows = set.links.filter(({ page }) => page === 2);
  assert.ok(
    !rows.some(({ to }) => to === "archpub-opened"),
    "the contents lists no row for the opened part page",
  );
});

test("a relation between two other parts that cites the opened part's file has no column and no dot", () => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
      { id: "c", label: "Gamma" },
    ],
    relations: [
      { id: "a-b", from: "a", to: "b", label: "calls", files: ["src/a.mjs"] },
      { id: "c-a", from: "c", to: "a", label: "reads", files: ["src/c.mjs"] },
      { id: "a-c", from: "a", to: "c", label: "notifies", files: ["src/c.mjs"] },
      { id: "b-a", from: "b", to: "a", label: "pings", files: ["src/b.mjs"] },
      { id: "b-c", from: "b", to: "c", label: "imports", files: ["src/a.mjs"] },
    ],
  });
  const facts = factsWith({
    a: measured({ "src/a.mjs": 2048 }),
    b: measured({ "src/b.mjs": 1024 }),
    c: measured({ "src/c.mjs": 1024 }),
  });
  const [o] = openedOf(model, facts, wordsOf("en"));
  assert.equal(o.title, "Alpha, opened");
  assert.deepEqual(
    o.relations.map(({ arrow }) => arrow),
    ["→ calls"],
  );
  // Only a-b cites Alpha's file among the relations touching Alpha: one dot on the row of src/a.mjs; b-c cites it
  // too but has no column of Alpha's, and the rest cite no file of Alpha's, so they stand as no column.
  assert.deepEqual(
    o.relations.map(({ cited }) => cited),
    [[0]],
  );
});

test("a part whose files are all empty bytes draws no bar and keeps its rows", async (t) => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [],
  });
  const facts = factsWith({ a: measured({ "a.mjs": 0, "b.mjs": 0 }) });
  const [o] = openedOf(model, facts, wordsOf("en"));
  assert.equal(o.scale, 0);
  assert.equal(o.counts, "2 files · 0 KB · 0 relations");
  assert.deepEqual(
    o.rows.map(({ path, kb }) => ({ path, kb })),
    [
      { path: "a.mjs", kb: "0" },
      { path: "b.mjs", kb: "0" },
    ],
  );
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  assert.equal(set.pages, 7);
  const texts = set.boxes.filter(({ page }) => page === 6).map(({ text }) => text);
  assert.ok(texts.includes("a.mjs") && texts.includes("b.mjs"), texts.join(" | "));
});

test("under the drawing look the page stands within the body and keeps its eight pages", async (t) => {
  const model = validateModel(
    minimalModel({
      style: "style.json",
      kinds: { core: { label: "Core" }, tool: { label: "Tool" } },
      components: [
        {
          id: "a",
          label: "Alpha",
          kind: "core",
          details: { role: "the base", writes: ["the model", "the notes"] },
        },
        { id: "b", label: "Beta", kind: "tool" },
        { id: "c", label: "Gamma" },
      ],
      relations: [
        { id: "a-b", from: "a", to: "b", label: "calls", files: ["src/a.mjs", "src/b.mjs"] },
        { id: "c-a", from: "c", to: "a", label: "reads", files: ["src/c.mjs"] },
        { id: "a-c", from: "a", to: "c", label: "notifies", files: ["src/a.mjs", "src/c.mjs"] },
      ],
    }),
    { styleFile: { path: "style.json", sha256: null, parsed: { house: "drawing" } } },
  );
  const facts = partFacts();
  const tokens = paletteStyle(
    model,
    platesFacts(model, { state: "none", records: [], owned: new Map() }, null),
  ).style.tokens;
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts, tokens }, PAGE);
  assert.equal(set.pages, 8);
  const boxes = set.boxes.filter(({ page }) => page === 7);
  assert.ok(
    boxes.some(({ text }) => text === "Alpha, opened"),
    boxes.map(({ text }) => text).join(" | "),
  );
  for (const box of boxes)
    assert.ok(box.x >= 0 && box.x + box.w <= 1600, `${box.text}: ${box.x}..${box.x + box.w}`);
});
