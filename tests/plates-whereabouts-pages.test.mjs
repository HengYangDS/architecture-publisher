import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf, recordOf, work } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, twoParts, wordsOf } from "./fixtures/whereabouts.mjs";

// The repository's structure page continued on further pages: rows and columns in bands under the same head,
// each page carrying its band, the legend and the foot; a band pair with no cell takes no page, unless the row
// band holds no cell at all.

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
  // Three structure pages, then the opened part page, then the index.
  assert.equal(index, where + 4);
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
  // The last row label stands only on the second row band's page.
  const last = set.boxes.find(({ text }) => text === "d039")?.page;
  assert.ok(last > where, `the rows take pages ${where} to ${last}`);
  // Two row bands (the first row band's rows and d039) and three column bands (19 parts a page): band pairs with
  // no cell take no page, so the structure page holds four pages: three in the first row band and one in the
  // second (Parts 38 and 39).
  assert.equal(last - where + 1, 4);
  for (let page = where; page <= last; page++)
    assert.ok(
      set.boxes.some((box) => box.page === page && box.text === "1"),
      `page ${page} draws a cell number`,
    );
});

test("a row band of only forking ancestors takes one page so its rows are not lost", async (t) => {
  const model = twoParts("A", "B");
  const facts = factsWith({
    a: measured({ "src/core/x.mjs": 1024 }),
    b: measured({ "src/core/y.mjs": 2048 }),
  });
  const plates = [plateOf(1, ["a", "b"])];
  const record = structuredClone(recordOf({ model, plates, facts }));
  // Three forking-ancestor rows above two holding directories; the legend's 42 entries leave room for two rows
  // a page, so the first row band holds only the two group rows and no cell.
  record.whereabouts.rows = [
    { label: "g0/", depth: 0, group: true, shared: null },
    { label: "g1/", depth: 1, group: true, shared: null },
    { label: "g2/", depth: 2, group: true, shared: null },
    { label: "a", depth: 3, group: false, shared: null },
    { label: "b", depth: 3, group: false, shared: null },
  ];
  record.whereabouts.parts = record.whereabouts.parts.map((part) => ({
    ...part,
    totals: "1 KB · 1 file",
    directories: "1 directory",
  }));
  record.whereabouts.cells = [
    { row: 3, part: 0, bytes: 1024, kb: "1", dark: true },
    { row: 4, part: 1, bytes: 2048, kb: "2", dark: true },
  ];
  record.whereabouts.legend = Array.from({ length: 42 }, (_, i) => ({
    mark: "bar",
    text: `Entry ${i}`,
  }));
  const set = await evalPlates(t, { model, plates, facts, record }, PAGE);
  const pageOf = (text) => set.boxes.find((box) => box.text === text)?.page;
  const where = set.headings.find(({ label }) => label === "archpub-whereabouts")?.page;
  assert.equal(pageOf("g0/"), where);
  assert.equal(pageOf("g1/"), where);
  assert.equal(pageOf("g2/"), where + 1);
  assert.equal(pageOf("a"), where + 1);
  assert.equal(pageOf("b"), where + 2);
  const numbers = (page) =>
    set.boxes.filter((box) => box.page === page && (box.text === "1" || box.text === "2")).length;
  assert.equal(numbers(where), 0, "the group-only band draws no cell");
  assert.equal(numbers(where + 1), 1);
  assert.equal(numbers(where + 2), 1);
  assert.equal(pageOf("b") - where + 1, 3, "the three row bands take three pages");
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
    // Each row band draws only its own cells: every non-group row on the page has its number, and the number
    // stands on its row's line.
    const pageBoxes = set.boxes.filter((box) => box.page === page);
    const labels = new Set(pageBoxes.map(({ text }) => text));
    const rowsHere = record.whereabouts.rows.filter((row) => !row.group && labels.has(row.label));
    const numbers = pageBoxes.filter((box) => box.text === "1" || box.text === "2");
    assert.equal(
      numbers.length,
      rowsHere.length,
      `page ${page} draws one number for each of its rows`,
    );
    for (const number of numbers)
      assert.ok(
        rowsHere.some(
          (row) => Math.abs(pageBoxes.find((box) => box.text === row.label).y - number.y) < 4,
        ),
        `page ${page}: a number stands on no row's line`,
      );
  }
});
