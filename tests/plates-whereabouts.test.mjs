import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { whereaboutsOf } from "../src/plates/whereabouts.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { everyBlock } from "./fixtures/overview-statements.mjs";
import { evalPlates, plateOf, recordOf, work } from "./fixtures/plates-typeset.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { PAGE, factsWith, measured, wordsOf } from "./fixtures/whereabouts.mjs";

// The repository's structure page: where each part's files stand in the repository at the pin, drawn from the
// measured facts alone. Rows are the directories that hold them and the forking ancestors above them; columns are
// the parts that own files, ordered by the row of their largest directory; a bar is the bytes a part places
// directly in a directory, its number KB of 1,000 bytes. No checkout or no files gives no page; rows and columns
// that do not fit one page continue on further pages, and content that does not fit the room is refused.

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
  // No bar is drawn, a shared row stands and no part stands in two directories: the legend names the bar (whose
  // number stands), the count and neither the dark bar nor the line.
  assert.deepEqual(
    w.legend.map(({ mark }) => mark),
    ["bar", "shared"],
  );
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
  assert.equal(set.pages, 7);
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
  assert.equal(set.pages, 7);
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

test("columns order by the row of the largest directory before the bytes held there", () => {
  const model = work("en");
  const w = whereaboutsOf(
    model,
    factsWith({
      // A holds more bytes in all, but its largest directory (beta/) stands below alpha/, where B holds most.
      a: measured({ "alpha/x.mjs": 10, "beta/y.mjs": 900 }),
      b: measured({ "alpha/z.mjs": 50 }),
    }),
    wordsOf("en"),
  );
  assert.deepEqual(
    w.parts.map(({ id }) => id),
    ["b", "a"],
  );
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
  assert.equal(whereaboutsOf(model, { ...recordFacts(), part: undefined }, wordsOf("en")), null);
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
  // Title page, contents, the reading page, the plate, the repository's structure page, the opened part page,
  // the index.
  assert.equal(set.pages, 7);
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
  assert.equal(set.headings.find(({ label }) => label === "archpub-index")?.page, 7);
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
    assert.equal(set.pages, 7, locale);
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

test("many parts continue on further pages under the same head, the rows repeated, before the index", async (t) => {
  const model = validateModel(
    minimalModel({
      locale: "en",
      components: Array.from({ length: 40 }, (_, i) => ({ id: `p${i}`, label: `Part ${i}` })),
      relations: [],
    }),
  );
  const parts = Object.fromEntries(
    Array.from({ length: 40 }, (_, i) => [`p${i}`, measured({ "src/x.mjs": 1024 })]),
  );
  const words = wordsOf("en");
  const set = await evalPlates(
    t,
    { model, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(parts) },
    PAGE,
  );
  const where = set.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  const index = set.headings.find(({ label }) => label === "archpub-index")?.page;
  assert.equal(where, 5);
  assert.ok(index - where >= 3, `the parts take ${index - where} pages`);
  const texts = (page) => set.boxes.filter((box) => box.page === page).map(({ text }) => text);
  // The folio stands at the right of the foot: its page number past the body's right margin.
  const folio = (page) =>
    set.boxes.some((box) => box.page === page && box.text === String(page) && box.x > 1500);
  for (const page of [where, where + 1, where + 2]) {
    assert.ok(folio(page), `page ${page} carries its folio in the foot`);
    assert.ok(texts(page).includes(words.title), `page ${page} carries the head`);
    assert.ok(texts(page).includes(words.lead), `page ${page} carries the lead`);
    assert.ok(texts(page).includes(words.legend.bar), `page ${page} carries the legend`);
    assert.ok(texts(page).includes("src"), `page ${page} repeats the rows`);
    assert.ok(texts(page).includes(words.parts(40)), `page ${page} repeats the shared count`);
  }
  assert.ok(texts(where).includes("Part 0"));
  assert.ok(!texts(where).includes("Part 19"));
  assert.ok(texts(where + 1).includes("Part 19"));
  assert.ok(texts(where + 2).includes("Part 39"));
});

test("a band of rows and a band of columns with no cell between them takes no page", async (t) => {
  const model = validateModel(
    minimalModel({
      locale: "en",
      components: Array.from({ length: 40 }, (_, i) => ({ id: `p${i}`, label: `Part ${i}` })),
      relations: [],
    }),
  );
  const parts = Object.fromEntries(
    Array.from({ length: 40 }, (_, i) => [
      `p${i}`,
      measured({ [`d${String(i).padStart(3, "0")}/x.mjs`]: 1024 }),
    ]),
  );
  const set = await evalPlates(
    t,
    { model, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(parts) },
    PAGE,
  );
  const where = set.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  const last = set.boxes.find(({ text }) => text === "Part 39")?.page;
  assert.ok(last > where, `the parts take pages ${where} to ${last}`);
  // Two column bands in the first row band and one (Part 38, Part 39) in the second: the other three band pairs
  // hold no cell and take no page.
  assert.equal(last - where + 1, 3);
  for (let page = where; page <= last; page++)
    assert.ok(
      set.boxes.some((box) => box.page === page && box.text === "1"),
      `page ${page} draws a cell number`,
    );
});

test("many directories continue on further pages, the columns repeated, before the index", async (t) => {
  const model = work("en");
  const many = Object.fromEntries(
    Array.from({ length: 120 }, (_, i) => [`d${String(i).padStart(3, "0")}/x.mjs`, 1024]),
  );
  const facts = factsWith({ a: measured(many), b: measured({ "src/core/w.mjs": 2048 }) });
  const words = wordsOf("en");
  const input = { model, plates: [plateOf(1, ["a", "b"])], facts };
  const set = await evalPlates(t, input, PAGE);
  const where = set.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  const index = set.headings.find(({ label }) => label === "archpub-index")?.page;
  assert.ok(index - where > 1, `the rows take ${index - where} pages`);
  const at = (page, text) => set.boxes.some((box) => box.page === page && box.text === text);
  assert.ok(at(where, "d000"), "the first row stands on the first page");
  assert.ok(!at(where, "d119"), "the last row does not stand on the first page");
  const last = set.boxes.find(({ text }) => text === "d119");
  assert.ok(last && last.page > where && last.page < index, JSON.stringify(last));
  const record = recordOf(input);
  const totals = record.whereabouts.parts.map(({ totals }) => totals);
  for (let page = where; page <= last.page; page++) {
    assert.ok(at(page, words.title), `page ${page} carries the head`);
    assert.ok(at(page, words.legend.bar), `page ${page} carries the legend`);
    for (const said of totals) assert.ok(at(page, said), `page ${page} repeats the column ${said}`);
    // Each row band draws only its own cells: the 1 KB numbers of a's directories and b's 2 KB number.
    // Each row band draws only its own cells: every row label on the page belongs to a cell there, and each part
    // draws one number for each of its directories on the page.
    const labels = new Set(set.boxes.filter((box) => box.page === page).map(({ text }) => text));
    const rowsHere = record.whereabouts.rows.filter(
      (row) => !row.group && labels.has(row.label),
    ).length;
    const numbers = set.boxes.filter(
      (box) => box.page === page && (box.text === "1" || box.text === "2"),
    );
    assert.equal(numbers.length, rowsHere, `page ${page} draws one number for each of its rows`);
  }
});

test("an overview with six views and a checkout holds thirteen pages, the structure page after the plates", async (t) => {
  const model = validateModel(
    minimalModel({
      locale: "en",
      components: ["a", "b", "c", "d", "e", "f"].map((id) => ({ id, label: id.toUpperCase() })),
      relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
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
    a: measured({ "src/core/x.mjs": 2048 }),
    b: measured({ "src/core/w.mjs": 4096 }),
  });
  const set = await evalPlates(t, { model, plates, facts }, PAGE);
  // Title, contents, reading page, overview, six plates, structure page, opened part page, index.
  assert.equal(set.pages, 13);
  assert.equal(set.headings.find(({ label }) => label === "archpub-whereabouts")?.page, 11);
  assert.equal(set.headings.find(({ label }) => label === "archpub-index")?.page, 13);
  for (let page = 1; page <= 6; page++)
    assert.equal(set.headings.find(({ label }) => label === `plate-0${page}`)?.page, page + 4);
  const rows = set.links.filter(({ page }) => page === 2);
  for (let page = 1; page <= 6; page++)
    assert.ok(
      rows.some(({ to }) => to === `plate-0${page}`),
      `no contents link to plate-0${page}`,
    );
  assert.ok(
    !rows.some(({ to }) => to === "archpub-whereabouts"),
    "the contents lists no row for the structure page",
  );
});
