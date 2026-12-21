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
// directly in a directory. No checkout or no files gives no page; rows or columns that do not fit are refused.

/** The plates as Typst reads them back: the page count, the headings and the text boxes. */
const PAGE = `(
  pages: query(<archpub-end>).first().location().page(),
  headings: query(heading).map(it => (label: str(it.label), outlined: it.outlined, bookmarked: it.bookmarked,
    page: it.location().page())),
  boxes: query(<archpub-box>).map(it => (page: it.location().page(), text: it.value.text)),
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
  assert.deepEqual(w.rows, [
    { label: "/", depth: 0, group: false, shared: null },
    { label: "docs", depth: 0, group: false, shared: null },
    { label: "src/", depth: 0, group: true, shared: null },
    { label: "core", depth: 1, group: false, shared: "2 parts" },
    { label: "web", depth: 1, group: false, shared: null },
  ]);
  // B and A both hold most in core; B holds more there, so B leads.
  assert.deepEqual(w.parts, [
    { id: "b", label: "B", totals: "4.3 KB · 2 files", directories: "2 directories" },
    { id: "a", label: "A", totals: "3.6 KB · 4 files", directories: "3 directories" },
  ]);
  assert.deepEqual(w.cells, [
    { row: 1, part: 0, bytes: 300, kb: "0.3", dark: false },
    { row: 3, part: 0, bytes: 4096, kb: "4", dark: true },
    { row: 0, part: 1, bytes: 100, kb: "0.1", dark: false },
    { row: 3, part: 1, bytes: 3072, kb: "3", dark: true },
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
  const texts = set.boxes.filter(({ page }) => page === 5).map(({ text }) => text);
  for (const said of [
    "Where each part lives in the repository",
    "DIRECTORY",
    "src/",
    "core",
    "web",
    "B",
    "A",
    "4 KB · 1 file",
    "2 directories",
    "2 parts",
    "4",
    "2",
  ])
    assert.ok(texts.includes(said), `${said}: ${texts.join(" | ")}`);
});

test("every language sets its repository's structure page", async (t) => {
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const model = work(locale);
    const words = wordsOf(locale);
    const facts = factsWith({ a: measured({ "src/core/x.mjs": 2048, "src/web/z.mjs": 512 }) });
    const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts }, PAGE);
    assert.equal(set.pages, 6, locale);
    const texts = set.boxes.filter(({ page }) => page === 5).map(({ text }) => text);
    assert.ok(texts.includes(words.title), `${locale}: ${texts.join(" | ")}`);
    assert.ok(texts.includes(words.legend.bar), locale);
    assert.ok(texts.includes(words.parts(2)) === false, "one part holds core, so no count stands");
  }
});

test("too many directories, too many parts, or a part's name over two lines are refused", async (t) => {
  const model = work("en");
  const many = Object.fromEntries(
    Array.from({ length: 120 }, (_, i) => [`d${String(i).padStart(3, "0")}/x.mjs`, 1024]),
  );
  const dirs = factsWith({ a: measured(many) });
  await assert.rejects(
    evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])], facts: dirs }, "1"),
    (error) => /plates_structure_page_too_long/u.test(error.stderr),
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
    (error) => /plates_structure_page_too_long/u.test(error.stderr),
  );
  const longName = validateModel(
    minimalModel({
      components: [
        {
          id: "a",
          label: Array(5)
            .fill("A part whose name runs on far past the width of its column")
            .join(" and "),
        },
        { id: "b", label: "B" },
      ],
    }),
  );
  const names = factsWith({
    a: measured({ "src/core/x.mjs": 1024 }),
    b: measured({ "src/core/y.mjs": 2048 }),
  });
  await assert.rejects(
    evalPlates(t, { model: longName, plates: [plateOf(1, ["a", "b"])], facts: names }, "1"),
    (error) => /plates_structure_page_too_long/u.test(error.stderr),
  );
});
