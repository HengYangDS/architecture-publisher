import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { platesWordsOf } from "../src/plates/words.mjs";
import { whereaboutsOf } from "../src/plates/whereabouts.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf, recordOf, work } from "./fixtures/plates-typeset.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";

// The repository's structure page: where each part's files stand in the repository at the pin, drawn from the
// measured facts alone. Rows are the directories that hold them and the forking ancestors above them; columns are
// the parts that own files, ordered by the row of their largest directory; a bar is the bytes a part places
// directly in a directory, its number KB of 1,000 bytes. No checkout or no files gives no page; rows, columns,
// names, totals or a legend that do not fit are refused.

/** The plates as Typst reads them back: the page count, the headings, the text boxes and the links. */
const PAGE = `(
  pages: query(<archpub-end>).first().location().page(),
  headings: query(heading).map(it => (label: str(it.label), outlined: it.outlined, bookmarked: it.bookmarked,
    page: it.location().page())),
  boxes: query(<archpub-box>).map(it => (page: it.location().page(), x: it.value.x, y: it.value.y,
    w: it.value.w, h: it.value.h, text: it.value.text)),
  links: query(link).map(it => (page: it.location().page(),
    to: if type(it.dest) == label { str(it.dest) } else if type(it.dest) == location { it.dest.page() } else { it.dest })),
)`;

/** A part's measured files: their paths and bytes, as `platesFacts` gives them. */
const measured = (files) => {
  const list = Object.entries(files).map(([path, bytes]) => ({ path, bytes, band: 0, share: 0 }));
  return { bytes: list.reduce((sum, file) => sum + file.bytes, 0), files: list };
};

/** Facts whose parts own the measured files given by component id. */
const factsWith = (parts) => ({
  ...recordFacts({ date: "2026-11-10" }),
  part: (component) => parts[component.id] ?? null,
});

const wordsOf = (locale) => platesWordsOf(locale).whereabouts;

/** A model of two components with the given labels, related a to b. */
const twoParts = (a, b) =>
  validateModel(
    minimalModel({
      components: [
        { id: "a", label: a },
        { id: "b", label: b },
      ],
    }),
  );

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
      "k0/x": 0,
      "k1/x": 500,
      "k2/x": 1234,
      "k3/x": 9600,
      "k4/x": 10000,
      "k5/x": 1048576,
      "k6/x": 950,
      "k7/x": 9950,
      "k8/x": 9999,
    }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.deepEqual(
    w.cells.map(({ kb }) => kb),
    ["0", "0.5", "1.2", "9.6", "10", "1049", "1", "10", "10"],
  );
  assert.equal(w.parts[0].totals, "1091 KB · 9 files");
  assert.equal(w.scale, 1048576);
});

test("zero-byte files still count their part in a shared directory, and the page draws no bar", async (t) => {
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
  // No row is shared, so the legend names no count.
  assert.deepEqual(
    w.legend.map(({ mark }) => mark),
    ["bar", "dark", "line"],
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
});

test("a tie between parts keeps the model's order, and a part's tie for largest marks its first directory", () => {
  const model = work("en");
  const facts = factsWith({
    a: measured({ "x/y.mjs": 1000, "beta/z.mjs": 1000, "alpha/w.mjs": 1000 }),
    b: measured({ "x/y.mjs": 1000 }),
  });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.deepEqual(
    w.parts.map(({ id }) => id),
    ["a", "b"],
  );
  // A's three directories hold the same bytes: only the first in path order (alpha/) is dark. Each part with one
  // directory has that directory dark.
  const dark = w.cells.filter(({ dark }) => dark).map(({ row, part }) => [w.rows[row].label, part]);
  assert.deepEqual(dark, [
    ["alpha", 0],
    ["x", 1],
  ]);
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
    "the contents lists the repository's structure page",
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
    "2",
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
  }
});

test("names that Typst may break still fit: Han characters and hyphens are no unbreakable piece", async (t) => {
  const model = validateModel(
    minimalModel({
      locale: "zh-CN",
      components: Array.from({ length: 10 }, (_, i) => ({
        id: `p${i}`,
        label:
          i === 0
            ? "这是一个非常长的中文部件名称需要换行"
            : i === 1
              ? "cross-component-identity-gateway"
              : `部件${i}`,
      })),
      relations: [],
    }),
  );
  const parts = Object.fromEntries(
    Array.from({ length: 10 }, (_, i) => [`p${i}`, measured({ "src/x.mjs": 1000 })]),
  );
  const set = await evalPlates(
    t,
    { model, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(parts) },
    PAGE,
  );
  assert.equal(set.pages, 6);
  assert.ok(set.boxes.some(({ page, text }) => page === 5 && text.includes("这是一个非常长的")));
});

test("a part's directory count or a legend entry wider than its room is refused", async (t) => {
  const model = work("en");
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 2048, "src/web/z.mjs": 512 }),
    b: measured({ "src/core/w.mjs": 4096 }),
  });
  const input = { model, plates: [plateOf(1, ["a", "b"])], facts };
  const refused = (error) => /plates_structure_page_too_long/u.test(error.stderr);
  const counts = structuredClone(recordOf(input));
  counts.whereabouts.parts[0].directories = `${"1234567890 ".repeat(15)}directories`;
  await assert.rejects(evalPlates(t, { ...input, record: counts }, "1"), refused);
  const legend = structuredClone(recordOf(input));
  legend.whereabouts.legend[0].text = "A legend sentence that runs past the body's right margin. "
    .repeat(8)
    .trim();
  await assert.rejects(evalPlates(t, { ...input, record: legend }, "1"), refused);
});

test("too many directories, too many parts, or a part's name or totals too wide are refused", async (t) => {
  const model = work("en");
  const refused = (error) => /plates_structure_page_too_long/u.test(error.stderr);
  const many = Object.fromEntries(
    Array.from({ length: 120 }, (_, i) => [`d${String(i).padStart(3, "0")}/x.mjs`, 1024]),
  );
  await assert.rejects(
    evalPlates(
      t,
      { model, plates: [plateOf(1, ["a", "b"])], facts: factsWith({ a: measured(many) }) },
      "1",
    ),
    refused,
  );
  const wide = validateModel(
    minimalModel({
      components: Array.from({ length: 40 }, (_, i) => ({ id: `p${i}`, label: `Part ${i}` })),
      relations: [],
    }),
  );
  const parts = Object.fromEntries(
    Array.from({ length: 40 }, (_, i) => [`p${i}`, measured({ "src/x.mjs": 1024 })]),
  );
  await assert.rejects(
    evalPlates(
      t,
      { model: wide, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(parts) },
      "1",
    ),
    refused,
  );
  // Eighteen parts still leave the least column, but a gigabyte's totals are wider than it.
  const tight = validateModel(
    minimalModel({
      components: Array.from({ length: 18 }, (_, i) => ({ id: `p${i}`, label: `P${i}` })),
      relations: [],
    }),
  );
  const big = Object.fromEntries(
    Array.from({ length: 18 }, (_, i) => [`p${i}`, measured({ "src/x.mjs": 1073741824 })]),
  );
  await assert.rejects(
    evalPlates(t, { model: tight, plates: [plateOf(1, ["p0", "p1"])], facts: factsWith(big) }, "1"),
    refused,
  );
  const longName = twoParts(
    Array(5).fill("A part whose name runs on far past the width of its column").join(" and "),
    "B",
  );
  await assert.rejects(
    evalPlates(
      t,
      {
        model: longName,
        plates: [plateOf(1, ["a", "b"])],
        facts: factsWith({
          a: measured({ "src/core/x.mjs": 1024 }),
          b: measured({ "src/core/y.mjs": 2048 }),
        }),
      },
      "1",
    ),
    refused,
  );
  const unbreakable = twoParts("Supercalifragilisticexpialidocious".repeat(6), "B");
  await assert.rejects(
    evalPlates(
      t,
      {
        model: unbreakable,
        plates: [plateOf(1, ["a", "b"])],
        facts: factsWith({
          a: measured({ "src/core/x.mjs": 1024 }),
          b: measured({ "src/core/y.mjs": 2048 }),
        }),
      },
      "1",
    ),
    refused,
  );
  // A name that wraps onto two lines still fits.
  const twoLines = twoParts(
    Array(3).fill("A part whose name runs on far past the width").join(" "),
    "B",
  );
  const set = await evalPlates(
    t,
    {
      model: twoLines,
      plates: [plateOf(1, ["a", "b"])],
      facts: factsWith({
        a: measured({ "src/core/x.mjs": 1024 }),
        b: measured({ "src/core/y.mjs": 2048 }),
      }),
    },
    PAGE,
  );
  assert.equal(set.pages, 6);
});
