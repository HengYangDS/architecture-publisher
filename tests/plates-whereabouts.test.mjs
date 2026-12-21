import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { whereaboutsOf } from "../src/plates/whereabouts.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf, recordOf, work } from "./fixtures/plates-typeset.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { PAGE, factsWith, measured, twoParts, wordsOf } from "./fixtures/whereabouts.mjs";

// The repository's structure page: where each part's files stand in the repository at the pin, drawn from the
// measured facts alone. Rows are the directories that hold them and the forking ancestors above them; columns are
// the parts that own files, ordered by the row of their largest directory; a bar is the bytes a part places
// directly in a directory, its number KB of 1,000 bytes. No checkout or no files gives no page; rows, columns,
// names, totals or a legend that do not fit are refused.

test("the rows, columns and cells follow the files each part owns at the pin", () => {
  const model = work("en");
  const facts = factsWith({
    a: measured({
      "src/core/x.mjs": 2048,
      "src/core/y.mjs": 1024,
      "src/web/z.mjs": 512,
      "README.md": 100,
    }),
    b: measured({ "src/core/w.mjs": 4096, "docs/guide.mjs": 300 }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.equal(w.title, "Where each part lives in the repository");
  assert.equal(w.directory, "Directory");
  // The root, docs, the forking src/, then core (held by two parts) and web; a group row keeps its slash.
  // The root is shown because a part places README.md there, so every other row is indented under it.
  assert.deepEqual(w.rows, [
    { label: "/", depth: 0, group: false, shared: null },
    { label: "docs", depth: 1, group: false, shared: null },
    { label: "src/", depth: 1, group: true, shared: null },
    { label: "core", depth: 2, group: false, shared: "2 parts" },
    { label: "web", depth: 2, group: false, shared: null },
  ]);
  // B and A both hold most in core; B holds more there, so B leads. KB is 1,000 bytes.
  assert.deepEqual(w.parts, [
    { id: "b", label: "B", totals: "4.4 KB · 2 files", directories: "2 directories" },
    { id: "a", label: "A", totals: "3.7 KB · 4 files", directories: "3 directories" },
  ]);
  assert.deepEqual(w.cells, [
    { row: 1, part: 0, bytes: 300, kb: "0.3", dark: false },
    { row: 3, part: 0, bytes: 4096, kb: "4.1", dark: true },
    { row: 0, part: 1, bytes: 100, kb: "0.1", dark: false },
    { row: 3, part: 1, bytes: 3072, kb: "3.1", dark: true },
    { row: 4, part: 1, bytes: 512, kb: "0.5", dark: false },
  ]);
  assert.equal(w.scale, 4096);
  assert.deepEqual(
    w.legend.map(({ mark }) => mark),
    ["bar", "dark", "line", "shared"],
  );
  assert.ok(w.legend.every(({ text }) => text.length > 0));
  // The plates' record carries the page.
  assert.deepEqual(recordOf({ model, plates: [], facts }).whereabouts, w);
});

test("KB is 1,000 bytes: one decimal below ten, whole from ten, and zero bytes reads 0", () => {
  const model = work("en");
  const facts = factsWith({
    a: measured({
      "k00/x": 0,
      "k01/x": 500,
      "k02/x": 1234,
      "k03/x": 9600,
      "k04/x": 10000,
      "k05/x": 1048576,
      "k06/x": 950,
      "k07/x": 9950,
      "k08/x": 9999,
      "k09/x": 10449,
      "k10/x": 10450,
      "k11/x": 10499,
      "k12/x": 10500,
    }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.deepEqual(
    w.cells.map(({ kb }) => kb),
    ["0", "0.5", "1.2", "9.6", "10", "1049", "1", "10", "10", "10", "10", "10", "11"],
  );
  assert.equal(w.parts[0].totals, "1133 KB · 13 files");
  assert.equal(w.scale, 1048576);
});

test("zero-byte files still count their part in a shared directory, with a zero cell", async (t) => {
  const model = work("en");
  const facts = factsWith({ a: measured({ "src/x.mjs": 0 }), b: measured({ "src/y.mjs": 0 }) });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.equal(w.scale, 0);
  assert.deepEqual(w.rows, [{ label: "src", depth: 0, group: false, shared: "2 parts" }]);
  assert.deepEqual(
    w.cells.map(({ kb, dark }) => ({ kb, dark })),
    [
      { kb: "0", dark: true },
      { kb: "0", dark: true },
    ],
  );
  // A shared row and no part in two directories: the legend names the count and no line.
  assert.deepEqual(
    w.legend.map(({ mark }) => mark),
    ["bar", "dark", "shared"],
  );
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  assert.equal(set.pages, 6);
  const texts = set.boxes.filter(({ page }) => page === 5).map(({ text }) => text);
  assert.ok(texts.includes("2 parts"), texts.join(" | "));
});

test("a part whose files stand only at the root gives one row labelled /", async (t) => {
  const model = work("en");
  const facts = factsWith({ a: measured({ "README.md": 100 }) });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.deepEqual(w.rows, [{ label: "/", depth: 0, group: false, shared: null }]);
  assert.deepEqual(w.cells, [{ row: 0, part: 0, bytes: 100, kb: "0.1", dark: true }]);
  // No row is shared and the part stands in one directory, so the legend names neither the count nor the line.
  assert.deepEqual(
    w.legend.map(({ mark }) => mark),
    ["bar", "dark"],
  );
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  assert.equal(set.pages, 6);
  assert.ok(set.boxes.some(({ page, text }) => page === 5 && text === "/"));
});

test("a holding directory that is another part's ancestor is no group row", () => {
  const model = work("en");
  const facts = factsWith({
    a: measured({ "src/x.mjs": 100 }),
    b: measured({ "src/core/y.mjs": 200 }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.deepEqual(w.rows, [
    { label: "src", depth: 0, group: false, shared: null },
    { label: "core", depth: 1, group: false, shared: null },
  ]);
  assert.deepEqual(
    w.cells.map(({ row, part, bytes }) => ({ row, part, bytes })),
    [
      { row: 0, part: 0, bytes: 100 },
      { row: 1, part: 1, bytes: 200 },
    ],
  );
});

test("a single branch through unshown ancestors keeps its whole path as its label", () => {
  const model = work("en");
  const facts = factsWith({
    a: measured({ "supplies/like4/parser.mjs": 100, "src/x.mjs": 50 }),
    b: measured({ "src/core/y.mjs": 200 }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.deepEqual(w.rows, [
    { label: "src", depth: 0, group: false, shared: null },
    { label: "core", depth: 1, group: false, shared: null },
    { label: "supplies/like4", depth: 0, group: false, shared: null },
  ]);
  // One part stands in two directories and no row is shared: the legend names the line and no count.
  assert.deepEqual(
    w.legend.map(({ mark }) => mark),
    ["bar", "dark", "line"],
  );
});

test("ties on the sort keys keep the model's order, and a part's tie for largest marks its first directory", () => {
  const model = work("en");
  // Two parts hold the same bytes in the same directory: both keys tie, so the model's order stands.
  const tied = whereaboutsOf(
    model,
    factsWith({ a: measured({ "x/y.mjs": 1000 }), b: measured({ "x/y.mjs": 1000 }) }),
    wordsOf("en"),
  );
  assert.deepEqual(
    tied.parts.map(({ id }) => id),
    ["a", "b"],
  );
  assert.deepEqual(
    tied.cells.map(({ part, dark }) => ({ part, dark })),
    [
      { part: 0, dark: true },
      { part: 1, dark: true },
    ],
  );
  // One part with two equally large directories: only the first in path order (alpha/) is dark.
  const within = whereaboutsOf(
    model,
    factsWith({ a: measured({ "beta/z.mjs": 1000, "alpha/w.mjs": 1000 }) }),
    wordsOf("en"),
  );
  const dark = within.cells.filter((cell) => cell.dark).map(({ row }) => within.rows[row].label);
  assert.deepEqual(dark, ["alpha"]);
});

test("a group is no column, and its members' files are not counted twice", () => {
  const model = validateModel(
    minimalModel({ groups: [{ id: "g", label: "Group", members: ["a", "b"] }] }),
  );
  const facts = factsWith({
    a: measured({ "src/a.mjs": 1000 }),
    b: measured({ "src/b.mjs": 2000 }),
    g: measured({ "src/a.mjs": 1000, "src/b.mjs": 2000 }),
  });
  const called = [];
  const spied = {
    ...facts,
    part: (component) => {
      called.push(component.id);
      return facts.part(component);
    },
  };
  const w = whereaboutsOf(model, spied, wordsOf("en"));
  assert.deepEqual(
    w.parts.map(({ id }) => id),
    ["b", "a"],
  );
  assert.deepEqual(called, ["a", "b"], "a group's files are never read for a column");
  assert.equal(
    w.cells.reduce((sum, cell) => sum + cell.bytes, 0),
    3000,
  );
});

test("nested group rows through unshown ancestors, and a root shared by two parts", () => {
  const model = work("en");
  const nested = whereaboutsOf(
    model,
    factsWith({ a: measured({ "a/b/c/x.mjs": 100 }), b: measured({ "a/b/d/y.mjs": 200 }) }),
    wordsOf("en"),
  );
  assert.deepEqual(nested.rows, [
    { label: "a/b/", depth: 0, group: true, shared: null },
    { label: "c", depth: 1, group: false, shared: null },
    { label: "d", depth: 1, group: false, shared: null },
  ]);
  const root = whereaboutsOf(
    model,
    factsWith({ a: measured({ "README.md": 100 }), b: measured({ LICENSE: 50 }) }),
    wordsOf("en"),
  );
  assert.deepEqual(root.rows, [{ label: "/", depth: 0, group: false, shared: "2 parts" }]);
  assert.deepEqual(
    root.cells.map(({ part, dark }) => ({ part, dark })),
    [
      { part: 0, dark: true },
      { part: 1, dark: true },
    ],
  );
});

test("a build without a checkout, or with no part owning a file, has no such page", () => {
  const model = work("en");
  assert.equal(whereaboutsOf(model, recordFacts(), wordsOf("en")), null);
  const none = factsWith({ a: measured({}), b: measured({}) });
  assert.equal(whereaboutsOf(model, none, wordsOf("en")), null);
  assert.equal(recordOf({ model, plates: [], facts: recordFacts() }).whereabouts, null);
});

test("the page stands after the plates and before the index, bookmarked and no row of the contents", async (t) => {
  const model = work("en");
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 2048, "src/web/z.mjs": 512 }),
    b: measured({ "src/core/w.mjs": 4096 }),
  });
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  // Title page, contents, the reading page, the plate, the repository's structure page, the index.
  assert.equal(set.pages, 6);
  assert.deepEqual(
    set.headings.find(({ label }) => label === "archpub-whereabouts"),
    {
      label: "archpub-whereabouts",
      outlined: false,
      bookmarked: true,
      page: 5,
    },
  );
  assert.equal(set.headings.find(({ label }) => label === "plate-01")?.page, 4);
  assert.equal(set.headings.find(({ label }) => label === "archpub-index")?.page, 6);
  assert.ok(
    !set.links.some(({ page, to }) => page === 2 && to === "archpub-whereabouts"),
    "the contents lists no row for the structure page",
  );
  const boxes = set.boxes.filter(({ page }) => page === 5);
  const texts = boxes.map(({ text }) => text);
  for (const said of [
    "Where each part lives in the repository",
    "DIRECTORY",
    "src/",
    "core",
    "web",
    "B",
    "A",
    "4.1 KB · 1 file",
    "2.6 KB · 2 files",
    "2 directories",
    "2 parts",
    "4.1",
  ])
    assert.ok(texts.includes(said), `${said}: ${texts.join(" | ")}`);
  // The shared count at the row's right stands clear of the last column's bars and numbers.
  const shared = boxes.find(({ text }) => text === "2 parts");
  assert.ok(shared, "no shared count on the page");
  const overlaps = boxes.filter(
    (box) =>
      box !== shared &&
      box.x < shared.x + shared.w &&
      shared.x < box.x + box.w &&
      box.y < shared.y + shared.h &&
      shared.y < box.y + box.h,
  );
  assert.deepEqual(overlaps, [], "a box stands on the shared count");
  // The second column's connector line stands 4 points left of the column's start, clear of the first column's
  // widest number.
  const columnOf = (text) => boxes.find(({ text: t }) => t === text).x;
  const first = columnOf("4.1 KB · 1 file");
  const second = columnOf("2.6 KB · 2 files");
  assert.ok(second - first > 100, "the two parts' columns stand apart");
  const number = boxes.find(({ text }) => text === "4.1");
  assert.ok(
    number.x + number.w <= second - 4 - 2,
    "the connector line runs into the widest number",
  );
});

test("every language sets its repository's structure page, and a shared directory counts in its words", async (t) => {
  const keys = Object.keys(wordsOf("en")).sort();
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const model = work(locale);
    const words = wordsOf(locale);
    assert.deepEqual(Object.keys(words).sort(), keys, locale);
    for (const key of ["files", "directories", "parts"])
      assert.equal(typeof words[key], "function", `${locale} ${key}`);
    const shared = factsWith({
      a: measured({ "src/core/x.mjs": 2048, "src/web/z.mjs": 512 }),
      b: measured({ "src/core/w.mjs": 4096 }),
    });
    const set = await evalPlates(
      t,
      { model, plates: [plateOf(1, ["a", "b"])], facts: shared },
      PAGE,
    );
    assert.equal(set.pages, 6, locale);
    const texts = set.boxes.filter(({ page }) => page === 5).map(({ text }) => text);
    assert.ok(texts.includes(words.title), `${locale}: ${texts.join(" | ")}`);
    assert.ok(texts.includes(words.lead), `${locale}: ${texts.join(" | ")}`);
    assert.ok(texts.includes(words.directory.toUpperCase()), `${locale}: ${texts.join(" | ")}`);
    assert.ok(texts.includes(words.legend.bar), locale);
    assert.ok(texts.includes(words.legend.dark), locale);
    assert.ok(texts.includes(words.legend.line), locale);
    assert.ok(texts.includes(words.legend.shared), locale);
    assert.ok(texts.includes(words.parts(2)), `${locale}: ${texts.join(" | ")}`);
    assert.ok(
      texts.some((text) => text.includes(words.files(2))),
      `${locale}: ${texts.join(" | ")}`,
    );
    assert.ok(texts.includes(words.directories(2)), locale);
    const alone = factsWith({ a: measured({ "src/core/x.mjs": 2048 }) });
    const single = await evalPlates(
      t,
      { model, plates: [plateOf(1, ["a", "b"])], facts: alone },
      PAGE,
    );
    const aloneTexts = single.boxes.filter(({ page }) => page === 5).map(({ text }) => text);
    assert.ok(
      aloneTexts.includes(words.parts(2)) === false,
      "one part holds core, so no count stands",
    );
    assert.ok(
      aloneTexts.includes(words.legend.shared) === false,
      "no shared row, so the legend names no count",
    );
  }
});

test("names in any script break where Typst breaks, and no label overruns its column", async (t) => {
  const long = {
    halfwidth: "ｶ".repeat(96),
    extB: "\u{20000}".repeat(50),
    jamo: "\u1100\u1161".repeat(20),
    hyphen: "cross-component-identity-gateway",
  };
  const model = validateModel(
    minimalModel({
      locale: "zh-CN",
      components: Array.from({ length: 4 }, (_, i) => ({
        id: `p${i}`,
        label: Object.values(long)[i],
      })),
      relations: [],
    }),
  );
  const parts = Object.fromEntries(
    Array.from({ length: 4 }, (_, i) => [`p${i}`, measured({ "src/x.mjs": 1000 })]),
  );
  const set = await evalPlates(
    t,
    { model, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(parts) },
    PAGE,
  );
  assert.equal(set.pages, 6);
  const boxes = set.boxes.filter(({ page }) => page === 5);
  // The parts' totals stand at each column's left edge: their spacing is the column's width.
  const totals = boxes.filter(({ text }) => text === "1 KB · 1 个文件").sort((a, b) => a.x - b.x);
  assert.equal(totals.length, 4);
  const column = totals[1].x - totals[0].x;
  for (const label of Object.values(long)) {
    const box = boxes.find(({ text }) => text === label);
    assert.ok(box, `${label}: no box`);
    assert.ok(box.w <= column - 8 + 0.5, `${label}: box ${box.w}pt in a ${column}pt column`);
  }
  // A Han name that wraps onto two lines is accepted as well, and it really stands on two lines.
  const hanLabel = "中".repeat(60);
  const han = await evalPlates(
    t,
    {
      model: twoParts(hanLabel, "B"),
      plates: [plateOf(1, ["a", "b"])],
      facts: factsWith({
        a: measured({ "src/core/x.mjs": 1024 }),
        b: measured({ "src/core/y.mjs": 2048 }),
      }),
    },
    PAGE,
  );
  assert.equal(han.pages, 6);
  const hanBox = han.boxes.find(({ page, text }) => page === 5 && text === hanLabel);
  assert.ok(hanBox, "no box for the Han name");
  assert.ok(hanBox.h > 15, `the Han name stands on one line (h=${hanBox.h})`);
  // A hyphen or a slash before digits is no break: a short name like this fits on one line and is accepted.
  for (const label of [`a-${"1".repeat(104)}`, `a/${"1".repeat(104)}`]) {
    const numeric = await evalPlates(
      t,
      {
        model: twoParts(label, "B"),
        plates: [plateOf(1, ["a", "b"])],
        facts: factsWith({
          a: measured({ "src/core/x.mjs": 1024 }),
          b: measured({ "src/core/y.mjs": 2048 }),
        }),
      },
      PAGE,
    );
    assert.equal(numeric.pages, 6, label);
  }
  // Runs the class does not break and that pass the column are refused: a single line, and a line after a break
  // whose own piece overflows (digits with hyphens, Han with closing punctuation).
  for (const label of [
    "ー".repeat(60),
    "。".repeat(120),
    "12/".repeat(60),
    "っ".repeat(60),
    `Version ${"12-".repeat(60)}`,
    `Version 中${"。".repeat(108)}`,
    `A 中${"ぁ".repeat(200)}`,
    `A 中${"\u31F0".repeat(200)}`,
    `A ${"x\u2011".repeat(160)}`,
    `A ${"中\u00A0".repeat(120)}`,
    `A ${"中\u2060".repeat(120)}`,
    `Version ${"-".repeat(300)}`,
    `Version ${"x".repeat(40)} ${"/".repeat(300)}`,
    `Version ${"中\u202F".repeat(150)}`,
  ]) {
    const unbroken = twoParts(label, "B");
    await assert.rejects(
      evalPlates(
        t,
        {
          model: unbroken,
          plates: [plateOf(1, ["a", "b"])],
          facts: factsWith({
            a: measured({ "src/core/x.mjs": 1024 }),
            b: measured({ "src/core/y.mjs": 2048 }),
          }),
        },
        "1",
      ),
      (error) => /plates_structure_page_too_long/u.test(error.stderr),
      label,
    );
  }
});
